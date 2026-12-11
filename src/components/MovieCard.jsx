import { useState } from 'react';
import { Link } from 'react-router-dom';

const TYPE_TITLES = {
  movie: 'фильм',
  series: 'сериал',
  episode: 'эпизод',
  game: 'игра',
};

export default function MovieCard({ movie }) {
  const [posterFailed, setPosterFailed] = useState(false);
  const hasPoster = movie.Poster && movie.Poster !== 'N/A' && !posterFailed;

  return (
    <Link
      className="movie-card"
      to={`/movie/${movie.imdbID}`}
      state={{ movie }}
    >
      <div className="poster-wrap">
        <img
          src={hasPoster ? movie.Poster : '/no-poster.svg'}
          alt={`Постер фильма ${movie.Title}`}
          loading="lazy"
          onError={() => setPosterFailed(true)}
        />
      </div>
      <div className="movie-card-body">
        <h3>{movie.Title}</h3>
        <p>
          {movie.Year} · {TYPE_TITLES[movie.Type] ?? movie.Type}
        </p>
      </div>
    </Link>
  );
}
