import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="page not-found">
      <h1>404</h1>
      <p>Такой страницы нет. Ссылка могла устареть или в адресе опечатка.</p>
      <Link className="button" to="/">
        На главную
      </Link>
    </section>
  );
}
