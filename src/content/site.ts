import type { Txt } from './i18n';

/** Название, контакты и город студии. Меняются здесь, обновляются на всех страницах. */
export const PERSON = {
  name: { ru: 'BIZCORE', en: 'BIZCORE' } as Txt,
  role: { ru: 'студия дизайна и разработки', en: 'design and development studio' } as Txt,
  city: { ru: 'Алматы', en: 'Almaty' } as Txt,
  /** Сюда ведут все кнопки связи и заявка с сайта. */
  whatsapp: 'https://wa.me/77788330311',
  /** Пустая ссылка: строки Instagram нет. */
  instagram: { label: '', href: '' },
  /** Имя в Telegram без @. Пустая строка: кнопки нет. */
  telegram: '',
};

export const UI = {
  skip: { ru: 'Перейти к содержанию', en: 'Skip to content' },
  nav: {
    work: { ru: 'Проекты', en: 'Projects' },
    sites: { ru: 'Сайты', en: 'Websites' },
    about: { ru: 'О студии', en: 'Studio' },
    contact: { ru: 'Контакты', en: 'Contact' },
    menu: { ru: 'Меню', en: 'Menu' },
    close: { ru: 'Закрыть', en: 'Close' },
    theme: { ru: 'Переключить светлую и тёмную тему', en: 'Switch light and dark theme' },
    home: { ru: 'На главную', en: 'Home' },
  },
  hero: {
    lead: {
      ru: 'Студия дизайна и разработки из Алматы. Проектируем приложения и сайты, собираем их в код и доводим до запуска.',
      en: 'A design and development studio in Almaty. We design apps and websites, build them in code and take them live.',
    },
    work: { ru: 'Смотреть проекты', en: 'See the projects' },
    talk: { ru: 'Обсудить задачу', en: 'Discuss a project' },
    index: { ru: 'Список проектов', en: 'Project list' },
    portrait: {
      ru: 'Знак BIZCORE: буква B из горизонтальных линий разной толщины',
      en: 'The BIZCORE mark: the letter B made of horizontal lines of varying thickness',
    },
  },
  chapter: {
    open: { ru: 'Открыть кейс', en: 'Open the case' },
    year: { ru: 'Год', en: 'Year' },
    role: { ru: 'Роль', en: 'Role' },
    format: { ru: 'Формат', en: 'Format' },
    stack: { ru: 'Стек', en: 'Stack' },
  },
  sites: {
    title: { ru: 'Сайты для бизнеса', en: 'Websites for business' },
    intro: {
      ru: 'Делали сайты для визовых центров, учебных центров и клининговых компаний. Исходники не сохранились, поэтому здесь новые макеты главных страниц для тех же сфер. Названия, цены и цифры в них условные.',
      en: 'We have made websites for visa centres, education centres and cleaning companies. The original files are lost, so these are new home page mock-ups for the same fields. Names, prices and figures in them are placeholders.',
    },
    all: { ru: 'Все', en: 'All' },
    visa: { ru: 'Визовые центры', en: 'Visa centres' },
    edu: { ru: 'Учебные центры', en: 'Education' },
    clean: { ru: 'Клининг', en: 'Cleaning' },
    open: { ru: 'Открыть страницу целиком', en: 'Open the full page' },
    desktop: { ru: 'Десктоп', en: 'Desktop' },
    mobile: { ru: 'Телефон', en: 'Phone' },
    rebuilt: { ru: 'макет главной страницы', en: 'home page mock-up' },
    prev: { ru: 'Предыдущий макет', en: 'Previous mock-up' },
    next: { ru: 'Следующий макет', en: 'Next mock-up' },
  },
  services: {
    title: { ru: 'Что делаем', en: 'What we do' },
    rows: [
      {
        t: { ru: 'Структура и прототип', en: 'Structure and prototype' },
        d: {
          ru: 'Разбираемся, кто придёт на сайт и с каким вопросом. Собираем карту экранов и кликабельный прототип в Figma, чтобы проверить путь до заявки.',
          en: 'We work out who will come to the site and what they need to know. Then we map the screens and make a clickable Figma prototype to test the way to an enquiry.',
        },
        k: { ru: 'Figma, карта экранов, сценарии', en: 'Figma, screen maps, user flows' },
      },
      {
        t: { ru: 'Интерфейс и дизайн-система', en: 'Interface and design system' },
        d: {
          ru: 'Токены цвета, отступов и шрифтов, компоненты со всеми состояниями, светлая и тёмная тема, телефон и десктоп.',
          en: 'Tokens for colour, spacing and type, components with every state, light and dark themes, phone and desktop.',
        },
        k: { ru: 'Токены, компоненты, тёмная тема', en: 'Tokens, components, dark theme' },
      },
      {
        t: { ru: 'Разработка', en: 'Development' },
        d: {
          ru: 'Сайты на HTML, Astro и Next.js, приложения на React и Expo, Telegram Mini App. Этот сайт тоже собран в коде, без конструктора.',
          en: 'Websites in HTML, Astro and Next.js, apps in React and Expo, Telegram Mini Apps. This site is built in code too, no site builder.',
        },
        k: { ru: 'TypeScript, React, Next.js, Expo', en: 'TypeScript, React, Next.js, Expo' },
      },
      {
        t: { ru: 'Запуск и заявки', en: 'Launch and enquiries' },
        d: {
          ru: 'Домен, хостинг, скорость загрузки, превью для мессенджеров и короткий путь до WhatsApp или Telegram.',
          en: 'Domain, hosting, load speed, link previews for messengers and a short way to WhatsApp or Telegram.',
        },
        k: { ru: 'Vercel, домены, превью ссылок', en: 'Vercel, domains, link previews' },
      },
    ],
  },
  process: {
    title: { ru: 'Как идёт работа', en: 'How it goes' },
    rows: [
      {
        t: { ru: 'Разговор', en: 'Call' },
        d: {
          ru: 'Созваниваемся: что продаёте, кому и откуда приходят люди. После звонка присылаем список экранов, сроки и цену.',
          en: 'We talk about what you sell, to whom and where people come from. After the call we send a list of screens, dates and a price.',
        },
      },
      {
        t: { ru: 'Прототип', en: 'Prototype' },
        d: {
          ru: 'Серые экраны без украшений. На них видно, понятен ли путь и чего не хватает.',
          en: 'Plain grey screens. They show whether the path is clear and what is missing.',
        },
      },
      {
        t: { ru: 'Дизайн', en: 'Design' },
        d: {
          ru: 'Стиль, все состояния экранов, телефон и десктоп. Показываем по частям и правим по ходу.',
          en: 'The look, every state, phone and desktop. We show it in parts and adjust along the way.',
        },
      },
      {
        t: { ru: 'Сборка и запуск', en: 'Build and launch' },
        d: {
          ru: 'Рабочая ссылка есть с первого дня сборки. В конце подключаем домен и проверяем сайт на телефонах.',
          en: 'There is a working link from the first day of the build. At the end we connect the domain and test on phones.',
        },
      },
    ],
  },
  about: {
    title: { ru: 'О студии', en: 'About the studio' },
    p: [
      {
        ru: 'BIZCORE — студия дизайна и разработки в Алматы. Делаем сайты, приложения и интерфейсы для малого бизнеса и стартапов: от первого звонка до запуска.',
        en: 'BIZCORE is a design and development studio in Almaty. We make websites, apps and interfaces for small businesses and startups, from the first call to the launch.',
      },
      {
        ru: 'В команде есть опыт продаж и управления продуктом: работа с ключевыми клиентами в 2ГИС, экспорт в Китай и Россию, продукт-менеджмент в аутсорсе.',
        en: 'The team has a background in sales and product management: key accounts at 2GIS, exports to China and Russia, product management in outsourcing.',
      },
      {
        ru: 'Поэтому смотрим на сайт и глазами продавца: какой вопрос задаст клиент, где засомневается и когда напишет.',
        en: 'So we look at a site as salespeople too: what the client will ask, where they will hesitate and when they will write.',
      },
    ],
    jobsTitle: { ru: 'С кем работаем', en: 'Who we work with' },
    jobs: [
      { t: { ru: 'Визы и туризм', en: 'Visas and travel' }, d: { ru: 'визовые центры, Global Friends', en: 'visa centres, Global Friends' }, y: { ru: '', en: '' } },
      { t: { ru: 'Образование', en: 'Education' }, d: { ru: 'учебные центры', en: 'education centres' }, y: { ru: '', en: '' } },
      { t: { ru: 'Клининг и услуги', en: 'Cleaning and services' }, d: { ru: 'цена и заявка в первом экране', en: 'price and enquiry on the first screen' }, y: { ru: '', en: '' } },
      { t: { ru: 'Стартапы', en: 'Startups' }, d: { ru: 'GeoPro, Qadam, Realtime Translator', en: 'GeoPro, Qadam, Realtime Translator' }, y: { ru: '', en: '' } },
    ],
    prizesTitle: { ru: 'Форматы', en: 'Formats' },
    prizes: [
      { t: { ru: 'Сайт или лендинг', en: 'Website or landing page' }, d: { ru: 'главная и страницы услуг', en: 'home page and service pages' }, y: { ru: '', en: '' } },
      { t: { ru: 'Приложение', en: 'App' }, d: { ru: 'iOS и Android на Expo', en: 'iOS and Android with Expo' }, y: { ru: '', en: '' } },
      { t: { ru: 'Telegram Mini App', en: 'Telegram Mini App' }, d: { ru: 'тот же код, что и у сайта', en: 'the same code as the website' }, y: { ru: '', en: '' } },
      { t: { ru: 'Дизайн-система', en: 'Design system' }, d: { ru: 'токены, компоненты, тёмная тема', en: 'tokens, components, dark theme' }, y: { ru: '', en: '' } },
    ],
    toolsTitle: { ru: 'Инструменты', en: 'Tools' },
    tools: {
      ru: 'Figma, HTML и CSS, TypeScript, React, Next.js, Astro, Expo, Python, PostgreSQL',
      en: 'Figma, HTML and CSS, TypeScript, React, Next.js, Astro, Expo, Python, PostgreSQL',
    },
    langsTitle: { ru: 'Языки', en: 'Languages' },
    langs: { ru: 'Работаем на русском, казахском и английском', en: 'We work in Russian, Kazakh and English' },
  },
  contact: {
    title: { ru: 'Расскажите о задаче', en: 'Tell us about your project' },
    lead: {
      ru: 'Отметьте, что нужно. Из ответов сложится короткое сообщение, останется отправить его в WhatsApp.',
      en: 'Pick what you need. The answers turn into a short message, all you have to do is send it on WhatsApp.',
    },
    what: { ru: 'Что нужно', en: 'What you need' },
    whatItems: [
      { ru: 'Сайт', en: 'Website' },
      { ru: 'Приложение', en: 'App' },
      { ru: 'Редизайн', en: 'Redesign' },
      { ru: 'Дизайн-система', en: 'Design system' },
    ],
    field: { ru: 'Сфера', en: 'Field' },
    fieldItems: [
      { ru: 'Визы и туризм', en: 'Visas and travel' },
      { ru: 'Образование', en: 'Education' },
      { ru: 'Клининг и услуги', en: 'Cleaning and services' },
      { ru: 'IT-продукт', en: 'IT product' },
      { ru: 'Другое', en: 'Other' },
    ],
    when: { ru: 'Когда', en: 'When' },
    whenItems: [
      { ru: 'Как можно скорее', en: 'As soon as possible' },
      { ru: 'В течение месяца', en: 'Within a month' },
      { ru: 'Пока присматриваюсь', en: 'Just looking' },
    ],
    note: { ru: 'Пара слов о задаче', en: 'A few words about it' },
    notePh: {
      ru: 'Например: визовый центр в Алматы, нужна главная и пять страниц стран',
      en: 'For example: a visa centre in Almaty, a home page and five country pages',
    },
    preview: { ru: 'Текст сообщения', en: 'Your message' },
    hello: { ru: 'Здравствуйте!', en: 'Hello,' },
    send: { ru: 'Отправить в WhatsApp', en: 'Send on WhatsApp' },
    copy: { ru: 'Скопировать текст', en: 'Copy the text' },
    copied: { ru: 'Скопировано', en: 'Copied' },
    direct: { ru: 'Напрямую', en: 'Directly' },
    write: { ru: 'Написать в WhatsApp', en: 'Message us on WhatsApp' },
  },
  footer: {
    made: {
      ru: 'Знак и все фигуры на сайте рисуют одни и те же 120 линий.',
      en: 'The mark and every figure here are drawn by the same 120 lines.',
    },
    top: { ru: 'Наверх', en: 'Back to top' },
  },
  case: {
    back: { ru: 'Все проекты', en: 'All projects' },
    next: { ru: 'Следующий проект', en: 'Next project' },
    watch: { ru: 'Смотреть ролик', en: 'Watch the film' },
    task: { ru: 'Задача', en: 'Task' },
    done: { ru: 'Что сделано', en: 'What was done' },
    links: { ru: 'Ссылки', en: 'Links' },
  },
  notFound: {
    title: { ru: 'Такой страницы нет', en: 'No such page' },
    d: { ru: 'Возможно, ссылка устарела. Все проекты на главной.', en: 'The link may be outdated. All projects are on the home page.' },
  },
} satisfies Record<string, unknown>;
