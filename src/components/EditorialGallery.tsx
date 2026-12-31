import { useEffect, useRef, useState } from 'react';
import type { GalleryFrame } from '../data/projects';
import { Lightbox } from './Lightbox';

interface EditorialGalleryProps {
  frames: GalleryFrame[];
}

interface GalleryRow {
  type: 'pair' | 'triptych' | 'full' | 'quad';
  items: Array<{ frame: GalleryFrame; globalIndex: number }>;
}

/**
 * Splits frames into Aren Vale's repeating editorial rhythm:
 * 2-up pair -> 3-up asymmetric triptych -> full spread -> 4-up contact sheet,
 * adapting cleanly for 4, 5, or 6+ frames so there are no awkward orphan slots.
 */
function buildRows(frames: GalleryFrame[]): GalleryRow[] {
  const rows: GalleryRow[] = [];
  let cursor = 0;
  let pattern = 0;

  while (cursor < frames.length) {
    const remaining = frames.length - cursor;

    if (remaining === 1) {
      rows.push({
        type: 'full',
        items: [{ frame: frames[cursor], globalIndex: cursor }],
      });
      break;
    }

    if (remaining === 2) {
      rows.push({
        type: 'pair',
        items: [
          { frame: frames[cursor], globalIndex: cursor },
          { frame: frames[cursor + 1], globalIndex: cursor + 1 },
        ],
      });
      break;
    }

    if (remaining === 3) {
      rows.push({
        type: 'triptych',
        items: [
          { frame: frames[cursor], globalIndex: cursor },
          { frame: frames[cursor + 1], globalIndex: cursor + 1 },
          { frame: frames[cursor + 2], globalIndex: cursor + 2 },
        ],
      });
      break;
    }

    if (pattern % 4 === 0) {
      rows.push({
        type: 'pair',
        items: [
          { frame: frames[cursor], globalIndex: cursor },
          { frame: frames[cursor + 1], globalIndex: cursor + 1 },
        ],
      });
      cursor += 2;
    } else if (pattern % 4 === 1) {
      rows.push({
        type: 'triptych',
        items: [
          { frame: frames[cursor], globalIndex: cursor },
          { frame: frames[cursor + 1], globalIndex: cursor + 1 },
          { frame: frames[cursor + 2], globalIndex: cursor + 2 },
        ],
      });
      cursor += 3;
    } else if (pattern % 4 === 2) {
      rows.push({
        type: 'full',
        items: [{ frame: frames[cursor], globalIndex: cursor }],
      });
      cursor += 1;
    } else {
      const take = Math.min(4, remaining);
      rows.push({
        type: take === 4 ? 'quad' : 'triptych',
        items: Array.from({ length: take }, (_, i) => ({
          frame: frames[cursor + i],
          globalIndex: cursor + i,
        })),
      });
      cursor += take;
    }

    pattern += 1;
  }

  return rows;
}

function aspectFor(rowType: GalleryRow['type'], slotIndex: number): string {
  if (rowType === 'pair') return '702 / 860';
  if (rowType === 'triptych') {
    if (slotIndex === 1) return '702 / 900';
    return '345 / 420';
  }
  if (rowType === 'full') return '1416 / 860';
  return '345 / 440';
}

export function EditorialGallery({ frames }: EditorialGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('.gallery-reveal'));
    if (!nodes.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [frames]);

  const rows = buildRows(frames);

  return (
    <>
      <div ref={containerRef} className="editorial-gallery">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className={`gallery-row gallery-row--${row.type}`}>
            {row.items.map(({ frame, globalIndex }, slotIndex) => {
              const slotClass =
                row.type === 'triptych'
                  ? slotIndex === 0
                    ? 'gallery-slot-offset-1'
                    : slotIndex === 1
                      ? 'gallery-slot-center'
                      : 'gallery-slot-offset-3'
                  : '';

              return (
                <figure
                  key={`${frame.file}-${globalIndex}`}
                  className={`gallery-figure gallery-reveal ${slotClass}`.trim()}
                >
                  <button
                    type="button"
                    className="gallery-figure__btn"
                    style={{ aspectRatio: aspectFor(row.type, slotIndex) }}
                    aria-label={`Open ${frame.caption} in lightbox`}
                    onClick={() => setLightboxIndex(globalIndex)}
                  >
                    <img
                      src={frame.src}
                      alt={frame.caption}
                      className="gallery-figure__img"
                      loading={globalIndex < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  </button>
                  <figcaption className="gallery-figure__caption text-ui">
                    <span>{frame.caption}</span>
                    <span className="gallery-figure__num tabular">
                      {String(globalIndex + 1).padStart(2, '0')}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ))}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          frames={frames}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={(next) => setLightboxIndex(next)}
        />
      )}
    </>
  );
}
