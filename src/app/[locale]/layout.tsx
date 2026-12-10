import type {Metadata} from 'next';
import {ArrowUpRight} from 'lucide-react';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {ReactNode} from 'react';
import {EditTimeline} from '@/components/edit-timeline';
import {MotionProvider} from '@/components/motion-provider';
import {PublicMotion} from '@/components/public-motion';
import {SiteNavigation} from '@/components/site-navigation';
import {publicPages, publicRoutes} from '@/data/routes';
import {restoreTheme} from '@/data/viewfinder';
import {getPublicStudio} from '@/server/db/content';
import {Link} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';
import '../globals.css';
import './viewfinder.css';

export async function generateMetadata(): Promise<Metadata> {
  const studio = await getPublicStudio();
  return {title: {default: studio.name, template: `%s | ${studio.name}`}};
}

const footerPages = publicPages.filter(page => page !== 'home');

export function generateStaticParams() {
  return routing.locales.map(locale => ({locale}));
}

export default async function LocaleLayout({
  children, params
}: {children: ReactNode; params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const [t, studio] = await Promise.all([getTranslations(), getPublicStudio(locale)]);

  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html: restoreTheme}} /></head>
      <body className="hud-site flex min-h-dvh flex-col">
        <a className="skip-link" href="#main">{t('ui.skip')}</a>
        <NextIntlClientProvider>
          <MotionProvider>
            <PublicMotion />
            <SiteNavigation brand={studio.name} />
            <div className="hud-rail hud-rail--left" aria-hidden="true">
              <span className="hud-calibration">{Array.from({length: 8}, (_, index) => <i key={index} />)}</span>
              <span className="hud-rail-label">{t('ui.production')} · {t('hud.city')} · 2026</span>
              <span>V2</span>
            </div>
            <div className="hud-rail hud-rail--right" aria-hidden="true"><span /><span>+</span><span /></div>
            <main id="main" tabIndex={-1} className="flex flex-1 flex-col">{children}</main>
            <footer className="hud-footer">
              <div className="hud-container hud-footer-inner">
                <div>
                  <Link href="/" className="hud-brand"><span className="hud-brand-mark" aria-hidden="true" />{studio.name}</Link>
                  <p>{t('ui.footer')}</p>
                </div>
                <nav aria-label={t('ui.footerNavigation')}>
                  {footerPages.map(page => <Link key={page} href={publicRoutes[page]}>{t(`nav.${page}`)}</Link>)}
                </nav>
                <a className="hud-footer-social" href={studio.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="sr-only"> ({t('ui.externalTab')})</span>
                </a>
              </div>
            </footer>
            <EditTimeline />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
