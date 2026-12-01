import { LineField } from './lines/engine';
import type { FigureName } from './lines/types';

const root = document.documentElement;
root.classList.add('js');

/* ------------------------------------------------------------------- сцены */

const metaColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
let colorTimer = 0;
function paintChrome() {
  clearTimeout(colorTimer);
  colorTimer = window.setTimeout(() => {
    if (metaColor) metaColor.content = getComputedStyle(root).getPropertyValue('--bg').trim();
  }, 820);
}

const scenes = [...document.querySelectorAll<HTMLElement>('section[data-scene]')];
if (scenes.length) {
  const io = new IntersectionObserver(
    (list) => {
      for (const e of list) {
        if (!e.isIntersecting) continue;
        const name = (e.target as HTMLElement).dataset.scene!;
        if (root.dataset.scene !== name) {
          root.dataset.scene = name;
          paintChrome();
        }
      }
    },
    { rootMargin: '-46% 0px -54% 0px' },
  );
  scenes.forEach((s) => io.observe(s));
}
paintChrome();

/* -------------------------------------------------------------------- тема */

document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
  b.addEventListener('click', () => {
    const now = root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = now === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
    paintChrome();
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
if (links.length) {
  const spy = new IntersectionObserver(
    (list) => {
      for (const e of list) {
        const l = links.find((a) => a.hash === `#${(e.target as HTMLElement).id}`);
        if (l) l.toggleAttribute('aria-current', e.isIntersecting), e.isIntersecting && l.setAttribute('aria-current', 'true');
      }
    },
    { rootMargin: '-45% 0px -54% 0px' },
  );
  links.forEach((a) => {
    const t = document.getElementById(a.hash.slice(1));
    if (t) spy.observe(t);
  });
}

/* -------------------------------------------------------------- поле линий */

const canvas = document.getElementById('lines') as HTMLCanvasElement | null;
if (canvas) {
  const field = new LineField(canvas);
  void field.start();

  // список проектов на первом экране показывает их фигуры
  const items = document.querySelectorAll<HTMLElement>('[data-preview]');
  let off = 0;
  items.forEach((el) => {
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
