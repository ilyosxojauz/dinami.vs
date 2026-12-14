import type {Metadata} from 'next';
import {ArrowUpRight} from 'lucide-react';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {ReactNode} from 'react';
import {EditTimeline} from '@/components/edit-timeline';
import {PublicMotion} from '@/components/public-motion';
import {LanguageSelector, SiteNavigation} from '@/components/site-navigation';
import {publicPages, publicRoutes} from '@/data/routes';
import {restoreTheme, viewfinder} from '@/data/viewfinder';
import {getPublicStudio} from '@/server/db/content';
import {Link} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';
import '../globals.css';
import './studio.css';
import './hud.css';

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
      <body className="studio-site flex min-h-dvh flex-col">
        <a className="skip-link" href="#main">{t('ui.skip')}</a>
        <NextIntlClientProvider>
          <PublicMotion />
          <SiteNavigation brand={studio.name} contactLabel={t('ui.contact')} />
          <aside className="hud-rail" aria-hidden="true">
            <span className="hud-calibration" />
            <span>{t('studio.videoProduction')} · {t('hud.city')} · {viewfinder.edition}</span>
            <span>{viewfinder.version}</span>
          </aside>
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col">{children}</main>
          <footer className="studio-footer">
            <div className="studio-container studio-footer-inner">
              <div>
                <Link href="/" className="studio-brand"><span className="hud-brand-mark" aria-hidden="true" />{studio.name}</Link>
                <p>{t('ui.footer')}</p>
              </div>
              <nav aria-label={t('ui.footerNavigation')} className="studio-footer-links">
                {footerPages.map(page => <Link key={page} href={publicRoutes[page]}>{t(`nav.${page}`)}</Link>)}
              </nav>
              <div className="studio-footer-controls">
                <a className="studio-text-link" href={studio.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="sr-only"> ({t('ui.externalTab')})</span>
                </a>
                <LanguageSelector />
              </div>
            </div>
          </footer>
          <EditTimeline />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
