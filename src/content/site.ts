import type { Txt } from './i18n';

/** Контакты и личные данные. Меняются здесь, обновляются на всех страницах. */
export const PERSON = {
  name: { ru: 'Ибрахим Нурым', en: 'Ibrakhim Nurym' } as Txt,
  first: { ru: 'Ибрахим', en: 'Ibrakhim' } as Txt,
  last: { ru: 'Нурым', en: 'Nurym' } as Txt,
  role: { ru: 'UX/UI-дизайнер и веб-разработчик', en: 'UX/UI designer and web developer' } as Txt,
  city: { ru: 'Алматы', en: 'Almaty' } as Txt,
  /** Сюда ведут все кнопки связи и заявка с сайта. */
  whatsapp: 'https://wa.me/77788330311',
  instagram: { label: '@_n.ibrakhim_', href: 'https://www.instagram.com/_n.ibrakhim_/' },
  /** Имя в Telegram без @. Пустая строка: кнопки нет. */
  telegram: '',
};

export const UI = {
  skip: { ru: 'Перейти к содержанию', en: 'Skip to content' },
  nav: {
    work: { ru: 'Проекты', en: 'Projects' },
    sites: { ru: 'Сайты', en: 'Websites' },
    about: { ru: 'Обо мне', en: 'About' },
    contact: { ru: 'Контакты', en: 'Contact' },
    menu: { ru: 'Меню', en: 'Menu' },
    close: { ru: 'Закрыть', en: 'Close' },
    theme: { ru: 'Переключить светлую и тёмную тему', en: 'Switch light and dark theme' },
    home: { ru: 'На главную', en: 'Home' },
  },
  hero: {
    lead: {
      ru: 'UX/UI-дизайнер и веб-разработчик из Алматы. Проектирую приложения и сайты, собираю их в код и довожу до запуска.',
      en: 'UX/UI designer and web developer in Almaty. I design apps and websites, build them in code and take them live.',
    },
    work: { ru: 'Смотреть проекты', en: 'See the projects' },
    talk: { ru: 'Обсудить задачу', en: 'Discuss a project' },
    index: { ru: 'Список проектов', en: 'Project list' },
    portrait: {
      ru: 'Портрет Ибрахима Нурыма из горизонтальных линий разной толщины',
      en: 'Portrait of Ibrakhim Nurym made of horizontal lines of varying thickness',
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
      ru: 'Делал сайты для визовых центров, учебных центров и клининговых компаний. Исходники не сохранились, поэтому здесь новые макеты главных страниц для тех же сфер. Названия, цены и цифры в них условные.',
      en: 'I have made websites for visa centres, education centres and cleaning companies. The original files are lost, so these are new home page mock-ups for the same fields. Names, prices and figures in them are placeholders.',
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
    title: { ru: 'Что делаю', en: 'What I do' },
    rows: [
      {
        t: { ru: 'Структура и прототип', en: 'Structure and prototype' },
        d: {
          ru: 'Разбираюсь, кто придёт на сайт и с каким вопросом. Собираю карту экранов и кликабельный прототип в Figma, чтобы проверить путь до заявки.',
          en: 'I work out who will come to the site and what they need to know. Then I map the screens and make a clickable Figma prototype to test the way to an enquiry.',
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
          ru: 'Созваниваемся: что продаёте, кому и откуда приходят люди. После звонка присылаю список экранов, сроки и цену.',
          en: 'We talk about what you sell, to whom and where people come from. After the call I send a list of screens, dates and a price.',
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
          ru: 'Стиль, все состояния экранов, телефон и десктоп. Показываю по частям и правлю по ходу.',
          en: 'The look, every state, phone and desktop. I show it in parts and adjust along the way.',
        },
      },
      {
        t: { ru: 'Сборка и запуск', en: 'Build and launch' },
        d: {
          ru: 'Рабочая ссылка есть с первого дня сборки. В конце подключаю домен и проверяю сайт на телефонах.',
          en: 'There is a working link from the first day of the build. At the end I connect the domain and test on phones.',
        },
      },
    ],
  },
  about: {
    title: { ru: 'Обо мне', en: 'About me' },
    p: [
      {
        ru: 'Вырос в Атырау, окончил AITU в Астане. Сейчас учусь в Narxoz в Алматы и ищу опыт в бизнесе.',
        en: 'I grew up in Atyrau and graduated from AITU in Astana. Now I study at Narxoz in Almaty and am looking for business experience.',
      },
      {
        ru: 'Работал ключевым менеджером в 2ГИС и продукт-менеджером в аутсорсе. Долгое время был руководителем группы продаж в компании, которая отправляет рыбу и рыбную продукцию в Китай и Россию.',
        en: 'I was a key account manager at 2GIS and a product manager in outsourcing. For a long time I led a sales team at a company that ships fish and fish products to China and Russia.',
      },
      {
        ru: 'Поэтому смотрю на сайт и глазами продавца: какой вопрос задаст клиент, где засомневается и когда напишет.',
        en: 'So I look at a site as a salesperson too: what the client will ask, where they will hesitate and when they will write.',
      },
    ],
    route: {
      ru: 'Путь от Каспия к горам. Высоты городов примерные.',
      en: 'From the Caspian Sea to the mountains. Elevations are approximate.',
    },
    stops: [
      { city: { ru: 'Атырау', en: 'Atyrau' }, alt: { ru: '−20 м', en: '−20 m' }, when: { ru: '2013–2022', en: '2013–2022' }, what: { ru: 'Школа № 22', en: 'School No. 22' } },
      { city: { ru: 'Астана', en: 'Astana' }, alt: { ru: '350 м', en: '350 m' }, when: { ru: '2022–2025', en: '2022–2025' }, what: { ru: 'AITU', en: 'AITU' } },
      { city: { ru: 'Алматы', en: 'Almaty' }, alt: { ru: '800 м', en: '800 m' }, when: { ru: 'сейчас', en: 'now' }, what: { ru: 'Narxoz', en: 'Narxoz' } },
    ],
    jobsTitle: { ru: 'Опыт', en: 'Experience' },
    jobs: [
      { t: { ru: 'Экспорт рыбы и рыбной продукции', en: 'Fish and fish products export' }, d: { ru: 'руководитель группы продаж', en: 'sales team lead' }, y: { ru: 'Китай и Россия', en: 'China and Russia' } },
      { t: { ru: '2ГИС', en: '2GIS' }, d: { ru: 'ключевой менеджер', en: 'key account manager' }, y: { ru: '2023–2025', en: '2023–2025' } },
      { t: { ru: 'Аутсорс', en: 'Outsourcing' }, d: { ru: 'продукт-менеджер', en: 'product manager' }, y: { ru: '', en: '' } },
      { t: { ru: 'ORDA: INVEST', en: 'ORDA: INVEST' }, d: { ru: 'IT-специалист', en: 'IT specialist' }, y: { ru: 'практика, 2 месяца', en: 'internship, 2 months' } },
    ],
    prizesTitle: { ru: 'Конкурсы', en: 'Competitions' },
    prizes: [
      { t: { ru: 'Mama Pro Social Impact Hackathon', en: 'Mama Pro Social Impact Hackathon' }, d: { ru: 'проект Qadam, команда Fearless', en: 'Qadam, team Fearless' }, y: { ru: '2026', en: '2026' } },
      { t: { ru: '«Я — предприниматель»', en: '“I Am an Entrepreneur”' }, d: { ru: '1 место в AITU, 3 место по Астане', en: '1st place at AITU, 3rd place in Astana' }, y: { ru: '2022–2024', en: '2022–2024' } },
      { t: { ru: 'WorldSkills, веб-дизайн', en: 'WorldSkills, web design' }, d: { ru: '2 место в AITU', en: '2nd place at AITU' }, y: { ru: '2023', en: '2023' } },
    ],
    toolsTitle: { ru: 'Инструменты', en: 'Tools' },
    tools: {
      ru: 'Figma, HTML и CSS, TypeScript, React, Next.js, Expo, Python, PostgreSQL, Solidity',
      en: 'Figma, HTML and CSS, TypeScript, React, Next.js, Expo, Python, PostgreSQL, Solidity',
    },
    langsTitle: { ru: 'Языки', en: 'Languages' },
    langs: { ru: 'Русский, казахский, английский', en: 'Russian, Kazakh, English' },
  },
  contact: {
    title: { ru: 'Расскажите о задаче', en: 'Tell me about your project' },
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
    hello: { ru: 'Здравствуйте, Ибрахим!', en: 'Hello Ibrakhim,' },
    send: { ru: 'Отправить в WhatsApp', en: 'Send on WhatsApp' },
    copy: { ru: 'Скопировать текст', en: 'Copy the text' },
    copied: { ru: 'Скопировано', en: 'Copied' },
    direct: { ru: 'Напрямую', en: 'Directly' },
    write: { ru: 'Написать в WhatsApp', en: 'Message me on WhatsApp' },
  },
  footer: {
    made: {
      ru: 'Портрет и все фигуры на сайте рисуют одни и те же 120 линий.',
      en: 'The portrait and every figure here are drawn by the same 120 lines.',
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
