import { FORMATIONS, TINTS } from './formations';
import { parseColor } from './color';
import { LineGL } from './gl';
import { loadMap, wireMap } from './maps';
import type { Buffers, Env, FigureName, Palette, Rect } from './types';

interface Anchor {
  el: HTMLElement;
  section: HTMLElement;
  name: FigureName;
  pal: Palette;
  /** телефон: свой холст внутри якоря, прокручивается вместе со страницей */
  canvas?: HTMLCanvasElement;
  g?: CanvasRenderingContext2D;
  on: boolean;
  /** насколько фигура собрана сейчас: догоняет прокрутку плавно */
  k: number;
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const makeBuffers = (N: number, M: number): Buffers => ({
  x: new Float32Array(N * M),
  y: new Float32Array(N * M),
  w: new Float32Array(N * M),
  a: new Float32Array(N),
});

/**
 * Поле линий. Каждая секция страницы держит «якорь» — прямоугольник с именем фигуры.
 * Пока секция на экране, линии рисуют её фигуру; на границе секций они перетекают в следующую.
 *
 * Компьютер: один холст на весь экран под содержимым.
 * Телефон: у каждого якоря свой холст, он едет вместе со страницей и не отстаёт от пальца.
 */
export class LineField {
  private anchors: Anchor[] = [];
  private N: number;
  private M: number;
  private dpr = 1;
  private vw = 0;
  private vh = 0;
  private A!: Buffers;
  private B!: Buffers;
  private C!: Buffers;
  private env: Env;
  private raf = 0;
  private t0 = performance.now();
  private last = 0;
  private active = 0;
  private avg = 16;
  private frames = 0;
  private quality = 0;
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private px = -9999;
  private py = -9999;
  private pk = 0;
  private pkTarget = 0;
  private preview: FigureName | null = null;
  private previewFrom: FigureName | null = null;
  private previewK = 0;
  private cleared = false;
  private ready = false;
  private waveT: { s: Float32Array; c: Float32Array };

  /** Вернёт null, если видеокарты нет или она слишком слабая. */
  static create(page: HTMLCanvasElement, phone: boolean): LineField | null {
    const canvas = phone ? document.createElement('canvas') : page;
    const gl = LineGL.create(canvas, phone);
    return gl ? new LineField(gl, phone) : null;
  }

  private constructor(
    private gl: LineGL,
    private phone: boolean,
  ) {
    this.N = phone ? 96 : 120;
    this.M = phone ? 132 : 200;
    this.env = { N: this.N, M: this.M, t: 0, vw: 0, vh: 0, dark: false };
    this.waveT = { s: new Float32Array(0), c: new Float32Array(0) };
    this.alloc();
  }

  /** false — рисовать не получилось, нужна запасная картинка. */
  async start(onLost: () => void): Promise<boolean> {
    this.collect();
    if (!this.anchors.length) return true;
    this.gl.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.ready = false;
      cancelAnimationFrame(this.raf);
      this.raf = -1;
      this.anchors.forEach((a) => a.canvas?.remove());
      onLost();
    });

    const names = new Set(this.anchors.map((a) => a.name));
    const base = document.documentElement.dataset.base ?? '/';
    const jobs: Promise<unknown>[] = [];
    if (names.has('portrait')) jobs.push(loadMap(`${base}lines/portrait.png`, true).then((m) => (this.env.portrait = m)));
    if (names.has('globe') || names.has('portrait')) jobs.push(loadMap(`${base}lines/land.png`).then((m) => (this.env.land = m)));
    if (names.has('wire') || names.has('portrait')) this.env.wire = wireMap();
    const [ok] = await Promise.all([this.gl.ready, Promise.allSettled(jobs)]);
    if (!ok) return false;

