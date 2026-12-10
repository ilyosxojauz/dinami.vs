'use client';

import {ArrowUpRight} from 'lucide-react';
import {useCallback, useEffect, useRef} from 'react';

const sessionKey = 'dinami-boot-played';
const duration = 1.1;
let played = false;

export function BootIntro({brand, skip, initializing}: {brand: string; skip: string; initializing: string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const finish = useCallback(() => {
    if (!dialog.current?.open) return;
    played = true;
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // The in-memory flag still covers navigation in this document.
    }
    dialog.current.close();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    if (!element || played || motionPreference.matches || typeof element.showModal !== 'function') return;
    try {
      if (sessionStorage.getItem(sessionKey) || window.location.hash) return;
    } catch {
      // This tab can still use the in-memory flag.
    }

    element.showModal();
    const timer = window.setTimeout(finish, duration * 1000);
    motionPreference.addEventListener('change', finish);
    return () => {
      window.clearTimeout(timer);
      motionPreference.removeEventListener('change', finish);
      if (element.open) element.close();
    };
  }, [finish]);

  return (
    <dialog ref={dialog} className="boot-screen" aria-labelledby="boot-title"
      onCancel={event => {event.preventDefault(); finish();}}>
      <div className="boot-shell">
        <div className="boot-top viewfinder-type">
          <p className="boot-id">{brand}{' // BOOT'}</p>
          <span aria-hidden="true">● REC / 00:00:00:00</span>
        </div>
        <div className="boot-title-mask"><p id="boot-title">{brand}</p></div>
        <p className="viewfinder-type boot-status">{initializing}</p>
        <div className="boot-track" aria-hidden="true">
          <span />
        </div>
        <div className="boot-meter" aria-hidden="true" />
        <button type="button" className="boot-skip viewfinder-type" autoFocus onClick={finish}>
          {skip} <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  );
}
