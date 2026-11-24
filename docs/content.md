# Где менять контент

Базы данных для контента нет — всё лежит в коде, меняется правкой файла
и пересборкой (`docker compose up --build -d`).

## Тексты интерфейса (RU/EN)

`src/shared/i18n/dict.ts` — единый словарь: hero, заголовки секций,
форма, футер. Два объекта, `ru` и `en`, структура у них одинаковая,
TypeScript не даст забыть перевод.

## Проекты

`src/entities/project/model/data.ts`. У проекта есть:

```ts
{
    id: 'pocacall',
    title: 'Pocacall',
    url: 'https://…',
    image: '/projects/pocacall.png',   // скриншот в public/projects/
    description: { ru: '…', en: '…' },  // полное, для llms.txt и JSON-LD
    summary: { ru: '…', en: '…' },      // одна фраза на карточке, до двух строк
    tags: ['WebRTC', 'React'],
}
```

Скриншоты лежат в `public/projects/`, пропорция карточки — 16:10,
оптимальная ширина ~1200px. Порядок в массиве = порядок в сетке из двух
колонок; пара PoopSeek и PoopRusteek (`SIBLINGS`) идёт последней.

## Опыт работы

`src/entities/experience/model/data.ts`. Поле `to: null` означает
«по настоящее время». В массиве сверху свежее, а в секции «Путь» места
показаны по порядку, от первого к нынешнему. На странице видно `summary`.

## Стек

`src/entities/skill/model/data.ts` — группы и их элементы, в конце
секции «Путь».

## Репозитории

Секция «Код» сама тянет репозитории с GitHub (см. `server/routes/github.ts`):
не-форки, отсортированы по последнему пушу. Менять руками ничего не надо.

Если нужно скрыть репозиторий — проще всего расширить фильтр в
`fetchFromGithub()`. Снимок для фолбэка (показывается, пока грузится
живой список) лежит в `src/entities/repo/model/fallback.ts` — его стоит
изредка освежать.

## Контакты и ссылки

`src/shared/config/site.ts` — телеграм, почта, GitHub. Используются
в секции «Контакт», футере и шапке.

## SEO-мелочи

Title и description для каждого языка — `src/shared/config/seo.ts`.
Canonical, hreflang, OG-теги, JSON-LD, `sitemap.xml` и `llms.txt`
собирает `scripts/prerender.ts` из тех же данных, что видны на странице,
— руками их не пишем. `robots.txt` и фавиконки лежат в `public/`.
