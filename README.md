# movie-search-router

Лабораторная работа №7: клиентская маршрутизация в React.

Приложение для поиска фильмов (OMDb API), разбитое на страницы. Переходы
происходят без перезагрузки страницы, адрес отражает состояние экрана.

![Главная страница](screenshots/home.png)

## Стек

React 19, Vite, react-router-dom 7, обычный CSS. JavaScript без TypeScript.

## Запуск

```
npm install
```

Создайте файл `.env` по образцу `.env.example` и вставьте ключ OMDb
(бесплатно на https://www.omdbapi.com/apikey.aspx):

```
VITE_OMDB_API_KEY=ваш_ключ
```

```
npm run dev
```

## Маршруты

| Адрес | Страница |
| --- | --- |
| `/` | HomePage — подборка фильмов |
| `/search?q=matrix&page=2` | SearchPage — поиск |
| `/movie/:id` | MovieDetailsPage — карточка фильма |
| `*` | NotFoundPage — 404 |

## Что внутри

- `BrowserRouter` в `main.jsx`, `Routes` в `App.jsx`;
- `Navbar` на `NavLink` с подсветкой активного пункта;
- поиск и номер страницы хранятся в адресе (`useSearchParams`), поэтому
  ссылкой можно поделиться, а кнопки «назад/вперёд» браузера работают;
- переход в карточку через `Link` с `state`, заголовок и постер видны сразу,
  подробности догружаются запросом `?i=id&plot=full`;
- кнопка «Назад» использует `useNavigate(-1)`, а при открытии по прямой ссылке
  ведёт на `/search`;
- страницы подключены через `React.lazy` и `Suspense`;
- заглушка `/no-poster.svg` вместо отсутствующего постера.

## Структура

```
src/
├── api/omdb.js              запросы к OMDb
├── components/Navbar.jsx
├── components/MovieCard.jsx
├── components/Pagination.jsx
├── pages/HomePage.jsx
├── pages/SearchPage.jsx
├── pages/MovieDetailsPage.jsx
├── pages/NotFoundPage.jsx
├── App.jsx
└── main.jsx
```
