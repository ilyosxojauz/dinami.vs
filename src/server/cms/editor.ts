import 'server-only';

import type {AdminSection} from '@/server/admin-sections';
import {requireAdmin} from '@/server/auth/session';
import {getPublicStudio} from '@/server/db/content';
import {openDatabase} from '@/server/db/sqlite';
import {messages} from '@/i18n/messages';
import type {Locale} from '@/i18n/locales';
import type {PublicPage} from '@/data/routes';

type Translation = {id: string; locale: Locale; label: string; description: string};
type Ordered = {id: string; sort_order: number; visible: number};
export type ReelRow = Ordered & {url: string; cover_key: string | null; archived: number};
export type PriceRow = Ordered & {kind: 'video' | 'instagram'; quantity: number | null; amount_minor: number};
export type ServiceRow = Ordered & {archived: number};
export type PageRow = {
  page: PublicPage;
  title: string;
  introduction: string;
  seo_title: string;
  seo_description: string;
};

export async function getEditorData(section: AdminSection, locale: Locale) {
  await requireAdmin();
  if (section === 'settings') return {section, studio: await getPublicStudio()} as const;

  const db = openDatabase({readOnly: true});
  if (!db) return null;

  try {
    switch (section) {
      case 'portfolio':
        return {
          section,
          items: db.prepare('SELECT * FROM portfolio ORDER BY sort_order').all() as ReelRow[],
          translations: db.prepare('SELECT portfolio_id AS id, locale, title AS label, description FROM portfolio_translations').all() as Translation[]
        };
      case 'pricing':
        return {
          section,
          items: db.prepare('SELECT * FROM pricing_packages ORDER BY sort_order').all() as PriceRow[],
          translations: db.prepare('SELECT pricing_id AS id, locale, name AS label, description FROM pricing_translations').all() as Translation[]
        };
      case 'services':
        return {
          section,
          items: db.prepare('SELECT * FROM services ORDER BY sort_order').all() as ServiceRow[],
          translations: db.prepare('SELECT service_id AS id, locale, title AS label, description FROM service_translations').all() as Translation[]
        };
      case 'content': {
        const overrides = db.prepare('SELECT field, value FROM localized_site_copy WHERE locale = ?').all(locale) as {field: string; value: string}[];
        const stageLabels = db.prepare('SELECT service_id, title, description FROM service_translations WHERE locale = ?').all(locale) as
          {service_id: string; title: string; description: string}[];
        return {
          section,
          pages: db.prepare('SELECT page, title, introduction, seo_title, seo_description FROM page_content WHERE locale = ?').all(locale) as PageRow[],
          overrides: Object.fromEntries(overrides.map(({field, value}) => [field, value])) as Record<string, string>,
          stageLabels: new Map(stageLabels.map(row => [row.service_id, row])),
          defaults: messages[locale]
        };
      }
      case 'team':
        return {
          section, studio: await getPublicStudio(),
          pages: db.prepare("SELECT page, locale, title, introduction, seo_title, seo_description FROM page_content WHERE page = 'about'").all() as
            (PageRow & {locale: Locale})[]
        };
      case 'faq':
        return {
          section,
          items: db.prepare(`
            SELECT t.faq_id, t.question, t.answer, t.custom_answer FROM faq_translations t
            JOIN faq_items f ON f.id = t.faq_id WHERE t.locale = ? ORDER BY f.sort_order
          `).all(locale) as {faq_id: string; question: string; answer: string | null; custom_answer: string | null}[]
        };
    }
  } finally {
    db.close();
  }
}

export type EditorData = NonNullable<Awaited<ReturnType<typeof getEditorData>>>;
