import Image from 'next/image';
import {ArrowUpRight, Film} from 'lucide-react';
import {getTranslations} from 'next-intl/server';
import {ReelTransport} from './reel-transport';

type Reel = {id: string; url: string; title?: string; description?: string; cover?: string};

export async function ReelViewer({reels, layout = 'strip'}: {
  reels: readonly Reel[]; layout?: 'featured' | 'gallery' | 'strip';
}) {
  const t = await getTranslations();
  if (!reels.length) return <p>{t('ui.noPublishedItems')}</p>;

  return (
    <div className={`studio-reels studio-reels--${layout}`}>
      <ul id={layout === 'strip' ? 'reel-track' : undefined} className="studio-reel-list">
        {reels.map((reel, index) => {
          const title = reel.title || t('ui.reel', {number: String(index + 1).padStart(2, '0')});
          return (
            <li key={reel.id}>
              <a className="studio-reel" href={reel.url} target="_blank" rel="noopener noreferrer">
                <div className="studio-reel-media" data-cover={Boolean(reel.cover)}>
                  {reel.cover && <Image src={reel.cover} alt="" fill unoptimized
                    sizes={layout === 'featured' ? '(max-width: 640px) 100vw, 58vw' : '(max-width: 640px) 68vw, 29vw'} />}
                  {!reel.cover && <Film className="studio-reel-placeholder" size={34} strokeWidth={1.2} aria-hidden="true" />}
                  <span className="studio-reel-arrow"><ArrowUpRight size={20} aria-hidden="true" /></span>
                </div>
                <div className="studio-reel-caption">
                  <h3>{title}</h3>
                  {reel.description && <p>{reel.description}</p>}
                  <span>{t('ui.openReel')} <ArrowUpRight size={13} aria-hidden="true" /></span>
                  <span className="sr-only"> ({t('ui.externalTab')})</span>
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
