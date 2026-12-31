import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Lightly weighted 60fps wheel scroll matching Aren Vale's SmoothScroll component.
 * Automatically disabled on Home (carousel owns wheel), on touch pointers,
 * while the Lightbox is open, or when prefers-reduced-motion is enabled.
 */
export function SmoothScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (pathname === '/') return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    const weight = 0.6;
    const multiplier = 1.0;
    const tau = 0.04 + weight * 0.22; // ~0.17s exponential decay

    let current = window.scrollY;
    let target = window.scrollY;
    let rafId = 0;
    let lastTime = 0;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const step = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;

      const max = maxScroll();
      target = Math.min(Math.max(target, 0), max);

      const alpha = 1 - Math.exp(-dt / tau);
      current += (target - current) * alpha;

      if (Math.abs(target - current) < 0.35) {
        current = target;
        window.scrollTo(0, current);
        rafId = 0;
        lastTime = 0;
        return;
      }

      window.scrollTo(0, current);
      rafId = window.requestAnimationFrame(step);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      if (document.body.dataset.lightboxOpen === 'true') return;

      const el = event.target as HTMLElement | null;
      if (el && el.closest('textarea, select, [data-native-scroll]')) return;

      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const dy = event.deltaY * unit * multiplier;
      if (Math.abs(dy) < 0.1) return;

      event.preventDefault();

      if (!rafId) {
        current = window.scrollY;
        target = window.scrollY;
      }
      target = Math.min(Math.max(target + dy, 0), maxScroll());
      if (!rafId) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onScrollSync = () => {
      if (!rafId) {
        current = window.scrollY;
        target = window.scrollY;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScrollSync, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScrollSync);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return null;
}
