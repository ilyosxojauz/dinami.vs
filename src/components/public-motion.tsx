'use client';

import {animate, inView} from 'motion';
import {useEffect} from 'react';
import {usePathname} from '@/i18n/navigation';

function pointerPosition(position: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (position - start) / (end - start)));
}

function observePointerDepth(main: HTMLElement) {
  let surface: HTMLElement | null = null;
  let frame = 0;
  const variables = ['--depth-angle-x', '--depth-angle-y', '--depth-light-x', '--depth-light-y'];

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!surface) return;
    for (const variable of variables) surface.style.removeProperty(variable);
    surface.removeAttribute('data-depth-hover');
    surface = null;
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    const next = event.target.closest<HTMLElement>('[data-depth-surface]');
    if (next !== surface) reset();
    if (!next) return;
    surface = next;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = 0;
      const {left, top, width, height} = next.getBoundingClientRect();
      if (!width || !height) return;
      const x = pointerPosition(event.clientX, left, left + width);
      const y = pointerPosition(event.clientY, top, top + height);
      next.style.setProperty('--depth-angle-x', `${(0.5 - y) * 20}deg`);
      next.style.setProperty('--depth-angle-y', `${(x - 0.5) * 26}deg`);
      next.style.setProperty('--depth-light-x', `${x * 100}%`);
      next.style.setProperty('--depth-light-y', `${y * 100}%`);
      next.setAttribute('data-depth-hover', '');
    });
  }

  function leave(event: PointerEvent) {
    if (event.relatedTarget instanceof Node && surface?.contains(event.relatedTarget)) return;
    reset();
  }

  main.addEventListener('pointermove', move, {passive: true});
  main.addEventListener('pointerout', leave, {passive: true});
  window.addEventListener('blur', reset);
  window.addEventListener('scroll', reset, {passive: true, capture: true});
  return () => {
    main.removeEventListener('pointermove', move);
    main.removeEventListener('pointerout', leave);
    window.removeEventListener('blur', reset);
    window.removeEventListener('scroll', reset, true);
    reset();
  };
}

export function PublicMotion() {
  const path = usePathname();

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const sections = main.querySelectorAll<HTMLElement>('[data-reveal], [data-depth-reveal]');
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const animations: ReturnType<typeof animate>[] = [];

    const observe = () => {
      if (preference.matches) return;
      const stopReveal = inView(sections, element => {
        const section = element as HTMLElement;
        if (!section.hasAttribute('data-revealed') && !section.contains(document.activeElement)) {
          section.setAttribute('data-revealed', '');
          if (section.hasAttribute('data-depth-reveal')) return;
          const delay = Number.parseFloat(section.style.getPropertyValue('--reveal-delay')) || 0;
          animations.push(animate(section, {opacity: [.2, 1], y: [19, 0]}, {
            duration: .64, delay: delay / 1000, ease: [.22, .8, .24, 1]
          }));
        }
      }, {margin: '0px 0px -28px 0px'});
      const stopPointer = observePointerDepth(main);
      return () => {
        stopReveal();
        stopPointer();
      };
    };

    let stop = observe();
    function update() {
      stop?.();
      animations.splice(0).forEach(animation => animation.complete());
      stop = observe();
    }

    preference.addEventListener('change', update);
    return () => {
      stop?.();
      animations.splice(0).forEach(animation => animation.complete());
      preference.removeEventListener('change', update);
    };
  }, [path]);

  return null;
}
