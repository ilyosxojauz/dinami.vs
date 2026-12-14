'use client';

import {ArrowUpRight, Menu, Moon, Sun, X} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {useSearchParams} from 'next/navigation';
import {Suspense, useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {publicPages, publicRoutes} from '@/data/routes';
import {viewfinder} from '@/data/viewfinder';
import {Link, usePathname} from '@/i18n/navigation';

const languages = {uz: 'O‘zbekcha', ru: 'Русский', en: 'English'} as const;
const languageOrder = ['uz', 'ru', 'en'] as const;
const primaryLinks = [
  {page: 'works', hash: 'work'}, {page: 'services', hash: 'services'},
  {page: 'process', hash: 'process'}, {page: 'pricing', hash: 'pricing'},
  {page: 'about', hash: 'studio'}, {page: 'contact', hash: 'brief'}
] as const;
const tashkentClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: viewfinder.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

function SystemClock() {
  const t = useTranslations('hud');
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const update = () => setTime(tashkentClock.format(new Date()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return <time className="hud-clock" aria-label={`${t('clock')} ${time}`}>
    <span>SYS.TIME · TAS</span> <b>{time}</b> <span>UTC{viewfinder.utcOffset}</span>
  </time>;
}

function subscribeToHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  window.addEventListener('popstate', listener);
  return () => {
    window.removeEventListener('hashchange', listener);
    window.removeEventListener('popstate', listener);
  };
}

function Languages({className, onChoose}: {className?: string; onChoose?: () => void}) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('ui');
  const searchParams = useSearchParams();
  const offer = pathname === '/contact' ? searchParams.get('offer') : null;
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash.slice(1), () => '');

  return (
    <nav aria-label={t('language')} className={`studio-languages ${className ?? ''}`}>
      {languageOrder.map(language => (
        <Link key={language} href={{pathname, hash: hash || undefined, query: offer ? {offer} : undefined}} locale={language}
          lang={language} hrefLang={language} aria-label={languages[language]}
          aria-current={language === locale ? 'page' : undefined} onClick={onChoose}>
          {language.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}

export function LanguageSelector(props: {className?: string; onChoose?: () => void}) {
  return <Suspense><Languages {...props} /></Suspense>;
}

function ThemeToggle() {
  const t = useTranslations();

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

  return <button className="studio-icon-button studio-theme" type="button" onClick={toggleTheme} aria-label={t('ui.toggleTheme')}>
    <span className="studio-dark-icon"><Moon size={14} aria-hidden="true" /><span>{t('hud.dark')}</span></span>
    <span className="studio-light-icon"><Sun size={14} aria-hidden="true" /><span>{t('hud.light')}</span></span>
  </button>;
}

export function SiteNavigation({brand, contactLabel}: {brand: string; contactLabel: string}) {
  const pathname = usePathname();
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const onHome = pathname === '/';

  useEffect(() => {
    const desktop = matchMedia('(min-width: 1081px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function closeMenu() {
    dialog.current?.close();
  }

  const contact = <>{contactLabel} <ArrowUpRight size={14} aria-hidden="true" /></>;

  return (
    <header className="studio-header">
      <div className="studio-container studio-header-inner">
        <Link href="/" className="studio-brand"><span className="hud-brand-mark" aria-hidden="true" />{brand}</Link>
        <nav className="studio-site-links" aria-label={t('ui.navigation')}>
          {primaryLinks.map(({page, hash}) => onHome ? (
            <a key={page} href={`#${hash}`}>{t(`nav.${page}`)}</a>
          ) : (
            <Link key={page} href={publicRoutes[page]} aria-current={pathname === publicRoutes[page] ? 'page' : undefined}>
              {t(`nav.${page}`)}
            </Link>
          ))}
        </nav>
        <SystemClock />
        <div className="studio-header-controls">
          <LanguageSelector className="studio-header-languages" />
          <ThemeToggle />
          {onHome ? <a className="hud-button studio-header-cta" href="#brief">{contact}</a>
            : <Link className="hud-button studio-header-cta" href="/contact">{contact}</Link>}
          <button className="studio-icon-button studio-menu-toggle" type="button" ref={menuButton}
            onClick={() => {dialog.current?.showModal(); setOpen(true);}}
            aria-controls="mobile-navigation" aria-expanded={open} aria-haspopup="dialog" aria-label={t('ui.openMenu')}>
            <Menu size={23} aria-hidden="true" />
          </button>
        </div>
      </div>
      <dialog id="mobile-navigation" ref={dialog} className="studio-menu" aria-label={t('ui.navigation')}
        onClose={() => {
          setOpen(false);
          menuButton.current?.focus({preventScroll: true});
        }}>
        <div className="studio-menu-top">
          <Link href="/" className="studio-brand" onClick={closeMenu}><span className="hud-brand-mark" aria-hidden="true" />{brand}</Link>
          <button className="studio-icon-button" type="button" onClick={closeMenu} aria-label={t('ui.closeMenu')}>
            <X size={23} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t('ui.navigation')} className="studio-menu-links">
          {publicPages.map(page => (
            <Link key={page} href={publicRoutes[page]} aria-current={pathname === publicRoutes[page] ? 'page' : undefined}
              onClick={closeMenu}>
              {t(`nav.${page}`)} <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <LanguageSelector onChoose={closeMenu} />
      </dialog>
    </header>
  );
}
