import type { FigureName } from './lines/types';

const root = document.documentElement;

/* ------------------------------------------------------------------- шапка */

const header = document.querySelector<HTMLElement>('.top');
const metaColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

/** Красится только шапка и панель браузера: у секций свой постоянный фон. */
function tint() {
  if (!header) return;
  if (metaColor) metaColor.content = getComputedStyle(header).getPropertyValue('--bg').trim();
}
const scenes = [...document.querySelectorAll<HTMLElement>('section[data-scene]')];
if (header && scenes.length) {
  const set = () => {
    const h = header.offsetHeight;
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) {
          if (!e.isIntersecting) continue;
          header.dataset.scene = (e.target as HTMLElement).dataset.scene!;
          tint();
        }
      },
      { rootMargin: `-${h}px 0px -${Math.max(0, innerHeight - h - 2)}px 0px` },
    );
    scenes.forEach((s) => io.observe(s));
    return io;
  };
  let io = set();
  let w = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === w) return;
    w = innerWidth;
    io.disconnect();
    io = set();
  });
}
tint();

/* на телефоне шапка прячется при прокрутке вниз и возвращается при прокрутке вверх */
if (header) {
  let last = scrollY;
  const phone = matchMedia('(max-width: 860px)');
  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      if (Math.abs(y - last) < 8) return;
      header.classList.toggle('is-hidden', phone.matches && y > last && y > 160);
      last = y;
    },
    { passive: true },
  );
}

/* -------------------------------------------------------------------- тема */

document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
  b.addEventListener('click', () => {
    const now = root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = now === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
    tint();
  }),
);

/* -------------------------------------------------------------------- меню */

const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
if (menu) {
  document.querySelector('[data-menu-open]')?.addEventListener('click', () => menu.showModal());
  menu.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', () => menu.close()));
}

/* ------------------------------------------------- где мы сейчас в навигации */

const links = [...document.querySelectorAll<HTMLAnchorElement>('.top__nav a[href^="#"]')];
if (links.length && matchMedia('(min-width: 861px)').matches) {
  const spy = new IntersectionObserver(
    (list) => {
      for (const e of list) {
        const l = links.find((a) => a.hash === `#${(e.target as HTMLElement).id}`);
        if (!l) continue;
        if (e.isIntersecting) l.setAttribute('aria-current', 'true');
        else l.removeAttribute('aria-current');
      }
    },
    { rootMargin: '-45% 0px -54% 0px' },
  );
  links.forEach((a) => {
    const t = document.getElementById(a.hash.slice(1));
    if (t) spy.observe(t);
  });
}

/* ------------------------------------------------------------------- линии */

const canvas = document.getElementById('lines') as HTMLCanvasElement | null;
const base = root.dataset.base ?? '/';
const phone = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** Без видеокарты и при просьбе «меньше движения» фигуры рисуются один раз. */
async function still() {
  root.classList.add('lite');
  root.classList.remove('lines-ready');
  (await import('./lines/static')).mountStatic(base);
}

async function lines() {
  if (!canvas || calm) return still();
  if (phone) root.classList.add('lite');
  const { LineField } = await import('./lines/field');
  const field = LineField.create(canvas, phone);
  if (!field || !(await field.start(() => void still()))) return still();
  if (phone) return;
  // список проектов на первом экране показывает их фигуры
  let off = 0;
  document.querySelectorAll<HTMLElement>('[data-preview]').forEach((el) => {
    const on = () => {
      clearTimeout(off);
      field.show(el.dataset.preview as FigureName);
    };
    const out = () => {
      clearTimeout(off);
      off = window.setTimeout(() => field.show(null), 140);
    };
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on());
    el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && out());
    el.addEventListener('focus', on);
    el.addEventListener('blur', out);
  });
}
// сначала страница, потом рисунок
const idle = (window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
if (idle) idle(() => void lines(), { timeout: 800 });
else setTimeout(() => void lines(), 120);
