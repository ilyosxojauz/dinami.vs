import 'server-only';

import {cache} from 'react';
import {processStages, siteCopyFields, type SiteCopyField} from '@/data/editable-copy';
import {faqIds, faqItems, isFaqId, type FaqId} from '@/data/faq';
import {isInstagramProfile, isReelUrl} from '@/data/instagram';
import {publicRoutes, type PublicPage} from '@/data/routes';
import {getLocalReelCover, studio, type Price, type ProductionStage, type StudioData} from '@/data/site';
import type {Locale} from '@/i18n/locales';
import {messages} from '@/i18n/messages';
import {openDatabase} from './sqlite';

const productionStages = new Set<string>(studio.productionStages);

function isProductionStage(id: string): id is ProductionStage {
  return productionStages.has(id);
}

function isPublicSection(id: string): id is Exclude<PublicPage, 'home'> {
  return id !== 'home' && Object.hasOwn(publicRoutes, id);
}

type PublicReel = StudioData['portfolio'][number] & {title?: string; description?: string; cover?: string};
export type PublicPrice = Price & {id: string; name?: string; description?: string};
type PublicService = {id: string; title: string; description: string};
export type PublicStudio = Omit<StudioData, 'portfolio' | 'prices'> & {
  portfolio: readonly PublicReel[];
  prices: readonly PublicPrice[];
  services: readonly PublicService[];
  faqIds: readonly FaqId[];
  faqAnswers: Partial<Record<FaqId, string>>;
};

export const getPublicStudio = cache(async (locale: Locale = 'en'): Promise<PublicStudio> => {
  const db = openDatabase({readOnly: true});
  if (!db) return {
    ...studio, faqIds, faqAnswers: {},
    portfolio: studio.portfolio.map(reel => ({...reel, cover: getLocalReelCover(reel.url)})),
    prices: studio.prices.map(price => ({...price, id: price.kind === 'video' ? `video-${price.quantity}` : price.kind})),
    services: studio.productionStages.map(id => ({id, ...messages[locale].stages[id]}))
  };

  try {
    const portfolio = db.prepare(`
      SELECT p.id, p.url, p.cover_key, t.title, t.description FROM portfolio p
      LEFT JOIN portfolio_translations t ON p.id = t.portfolio_id AND t.locale = ?
      WHERE p.visible = 1 AND p.archived = 0 ORDER BY p.sort_order
    `).all(locale).flatMap(({id, url, cover_key, title, description}) =>
      typeof id === 'string' && isReelUrl(url) ? [{
        id, url, cover: typeof cover_key === 'string' ? '/media/covers/' + cover_key : getLocalReelCover(url),
        title: typeof title === 'string' ? title : undefined,
        description: typeof description === 'string' ? description : undefined
      }] : []
    );
    const rows = db.prepare(`
      SELECT p.id, p.kind, p.quantity, p.amount_minor, t.name, t.description FROM pricing_packages p
      LEFT JOIN pricing_translations t ON p.id = t.pricing_id AND t.locale = ?
      WHERE p.visible = 1 ORDER BY p.sort_order
    `).all(locale) as ({id: string; amount_minor: number; name?: string; description?: string} &
      ({kind: 'video'; quantity: number} | {kind: 'instagram'}))[];
    const prices: PublicPrice[] = rows.map(row => ({
      ...(row.kind === 'video' ? {kind: row.kind, quantity: row.quantity} : {kind: row.kind}),
      id: row.id, amount: row.amount_minor / 100, name: row.name, description: row.description
    }));
    const services = db.prepare(`
      SELECT s.id, t.title, t.description FROM services s JOIN service_translations t ON t.service_id = s.id
      WHERE t.locale = ? AND s.visible = 1 AND s.archived = 0 ORDER BY s.sort_order
    `).all(locale) as PublicService[];
    const faq = db.prepare('SELECT id FROM faq_items ORDER BY sort_order').all() as {id: string}[];
    const questions = faq.map(item => item.id).filter(isFaqId);
    const faqAnswers: PublicStudio['faqAnswers'] = {};
    const customAnswers = db.prepare('SELECT faq_id, custom_answer FROM faq_translations WHERE locale = ? AND custom_answer IS NOT NULL')
      .all(locale) as {faq_id: string; custom_answer: string}[];
    for (const {faq_id, custom_answer} of customAnswers) {
      if (isFaqId(faq_id)) faqAnswers[faq_id] = custom_answer;
    }
    const roles = db.prepare('SELECT id, member_count FROM team_roles').all() as {id: string; member_count: number}[];
    const counts = new Map(roles.map(({id, member_count}) => [id, member_count]));
    const stats = db.prepare('SELECT id, value, minimum FROM statistics').all() as {id: string; value: number; minimum: number}[];
    const statistics = new Map(stats.map(stat => [stat.id, stat]));
    const brands = statistics.get('brandsServed');
    const instagram = db.prepare("SELECT label, url FROM contact_methods WHERE id = 'instagram'").get();
    const settings = db.prepare('SELECT brand_name, owns_equipment FROM site_settings WHERE id = 1').get() as
      {brand_name: string; owns_equipment: number} | undefined;

    return {
      ...studio,
      name: settings?.brand_name ?? studio.name,
      ownsEquipment: settings ? settings.owns_equipment === 1 : studio.ownsEquipment,
      instagramUrl: isInstagramProfile(instagram?.url) ? instagram.url : studio.instagramUrl,
      instagramHandle: typeof instagram?.label === 'string' ? instagram.label : studio.instagramHandle,
      experienceYears: statistics.get('experienceYears')?.value ?? studio.experienceYears,
      brandsServed: brands ? {minimum: brands.value, more: brands.minimum === 1} : studio.brandsServed,
      team: {
        total: statistics.get('teamMembers')?.value ?? studio.team.total,
        cameraOperators: counts.get('cameraOperators') ?? studio.team.cameraOperators,
        editors: counts.get('editors') ?? studio.team.editors,
        managers: counts.get('managers') ?? studio.team.managers
      },
      portfolio, prices, services, faqAnswers,
      faqIds: questions
    };
  } finally {
    db.close();
  }
});

