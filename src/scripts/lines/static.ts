import { FORMATIONS, TINTS } from './formations';
import { loadMap, wireMap } from './maps';
import { parseColor } from './color';
import type { Buffers, Env, FigureName, Palette } from './types';

/**
 * Телефоны и планшеты: фигура рисуется один раз на своём холсте и дальше прокручивается
 * вместе со страницей. Ни постоянной перерисовки, ни отставания от пальца.
 */
export function mountStatic(base: string) {
  const els = [...document.querySelectorAll<HTMLElement>('[data-figure]')].filter((e) => e.dataset.figure !== 'portrait');
  if (!els.length) return;
  const N = 90;
  const M = innerWidth < 700 ? 120 : 160;
  const o: Buffers = { x: new Float32Array(N * M), y: new Float32Array(N * M), w: new Float32Array(N * M), a: new Float32Array(N) };
  const env: Env = { N, M, t: 6, vw: 0, vh: 0, dark: false };
  let land: Promise<unknown> | null = null;
  const done = new Map<HTMLElement, number>();

  async function draw(el: HTMLElement) {
    const name = el.dataset.figure as FigureName;
    if (name === 'globe') await (land ??= loadMap(`${base}lines/land.png`).then((m) => (env.land = m)).catch(() => 0));
    if (name === 'wire') env.wire ??= wireMap();
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    done.set(el, w);
    let c = el.querySelector('canvas');
    if (!c) {
      c = document.createElement('canvas');
      c.setAttribute('aria-hidden', 'true');
      el.prepend(c);
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    env.vw = w;
    env.vh = h;
    FORMATIONS[name](env, { x: 0, y: 0, w, h }, o);
    const cs = getComputedStyle(el);
    const line = parseColor(cs.getPropertyValue('--figure-line'), [12, 19, 16]);
    const pal: Palette = { line, accent: parseColor(cs.getPropertyValue('--figure-accent'), line), alpha: parseFloat(cs.getPropertyValue('--figure-alpha')) || 1 };
    paint(c.getContext('2d')!, dpr, name, pal);
  }

  function paint(g: CanvasRenderingContext2D, dpr: number, name: FigureName, pal: Palette) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.lineJoin = 'round';
    const { x, y, w, a } = o;
    for (let i = 0; i < N; i++) {
      const row = i * M;
      let lo = 1e9;
      let hi = 0;
      for (let j = 0; j < M; j++) {
        const v = w[row + j];
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
      const alpha = pal.alpha * a[i];
      if (hi < 0.05 || alpha < 0.01) continue;
      const c = TINTS[name](i, N, pal);
      const style = `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
      g.beginPath();
      if (hi - lo < 0.14) {
        g.strokeStyle = style;
        g.lineWidth = lo + hi || 0.5;
        g.moveTo(x[row], y[row]);
        for (let j = 1; j < M; j++) g.lineTo(x[row + j], y[row + j]);
        g.stroke();
      } else {
        g.fillStyle = style;
        const side: number[] = [];
        for (let j = 0; j < M; j++) {
          const k = row + j;
          const p = j ? k - 1 : k;
          const n = j < M - 1 ? k + 1 : k;
          let nx = -(y[n] - y[p]);
          let ny = x[n] - x[p];
          const len = Math.hypot(nx, ny) || 1;
          nx = (nx / len) * w[k];
          ny = (ny / len) * w[k];
          if (j) g.lineTo(x[k] - nx, y[k] - ny);
          else g.moveTo(x[k] - nx, y[k] - ny);
          side.push(x[k] + nx, y[k] + ny);
        }
        for (let j = M - 1; j >= 0; j--) g.lineTo(side[j * 2], side[j * 2 + 1]);
        g.closePath();
        g.fill();
      }
    }
  }

  const io = new IntersectionObserver(
    (list) => {
      for (const e of list) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        void draw(e.target as HTMLElement);
      }
    },
    { rootMargin: '600px 0px' },
  );
  els.forEach((e) => io.observe(e));

  // поворот экрана меняет ширину; появление панелей браузера меняет только высоту, его не трогаем
  let t = 0;
  addEventListener(
    'resize',
    () => {
      clearTimeout(t);
      t = window.setTimeout(() => done.forEach((w, el) => el.clientWidth !== w && void draw(el)), 200);
    },
    { passive: true },
  );
  const redraw = () => done.forEach((_, el) => void draw(el));
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
}
