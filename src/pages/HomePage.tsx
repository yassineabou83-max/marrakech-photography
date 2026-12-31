import { useEffect } from 'react';
import { CurvedCarousel } from '../components/CurvedCarousel';
import { Header } from '../components/Header';
import { IntroLoader } from '../components/IntroLoader';
import { PROJECTS } from '../data/projects';
import { SITE } from '../data/site';

export function HomePage() {
  useEffect(() => {
    document.body.dataset.homeLock = 'true';
    return () => {
      delete document.body.dataset.homeLock;
    };
  }, []);

  return (
    <div className="home-stage">
      <Header isHome />
      <IntroLoader />
      <CurvedCarousel projects={PROJECTS} />
      <div className="home-bottom-bar">
        <p className="home-bottom-bar__bio text-ui">{SITE.homeBio}</p>
        <p className="home-bottom-bar__hint text-ui">{SITE.homeHint}</p>
      </div>
    </div>
  );
}
