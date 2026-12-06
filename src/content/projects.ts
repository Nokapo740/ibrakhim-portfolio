import type { Txt } from './i18n';
import type { FigureName } from '../scripts/lines/types';

export type Slug = 'geopro' | 'translator' | 'qadam' | 'global-friends';

export interface Project {
  slug: Slug;
  scene: string;
  figure: FigureName;
  title: string;
  /** подпись в списке на первом экране */
  kind: Txt;
  /** абзац на главной */
  summary: Txt;
  /** описание для поисковиков и превью */
  meta: Txt;
  facts: { k: 'year' | 'role' | 'format' | 'stack'; v: Txt }[];
  links: { label: Txt | string; href: string }[];
}

export const PROJECTS: Project[] = [
  {
    slug: 'geopro',
    scene: 'geopro',
    figure: 'contours',
    title: 'GeoPro',
    kind: { ru: 'Маркетплейс геодезистов', en: 'Marketplace for surveyors' },
    summary: {
      ru: 'Маркетплейс геодезистов и инженеров для Казахстана. Заказчик отмечает участок на карте и получает предложения с ценой и сроком. Мы спроектировали приложение для двух ролей, веб-платформу и админ-панель.',
      en: 'A marketplace of surveyors and engineers for Kazakhstan. The client marks a plot on the map and gets offers with a price and a date. We designed the app for two roles, the web platform and the admin panel.',
    },
    meta: {
      ru: 'GeoPro: UX/UI мобильного приложения, веб-платформы и админ-панели для маркетплейса геодезистов.',
      en: 'GeoPro: UX/UI of the mobile app, web platform and admin panel for a marketplace of surveyors.',
    },
    facts: [
      { k: 'year', v: { ru: '2026', en: '2026' } },
      { k: 'role', v: { ru: 'UX/UI-дизайн', en: 'UX/UI design' } },
      { k: 'format', v: { ru: 'Концепция MVP: приложение, веб, админ-панель', en: 'MVP concept: app, web, admin panel' } },
      { k: 'stack', v: { ru: 'Figma, токены, прототип', en: 'Figma, tokens, prototype' } },
    ],
    links: [],
  },
  {
    slug: 'translator',
    scene: 'translator',
    figure: 'waves',
    title: 'Realtime Translator',
    kind: { ru: 'Перевод речи вашим голосом', en: 'Speech translation in your voice' },
    summary: {
      ru: 'Вы говорите по-русски, а через одну-две секунды звучит английский или казахский. На русском и английском перевод произносит клон вашего голоса. Все модели открытые и работают на своём сервере.',
      en: 'You speak Russian, and one or two seconds later it sounds in English or Kazakh. In Russian and English the translation uses a clone of your voice. All models are open and run on our own server.',
    },
    meta: {
      ru: 'Realtime Translator: синхронный перевод речи между русским, английским и казахским с клоном голоса.',
      en: 'Realtime Translator: live speech translation between Russian, English and Kazakh with a voice clone.',
    },
    facts: [
      { k: 'year', v: { ru: '2026', en: '2026' } },
      { k: 'role', v: { ru: 'Командный проект', en: 'Team project' } },
      { k: 'format', v: { ru: 'Клиент для ноутбука и веб-интерфейс', en: 'Laptop client and web interface' } },
      { k: 'stack', v: { ru: 'Python, WebSocket, Next.js, Whisper, NLLB, XTTS', en: 'Python, WebSocket, Next.js, Whisper, NLLB, XTTS' } },
    ],
    links: [],
  },
  {
    slug: 'qadam',
    scene: 'qadam',
    figure: 'steps',
    title: 'Qadam',
    kind: { ru: 'Подбор специалиста ребёнку', en: 'Finding a specialist for a child' },
    summary: {
      ru: 'Сервис для родителей особенных детей. Четыре вопроса, и родитель видит подходящих специалистов с объяснением, почему именно они, а потом записывается на свободное время. «Қадам» по-казахски значит «шаг».',
      en: 'A service for parents of children with special needs. Four questions, and the parent sees matching specialists, the reasons behind each match and free time slots. “Qadam” means “step” in Kazakh.',
    },
    meta: {
      ru: 'Qadam: подбор логопеда, дефектолога и других специалистов для ребёнка за три минуты. Сайт, Telegram Mini App и приложение.',
      en: 'Qadam: finding a speech therapist or another specialist for a child in three minutes. Website, Telegram Mini App and app.',
    },
    facts: [
      { k: 'year', v: { ru: '2026, хакатон Mama Pro', en: '2026, Mama Pro hackathon' } },
      { k: 'role', v: { ru: 'Дизайн и разработка в команде Fearless', en: 'Design and development, team Fearless' } },
      { k: 'format', v: { ru: 'Сайт, Telegram Mini App, бот, приложение', en: 'Website, Telegram Mini App, bot, app' } },
      { k: 'stack', v: { ru: 'React, Next.js, Expo, Go, aiogram', en: 'React, Next.js, Expo, Go, aiogram' } },
    ],
    links: [],
  },
  {
    slug: 'global-friends',
    scene: 'gf',
    figure: 'globe',
    title: 'Global Friends',
    kind: { ru: 'Сайт визовой компании', en: 'Visa company website' },
    summary: {
      ru: 'Сайт визовой компании. Главная и пять страниц виз с ценами, маскот Паспортик, который отвечает на первые вопросы, и одна понятная кнопка: написать в WhatsApp.',
      en: 'A visa company website. A home page and five visa pages with prices, the Passport mascot that answers the first questions, and one clear button: write on WhatsApp.',
    },
    meta: {
      ru: 'Global Friends: сайт визовой компании на globalfriendskz.com. Дизайн и разработка.',
      en: 'Global Friends: visa company website at globalfriendskz.com. Design and development.',
    },
    facts: [
      { k: 'year', v: { ru: '2026, работает', en: '2026, live' } },
      { k: 'role', v: { ru: 'Дизайн и разработка', en: 'Design and development' } },
      { k: 'format', v: { ru: 'Сайт на шесть страниц', en: 'Six-page website' } },
      { k: 'stack', v: { ru: 'HTML, CSS, JavaScript, Vercel', en: 'HTML, CSS, JavaScript, Vercel' } },
    ],
    links: [{ label: 'globalfriendskz.com', href: 'https://www.globalfriendskz.com/' }],
  },
];

export const bySlug = (slug: Slug): Project => PROJECTS.find((p) => p.slug === slug)!;
