import { FORMATIONS, TINTS } from './formations';
import { parseColor } from './color';
import { loadMap, wireMap } from './maps';
import type { Buffers, Env, FigureName, Palette, Rect } from './types';

interface Anchor {
  el: HTMLElement;
  section: HTMLElement;
  name: FigureName;
  pal: Palette;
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
 * Поле линий на весь экран. Каждая секция страницы держит «якорь» — прямоугольник с именем фигуры.
 * Пока секция на экране, линии рисуют её фигуру; на границе секций они перетекают в следующую.
 */
export class LineField {
  private ctx: CanvasRenderingContext2D;
  private anchors: Anchor[] = [];
  private N = 120;
  private M = 200;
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
  private still: boolean;
  private px = -9999;
  private py = -9999;
  private pk = 0;
  private pkTarget = 0;
  private preview: FigureName | null = null;
  private previewFrom: FigureName | null = null;
  private previewK = 0;
  private cleared = false;
  private ready = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = innerWidth < 760;
    this.N = small ? 96 : 120;
    this.M = small ? 132 : 200;
    this.env = { N: this.N, M: this.M, t: 0, vw: 0, vh: 0, dark: false };
    this.alloc();
  }

  async start() {
    this.collect();
    if (!this.anchors.length) return;
    this.resize();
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
    if (matchMedia('(hover: hover)').matches) {
      addEventListener(
        'pointermove',
        (e) => {
          this.px = e.clientX;
          this.py = e.clientY;
          this.pkTarget = 1;
          this.active = performance.now();
          this.kick();
        },
        { passive: true },
      );
      document.documentElement.addEventListener('pointerleave', () => (this.pkTarget = 0));
    }
    new MutationObserver(() => {
      this.readPalettes();
      this.kick();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      this.readPalettes();
      this.kick();
    });

    const names = new Set(this.anchors.map((a) => a.name));
    const base = document.documentElement.dataset.base ?? '/';
    const jobs: Promise<unknown>[] = [];
    if (names.has('portrait'))
      jobs.push(loadMap(`${base}lines/portrait.png`, true).then((m) => (this.env.portrait = m)));
    if (names.has('globe') || names.has('portrait'))
      jobs.push(loadMap(`${base}lines/land.png`).then((m) => (this.env.land = m)));
    if (names.has('wire') || names.has('portrait')) this.env.wire = wireMap();
    await Promise.allSettled(jobs);
    this.ready = true;
    document.documentElement.classList.add('lines-ready');
    this.kick();
  }

  /** Показать другую фигуру на месте первой (наведение на список проектов). */
  show(name: FigureName | null) {
    if (name === this.preview) return;
    this.previewFrom = this.preview;
    this.preview = name;
    if (name && !this.previewFrom) this.previewK = Math.max(this.previewK, 0);
    this.kick();
  }

  private alloc() {
    this.A = makeBuffers(this.N, this.M);
    this.B = makeBuffers(this.N, this.M);
    this.C = makeBuffers(this.N, this.M);
    this.env.N = this.N;
    this.env.M = this.M;
  }

