'use client';

import {ArrowUpRight, Menu, Moon, Sun, X} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {publicPages, publicRoutes} from '@/data/routes';
import {sceneForPage, viewfinder} from '@/data/viewfinder';
import {Link, usePathname} from '@/i18n/navigation';

const languages = {ru: 'Русский', uz: 'O‘zbekcha', en: 'English'} as const;
const languageOrder = ['ru', 'uz', 'en'] as const;
const primaryScenes = ['work', 'pricing', 'process', 'faq', 'studio'] as const;
const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: viewfinder.timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit'
});

function subscribeToHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  window.addEventListener('popstate', listener);
  return () => {
    window.removeEventListener('hashchange', listener);
    window.removeEventListener('popstate', listener);
  };
}

function Clock() {
  const [time, setTime] = useState('');
  const t = useTranslations('hud');

  useEffect(() => {
    const tick = () => setTime(clockFormat.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="hud-clock">
      <span aria-hidden="true">SYS.TIME <b>•</b> TAS </span>
      <span className="sr-only">{t('clock')} </span>
      {time || '––:––:––'} <span>UTC{viewfinder.utcOffset}</span>
    </div>
  );
}

export function SiteNavigation({brand}: {brand: string}) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations();
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash.slice(1), () => '');
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const onHome = pathname === '/';
  const activePage = publicPages.find(page => publicRoutes[page] === pathname);
  const activeScene = onHome ? hash || 'start' : activePage && sceneForPage[activePage];

  useEffect(() => {
    const desktop = matchMedia('(min-width: 981px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = theme;
    try {
      localStorage.setItem('dinami-theme', theme);
    } catch {
      // Keep the selected theme for the current document.
    }
  }

  const shoot = <>{t('hud.shoot')} <ArrowUpRight size={14} aria-hidden="true" /></>;

  return (
    <header className="hud-header">
      <Link href="/" className="hud-brand">
        <span className="hud-brand-mark" aria-hidden="true" />
        {brand}
      </Link>
      <nav className="hud-site-links" aria-label={t('ui.navigation')}>
        {primaryScenes.map(scene => onHome ? (
          <a key={scene} href={`#${scene}`} aria-current={scene === activeScene ? 'location' : undefined}>{t(`hud.scenes.${scene}`)}</a>
        ) : (
          <Link key={scene} href={{pathname: '/', hash: scene}} aria-current={scene === activeScene ? 'location' : undefined}>{t(`hud.scenes.${scene}`)}</Link>
        ))}
      </nav>
      <Clock />
      <div className="hud-header-controls">
        <nav aria-label={t('ui.language')} className="hud-languages">
          {languageOrder.map(language => (
            <Link key={language} href={{pathname, hash: hash || undefined}} locale={language}
              lang={language} aria-label={languages[language]} aria-current={language === locale ? 'page' : undefined}>
              {language.toUpperCase()}
            </Link>
          ))}
        </nav>
        <button className="hud-theme" type="button" onClick={toggleTheme} aria-label={t('ui.toggleTheme')}>
          <span className="hud-dark"><Moon size={13} />{t('hud.dark')}</span>
          <span className="hud-light"><Sun size={13} />{t('hud.light')}</span>
        </button>
        {onHome ? <a className="hud-header-cta hud-button" href="#brief">{shoot}</a>
          : <Link className="hud-header-cta hud-button" href="/contact">{shoot}</Link>}
        <button className="hud-menu-toggle" type="button" ref={menuButton}
          onClick={() => {dialog.current?.showModal(); setOpen(true);}}
          aria-controls="mobile-navigation" aria-expanded={open} aria-haspopup="dialog" aria-label={t('ui.openMenu')}>
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>
      <dialog id="mobile-navigation" ref={dialog} className="hud-menu" aria-label={t('ui.navigation')}
        onClose={() => {
          setOpen(false);
          menuButton.current?.focus();
        }}>
        <div className="hud-menu-top">
          <span>{brand}</span>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={t('ui.closeMenu')}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t('ui.navigation')}>
          {publicPages.map(page => (
            <Link key={page} href={publicRoutes[page]} aria-current={pathname === publicRoutes[page] ? 'page' : undefined}
              onClick={() => dialog.current?.close()}>
              {t(`nav.${page}`)} <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
