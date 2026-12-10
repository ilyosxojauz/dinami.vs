import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {connection} from 'next/server';
import {hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {PublicPageView} from '@/components/public-page';
import {publicPages} from '@/data/routes';
import {routing} from '@/i18n/routing';
import {getPublicSeo} from '@/server/db/content';

const sections = publicPages.filter(page => page !== 'home');
type Section = (typeof sections)[number];
type SectionProps = {
  params: Promise<{locale: string; section: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return sections.map(section => ({section}));
}

function isSection(section: string): section is Section {
  return sections.some(page => page === section);
}

export async function generateMetadata({params}: SectionProps): Promise<Metadata> {
  const {locale, section} = await params;
  if (!hasLocale(routing.locales, locale) || !isSection(section)) notFound();

  const [t, seo] = await Promise.all([getTranslations({locale}), getPublicSeo(locale, section)]);
  return {title: seo.title || t(`nav.${section}`), description: seo.description || t(`pages.${section}.intro`)};
}

export default async function SectionPage({params, searchParams}: SectionProps) {
  const {locale, section} = await params;
  if (!hasLocale(routing.locales, locale) || !isSection(section)) notFound();

  setRequestLocale(locale);
  await connection();
  const offer = section === 'contact' ? (await searchParams).offer : undefined;
  return <PublicPageView page={section} selectedOffer={typeof offer === 'string' ? offer : undefined} />;
}
