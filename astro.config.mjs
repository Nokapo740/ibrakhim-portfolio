// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Адрес сайта для canonical, sitemap и превью ссылок.
// На Vercel подставляется основной домен проекта, вручную можно задать через SITE_URL.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL ?? (vercel ? `https://${vercel}` : 'https://ibrakhim-nurym-portfolio.vercel.app');

export default defineConfig({
  site,
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ i18n: { defaultLocale: 'ru', locales: { ru: 'ru', en: 'en' } } })],
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
});
