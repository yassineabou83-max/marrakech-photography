import { useEffect, useMemo, useState } from 'react';
import { PROJECTS } from '../data/projects';
import { SITE } from '../data/site';

const SESSION_KEY = 'yassine_intro_done';

declare global {
  interface Window {
    __bendIntroDone?: boolean;
  }
}

export function IntroLoader() {
  const frames = useMemo(() => PROJECTS.slice(0, 12).map((p) => p.cover), []);

  const shouldSkip = useMemo(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return true;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  }, []);

  const [visible, setVisible] = useState(!shouldSkip);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const finishImmediately = () => {
      window.__bendIntroDone = true;
      window.dispatchEvent(new Event('bend:intro'));
    };

    if (shouldSkip) {
      finishImmediately();
      return;
    }

    // Preload sequence frames so flips at 7fps are instantaneous
    frames.forEach((src) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = src;
    });

    const durationMs = 2400;
    const frameIntervalMs = Math.round(1000 / 7); // 7 fps matching Aren Vale
    const start = performance.now();
    let rafId = 0;

    const frameTimer = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % frames.length);
    }, frameIntervalMs);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // Light ease so counter accelerates gracefully then lands solidly at 100
      const eased = 1 - Math.pow(1 - t, 1.85);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.clearInterval(frameTimer);
        try {
          window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore storage restrictions
        }
        setExiting(true);
        window.__bendIntroDone = true;
        window.dispatchEvent(new Event('bend:intro'));
        window.setTimeout(() => {
          setVisible(false);
        }, 700);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(frameTimer);
    };
  }, [frames, shouldSkip]);

  if (!visible) return null;

  const counter = String(progress).padStart(3, '0');

  return (
    <div
      className={`intro-loader${exiting ? ' is-exiting' : ''}`}
      role="status"
      aria-label="Loading portfolio"
    >
      <p className="intro-loader__corner intro-loader__top-left text-ui">{SITE.name}</p>
      <p className="intro-loader__corner intro-loader__top-right text-ui">Developing</p>
      <div className="intro-loader__frame">
        <img src={frames[frameIndex]} alt="" decoding="sync" />
      </div>
      <p className="intro-loader__corner intro-loader__bottom-left text-ui">{SITE.location}</p>
      <p className="intro-loader__corner intro-loader__bottom-right text-ui tabular">{counter}</p>
    </div>
  );
}
