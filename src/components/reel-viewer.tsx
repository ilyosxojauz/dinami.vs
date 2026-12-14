import Image from 'next/image';
import {ArrowUpRight, Film, Play} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import type {CSSProperties, ReactNode} from 'react';
import {FeaturedReelCarousel} from './featured-reel-carousel';
import {ReelTransport} from './reel-transport';

type Reel = {id: string; url: string; title?: string; description?: string; cover?: string};

function ReelMedia({cover, children}: {cover?: string; children: ReactNode}) {
  return (
    <div className="studio-reel-media">
      <span className="studio-reel-backplate" aria-hidden="true" />
      <div className="studio-reel-screen">
        {cover ? <Image src={cover} alt="" fill unoptimized /> :
          <Film className="studio-reel-placeholder" size={44} strokeWidth={1} aria-hidden="true" />}
        <span className="studio-reel-reflection" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

function ReelSlate({number, durationLabel}: {number: string; durationLabel: string}) {
  return <>
    <span className="hud-reel-slate">
      <span>REEL_{number} · 9:16</span>
      <span aria-hidden="true">--:--</span>
      <span className="sr-only">{durationLabel}</span>
    </span>
    <span className="hud-reel-play" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
  </>;
}

export async function ReelViewer({reels, layout = 'strip'}: {
  reels: readonly Reel[]; layout?: 'featured' | 'gallery' | 'strip';
}) {
  const t = await getTranslations();
  if (!reels.length) return <p>{t('ui.noPublishedItems')}</p>;
  const openReel = t('ui.openReel');
  const externalTab = t('ui.externalTab');
  const durationLabel = t('viewfinder.durationUnknown');
  const items = reels.map((reel, index) => ({
    ...reel,
    number: String(index + 1).padStart(2, '0'),
    title: reel.title || t('ui.reel', {number: String(index + 1).padStart(2, '0')})
  }));

  if (layout === 'featured') {
    return <FeaturedReelCarousel label={t('ui.featured')} previous={t('ui.previousReel')} next={t('ui.nextReel')}
      slides={items.map(({id, url, title, cover, number}) => ({
        id, url, label: title, linkLabel: `${title}. ${openReel} (${externalTab})`,
        previewLabel: t('hud.preview', {title}), media: (
          <ReelMedia cover={cover}><ReelSlate number={number} durationLabel={durationLabel} /></ReelMedia>
        )
      }))} />;
  }

  return (
    <div className={`studio-reels studio-reels--${layout}`}>
      <ul id={layout === 'strip' ? 'reel-track' : undefined} className="studio-reel-list">
        {items.map((reel, index) => {
          const delay = (index % 3) * 55;
          return (
            <li key={reel.id} data-depth-reveal="panel" style={{'--reveal-delay': `${delay}ms`} as CSSProperties}>
              <a className="studio-reel" data-depth-surface="reel" href={reel.url} target="_blank" rel="noopener noreferrer">
                <ReelMedia cover={reel.cover}><ReelSlate number={reel.number} durationLabel={durationLabel} /></ReelMedia>
                <div className="studio-reel-caption">
                  <div className="studio-reel-copy">
                    <h3>{reel.title}</h3>
                    {reel.description && <p>{reel.description}</p>}
                    <span className="studio-reel-action">
                      {openReel}
                      <span className="sr-only"> ({externalTab})</span>
                    </span>
                  </div>
                  <span className="studio-reel-link-icon" aria-hidden="true"><ArrowUpRight size={18} /></span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
      {layout === 'strip' && reels.length > 1 && <ReelTransport track="reel-track"
        previous={t('ui.previousReel')} next={t('ui.nextReel')} />}
    </div>
  );
}
