import { Link, useLocation } from 'react-router-dom';
import { SITE } from '../data/site';

interface HeaderProps {
  isHome?: boolean;
}

export function Header({ isHome = false }: HeaderProps) {
  const { pathname } = useLocation();
  const isWorkActive = pathname === '/' || pathname.startsWith('/work/');
  const isIndexActive = pathname === '/index' || pathname === '/index/list';
  const isAboutActive = pathname === '/about';

  return (
    <header className={`site-header${isHome ? ' is-home' : ''}`}>
      <Link to="/" className="site-header__brand text-ui" aria-label={`${SITE.name} — Home`}>
        <span className="site-header__brand-name">{SITE.name}</span>
        <span className="site-header__brand-role">{SITE.role}</span>
      </Link>

      <div className="site-header__status text-ui">{SITE.availability}</div>

      <nav className="site-header__nav" aria-label="Primary navigation">
        <Link
          to="/"
          className={`site-header__link text-ui${isWorkActive ? ' is-active' : ''}`}
          aria-current={isWorkActive ? 'page' : undefined}
        >
          Work
        </Link>
        <Link
          to="/index"
          className={`site-header__link text-ui${isIndexActive ? ' is-active' : ''}`}
          aria-current={isIndexActive ? 'page' : undefined}
        >
          Index
        </Link>
        <Link
          to="/about"
          className={`site-header__link text-ui${isAboutActive ? ' is-active' : ''}`}
          aria-current={isAboutActive ? 'page' : undefined}
        >
          About
        </Link>
      </nav>
    </header>
  );
}
