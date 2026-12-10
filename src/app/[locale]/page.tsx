import type {Metadata} from 'next';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {connection} from 'next/server';
import {PublicPageView} from '@/components/public-page';
import {routing} from '@/i18n/routing';
import {getPublicSeo} from '@/server/db/content';

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [t, seo] = await Promise.all([getTranslations({locale, namespace: 'ui'}), getPublicSeo(locale, 'home')]);
  return {...(seo.title ? {title: seo.title} : {}), description: seo.description || t('summary')};
}

export default async function Home({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  await connection();
  return <PublicPageView page="home" />;
}
