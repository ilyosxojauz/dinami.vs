'use client';

import {ArrowLeft, ArrowRight} from 'lucide-react';
import {useId, useLayoutEffect, useRef, useState, type ReactNode} from 'react';

type Slide = {id: string; url: string; label: string; linkLabel: string; previewLabel: string; media: ReactNode};

export function FeaturedReelCarousel({slides, label, previous, next}: {
  slides: readonly Slide[]; label: string; previous: string; next: string;
}) {
  const trackId = useId();
  const track = useRef<HTMLUListElement>(null);
  const activeLink = useRef<HTMLAnchorElement>(null);
  const focusSelection = useRef(false);
  const gesture = useRef<{id: number; x: number; y: number} | null>(null);
  const swiped = useRef(false);
  const [selection, setSelection] = useState(0);
  const count = slides.length;
  const active = count ? selection % count : 0;

  useLayoutEffect(() => {
    if (focusSelection.current) activeLink.current?.focus({preventScroll: true});
    focusSelection.current = false;
  }, [active]);

  function advance(direction: -1 | 1, moveFocus = false) {
    focusSelection.current = moveFocus;
    setSelection(index => (index % count + direction + count) % count);
  }

  if (!count) return null;

  return (
    <div className="studio-reels studio-reels--featured" role="region" aria-label={label} onKeyDown={event => {
      if (count < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        advance(event.key === 'ArrowLeft' ? -1 : 1, track.current?.contains(document.activeElement));
      }
    }}>
      <ul ref={track} id={trackId} className="studio-featured-track" data-count={count} data-depth-reveal="panel"
        onClickCapture={event => {
          if (!swiped.current || !event.detail) return;
          swiped.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onPointerDown={event => {
          if (!event.isPrimary) return;
          swiped.current = false;
          if (count > 1 && event.pointerType !== 'mouse') {
            gesture.current = {id: event.pointerId, x: event.clientX, y: event.clientY};
          }
        }}
        onPointerCancel={() => {gesture.current = null;}}
        onPointerUp={event => {
          const start = gesture.current;
          if (start?.id !== event.pointerId) return;
          gesture.current = null;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
            swiped.current = true;
            advance(dx < 0 ? 1 : -1);
          }
        }}>
        {slides.map(({id, url, linkLabel, previewLabel, media}, index) => {
          const selected = index === active;
          const next = index === (active + 1) % count;
          const previous = index === (active + count - 1) % count;
          const position = selected ? 'active' : next ? 'next' : 'previous';
          return (
            <li className="studio-featured-slide" data-position={position} key={id} hidden={!selected && !next && !previous}>
              {selected ? (
                <a ref={activeLink} className="studio-reel" data-depth-surface="reel" href={url} target="_blank" rel="noopener noreferrer" aria-label={linkLabel}>
                  {media}
                </a>
              ) : (
                <button type="button" className="studio-reel" tabIndex={-1} aria-label={previewLabel} onClick={() => {
                  focusSelection.current = true;
                  setSelection(index);
                }}>
                  {media}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {count > 1 && <div className="studio-carousel-controls">
        <button type="button" className="studio-icon-button" aria-label={previous} aria-controls={trackId} onClick={() => advance(-1)}>
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="studio-carousel-options">
          {slides.map(({id, label}, index) => <button key={id} type="button" aria-label={label} aria-pressed={active === index}
            aria-controls={trackId} onClick={() => setSelection(index)}><span aria-hidden="true" /></button>)}
        </div>
        <button type="button" className="studio-icon-button" aria-label={next} aria-controls={trackId} onClick={() => advance(1)}>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>}
      <p className="sr-only" role="status" aria-atomic="true">{slides[active].label}</p>
    </div>
  );
}
