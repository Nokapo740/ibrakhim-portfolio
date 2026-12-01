/** Демонстрация окна переводчика: фраза печатается, переводится и «звучит». */

interface Step {
  from: string;
  to: string;
  src: string;
  dst: string;
  ms: [number, number, number];
  clone: boolean;
}

const HUE: Record<string, string> = { RU: '#ff7a66', EN: '#f5c24b', KK: '#46c9ee' };

export function mountLive(root: HTMLElement) {
  const script: Step[] = JSON.parse(root.dataset.script!);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const srcEl = $('[data-src]');
  const dstEl = $('[data-dst]');
  const fromTag = $('[data-from-tag]');
  const toTag = $('[data-to-tag]');
  const voice = $('[data-voice]');
  const total = $('[data-total]');
  const segs = [0, 1, 2].map((i) => $(`[data-seg="${i}"]`));
  const nums = [0, 1, 2].map((i) => $(`[data-ms${i}]`));
  const dirs = [...root.querySelectorAll<HTMLButtonElement>('[data-dir]')];
  const vuIn = $('[data-vu="in"]') as unknown as HTMLCanvasElement;
  const vuOut = $('[data-vu="out"]') as unknown as HTMLCanvasElement;
  const heard = fromTag.textContent!.split('·')[0].trim();
  const says = toTag.textContent!.split('·')[0].trim();

  let run = 0;
  let inLevel = 0;
  let outLevel = 0;
  let hueIn = HUE.RU;
  let hueOut = HUE.EN;
  let visible = false;

  const wait = (ms: number, id: number) =>
    new Promise<void>((ok, no) =>
      setTimeout(() => {
        if (id === run) ok();
        else no(new Error('stale'));
      }, ms),
    );

  /** Слова появляются по одному, место под строку не прыгает. */
  async function type(el: HTMLElement, text: string, per: number, id: number) {
    const words = text.split(' ');
    el.replaceChildren(
      ...words.flatMap((w, i) => {
        const s = document.createElement('span');
        s.textContent = w;
        s.style.opacity = '0';
        return i < words.length - 1 ? [s, document.createTextNode(' ')] : [s];
      }),
    );
    for (const s of el.querySelectorAll<HTMLElement>('span')) {
      s.style.opacity = '1';
      await wait(per + s.textContent!.length * 14, id);
    }
  }

  function head(i: number) {
    const s = script[i];
    dirs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    fromTag.textContent = `${heard} · ${s.from}`;
    toTag.textContent = `${says} · ${s.to}`;
    voice.textContent = s.clone ? root.dataset.clone! : root.dataset.std!;
    hueIn = HUE[s.from];
    hueOut = HUE[s.to];
    nums.forEach((n, k) => (n.textContent = String(s.ms[k])));
    total.textContent = String(s.ms.reduce((a, b) => a + b, 0));
  }

  function bars(ms: number[], on: boolean, animate = true) {
    const span = 2500; // шкала: целевая задержка проекта
    segs.forEach((s, k) => {
      s.style.transitionDuration = on && animate ? `${ms[k]}ms` : '0ms';
      s.style.transitionDelay = on && animate ? `${ms.slice(0, k).reduce((a, b) => a + b, 0)}ms` : '0ms';
      s.style.width = on ? `${(ms[k] / span) * 100}%` : '0';
    });
  }

  function staticShow(i: number) {
    const s = script[i];
    head(i);
    srcEl.textContent = s.src;
    dstEl.textContent = s.dst;
    bars(s.ms, true, false);
  }

  async function play(i: number) {
    const id = ++run;
    if (still) {
      staticShow(i);
      inLevel = outLevel = 0.8;
      paint(0);
      return;
    }
    try {
      for (let k = i; ; k = (k + 1) % script.length) {
        const s = script[k];
        head(k);
        bars(s.ms, false);
        dstEl.textContent = ' ';
        inLevel = 1;
        await type(srcEl, s.src, 90, id);
        inLevel = 0;
        bars(s.ms, true);
        await wait(
          s.ms.reduce((a, b) => a + b, 0),
          id,
        );
        outLevel = 1;
        await type(dstEl, s.dst, 120, id);
        await wait(500, id);
        outLevel = 0;
        await wait(1900, id);
      }
    } catch {
      /* выбрали другое направление */
    }
  }

  /* индикаторы звука */
  let li = 0;
  let lo = 0;
  function bar(c: HTMLCanvasElement, level: number, hue: string, t: number) {
    const g = c.getContext('2d')!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (!w || !h) return;
    if (c.width !== Math.round(w * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.strokeStyle = hue;
    g.lineWidth = 2;
    g.lineCap = 'round';
    const step = 6;
    const n = Math.floor(w / step);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const win = Math.sin(Math.PI * u);
      const v = Math.abs(Math.sin(t * 5.1 + i * 1.7) * Math.sin(t * 3.3 - i * 0.9) + 0.35 * Math.sin(t * 9 + i));
      const a = 1.5 + level * win * v * h * 0.4;
      g.globalAlpha = 0.35 + 0.65 * level;
      g.beginPath();
      g.moveTo(i * step + 3, h / 2 - a);
      g.lineTo(i * step + 3, h / 2 + a);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  function paint(now: number) {
    const t = now / 1000;
    li += (inLevel - li) * 0.12;
    lo += (outLevel - lo) * 0.12;
    bar(vuIn, still ? 0.8 : li, hueIn, still ? 2.2 : t);
    bar(vuOut, still ? 0.8 : lo, hueOut, still ? 3.1 : t);
    if (visible && !still && vuIn.clientWidth) requestAnimationFrame(paint);
  }

  dirs.forEach((b, i) => b.addEventListener('click', () => void play(i)));
  staticShow(0);

  new IntersectionObserver(
    ([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) {
        requestAnimationFrame(paint);
        void play(0);
      } else if (!visible && was) {
        run++;
        inLevel = outLevel = 0;
      }
    },
    { threshold: 0.25 },
  ).observe(root);
}
