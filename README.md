# Портфолио Ибрахима Нурыма

Сайт на Astro и TypeScript, без UI-библиотек. Русский и английский, светлая и тёмная тема.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # готовый сайт в dist/
npm run check    # проверка типов
```

## Где что менять

| Хочу поменять | Файл |
|---|---|
| Контакты, тексты главной, опыт, конкурсы | `src/content/site.ts` |
| Описания проектов, роли, ссылки | `src/content/projects.ts` |
| Страницу кейса | `src/components/cases/` |
| Раздел «Сайты для бизнеса» | `src/components/home/Sites.astro` |
| Картинки | `src/assets/` |
| Цвета сцен | `src/styles/global.css`, блоки `data-scene` |

Все кнопки связи и заявка ведут в WhatsApp, ссылка задана в `src/content/site.ts`. Telegram появится, если заполнить там поле `telegram`.

## Макеты сайтов

В `mockups/` шесть главных страниц на HTML: `shekara` и `samga` (визовые центры), `parallel` и `dialekt` (учебные центры), `pena` и `polden` (клининг). Их можно открыть в браузере. На сайт они попадают картинками из `src/assets/sites/`: `-card` и `-phone` стоят в карточках, `-d` и `-m` открываются целиком. Названия, цены и цифры в макетах условные.

## Линии

Портрет и все фигуры рисует один движок: `src/scripts/lines/`. Секция держит якорь `data-figure`, линии собираются в его прямоугольнике и перетекают в следующую фигуру. Карта портрета лежит в `public/lines/portrait.png`, её собирает `tools/portrait_lines.py` из фотографии и маски.

На телефонах и при отключённой анимации вместо движка работает `src/scripts/lines/static.ts`: каждая фигура рисуется один раз, портрет берётся картинкой `public/lines/portrait.webp` (`tools/portrait_still.py`).

## Шрифты

Geologica и Golos лежат в `src/fonts/` урезанными до нужных букв. Если понадобится новый символ, добавьте его в `tools/fonts.py` и запустите скрипт.

## Публикация

Vercel: Framework Preset — Astro, остальное по умолчанию. Адрес для превью ссылок и sitemap берётся из основного домена проекта, переменная `SITE_URL` его переопределяет.

GitHub Pages в подпапке: задайте `BASE_PATH=/имя-репозитория` и `SITE_URL`.
