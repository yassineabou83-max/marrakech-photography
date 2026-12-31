import { Link, useParams } from 'react-router-dom';
import { EditorialGallery } from '../components/EditorialGallery';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { getNextProject, getProjectBySlug } from '../data/projects';
import { NotFoundPage } from './NotFoundPage';

export function ProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProjectBySlug(slug) : undefined;

  if (!project) {
    return <NotFoundPage />;
  }

  const nextProject = getNextProject(project.slug);

  const metaItems: Array<{ label: string; value: string; tabular?: boolean }> = [];
  if (project.year) {
    metaItems.push({ label: 'Year', value: String(project.year), tabular: true });
  }
  if (project.client) {
    metaItems.push({ label: 'Client', value: project.client });
  }
  if (project.location) {
    metaItems.push({ label: 'Location', value: project.location });
  }
  metaItems.push({
    label: 'Frames',
    value: String(project.frames.length).padStart(2, '0'),
    tabular: true,
  });

  return (
    <div className="page-shell">
      <Header />
      <main className="page-main">
        <div className="project-eyebrow text-ui reveal-line">
          <span>{project.category}</span>
          {project.year && (
            <>
              <span>—</span>
              <span className="tabular">{project.year}</span>
            </>
          )}
        </div>

        <h1 className="text-title reveal-line reveal-delay-1">{project.title}</h1>

        <div className="project-divider" />

        <dl className="project-meta-row reveal-line reveal-delay-2" style={{ margin: 0 }}>
          {metaItems.map((item) => (
            <div key={item.label}>
              <dt className="project-meta-item__label text-ui">{item.label}</dt>
              <dd className={`text-ui${item.tabular ? ' tabular' : ''}`} style={{ margin: 0 }}>
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {project.description && (
          <p className="text-lead project-description reveal-line reveal-delay-2">
            {project.description}
          </p>
        )}

        <EditorialGallery frames={project.frames} />

        <section className="next-project" aria-label="Next project">
          <Link to={`/work/${nextProject.slug}`} className="next-project__link">
            <div>
              <div className="next-project__eyebrow text-ui">Next project →</div>
              <div className="next-project__title text-title">{nextProject.title}</div>
            </div>
            <div className="next-project__thumb">
              <img src={nextProject.cover} alt={nextProject.title} loading="lazy" />
            </div>
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
