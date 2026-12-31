import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SmoothScroll } from './components/SmoothScroll';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { IndexGridPage } from './pages/IndexGridPage';
import { IndexListPage } from './pages/IndexListPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectPage } from './pages/ProjectPage';

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SmoothScroll />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/index" element={<IndexGridPage />} />
        <Route path="/index/list" element={<IndexListPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/work/:slug" element={<ProjectPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
