'use client';

import {useTranslations} from 'next-intl';
import {useEffect, useState, type CSSProperties} from 'react';
import {publicPages, publicRoutes} from '@/data/routes';
import {sceneForPage, timelineScenes, viewfinder, type TimelineScene} from '@/data/viewfinder';
import {Link, usePathname} from '@/i18n/navigation';

const homeSections = ['start', 'work', 'services', 'pricing', 'process', 'studio', 'faq', 'brief'] as const satisfies readonly (TimelineScene | 'faq')[];
type Section = (typeof homeSections)[number];

function timecode(progress: number) {
  const frame = Math.round(progress * viewfinder.lastFrame);
  const seconds = Math.floor(frame / viewfinder.framesPerSecond);
  return [0, Math.floor(seconds / 60), seconds % 60, frame % viewfinder.framesPerSecond]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export function EditTimeline() {
  const t = useTranslations();
  const pathname = usePathname();
  const home = pathname === '/';
  const page = publicPages.find(item => publicRoutes[item] === pathname) ?? 'home';
  const [position, setPosition] = useState<{progress: number; active: Section}>({progress: 0, active: 'start'});
  const sceneLabels = {
    start: t('hud.scenes.start'), work: t('nav.works'), services: t('nav.services'), pricing: t('nav.pricing'),
    process: t('nav.process'), studio: t('nav.about'), brief: t('nav.contact')
  };

  useEffect(() => {
    const root = document.documentElement;
    const main = document.getElementById('main');
    const sections = home ? homeSections.map(section => ({section, element: document.getElementById(section)})) : [];
    let frame = 0;
    let last = 0;
    let sceneStops: {section: Section; top: number}[] = [];

    function measure() {
      last = Math.max(0, root.scrollHeight - window.innerHeight);
      const offset = window.innerHeight * .34;
      const y = window.scrollY;
      sceneStops = [];
      for (const {section, element} of sections) {
        if (!element) continue;
        const top = section === 'start' ? 0 : element.getBoundingClientRect().top + y - offset;
        sceneStops.push({section, top: Math.max(0, Math.min(last, top))});
      }
      schedule();
    }

    function update() {
      frame = 0;
      const y = window.scrollY;
      const progress = last ? Math.max(0, Math.min(1, y / last)) : 0;
      const active = home ? sceneStops.findLast(stop => stop.top <= y + 1)?.section ?? 'start' : sceneForPage[page];
      setPosition(previous => previous.progress === progress && previous.active === active ? previous : {progress, active});
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(measure);
    if (main) observer.observe(main);
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
    };
  }, [home, page]);

  function seek(progress: number) {
    const last = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({top: last * progress, behavior: 'instant'});
  }

  const active = home ? position.active : sceneForPage[page];
  const currentMarker = active === 'faq' ? 'studio' : active;
  const currentLabel = home && active !== 'faq' ? sceneLabels[active] : t(`nav.${home ? 'faq' : page}`);
  const value = position.progress;
  const currentTime = timecode(value);

  return (
    <nav className="hud-timeline" aria-label={t('hud.timeline')}>
      <span className="hud-record"><i aria-hidden="true" />REC</span>
      <div className="hud-ruler" style={{'--playhead': `${value * 100}%`} as CSSProperties}>
        <div className="hud-ruler-track">
          <div className="hud-ruler-ticks" aria-hidden="true">
            {Array.from({length: 57}, (_, index) => <i key={index} />)}
          </div>
          <div className="hud-ruler-fill" aria-hidden="true" />
          <div className="hud-playhead" aria-hidden="true" />
          <input type="range" min="0" max="1000" value={Math.round(value * 1000)}
            aria-label={t('hud.seek')} aria-valuetext={currentTime}
            onChange={event => seek(event.currentTarget.valueAsNumber / 1000)} />
        </div>
        <ol className="hud-markers">
          {timelineScenes.map((scene, index) => {
            const props = {title: sceneLabels[scene], 'aria-label': sceneLabels[scene],
              'aria-current': scene === currentMarker ? ('location' as const) : undefined};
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
        <span>{currentTime}</span>
        <span className="hud-current-scene">{currentLabel}</span>
      </div>
    </nav>
  );
}
