import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';

export function NotFoundPage() {
  return (
    <div className="page-shell">
      <Header />
      <main className="page-main">
        <div className="notfound-wrap reveal-line">
          <h1 className="text-title">Out of frame</h1>
          <p className="text-body muted" style={{ maxWidth: 440, margin: 0 }}>
            This page does not exist or has moved. The work is still where you left it.
          </p>
          <div className="notfound-actions">
            <Link to="/" className="pill-btn pill-btn--primary">
              Back to work
            </Link>
            <Link to="/index" className="pill-btn pill-btn--secondary">
              See the index
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