    if (this.phone) this.windows();
    this.resize();
    this.listen();
    this.ready = true;
    this.kick();
    return true;
  }

  private listen() {
    addEventListener('resize', () => this.resize(), { passive: true });
    addEventListener(
      'scroll',
      () => {
        this.active = performance.now();
        this.kick();
      },
      { passive: true },
    );
    document.addEventListener('visibilitychange', () => this.kick());
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.still = e.matches;
      this.kick();
    });
    const at = (x: number, y: number) => {
      this.px = x;
      this.py = y;
      this.pkTarget = 1;
      this.active = performance.now();
      this.kick();
    };
    if (this.phone) {
      // палец раздвигает линии и во время прокрутки
      const touch = (e: TouchEvent) => e.touches[0] && at(e.touches[0].clientX, e.touches[0].clientY);
      const off = () => (this.pkTarget = 0);
      addEventListener('touchstart', touch, { passive: true });
      addEventListener('touchmove', touch, { passive: true });
      addEventListener('touchend', off, { passive: true });
      addEventListener('touchcancel', off, { passive: true });
    }
    if (matchMedia('(hover: hover)').matches) {
      addEventListener('pointermove', (e) => e.pointerType === 'mouse' && at(e.clientX, e.clientY), { passive: true });
      document.documentElement.addEventListener('pointerleave', () => (this.pkTarget = 0));
    }
    const recolor = () => {
      this.readPalettes();
      this.kick();
    };
    new MutationObserver(recolor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);
  }

  /** Телефон: холсты внутри якорей; рисуются только те, что на экране. */
  private windows() {
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) {
          const a = this.anchors.find((x) => x.el === e.target);
          if (a) a.on = e.isIntersecting;
        }
        this.kick();
      },
      { rootMargin: '80px 0px' },
    );
    for (const a of this.anchors) {
      a.canvas = document.createElement('canvas');
      a.canvas.setAttribute('aria-hidden', 'true');
      a.g = a.canvas.getContext('2d')!;
      a.el.prepend(a.canvas);
      io.observe(a.el);
    }
  }

  /** Показать другую фигуру на месте первой (наведение на список проектов). */
  show(name: FigureName | null) {
    if (name === this.preview) return;
    this.previewFrom = this.preview;
    this.preview = name;
    this.kick();
  }

  private alloc() {
    this.A = makeBuffers(this.N, this.M);
    this.B = makeBuffers(this.N, this.M);
    this.C = makeBuffers(this.N, this.M);
    this.env.N = this.N;
    this.env.M = this.M;
    this.waveT = { s: new Float32Array(this.M), c: new Float32Array(this.M) };
    for (let j = 0; j < this.M; j++) {
      const v = (j / (this.M - 1)) * 14;
      this.waveT.s[j] = Math.sin(v);
      this.waveT.c[j] = Math.cos(v);
    }
  }

  private collect() {
    this.anchors = [...document.querySelectorAll<HTMLElement>('[data-figure]')].map((el) => ({
      el,
      section: el.closest<HTMLElement>('[data-scene]') ?? el,
      name: el.dataset.figure as FigureName,
      pal: { line: [12, 19, 16], accent: [12, 19, 16], alpha: 1 },
      on: false,
      k: 0,
    }));
    this.readPalettes();
  }

  private readPalettes() {
    for (const a of this.anchors) {
      const cs = getComputedStyle(a.el);
      a.pal.line = parseColor(cs.getPropertyValue('--figure-line'), [12, 19, 16]);
      a.pal.accent = parseColor(cs.getPropertyValue('--figure-accent'), a.pal.line);
      a.pal.alpha = parseFloat(cs.getPropertyValue('--figure-alpha')) || 1;
      if (a.name === 'portrait') this.env.dark = a.pal.line[0] + a.pal.line[1] + a.pal.line[2] > 384;
    }
  }

  private resize() {
    const vw = document.documentElement.clientWidth;
    // на телефоне панели браузера меняют высоту при прокрутке, это не повод пересчитывать
    const vh = this.phone && vw === this.vw ? this.vh : innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, (this.phone ? [2, 1.5, 1.5] : [1.5, 1.25, 1])[this.quality]);
    if (vw === this.vw && vh === this.vh && dpr === this.dpr) return;
    this.vw = vw;
    this.vh = vh;
    this.dpr = dpr;
    if (!this.phone) {
      const c = this.gl.canvas;
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
      c.style.width = `${vw}px`;
      c.style.height = `${vh}px`;
    }
    this.env.vw = vw;
    this.env.vh = vh;
    this.kick();
  }

  private kick() {
    if (!this.raf && this.ready) this.raf = requestAnimationFrame(this.frame);
  }

  private rectOf(a: Anchor): Rect {
    const r = a.el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (document.hidden || !this.ready) return;
    // на быстрых экранах в покое хватает 60–72 кадров, слабому телефону — 30
    const gap = this.phone && this.quality === 2 ? 30 : now - this.active > 600 ? 13 : 0;
    if (this.last && now - this.last < gap) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    const dt = this.last ? now - this.last : 16;
    this.last = now;
    this.env.t = this.still ? 6 : (now - this.t0) / 1000 + 6;
    this.pk += (this.pkTarget - this.pk) * Math.min(1, dt / 130);
    const drew = this.phone ? this.drawWindows(dt) : this.drawPage(dt);
    if (drew && !document.documentElement.classList.contains('lines-ready')) document.documentElement.classList.add('lines-ready');
    if (drew && !this.still) {
      this.watch(dt);
      this.kick();
    } else if (!drew) {
      this.last = 0;
    }
  };

  /** Если кадры стабильно долгие, снижаем плотность пикселей, затем частоту и число точек. */
  private watch(dt: number) {
    if (dt > 120) return;
    this.avg += (dt - this.avg) * 0.04;
    this.frames++;
    if (this.frames > 70 && this.avg > 25 && this.quality < 2) {
      this.quality++;
      this.frames = 0;
      this.avg = 16;
      if (this.quality === 2) {
        this.M = Math.round(this.M * 0.7);
        this.alloc();
      }
      this.resize();
    }
  }

  /* ------------------------------------------------------------ компьютер */

  private clear() {
    if (this.cleared) return;
    this.gl.clear();
    this.cleared = true;
  }

  /** Какая секция сейчас главная (k) и насколько началась следующая (e). */
  private where(): [number, number] {
    const { anchors, vh } = this;
    let k = 0;
    let e = 0;
    for (let i = 0; i < anchors.length - 1; i++) {
      const top = anchors[i + 1].section.getBoundingClientRect().top;
      // пока страница не прокручена, переход не начинается, даже если экран выше первой секции
      const start = Math.min(vh * 0.92, top + scrollY);
      const p = clamp((start - top) / (vh * 0.62));
      if (p >= 1) k = i + 1;
      else {
        if (p > 0 && k === i) e = p;
        break;
      }
    }
    if (this.still) e = e > 0.5 ? 1 : 0;
    return e >= 1 ? [Math.min(k + 1, anchors.length - 1), 0] : [k, e];
  }

  private drawPage(dt: number): boolean {
    const { anchors, vh } = this;
    const [k, e] = this.where();
    const a = anchors[k];
    const ra = this.rectOf(a);
    const b = e > 0 ? anchors[k + 1] : null;
    const rb = b ? this.rectOf(b) : ra;

    // предпросмотр на первом экране
    const want = k === 0 && this.preview && this.preview !== a.name ? 1 : 0;
    const speed = this.still ? 1 : clamp(dt / 620);
    this.previewK += clamp(want - this.previewK, -speed, speed);
    const shown = this.preview ?? this.previewFrom;

    const offA = ra.y > vh + 60 || ra.y + ra.h < -60;
    if (!b && offA) {
      this.clear();
      return false;
    }
    if (b && offA) {
      // прошлая фигура далеко: линии не летят через весь текст, а собираются на месте новой
      this.gather(b.name, rb, e, 70);
      this.tint(b, null, 0, null);
    } else {
      FORMATIONS[a.name](this.env, ra, this.A);
      if (k === 0 && shown && shown !== a.name && this.previewK > 0.001) {
        FORMATIONS[shown](this.env, this.previewRect(shown, ra), this.C);
        this.mix(this.A, this.C, smoother(this.previewK), 0.3);
      }
      if (b) {
        FORMATIONS[b.name](this.env, rb, this.B);
        this.mix(this.A, this.B, e, 0.45);
      }
      this.tint(a, b, e, shown && k === 0 ? shown : null);
    }
    this.push(150);
    this.gl.load(this.A, this.N, this.M);
    this.gl.draw(this.N, this.M, this.gl.canvas.width, this.gl.canvas.height, this.dpr);
    this.cleared = false;
    return true;
  }

  /** Волны и глобус на первом экране лучше смотрятся в своём размере. */
  private previewRect(name: FigureName, r: Rect): Rect {
    if (name === 'waves') return { x: r.x - r.w * 0.18, y: r.y + r.h * 0.08, w: r.w * 1.3, h: r.h * 0.86 };
    if (name === 'steps') return { x: r.x - r.w * 0.02, y: r.y - r.h * 0.04, w: r.w * 0.98, h: r.h };
    if (name === 'wire') return { x: r.x - r.w * 0.1, y: r.y + r.h * 0.12, w: r.w * 1.12, h: r.h * 0.74 };
    if (name === 'contours') return { x: r.x + r.w * 0.02, y: r.y + r.h * 0.02, w: r.w * 0.94, h: r.h * 0.94 };
    return r;
  }

  /* --------------------------------------------------------------- телефон */

  /** Насколько собрана фигура: начинает, едва показавшись снизу, готова к середине экрана. */
  private progress(r: Rect): number {
    return clamp((this.vh * 1.02 - r.y) / (this.vh * 0.42));
  }

  private drawWindows(dt: number): boolean {
    const { anchors } = this;
    let any = false;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      if (!a.on) continue;
      const r = this.rectOf(a);
      if (!r.w || !r.h || r.y > this.vh + 90 || r.y + r.h < -90) continue;
      any = true;
      const b = anchors[i + 1];
      if (a.name === 'portrait' && b) {
        // портрет при прокрутке расплетается в линии следующей фигуры
        const top = r.y + scrollY;
        const e = this.still ? 0 : clamp((top - r.y - 24) / (r.h * 1.25)) * 0.92;
        FORMATIONS[a.name](this.env, r, this.A);
        if (e > 0) {
          FORMATIONS[b.name](this.env, { x: r.x, y: r.y + r.h * 1.1, w: r.w, h: r.h * 0.8 }, this.B);
          this.mix(this.A, this.B, e, 0.6);
        }
        if (!this.still) this.ripple(r.h);
        this.tint(a, null, 0, null);
      } else {
        const p = this.still ? 1 : this.progress(r);
        a.k = this.still ? 1 : a.k + (p - a.k) * Math.min(1, dt / 170);
        if (Math.abs(p - a.k) < 0.003) a.k = p;
        this.gather(a.name, r, a.k, 46, true);
        this.tint(a, null, 0, null);
      }
      this.push(110);
      this.gl.load(this.A, this.N, this.M);
      this.copy(a, r);
    }
    return any;
  }

  /** Раз в несколько секунд по портрету сверху вниз проходит волна. */
  private ripple(h: number) {
    const { N, M } = this;
    const { s, c } = this.waveT;
    const at = (this.env.t - 6) % 6.5;
    if (at > 2.8) return;
    const pos = (at / 2.8) * 1.4 - 0.2;
    const ps = Math.sin(this.env.t * 2.4);
    const pc = Math.cos(this.env.t * 2.4);
    for (let i = 0; i < N; i++) {
      const d = (i / (N - 1) - pos) / 0.1;
      const g = Math.exp(-d * d);
      if (g < 0.02) continue;
      const amp = g * h * 0.017;
      const row = i * M;
      for (let j = 0; j < M; j++) this.A.y[row + j] += (s[j] * pc + c[j] * ps) * amp;
    }
  }

  private copy(a: Anchor, r: Rect) {
    const W = Math.round(r.w * this.dpr);
    const H = Math.round(r.h * this.dpr);
    const c = a.canvas!;
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const src = this.gl.canvas;
    if (src.width < W || src.height < H) {
      src.width = Math.max(src.width, W);
      src.height = Math.max(src.height, H);
    }
    this.gl.draw(this.N, this.M, W, H, this.dpr, r.x, r.y);
    const g = a.g!;
    g.globalCompositeOperation = 'copy';
    g.drawImage(src, 0, src.height - H, W, H, 0, 0, W, H);
  }

  /* ----------------------------------------------------------------- общее */

  /** Фигура проявляется линия за линией, чуть сдвигаясь с боков. */
  private gather(name: FigureName, r: Rect, e: number, far: number, mixed = false) {
    const { N, M } = this;
    FORMATIONS[name](this.env, r, this.A);
    if (e >= 1) return;
    for (let i = 0; i < N; i++) {
      // вперемешку: видна любая часть фигуры, даже если на экране только её край
      const turn = mixed ? ((i * 37) % N) / N : i / (N - 1);
      const q = smoother(clamp(e * 1.5 - 0.5 * turn));
      if (q === 1) continue;
      const row = i * M;
      const shift = (1 - q) * far * (i % 2 ? 1 : -1);
      for (let j = 0; j < M; j++) {
        this.A.x[row + j] += shift;
        this.A.w[row + j] *= q;
      }
      this.A.a[i] *= q;
    }
  }

  /** a ← смесь a и b; линии уходят одна за другой. */
  private mix(a: Buffers, b: Buffers, e: number, stagger: number) {
    const { N, M } = this;
    const { s, c } = this.waveT;
    const t = this.env.t;
    for (let i = 0; i < N; i++) {
      const q = smoother(clamp(e * (1 + stagger) - stagger * (i / (N - 1))));
      if (q === 0) continue;
      const row = i * M;
      const bend = Math.sin(Math.PI * q) * 16;
      const ps = Math.sin(i * 0.4 + t) * bend;
      const pc = Math.cos(i * 0.4 + t) * bend;
      for (let j = 0; j < M; j++) {
        const k = row + j;
        const wob = s[j] * pc + c[j] * ps;
        a.x[k] += (b.x[k] - a.x[k]) * q + wob * 0.4;
        a.y[k] += (b.y[k] - a.y[k]) * q + wob;
        a.w[k] += (b.w[k] - a.w[k]) * q;
      }
      a.a[i] += (b.a[i] - a.a[i]) * q;
    }
  }

  /** Линии расступаются вокруг указателя или пальца. */
  private push(radius: number) {
    const force = this.pk * 13;
    if (force < 0.2) return;
    const { x, y } = this.A;
    const r2 = radius * radius;
    const n = this.N * this.M;
    for (let k = 0; k < n; k++) {
      const dy = y[k] - this.py;
      if (dy > radius || dy < -radius) continue;
      const dx = x[k] - this.px;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const f = 1 - d2 / r2;
      const g = (f * f * force) / (Math.sqrt(d2) + 1);
      x[k] += dx * g;
      y[k] += dy * g;
    }
  }

  /** Цвета линий кадра: свой оттенок фигуры, смесь на переходе. */
  private tint(a: Anchor, b: Anchor | null, e: number, prev: FigureName | null, sink = 0.6) {
    const { N } = this;
    const out = this.gl.colors;
    const dip = b ? 1 - sink * Math.sin(Math.PI * e) : 1;
    for (let i = 0; i < N; i++) {
      let [r, g, bl] = TINTS[a.name](i, N, a.pal);
      if (prev && prev !== a.name && this.previewK > 0.01) {
        const c = TINTS[prev](i, N, a.pal);
        r += (c[0] - r) * this.previewK;
        g += (c[1] - g) * this.previewK;
        bl += (c[2] - bl) * this.previewK;
      }
      let alpha = a.pal.alpha;
      if (b) {
        const c = TINTS[b.name](i, N, b.pal);
        r += (c[0] - r) * e;
        g += (c[1] - g) * e;
        bl += (c[2] - bl) * e;
        alpha += (b.pal.alpha - alpha) * e;
      }
      alpha *= this.A.a[i] * dip;
      const k = i * 4;
      out[k] = (r / 255) * alpha;
      out[k + 1] = (g / 255) * alpha;
      out[k + 2] = (bl / 255) * alpha;
      out[k + 3] = alpha;
    }
  }
}
