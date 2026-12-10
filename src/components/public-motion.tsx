'use client';

import {inView} from 'motion';
import {useEffect} from 'react';
import {usePathname} from '@/i18n/navigation';

export function PublicMotion() {
  const path = usePathname();

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    const stop = inView(main.querySelectorAll<HTMLElement>('[data-hud-reveal]'), element => {
      if (!reduced.matches) (element as HTMLElement).dataset.hudInView = '';
    }, {margin: '0px 0px 8% 0px'});

    function pull(event: PointerEvent) {
      if (reduced.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLAnchorElement>('.hud-hero .hud-button');
      if (!button) return;
      const bounds = button.getBoundingClientRect();
      button.style.setProperty('--nudge-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 9}px`);
      button.style.setProperty('--nudge-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 7}px`);
    }
    function release(event: PointerEvent) {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>('.hud-hero .hud-button');
      if (!button || (event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) return;
      button.style.removeProperty('--nudge-x');
      button.style.removeProperty('--nudge-y');
    }

    main.addEventListener('pointermove', pull, {passive: true});
    main.addEventListener('pointerout', release, {passive: true});
    return () => {
      stop();
      main.removeEventListener('pointermove', pull);
      main.removeEventListener('pointerout', release);
    };
  }, [path]);

  return null;
}
