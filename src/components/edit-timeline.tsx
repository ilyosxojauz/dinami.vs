'use client';

import {useTranslations} from 'next-intl';
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {publicPages, publicRoutes} from '@/data/routes';
import {sceneForPage, timelineScenes, viewfinder, type TimelineScene} from '@/data/viewfinder';
import {Link, usePathname} from '@/i18n/navigation';

const steps = timelineScenes.length;

function timecode(progress: number) {
  const seconds = Math.round(progress * viewfinder.duration);
  return `00:${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function EditTimeline() {
  const t = useTranslations('hud');
  const pathname = usePathname();
  const home = pathname === '/';
  const page = publicPages.find(item => publicRoutes[item] === pathname) ?? 'home';
  const [position, setPosition] = useState<{progress: number; active: TimelineScene}>({progress: 0, active: 'start'});
  const stops = useRef<number[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    const main = document.getElementById('main');
    const header = document.querySelector<HTMLElement>('.hud-header');
    let frame = 0;

    function update() {
      frame = 0;
      const y = window.scrollY;
      const last = Math.max(0, root.scrollHeight - innerHeight);
      const offset = (header?.offsetHeight ?? 0) + 8;
      const sceneStops = home ? timelineScenes.map((scene, index) => {
        const section = document.getElementById(scene);
        if (!index) return 0;
        return section ? Math.max(0, Math.min(last, section.getBoundingClientRect().top + y - offset)) : last;
      }) : [];
      stops.current = [...sceneStops, last];

      if (!home) {
        setPosition({progress: last ? Math.min(1, y / last) : 0, active: sceneForPage[page]});
        return;
      }
      const index = Math.max(0, sceneStops.findLastIndex(stop => stop <= y + 1));
      const start = sceneStops[index];
      const end = stops.current[index + 1];
      const fraction = end > start ? Math.max(0, Math.min(1, (y - start) / (end - start))) : Number(y > 0);
      setPosition({progress: (index + fraction) / steps, active: timelineScenes[index]});
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    if (main) observer.observe(main);
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [home, page]);

  function seek(progress: number) {
    const sections = stops.current;
    if (sections.length < 2) return;
    const segment = Math.min(steps - 1, Math.floor(progress * steps));
    const start = sections[segment];
    const end = sections[segment + 1];
    window.scrollTo({top: start + (end - start) * (progress * steps - segment), behavior: 'instant'});
  }

  const active = home ? position.active : sceneForPage[page];
  const value = home ? position.progress : ((timelineScenes.indexOf(active) + position.progress) / steps);
  const currentTime = timecode(value);

  return (
    <nav className="hud-timeline" aria-label={t('timeline')}>
      <span className="hud-record"><i aria-hidden="true" />REC</span>
      <div className="hud-ruler" style={{'--playhead': `${value * 100}%`} as CSSProperties}>
        <div className="hud-ruler-track">
          <div className="hud-ruler-ticks" aria-hidden="true">
            {Array.from({length: 57}, (_, index) => <i key={index} />)}
          </div>
          <div className="hud-ruler-fill" aria-hidden="true" />
          <div className="hud-playhead" aria-hidden="true" />
          {home && <input type="range" min="0" max="1000" value={Math.round(value * 1000)}
            aria-label={t('seek')} aria-valuetext={currentTime}
            onChange={event => seek(event.currentTarget.valueAsNumber / 1000)} />}
        </div>
        <ol className="hud-markers">
          {timelineScenes.map((scene, index) => {
            const props = {title: t(`scenes.${scene}`), 'aria-label': t(`scenes.${scene}`),
              'aria-current': scene === active ? ('location' as const) : undefined};
            const label = `/0${index + 1}`;
            return (
              <li key={scene}>
                {home ? <a href={`#${scene}`} {...props}>{label}</a>
                  : <Link href={{pathname: '/', hash: scene}} {...props}>{label}</Link>}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="hud-timecode">
        <span>{currentTime}<span className="hud-runtime"> / {timecode(1)}</span></span>
        <span className="hud-current-scene">{t(`scenes.${active}`)}</span>
      </div>
    </nav>
  );
}
