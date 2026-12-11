'use client';

import {animate, inView} from 'motion';
import {useEffect} from 'react';
import {usePathname} from '@/i18n/navigation';

export function PublicMotion() {
  const path = usePathname();

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const sections = main.querySelectorAll<HTMLElement>('[data-reveal]');
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const animations: ReturnType<typeof animate>[] = [];

    function observe() {
      if (preference.matches) return;
      return inView(sections, element => {
        const section = element as HTMLElement;
        if (!section.hasAttribute('data-revealed') && !section.contains(document.activeElement)) {
          section.setAttribute('data-revealed', '');
          const delay = Number.parseFloat(section.style.getPropertyValue('--reveal-delay')) || 0;
          animations.push(animate(section, {opacity: [.2, 1], y: [19, 0]}, {
            duration: .64, delay: delay / 1000, ease: [.22, .8, .24, 1]
          }));
        }
      }, {margin: '0px 0px -28px 0px'});
    }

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
