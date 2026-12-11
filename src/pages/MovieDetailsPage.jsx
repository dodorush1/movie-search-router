import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getMovieById } from '../api/omdb';

function value(field) {
  return field && field !== 'N/A' ? field : '—';
}

export default function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  function goBack() {
    // Если страницу открыли по прямой ссылке, истории нет и возвращаться некуда
    if (location.key === 'default') {
      navigate('/search');
    } else {
      navigate(-1);
    }
  }

  return (
    <section className="page">
      <button type="button" className="back-button" onClick={goBack}>
        ← Назад
      </button>

      {/*
        key={id} пересоздаёт компонент при переходе между фильмами,
        поэтому состояние загрузки не нужно сбрасывать вручную
      */}
      <MovieDetails key={id} id={id} preview={location.state?.movie ?? null} />
    </section>
  );
}

function MovieDetails({ id, preview }) {
  const [movie, setMovie] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getMovieById(id, controller.signal)
      .then((data) => {
        if (!active) return;
        setMovie(data);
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
  }, [id]);

  if (status === 'error') {
    return <div className="alert">Не удалось открыть фильм: {error}</div>;
  }

  const data = movie ?? preview;

  if (!data) {
    return <div className="page-loader">Загрузка…</div>;
  }

  return (
    <>
      {status === 'loading' && (
        <p className="muted small">
          Показываем данные из карточки, подробности ещё загружаются…
        </p>
      )}

      <article className="details">
        <img
          className="details-poster"
          src={data.Poster && data.Poster !== 'N/A' ? data.Poster : '/no-poster.svg'}
          alt={`Постер фильма ${data.Title}`}
        />

        <div className="details-info">
          <h1>{data.Title}</h1>
          <p className="details-meta">
            {value(data.Year)} · {value(data.Runtime)} · {value(data.Genre)}
          </p>

          <dl className="details-list">
            <dt>Рейтинг IMDb</dt>
            <dd>{value(data.imdbRating)}</dd>

            <dt>Режиссёр</dt>
            <dd>{value(data.Director)}</dd>

            <dt>В ролях</dt>
            <dd>{value(data.Actors)}</dd>

            <dt>Премьера</dt>
            <dd>{value(data.Released)}</dd>
          </dl>

          <p className="details-plot">{value(data.Plot)}</p>
        </div>
      </article>
    </>
  );
}