  private collect() {
    this.anchors = [...document.querySelectorAll<HTMLElement>('[data-figure]')].map((el) => ({
      el,
      section: el.closest<HTMLElement>('[data-scene]') ?? el,
      name: el.dataset.figure as FigureName,
      pal: { line: [12, 19, 16], accent: [12, 19, 16], alpha: 1 },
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
    if (this.vw === document.documentElement.clientWidth && this.vh === innerHeight && this.canvas.width) {
      const same = Math.min(devicePixelRatio || 1, [1.5, 1.25, 1][this.quality]) === this.dpr;
      if (same) return;
    }
    this.vw = document.documentElement.clientWidth;
    this.vh = innerHeight;
    const cap = [1.5, 1.25, 1][this.quality];
    this.dpr = Math.min(devicePixelRatio || 1, cap);
    this.canvas.width = Math.round(this.vw * this.dpr);
    this.canvas.height = Math.round(this.vh * this.dpr);
    this.canvas.style.width = `${this.vw}px`;
    this.canvas.style.height = `${this.vh}px`;
    this.env.vw = this.vw;
    this.env.vh = this.vh;
    this.kick();
  }

  private kick() {
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  private rectOf(a: Anchor): Rect {
    const r = a.el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  private frame = (now: number) => {
    this.raf = 0;
    if (document.hidden) return;
    // в покое хватает 24 кадров: рисунок дышит, а ноутбук не греется
    if (now - this.active > 500 && this.previewK === 0 && !this.preview && this.last && now - this.last < 40) {
      this.kick();
      return;
    }
    const dt = this.last ? now - this.last : 16;
    this.last = now;
    this.env.t = this.still ? 6 : (now - this.t0) / 1000 + 6;
    const drew = this.draw(dt);
    if (this.ready && drew && !this.still) {
      this.watch(dt);
      this.kick();
    } else if (!drew) {
      this.last = 0;
    }
  };

  /** Если кадры стабильно долгие, снижаем плотность пикселей, затем число точек. */
  private watch(dt: number) {
    if (dt > 120 || performance.now() - this.active > 400) return;
    this.avg += (dt - this.avg) * 0.04;
    this.frames++;
    if (this.frames > 90 && this.avg > 25 && this.quality < 2) {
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

  private clear() {
    if (this.cleared) return;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.cleared = true;
  }

  private draw(dt: number): boolean {
    const { anchors, vh } = this;
    if (!this.ready) return false;

    // какая секция сейчас главная и насколько началась следующая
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
    if (e >= 1) {
      k = Math.min(k + 1, anchors.length - 1);
      e = 0;
    }

    const a = anchors[k];
    const ra = this.rectOf(a);
    const b = e > 0 ? anchors[k + 1] : null;
    const rb = b ? this.rectOf(b) : ra;

    // предпросмотр на первом экране
    const want = k === 0 && this.preview && this.preview !== a.name ? 1 : 0;
    const speed = this.still ? 1 : clamp(dt / 620);
    this.previewK += clamp(want - this.previewK, -speed, speed);
    const shown = this.preview ?? this.previewFrom;
    this.pk += (this.pkTarget - this.pk) * 0.12;

    const offA = ra.y > vh + 60 || ra.y + ra.h < -60;
    if (!b && offA) {
      this.clear();
      return false;
    }

    if (b && offA) {
      // прошлая фигура далеко: линии не летят через весь текст, а собираются на месте новой
      this.gather(b.name, rb, e);
      this.paint(b, null, 0, b.name, null);
      return true;
    }

    FORMATIONS[a.name](this.env, ra, this.A);
    let srcName: FigureName = a.name;
    if (k === 0 && shown && shown !== a.name && this.previewK > 0.001) {
      FORMATIONS[shown](this.env, this.previewRect(shown, ra), this.C);
      this.mix(this.A, this.C, smoother(this.previewK), 0.3);
      srcName = a.name;
    }
    if (b) {
      FORMATIONS[b.name](this.env, rb, this.B);
      this.mix(this.A, this.B, e, 0.45);
    }
    this.paint(a, b, e, srcName, shown && k === 0 ? shown : null);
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

  /** Фигура проявляется линия за линией, чуть сдвигаясь с боков. */
  private gather(name: FigureName, r: Rect, e: number) {
    const { N, M } = this;
    FORMATIONS[name](this.env, r, this.A);
    for (let i = 0; i < N; i++) {
      const q = smoother(clamp(e * 1.5 - 0.5 * (i / (N - 1))));
      if (q === 1) continue;
      const row = i * M;
      const shift = (1 - q) * 70 * (i % 2 ? 1 : -1);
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
    const t = this.env.t;
    for (let i = 0; i < N; i++) {
      const q = smoother(clamp(e * (1 + stagger) - stagger * (i / (N - 1))));
      if (q === 0) continue;
      const row = i * M;
      const bend = Math.sin(Math.PI * q) * 16;
      for (let j = 0; j < M; j++) {
        const k = row + j;
        const wob = bend ? Math.sin(j * 0.07 + i * 0.4 + t) * bend : 0;
        a.x[k] += (b.x[k] - a.x[k]) * q + wob * 0.4;
        a.y[k] += (b.y[k] - a.y[k]) * q + wob;
        a.w[k] += (b.w[k] - a.w[k]) * q;
      }
      a.a[i] += (b.a[i] - a.a[i]) * q;
    }
  }

  private paint(a: Anchor, b: Anchor | null, e: number, name: FigureName, prev: FigureName | null) {
    const { ctx, N, M, dpr, vw, vh } = this;
    const { x, y, w, a: al } = this.A;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineJoin = 'round';
    this.cleared = false;

    const pr = 150;
    const pr2 = pr * pr;
    const push = this.pk * 13;
    const dip = b ? 1 - 0.6 * Math.sin(Math.PI * e) : 1;

    for (let i = 0; i < N; i++) {
      const row = i * M;
      let lo = 1e9;
      let hi = 0;
      let minY = 1e9;
      let maxY = -1e9;
      for (let j = 0; j < M; j++) {
        const k = row + j;
        const ww = w[k];
        if (ww < lo) lo = ww;
        if (ww > hi) hi = ww;
        if (push > 0.2) {
          const dx = x[k] - this.px;
          const dy = y[k] - this.py;
          const d2 = dx * dx + dy * dy;
          if (d2 < pr2) {
            const f = 1 - d2 / pr2;
            const g = (f * f * push) / (Math.sqrt(d2) + 1);
            x[k] += dx * g;
            y[k] += dy * g;
          }
        }
        if (y[k] < minY) minY = y[k];
        if (y[k] > maxY) maxY = y[k];
      }
      if (hi < 0.05 || maxY < -10 || minY > vh + 10) continue;

      let c = TINTS[name](i, N, a.pal);
      if (prev && prev !== name && this.previewK > 0.01) {
        const c2 = TINTS[prev](i, N, a.pal);
        const q = prev === 'waves' ? this.previewK : this.previewK;
        c = [c[0] + (c2[0] - c[0]) * q, c[1] + (c2[1] - c[1]) * q, c[2] + (c2[2] - c[2]) * q];
      }
      let alpha = a.pal.alpha;
      if (b) {
        const c2 = TINTS[b.name](i, N, b.pal);
        c = [c[0] + (c2[0] - c[0]) * e, c[1] + (c2[1] - c[1]) * e, c[2] + (c2[2] - c[2]) * e];
        alpha += (b.pal.alpha - alpha) * e;
      }
      alpha *= al[i] * dip;
      if (alpha < 0.01) continue;
      const style = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha.toFixed(3)})`;

      ctx.beginPath();
      if (hi - lo < 0.14) {
        ctx.strokeStyle = style;
        ctx.lineWidth = (lo + hi) || 0.5;
        ctx.moveTo(x[row], y[row]);
        for (let j = 1; j < M; j++) ctx.lineTo(x[row + j], y[row + j]);
        ctx.stroke();
      } else {
        // лента переменной толщины: вперёд по одному краю, назад по другому
        ctx.fillStyle = style;
        for (let j = 0; j < M; j++) {
          const k = row + j;
          const p = j > 0 ? k - 1 : k;
          const n = j < M - 1 ? k + 1 : k;
          let nx = -(y[n] - y[p]);
          let ny = x[n] - x[p];
          const len = Math.sqrt(nx * nx + ny * ny) || 1;
          nx /= len;
          ny /= len;
          this.nx[j] = nx;
          this.ny[j] = ny;
          const X = x[k] - nx * w[k];
          const Y = y[k] - ny * w[k];
          if (j) ctx.lineTo(X, Y);
          else ctx.moveTo(X, Y);
        }
        for (let j = M - 1; j >= 0; j--) {
          const k = row + j;
          ctx.lineTo(x[k] + this.nx[j] * w[k], y[k] + this.ny[j] * w[k]);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
    void vw;
  }

  private nx = new Float32Array(400);
  private ny = new Float32Array(400);
}
