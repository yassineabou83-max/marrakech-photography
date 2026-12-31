import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ScrubCover } from '../components/ScrubCover';
import { CATEGORIES, type Category, PROJECTS } from '../data/projects';

export function IndexGridPage() {
  const [selected, setSelected] = useState<Category | 'All'>('All');

  const filtered =
    selected === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === selected);

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main">
        <div className="index-header reveal-line">
          <h1 className="text-display">Index</h1>
          <nav className="view-switcher" aria-label="Index view">
            <Link to="/index" className="view-switcher__link is-active" aria-current="page">
              Grid
            </Link>
            <Link to="/index/list" className="view-switcher__link">
              List
            </Link>
          </nav>
        </div>

        <div className="index-subbar reveal-line reveal-delay-1">
          <p className="text-ui muted" style={{ margin: 0 }}>
            Sixteen projects since 2023, newest first. Hover a frame to scrub, click to open.
          </p>
          <span className="text-ui muted tabular">
            {String(filtered.length).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
          </span>
        </div>

        <div className="filter-row reveal-line reveal-delay-2" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            role="tab"
            aria-selected={selected === 'All'}
            className={`filter-pill${selected === 'All' ? ' is-active' : ''}`}
            onClick={() => setSelected('All')}
          >
            All {PROJECTS.length}
          </button>
          {CATEGORIES.map((category) => {
            const count = PROJECTS.filter((p) => p.category === category).length;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selected === category}
                className={`filter-pill${selected === category ? ' is-active' : ''}`}
                onClick={() => setSelected(category)}
              >
                {category} {count}
              </button>
            );
          })}
        </div>

        <section className="project-grid" aria-label="Projects grid">
          {filtered.map((project) => (
            <Link key={project.slug} to={`/work/${project.slug}`} className="project-card">
              <ScrubCover cover={project.cover} alt={project.title} frames={project.frames} />
              <div className="project-card__meta text-ui">
                <span className="project-card__title">{project.title}</span>
                <span className="project-card__sub tabular">
                  {project.year ? `${project.category}, ${project.year}` : project.category}
                </span>
              </div>
            </Link>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
