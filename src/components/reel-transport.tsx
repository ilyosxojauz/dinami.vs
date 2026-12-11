'use client';

import {ArrowLeft, ArrowRight} from 'lucide-react';
import {useEffect, useState} from 'react';

export function ReelTransport({track, previous, next}: {track: string; previous: string; next: string}) {
  const [position, setPosition] = useState({previous: false, next: false});

  useEffect(() => {
    const strip = document.getElementById(track);
    if (!strip) return;

    function update() {
      if (!strip) return;
      const {scrollLeft, clientWidth, scrollWidth} = strip;
      const previous = scrollLeft > 2;
      const next = scrollLeft + clientWidth < scrollWidth - 2;
      setPosition(current => current.previous === previous && current.next === next ? current : {previous, next});
    }

    const observer = new ResizeObserver(update);
    observer.observe(strip);
    strip.addEventListener('scroll', update, {passive: true});
    update();
    return () => {
      observer.disconnect();
      strip.removeEventListener('scroll', update);
    };
  }, [track]);

  function advance(direction: -1 | 1) {
    const strip = document.getElementById(track);
    const [first, second] = Array.from(strip?.children ?? []);
    if (!strip || !first || !second) return;

    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    strip.scrollBy({
      left: step * direction,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  return (
    <div className="reel-transport">
      <button type="button" className="studio-icon-button" aria-label={previous} aria-controls={track} disabled={!position.previous} onClick={() => advance(-1)}>
        <ArrowLeft size={19} aria-hidden="true" />
      </button>
      <button type="button" className="studio-icon-button" aria-label={next} aria-controls={track} disabled={!position.next} onClick={() => advance(1)}>
        <ArrowRight size={19} aria-hidden="true" />
      </button>
    </div>
  );
}
