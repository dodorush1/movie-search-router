import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import Pagination from '../components/Pagination';
import { NOT_FOUND_MESSAGE, hasApiKey, searchMovies } from '../api/omdb';

const PAGE_SIZE = 10;
const DEBOUNCE_DELAY = 400;

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Адрес — единственный источник правды: /search?q=matrix&page=2
  const query = searchParams.get('q') ?? '';
  const page = Number(searchParams.get('page') ?? 1) || 1;

  // С задержкой повторяем query и уже по нему идём в API
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [requestStatus, setRequestStatus] = useState(query ? 'loading' : 'idle');
  const [attempt, setAttempt] = useState(0);
  const [movies, setMovies] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [error, setError] = useState(null);

  // Пока пользователь печатает, таймер перезапускается
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_DELAY);
    return () => clearTimeout(timer);
  }, [query]);

  // Запрос к OMDb. Срабатывает на «устоявшийся» запрос и номер страницы
  useEffect(() => {
    const term = debouncedQuery.trim();
    if (!term) return;

    const controller = new AbortController();
    let active = true;

    searchMovies(term, page, controller.signal)
      .then((result) => {
        if (!active) return;

        if (result.error) {
          setMovies([]);
          setTotalResults(0);
          setRequestStatus('error');
          setError(result.error);
          return;
        }

        setMovies(result.movies);
        setTotalResults(result.totalResults);
        setRequestStatus('success');
      })
      .catch((err) => {
        if (!active || err.name === 'AbortError') return;
        setMovies([]);
        setTotalResults(0);
        setRequestStatus('error');
        setError(err.message);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [debouncedQuery, page, attempt]);

  const status = query.trim() ? requestStatus : 'idle';
  const totalPages = Math.min(Math.ceil(totalResults / PAGE_SIZE), 100);

  function handleChange(event) {
    const value = event.target.value;
    setSearchParams(value ? { q: value } : {}, { replace: true });
    setRequestStatus(value ? 'loading' : 'idle');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;

    setRequestStatus('loading');
    setDebouncedQuery(value); // не ждём debounce, если нажали кнопку
    setAttempt((count) => count + 1);
  }

  function handleClear() {
    setSearchParams({}, { replace: true });
    setRequestStatus('idle');
  }

  function goToPage(nextPage) {
    const params = { q: query };
    if (nextPage > 1) params.page = String(nextPage);
    setSearchParams(params);
    setRequestStatus('loading');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <section className="page">
      <h1 className="page-title">Поиск фильмов</h1>

      {!hasApiKey && (
        <div className="alert">
          Не найден ключ OMDb. Добавьте VITE_OMDB_API_KEY в файл .env и
          перезапустите сервер.
        </div>
      )}

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Название фильма, например Inception"
          aria-label="Название фильма"
        />
        <button type="submit" disabled={!query.trim()}>
          Найти
        </button>
        {query && (
          <button type="button" className="secondary" onClick={handleClear}>
            Очистить
          </button>
        )}
      </form>

      {status === 'idle' && (
        <p className="muted">
          Начните вводить название — поиск запустится сам через полсекунды после
          последней буквы. Запрос и номер страницы сохраняются в адресе, такой
          ссылкой можно поделиться.
        </p>
      )}

      {status === 'loading' && <div className="page-loader">Ищем фильмы…</div>}

      {status === 'error' &&
        (error === NOT_FOUND_MESSAGE ? (
          <p className="empty">
            По запросу «{query}» ничего не найдено. Попробуйте другое название.
          </p>
        ) : (
          <div className="alert">Ошибка: {error}</div>
        ))}

      {status === 'success' && (
        <>
          <p className="muted small">
            Найдено: {totalResults}. Страница {page} из {totalPages}.
          </p>

          <div className="movie-grid">
            {movies.map((movie) => (
              <MovieCard key={movie.imdbID} movie={movie} />
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        </>
      )}
    </section>
  );
}
