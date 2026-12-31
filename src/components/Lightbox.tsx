import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { GalleryFrame } from '../data/projects';

interface LightboxProps {
  frames: GalleryFrame[];
  index: number;
  onClose: () => void;
  onChange: (nextIndex: number) => void;
}

export function Lightbox({ frames, index, onClose, onChange }: LightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const count = frames.length;
  const active = frames[index];

  useEffect(() => {
    document.body.dataset.lightboxOpen = 'true';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChange((index + 1) % count);
      else if (e.key === 'ArrowLeft') onChange((index - 1 + count) % count);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      delete document.body.dataset.lightboxOpen;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [count, index, onChange, onClose]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 48) {
      if (dx < 0) onChange((index + 1) % count);
      else onChange((index - 1 + count) % count);
    }
  };

  if (!active) return null;

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${active.caption} (${index + 1} of ${count})`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="lightbox__top text-ui">
        <span className="lightbox__caption">{active.caption}</span>
        <span className="lightbox__counter tabular">
          {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </span>
        <button type="button" className="lightbox__close text-ui" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="lightbox__stage">
        {count > 1 && (
          <button
            type="button"
            className="lightbox__nav-btn lightbox__nav-btn--prev"
            aria-label="Previous image"
            onClick={() => onChange((index - 1 + count) % count)}
          >
            ←
          </button>
        )}

        <img src={active.src} alt={active.caption} className="lightbox__image" />

        {count > 1 && (
          <button
            type="button"
            className="lightbox__nav-btn lightbox__nav-btn--next"
            aria-label="Next image"
            onClick={() => onChange((index + 1) % count)}
          >
            →
          </button>
        )}
      </div>

      <div className="lightbox__thumbs" aria-label="Thumbnails">
        {frames.map((frame, i) => (
          <button
            key={`${frame.file}-${i}`}
            type="button"
            className={`lightbox__thumb${i === index ? ' is-active' : ''}`}
            aria-label={`Show ${frame.caption || `frame ${i + 1}`}`}
            onClick={() => onChange(i)}
          >
            <img src={frame.src} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
}
