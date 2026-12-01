export type Lang = 'ru' | 'en';
export type Txt = { ru: string; en: string };

export const LANGS: Lang[] = ['ru', 'en'];

/** Текст на нужном языке. */
export const tx = (t: Txt | string, lang: Lang): string => (typeof t === 'string' ? t : t[lang]);

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Адрес страницы с учётом языка и базового пути. */
export const url = (path: string, lang: Lang): string => {
  const [pathname, hash] = path.split('#');
  const p = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const full = `${BASE}${lang === 'en' ? '/en' : ''}${p === '/' ? '' : p}` || '/';
  return hash ? `${full}${full.endsWith('/') ? '' : '/'}#${hash}` : full;
};

/** Адрес файла из public. */
export const asset = (path: string): string => `${BASE}/${path.replace(/^\//, '')}`;
