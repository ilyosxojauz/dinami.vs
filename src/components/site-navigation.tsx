'use client';

import {ArrowUpRight, Menu, Moon, Sun, X} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {useSearchParams} from 'next/navigation';
import {Suspense, useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {publicPages, publicRoutes} from '@/data/routes';
import {Link, usePathname} from '@/i18n/navigation';

const languages = {uz: 'O‘zbekcha', ru: 'Русский', en: 'English'} as const;
const languageOrder = ['uz', 'ru', 'en'] as const;
const primaryLinks = [{page: 'works', hash: 'work'}, {page: 'services', hash: 'services'}, {page: 'about', hash: 'studio'}] as const;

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
  const t = useTranslations('ui');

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

  return <button className="studio-icon-button studio-theme" type="button" onClick={toggleTheme} aria-label={t('toggleTheme')}>
    <Sun className="studio-dark-icon" size={17} aria-hidden="true" />
    <Moon className="studio-light-icon" size={17} aria-hidden="true" />
  </button>;
}

export function SiteNavigation({brand}: {brand: string}) {
  const pathname = usePathname();
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const onHome = pathname === '/';

  useEffect(() => {
    const desktop = matchMedia('(min-width: 921px)');
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) dialog.current?.close();
    };
    const update = () => setScrolled(window.scrollY > 24);
    desktop.addEventListener('change', closeOnDesktop);
    window.addEventListener('scroll', update, {passive: true});
    update();
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      window.removeEventListener('scroll', update);
    };
  }, []);

  function closeMenu() {
    dialog.current?.close();
  }

  const contact = <>{t('studio.contactButton')} <ArrowUpRight size={15} aria-hidden="true" /></>;

  return (
    <header className="studio-header" data-solid={!onHome || scrolled}>
      <div className="studio-container studio-header-inner">
        <Link href="/" className="studio-brand">{brand}</Link>
        <nav className="studio-site-links" aria-label={t('ui.navigation')}>
          {primaryLinks.map(({page, hash}) => onHome ? (
            <a key={page} href={`#${hash}`}>{t(`nav.${page}`)}</a>
          ) : (
            <Link key={page} href={{pathname: '/', hash}} aria-current={pathname === publicRoutes[page] ? 'page' : undefined}>
              {t(`nav.${page}`)}
            </Link>
          ))}
        </nav>
        <div className="studio-header-controls">
          <ThemeToggle />
          <LanguageSelector className="studio-header-languages" />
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
          <Link href="/" className="studio-brand" onClick={closeMenu}>{brand}</Link>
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
