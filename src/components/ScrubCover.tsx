import { useEffect, useRef, useState } from 'react';
import type { GalleryFrame } from '../data/projects';

interface ScrubCoverProps {
  cover: string;
  alt: string;
  frames: GalleryFrame[];
}

export function ScrubCover({ cover, alt, frames }: ScrubCoverProps) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const loadedRef = useRef<Set<number>>(new Set());
  const preloadedRef = useRef(false);

  const preloadFrames = () => {
    if (preloadedRef.current) return;
    preloadedRef.current = true;
    frames.forEach((frame, idx) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = frame.src;
      const mark = () => loadedRef.current.add(idx);
      if (im.complete) mark();
      else im.onload = mark;
    });
  };

  useEffect(() => {
    setActiveIndex(-1);
  }, [frames.length]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    preloadFrames();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || frames.length <= 1) return;
    preloadFrames();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / Math.max(rect.width, 1), 0), 0.9999);
    const idx = Math.floor(ratio * frames.length);
    if (loadedRef.current.has(idx)) {
      setActiveIndex(idx);
    }
  };

  const handlePointerLeave = () => {
    setActiveIndex(-1);
  };

  const currentFrame = activeIndex >= 0 ? frames[activeIndex] : null;

  return (
    <div
      className="project-card__media scrub-cover"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <img
        src={cover}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {currentFrame && (
        <img
          key={currentFrame.src}
          src={currentFrame.src}
          alt=""
          aria-hidden="true"
          decoding="sync"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      )}
      {frames.length > 1 && (
        <div
          className={`scrub-bars${activeIndex >= 0 ? ' is-active' : ''}`}
          aria-hidden="true"
        >
          {frames.map((_, idx) => (
            <span
              key={idx}
              className={`scrub-bars__seg${
                idx === (activeIndex >= 0 ? activeIndex : 0) ? ' is-current' : ''
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
