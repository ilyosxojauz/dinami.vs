import {getLocale, getTranslations} from 'next-intl/server';
import Link from 'next/link';
import {restoreTheme} from '@/data/viewfinder';
import './globals.css';

export default async function GlobalNotFound() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations()]);

  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html: restoreTheme}} /></head>
      <body className="missing-page">
        <main>
          <h1>404</h1>
          <p>{t('hud.pageMissing')}</p>
          <Link href={`/${locale}`}>{t('nav.home')}</Link>
        </main>
      </body>
    </html>
  );
}
