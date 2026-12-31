import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { CATEGORIES, type Category, PROJECTS, type Project } from '../data/projects';

export function IndexListPage() {
  const [selected, setSelected] = useState<Category | 'All'>('All');
  const [hovered, setHovered] = useState<Project | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pointerPos = useRef({ x: 0, y: 0 });

  const filtered =
    selected === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === selected);

  useEffect(() => {
    const updatePos = (x: number, y: number) => {
      const el = previewRef.current;
      if (!el) return;
      const offsetX = x + 28;
      const clampedX = Math.min(offsetX, window.innerWidth - 220);
      const clampedY = Math.min(Math.max(y - 120, 72), window.innerHeight - 280);
      el.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerPos.current = { x: e.clientX, y: e.clientY };
      updatePos(e.clientX, e.clientY);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    if (hovered && previewRef.current) {
      const { x, y } = pointerPos.current;
      const clampedX = Math.min(x + 28, window.innerWidth - 220);
      const clampedY = Math.min(Math.max(y - 120, 72), window.innerHeight - 280);
      previewRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    }
  }, [hovered]);

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main">
        <div className="index-header reveal-line">
          <h1 className="text-display">Index</h1>
          <nav className="view-switcher" aria-label="Index view">
            <Link to="/index" className="view-switcher__link">
              Grid
            </Link>
            <Link to="/index/list" className="view-switcher__link is-active" aria-current="page">
              List
            </Link>
          </nav>
        </div>

        <div className="index-subbar reveal-line reveal-delay-1">
          <p className="text-ui muted" style={{ margin: 0 }}>
            Sixteen projects since 2023, newest first. Hover a row to see the cover, click to open.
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

        <section className="project-list" aria-label="Projects list">
          <div className="project-list__head text-ui">
            <span>Year</span>
            <span>Project</span>
            <span className="project-list__col-desktop">Category</span>
            <span className="project-list__col-desktop">Client</span>
            <span className="project-list__frames">Frames</span>
          </div>
          <div className="project-list__rows" onPointerLeave={() => setHovered(null)}>
            {filtered.map((project) => (
              <Link
                key={project.slug}
                to={`/work/${project.slug}`}
                className="project-list__row text-ui"
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHovered(project);
                }}
              >
                <span className="muted tabular">{project.year ?? '—'}</span>
                <span>{project.title}</span>
                <span className="muted project-list__col-desktop">{project.category}</span>
                <span className="muted project-list__col-desktop">
                  {project.client ?? 'Self-initiated'}
                </span>
                <span className="muted tabular project-list__frames">
                  {String(project.frames.length).padStart(2, '0')}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <div
        ref={previewRef}
        className="list-preview"
        aria-hidden="true"
        style={{ opacity: hovered ? 1 : 0 }}
      >
        {hovered && <img src={hovered.cover} alt="" decoding="async" />}
      </div>

      <Footer />
    </div>
  );
}
