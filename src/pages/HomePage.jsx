import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { searchMovies } from '../api/omdb';

// Подборка, которую показываем на главной
const COLLECTION_QUERY = 'Marvel';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    searchMovies(COLLECTION_QUERY, 1, controller.signal)
      .then((result) => {
        if (!active) return;

        if (result.error) {
          setError(result.error);
          setStatus('error');
          return;
        }

        setMovies(result.movies);
        setStatus('success');
      })
      .catch((err) => {
        if (!active || err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  return (
    <section className="page">
      <div className="hero">
        <h1>Поиск фильмов</h1>
        <p>
          Данные о фильмах берутся из OMDb API. Ниже — небольшая подборка,
          а свой фильм можно найти через поиск.
        </p>
        <Link className="button" to="/search">
          Перейти к поиску
        </Link>
      </div>

      <h2 className="section-title">Подборка: Marvel</h2>

      {status === 'loading' && <div className="page-loader">Загрузка подборки…</div>}

      {status === 'error' && <div className="alert">Не удалось загрузить подборку: {error}</div>}

      {status === 'success' && (
        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.imdbID} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}
