'use client';

import Image from 'next/image';
import {ArrowUpRight, Play, X} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {useEffect, useId, useRef, useState} from 'react';
import {viewfinder} from '@/data/viewfinder';
import {ReelTransport} from './reel-transport';

type Reel = {id: string; url: string; title?: string; description?: string; cover?: string};
type Selection = {reel: Reel; title: string; number: string};

export function ReelViewer({reels}: {reels: readonly Reel[]}) {
  const t = useTranslations();
  const track = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef(0);
  const [selection, setSelection] = useState<Selection | null>(null);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function close() {
    const element = dialog.current;
    if (!element?.open || element.hasAttribute('data-closing')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.close();
      return;
    }
    element.setAttribute('data-closing', '');
    closeTimer.current = window.setTimeout(() => element.close(), 165);
  }

  if (!reels.length) return <p>{t('ui.noPublishedItems')}</p>;

  return (
    <>
      {reels.length > 1 && <ReelTransport track={track} previous={t('ui.previousReel')} next={t('ui.nextReel')} />}
      <ul className="hud-reels" id={track}>
        {reels.map((reel, index) => {
          const number = String(index + 1).padStart(2, '0');
          const title = reel.title || t('hud.clip', {number});
          return (
            <li key={reel.id} data-hud-reveal>
              <a className="hud-reel" href={reel.url} target="_blank" rel="noopener noreferrer"
                aria-label={t('hud.preview', {title})}
                onClick={event => {
                  if (!dialog.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  trigger.current = event.currentTarget;
                  setSelection({reel, title, number});
                  dialog.current.showModal();
                }}>
                <div className="hud-reel-image">
                  {reel.cover && <Image src={reel.cover} alt="" fill unoptimized
                    sizes="(max-width: 760px) 50vw, 28vw" />}
                  <div className="hud-reel-slate" aria-hidden="true">
                    <span>CLIP_{number}</span><span>IG / REEL</span>
                  </div>
                  {!reel.cover && <div className="hud-reel-leader" aria-hidden="true">
                    <span>{viewfinder.monogram}</span>
                  </div>}
                  <span className="hud-reel-play" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
                  <span className="hud-reel-index" aria-hidden="true">/{number}</span>
                </div>
                <div className="hud-reel-caption">
                  <div><strong>{title}</strong>{reel.description && <p>{reel.description}</p>}</div>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </div>
              </a>
            </li>
          );
        })}
      </ul>
      <dialog ref={dialog} className="hud-viewer" aria-label={selection?.title ?? t('nav.works')}
        onClick={event => {if (event.currentTarget === event.target) close();}}
        onCancel={event => {event.preventDefault(); close();}}
        onClose={event => {
          event.currentTarget.removeAttribute('data-closing');
          setSelection(null);
          trigger.current?.focus();
        }}>
        <div className="hud-viewer-inner">
          <div className="hud-viewer-bar">
            <span><i className="hud-signal" aria-hidden="true" /> CLIP_{selection?.number} <span className="hud-viewer-label">/ {selection?.title}</span></span>
            <button type="button" onClick={close} aria-label={t('hud.closePreview')}><X size={23} /></button>
          </div>
          {selection && <>
            <div className="hud-viewer-screen">
              <iframe src={`${selection.reel.url}embed/`} title={selection.title} allow="fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            </div>
            <div className="hud-viewer-bar hud-viewer-footer">
              <span>{t('hud.playback')}</span>
              <a href={selection.reel.url} target="_blank" rel="noopener noreferrer">
                {t('ui.openReel')} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </>}
        </div>
      </dialog>
    </>
  );
}
