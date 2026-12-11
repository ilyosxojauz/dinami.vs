'use client';

import {ArrowLeft, ArrowRight} from 'lucide-react';
import {useId, useRef, useState, type ReactNode} from 'react';

type Slide = {id: string; label: string; content: ReactNode};

export function PricingCarousel({slides, initialIndex, label, previous, next}: {
  slides: Slide[]; initialIndex: number; label: string; previous: string; next: string;
}) {
  const track = useId();
  const [active, setActive] = useState(initialIndex);
  const touch = useRef<{id: number; x: number; y: number} | null>(null);
  const count = slides.length;

  function advance(direction: number) {
    setActive(index => (index + direction + count) % count);
  }

  return (
    <div className="studio-carousel" role="region" aria-label={label} onKeyDown={event => {
      if (count < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        advance(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
      <ul className="studio-carousel-track" id={track}
        onPointerDown={event => {
          if (count < 2 || !event.isPrimary || event.pointerType === 'mouse' ||
            (event.target instanceof Element && event.target.closest('a,button'))) return;
          touch.current = {id: event.pointerId, x: event.clientX, y: event.clientY};
        }}
        onPointerCancel={() => {touch.current = null;}}
        onPointerUp={event => {
          const start = touch.current;
          touch.current = null;
          if (start?.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) advance(dx < 0 ? 1 : -1);
        }}>
        {slides.map(({id, content}, index) => {
          const distance = (index - active + count) % count;
          const position = distance === 0 ? 'active'
            : distance === 1 ? 'next' : distance === count - 1 ? 'previous' : 'hidden';
          return <li key={id} className="studio-price-card" data-position={position}
            inert={position !== 'active'}>{content}</li>;
        })}
      </ul>
      {count > 1 && <div className="studio-carousel-controls">
        <button type="button" className="studio-icon-button" aria-label={previous} aria-controls={track} onClick={() => advance(-1)}>
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="studio-carousel-options">
          {slides.map(({id, label}, index) => <button key={id} type="button" aria-label={label} aria-pressed={index === active}
            aria-controls={track} onClick={() => setActive(index)}><span aria-hidden="true" /></button>)}
        </div>
        <button type="button" className="studio-icon-button" aria-label={next} aria-controls={track} onClick={() => advance(1)}>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>}
      <p role="status" className="sr-only">{slides[active].label} · {active + 1} / {count}</p>
    </div>
  );
}
