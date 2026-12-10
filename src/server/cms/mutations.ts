import 'server-only';

import {randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {z} from 'zod';
import {processStages, siteCopyFields} from '@/data/editable-copy';
import {faqIds} from '@/data/faq';
import {normalizeInstagramUrl} from '@/data/instagram';
import {publicPages} from '@/data/routes';
import {locales} from '@/i18n/locales';
import {openDatabase, transaction} from '@/server/db/sqlite';
import {coverStorage, prepareCover} from './media';

export class CmsInputError extends Error {}

const short = z.string().trim().max(140);
const long = z.string().trim().max(3000);
const checkbox = z.literal('on').optional().transform(value => value === 'on');
const idField = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
const whole = (maximum: number) => z.string().regex(/^(0|[1-9][0-9]{0,7})$/)
  .transform(Number).pipe(z.number().int().min(0).max(maximum));
const ordered = z.object({
  id: idField.optional(),
  position: whole(1_000_000).refine(value => value > 0, 'Enter a position of 1 or greater.'),
  visible: checkbox
});
const orderedEdit = ordered.extend({id: idField});
const money = z.string().regex(/^\d{1,6}(\.\d{1,2})?$/, 'Enter a price with up to two decimal places.')
  .transform(value => {
    const [dollars, cents = ''] = value.split('.');
    return Number(dollars) * 100 + Number(cents.padEnd(2, '0'));
  });

type Fields = Record<string, FormDataEntryValue>;
type OrderedTable = 'portfolio' | 'pricing_packages' | 'services';

function localized(fields: Fields, first: string, second: string, required = false) {
  return locales.map(locale => {
    const label = short.parse(fields[`${first}_${locale}`]);
    const description = long.parse(fields[`${second}_${locale}`]);
    if (required && (!label || !description)) {
      throw new CmsInputError(`Enter a title and description in ${locale.toUpperCase()}.`);
    }
    return {locale, label, description};
  });
}

function positionItem(db: DatabaseSync, table: OrderedTable, id: string, position: number) {
  const items = db.prepare(`SELECT id, sort_order FROM ${table} ORDER BY sort_order`).all() as {id: string; sort_order: number}[];
  const rest = items.filter(row => row.id !== id).map(row => row.id);
  rest.splice(position - 1, 0, id);
  const offset = (items.at(-1)?.sort_order ?? 0) + items.length + 1;
  db.prepare(`UPDATE ${table} SET sort_order = sort_order + ?`).run(offset);
  const change = db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`);
  rest.forEach((key, index) => change.run(index, key));
}

function nextPosition(db: DatabaseSync, table: OrderedTable) {
  return Number(db.prepare(`SELECT COALESCE(MAX(sort_order) + 1, 0) AS position FROM ${table}`).get()?.position);
}

function changeRequired(result: {changes: number | bigint}) {
  if (!result.changes) throw new CmsInputError('This item is no longer available. Refresh and try again.');
}

export async function updatePortfolio(db: DatabaseSync, fields: Fields) {
  const input = ordered.extend({
    url: z.string().trim().max(1024),
    removeCover: checkbox,
    cover: z.instanceof(File).optional()
  }).parse(fields);
  const url = normalizeInstagramUrl(input.url, 'reel');
  if (!url) throw new CmsInputError('Enter an HTTPS link to an Instagram Reel.');
  const translations = localized(fields, 'title', 'description');
  const upload = input.cover?.size ? input.cover : undefined;
  if (upload && input.removeCover) throw new CmsInputError('Choose either a replacement image or removal.');

  const newCover = upload ? await coverStorage.put(await prepareCover(upload)) : null;
  let superseded: string | null = null;
  try {
    superseded = transaction(db, () => {
      const id = input.id ?? randomUUID();
      const clash = db.prepare('SELECT id FROM portfolio WHERE url = ? AND id != ?').get(url, id);
      if (clash) throw new CmsInputError('That Reel is already in the portfolio. Check the archived items as well.');
      const current = db.prepare('SELECT cover_key FROM portfolio WHERE id = ? AND archived = 0').get(id);
      if (input.id && !current) throw new CmsInputError('This Reel is no longer available.');
      const previous = typeof current?.cover_key === 'string' ? current.cover_key : null;
      const cover = input.removeCover ? null : newCover ?? previous;
      if (input.id) {
        db.prepare('UPDATE portfolio SET url = ?, visible = ?, cover_key = ? WHERE id = ?').run(url, Number(input.visible), cover, id);
      } else {
        db.prepare('INSERT INTO portfolio (id, url, visible, cover_key, sort_order) VALUES (?, ?, ?, ?, ?)')
          .run(id, url, Number(input.visible), cover, nextPosition(db, 'portfolio'));
      }
      const save = db.prepare(`
        INSERT INTO portfolio_translations (portfolio_id, locale, title, description) VALUES (?, ?, ?, ?)
        ON CONFLICT(portfolio_id, locale) DO UPDATE SET title = excluded.title, description = excluded.description
      `);
      for (const copy of translations) save.run(id, copy.locale, copy.label, copy.description);
      positionItem(db, 'portfolio', id, input.position);
      return previous !== cover ? previous : null;
    });
  } catch (error) {
    if (newCover) await coverStorage.remove(newCover).catch(() => {});
    throw error;
  }

  if (superseded) {
    await coverStorage.remove(superseded).catch(error => console.error('Could not remove a superseded cover.', error));
  }
}

export function updatePrice(db: DatabaseSync, fields: Fields) {
  const input = orderedEdit.extend({price: money}).parse(fields);
  const translations = localized(fields, 'name', 'description');
  transaction(db, () => {
    changeRequired(db.prepare('UPDATE pricing_packages SET amount_minor = ?, visible = ? WHERE id = ?')
      .run(input.price, Number(input.visible), input.id));
    const save = db.prepare(`
      INSERT INTO pricing_translations (pricing_id, locale, name, description) VALUES (?, ?, ?, ?)
      ON CONFLICT(pricing_id, locale) DO UPDATE SET name = excluded.name, description = excluded.description
    `);
    for (const copy of translations) save.run(input.id, copy.locale, copy.label, copy.description);
    positionItem(db, 'pricing_packages', input.id, input.position);
  });
}

export function updateService(db: DatabaseSync, fields: Fields) {
  const input = ordered.parse(fields);
  const translations = localized(fields, 'title', 'description', true);
  transaction(db, () => {
    const id = input.id ?? randomUUID();
    if (input.id) {
      changeRequired(db.prepare('UPDATE services SET visible = ? WHERE id = ? AND archived = 0').run(Number(input.visible), id));
    } else {
      db.prepare('INSERT INTO services (id, visible, sort_order) VALUES (?, ?, ?)').run(id, Number(input.visible), nextPosition(db, 'services'));
    }
    const save = db.prepare(`
      INSERT INTO service_translations (service_id, locale, title, description) VALUES (?, ?, ?, ?)
      ON CONFLICT(service_id, locale) DO UPDATE SET title = excluded.title, description = excluded.description
    `);
    for (const copy of translations) save.run(id, copy.locale, copy.label, copy.description);
    positionItem(db, 'services', id, input.position);
  });
}

export function archiveItem(db: DatabaseSync, fields: Fields) {
  const {id, collection, operation} = z.object({
    id: idField, collection: z.enum(['portfolio', 'services']),
    operation: z.enum(['archive', 'restore']), confirm: z.literal('on', 'Confirm removal first.')
  }).parse(fields);
  const archived = Number(operation === 'archive');
  changeRequired(db.prepare(`UPDATE ${collection} SET archived = ? WHERE id = ? AND archived != ?`).run(archived, id, archived));
}

function saveCopy(db: DatabaseSync, field: string, locale: string, value: string) {
  if (!value) {
    db.prepare('DELETE FROM localized_site_copy WHERE field = ? AND locale = ?').run(field, locale);
    return;
  }
  db.prepare(`
    INSERT INTO localized_site_copy (field, locale, value) VALUES (?, ?, ?)
    ON CONFLICT(field, locale) DO UPDATE SET value = excluded.value
  `).run(field, locale, value);
}

export function updatePage(db: DatabaseSync, fields: Fields) {
  const input = z.object({
    page: z.enum(publicPages), locale: z.enum(locales),
    title: short.min(1, 'Enter a page heading.'), introduction: long.min(1, 'Enter an introduction.'),
    seoTitle: short, seoDescription: z.string().trim().max(320)
  }).parse(fields);
  db.prepare(`
    INSERT INTO page_content (page, locale, title, introduction, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(page, locale) DO UPDATE SET title = excluded.title, introduction = excluded.introduction,
      seo_title = excluded.seo_title, seo_description = excluded.seo_description
  `).run(input.page, input.locale, input.title, input.introduction, input.seoTitle, input.seoDescription);
}

export function updateSiteCopy(db: DatabaseSync, fields: Fields) {
  const locale = z.enum(locales).parse(fields.locale);
  transaction(db, () => {
    for (const field of Object.keys(siteCopyFields)) saveCopy(db, field, locale, short.parse(fields[field]));
  });
}

export function updateProcess(db: DatabaseSync, fields: Fields) {
  const locale = z.enum(locales).parse(fields.locale);
  transaction(db, () => {
    for (const stage of processStages) {
      saveCopy(db, `process.${stage}.title`, locale, short.parse(fields[`title_${stage}`]));
      saveCopy(db, `process.${stage}.description`, locale, long.parse(fields[`description_${stage}`]));
    }
  });
}

export function updateFaq(db: DatabaseSync, fields: Fields) {
  const {id, locale, question, answer} = z.object({
    id: z.enum(faqIds), locale: z.enum(locales), question: short.min(1, 'Enter a question.'), answer: long
  }).parse(fields);
  changeRequired(db.prepare('UPDATE faq_translations SET question = ?, custom_answer = ? WHERE faq_id = ? AND locale = ?')
    .run(question, answer || null, id, locale));
}

export function updateTeam(db: DatabaseSync, fields: Fields) {
  const input = z.object({
    experienceYears: whole(999), brandsServed: whole(99_999_999), moreBrands: checkbox,
    teamMembers: whole(9999), cameraOperators: whole(9999), editors: whole(9999), managers: whole(9999)
  }).parse(fields);
  transaction(db, () => {
    const statistic = db.prepare(`
      INSERT INTO statistics (id, value, minimum) VALUES (?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET value = excluded.value, minimum = excluded.minimum
    `);
    statistic.run('experienceYears', input.experienceYears, 0);
    statistic.run('brandsServed', input.brandsServed, Number(input.moreBrands));
    statistic.run('teamMembers', input.teamMembers, 0);
    const role = db.prepare(`
      INSERT INTO team_roles (id, member_count) VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET member_count = excluded.member_count
    `);
    for (const key of ['cameraOperators', 'editors', 'managers'] as const) role.run(key, input[key]);
  });
}

export function updateSettings(db: DatabaseSync, fields: Fields) {
  const input = z.object({
    name: short.min(1, 'Enter the studio name.'), ownsEquipment: checkbox,
    instagramHandle: z.string().trim().regex(/^@[A-Za-z0-9_.]{1,30}$/, 'Enter a valid Instagram handle.'),
    instagramUrl: z.string().trim().max(1024)
  }).parse(fields);
  const url = normalizeInstagramUrl(input.instagramUrl, 'profile');
  if (!url) throw new CmsInputError('Enter an HTTPS link to the studio Instagram profile.');

  transaction(db, () => {
    db.prepare(`
      INSERT INTO site_settings (id, brand_name, owns_equipment) VALUES (1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET brand_name = excluded.brand_name, owns_equipment = excluded.owns_equipment
    `).run(input.name, Number(input.ownsEquipment));
    db.prepare(`
      INSERT INTO contact_methods (id, label, url) VALUES ('instagram', ?, ?)
      ON CONFLICT(id) DO UPDATE SET label = excluded.label, url = excluded.url
    `).run(input.instagramHandle, url);
  });
}

const mutations = {
  portfolio: updatePortfolio, pricing: updatePrice, service: updateService, archive: archiveItem,
  page: updatePage, copy: updateSiteCopy, process: updateProcess, faq: updateFaq,
  team: updateTeam, settings: updateSettings
};

export async function saveAdminContent(form: FormData) {
  const fields: Fields = Object.create(null);
  for (const [name, value] of form) {
    if (Object.hasOwn(fields, name)) throw new CmsInputError('A field was submitted more than once.');
    fields[name] = value;
  }

  const action = z.enum(Object.keys(mutations) as (keyof typeof mutations)[]).parse(fields.action);
  const db = openDatabase();
  if (!db) throw new Error('The local database is not available.');
  try {
    await mutations[action](db, fields);
  } finally {
    db.close();
  }
}
