import {notFound} from 'next/navigation';
import {hasLocale} from 'next-intl';
import {locales} from '@/i18n/locales';
import {adminSections, isAdminSection} from '@/server/admin-sections';
import {requireAdmin} from '@/server/auth/session';
import {getEditorData} from '@/server/cms/editor';
import {ContentEditor} from './editor';

export default async function AdminSectionPage({params, searchParams}: {
  params: Promise<{section: string}>;
  searchParams: Promise<{locale?: string}>;
}) {
  await requireAdmin();
  const {section} = await params;
  if (!isAdminSection(section)) notFound();
  const {locale: requested} = await searchParams;
  const locale = hasLocale(locales, requested) ? requested : 'en';
  const data = await getEditorData(section, locale);

  return (
    <>
      <h1>{adminSections[section]}</h1>
      {data ? <ContentEditor key={`${section}:${locale}`} data={data} locale={locale} /> : <p>The local database is unavailable.</p>}
    </>
  );
}
