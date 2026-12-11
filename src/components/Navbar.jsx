import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        Фильмы
      </Link>

      <nav className="nav-links">
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Главная
        </NavLink>
        <NavLink
          to="/search"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Поиск
        </NavLink>
      </nav>
    </header>
  );
}
