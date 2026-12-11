const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = 'https://www.omdbapi.com/';

export const hasApiKey = Boolean(API_KEY);
export const NOT_FOUND_MESSAGE = 'Ничего не найдено';

const ERROR_TRANSLATIONS = {
  'Movie not found!': NOT_FOUND_MESSAGE,
  'Too many results.': 'Слишком много результатов, уточните название',
  'Invalid API key!': 'Неверный API-ключ. Проверьте VITE_OMDB_API_KEY в файле .env',
  'Request limit reached!': 'Исчерпан дневной лимит запросов OMDb (1000 в сутки)',
};

export function translateApiError(message) {
  return ERROR_TRANSLATIONS[message] ?? `OMDb вернул ошибку: ${message}`;
}

function buildUrl(params) {
  const query = new URLSearchParams({ ...params, apikey: API_KEY });
  return `${BASE_URL}?${query.toString()}`;
}

async function request(params, signal) {
  if (!API_KEY) {
    throw new Error(
      'Не задан ключ API. Создайте файл .env с переменной VITE_OMDB_API_KEY',
    );
  }

  const response = await fetch(buildUrl(params), { signal });

  if (response.status === 401) {
    throw new Error('Неверный API-ключ OMDb. Проверьте файл .env');
  }

  if (!response.ok) {
    throw new Error(`Ошибка сети (код ${response.status})`);
  }

  return response.json();
}

// Поиск списка фильмов. Возвращаем объект, чтобы "ничего не найдено"
// не приходилось ловить через try/catch — это не сетевая ошибка.
export async function searchMovies(query, page = 1, signal) {
  const data = await request({ s: query, page }, signal);

  if (data.Error) {
    return { movies: [], totalResults: 0, error: translateApiError(data.Error) };
  }

  return {
    movies: data.Search ?? [],
    totalResults: Number(data.totalResults) || 0,
    error: null,
  };
}

// Полные сведения об одном фильме по imdbID
export async function getMovieById(id, signal) {
  const data = await request({ i: id, plot: 'full' }, signal);

  if (data.Error) {
    throw new Error(translateApiError(data.Error));
  }

  return data;
}