function literalMessage(value: string) {
  return value.replace(/[{}<>][{}<>']*|'/g, text => text === "'" ? "''" : "'" + text.replaceAll("'", "''") + "'");
}

export const getPublicSeo = cache(async (locale: Locale, page: PublicPage) => {
  const db = openDatabase({readOnly: true});
  if (!db) return {};
  try {
    const row = db.prepare('SELECT seo_title, seo_description FROM page_content WHERE page = ? AND locale = ?')
      .get(page, locale) as {seo_title: string; seo_description: string} | undefined;
    return {title: row?.seo_title || undefined, description: row?.seo_description || undefined};
  } finally {
    db.close();
  }
});

export const getPublicMessages = cache(async (locale: Locale): Promise<(typeof messages)['en']> => {
  const fallback = messages[locale];
  const db = openDatabase({readOnly: true});
  if (!db) return fallback;

  try {
    const copy = {...fallback, ui: {...fallback.ui}, pages: {...fallback.pages}, stages: {...fallback.stages}};
    const pages = db.prepare('SELECT page, title, introduction FROM page_content WHERE locale = ?').all(locale) as
      {page: string; title: string; introduction: string}[];
    for (const page of pages) {
      if (page.page === 'home') {
        copy.ui.homeTitle = literalMessage(page.title);
        copy.ui.summary = literalMessage(page.introduction);
      } else if (isPublicSection(page.page)) {
        copy.pages[page.page] = {title: literalMessage(page.title), intro: literalMessage(page.introduction)};
      }
    }

    const stages = db.prepare('SELECT service_id, title, description FROM service_translations WHERE locale = ?').all(locale) as
      {service_id: string; title: string; description: string}[];
    for (const stage of stages) {
      if (isProductionStage(stage.service_id)) {
        copy.stages[stage.service_id] = {title: literalMessage(stage.title), description: literalMessage(stage.description)};
      }
    }

    const faq = db.prepare('SELECT faq_id, question, answer FROM faq_translations WHERE locale = ?').all(locale) as
      {faq_id: string; question: string; answer: string | null}[];
    for (const item of faq) {
      if (!isFaqId(item.faq_id)) continue;
      const entry = faqItems[item.faq_id];
      copy.ui[entry.question] = literalMessage(item.question);
      if (entry.answer && item.answer !== null && item.answer !== fallback.ui[entry.answer]) {
        copy.ui[entry.answer] = literalMessage(item.answer);
      }
    }
    const savedCopy = db.prepare('SELECT field, value FROM localized_site_copy WHERE locale = ?').all(locale) as
      {field: string; value: string}[];
    const fields = new Map(savedCopy.map(({field, value}) => [field, literalMessage(value)]));
    for (const [field, value] of fields) {
      if (Object.hasOwn(siteCopyFields, field)) copy.ui[field as SiteCopyField] = value;
    }
    for (const stage of processStages) {
      copy.stages[stage] = {
        title: fields.get(`process.${stage}.title`) ?? copy.stages[stage].title,
        description: fields.get(`process.${stage}.description`) ?? copy.stages[stage].description
      };
    }
    return copy;
  } finally {
    db.close();
  }
});
