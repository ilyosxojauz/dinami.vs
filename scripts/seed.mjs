import {faqIds, faqItems} from '../src/data/faq.ts';
import {publicPages} from '../src/data/routes.ts';
import {studio} from '../src/data/site.ts';
import {locales} from '../src/i18n/locales.ts';
import {messages} from '../src/i18n/messages.ts';
import {openDatabase, transaction} from '../src/server/db/sqlite.ts';
import './load-env.mjs';

const db = openDatabase();
if (!db) throw new Error('Run the database migrations before seeding.');

try {
  transaction(db, () => {
    const prepareInsert = (statement) => db.prepare(statement + ' ON CONFLICT DO NOTHING');
    const portfolio = prepareInsert('INSERT INTO portfolio (id, url, sort_order) VALUES (?, ?, ?)');
    studio.portfolio.forEach(({id, url}, position) => portfolio.run(id, url, position));

    const prices = prepareInsert('INSERT INTO pricing_packages (id, kind, quantity, amount_minor, currency, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
    studio.prices.forEach((price, position) => prices.run(
      price.kind === 'video' ? 'video-' + price.quantity : 'instagram',
      price.kind, price.kind === 'video' ? price.quantity : null,
      Math.round(price.amount * 100), studio.currency, position
    ));

    const service = prepareInsert('INSERT INTO services (id, sort_order) VALUES (?, ?)');
    const serviceText = prepareInsert('INSERT INTO service_translations (service_id, locale, title, description) VALUES (?, ?, ?, ?)');
    studio.productionStages.forEach((stage, position) => {
      service.run(stage, position);
      for (const locale of locales) {
        const {title, description} = messages[locale].stages[stage];
        serviceText.run(stage, locale, title, description);
      }
    });

    const page = prepareInsert('INSERT INTO page_content (page, locale, title, introduction) VALUES (?, ?, ?, ?)');
    for (const locale of locales) {
      const copy = messages[locale];
      for (const id of publicPages) {
        const content = id === 'home' ? {title: studio.name, intro: copy.ui.summary} : copy.pages[id];
        page.run(id, locale, content.title, content.intro);
      }
    }

    const roles = prepareInsert('INSERT INTO team_roles (id, member_count) VALUES (?, ?)');
    for (const [role, count] of Object.entries(studio.team)) {
      if (role !== 'total') roles.run(role, count);
    }

    const stats = prepareInsert('INSERT INTO statistics (id, value, minimum) VALUES (?, ?, ?)');
    stats.run('experienceYears', studio.experienceYears, 0);
    stats.run('brandsServed', studio.brandsServed.minimum, Number(studio.brandsServed.more));
    stats.run('teamMembers', studio.team.total, 0);

    const faq = prepareInsert('INSERT INTO faq_items (id, sort_order) VALUES (?, ?)');
    const faqText = prepareInsert('INSERT INTO faq_translations (faq_id, locale, question, answer) VALUES (?, ?, ?, ?)');
    faqIds.forEach((id, position) => {
      faq.run(id, position);
      const item = faqItems[id];
      for (const locale of locales) {
        const {ui} = messages[locale];
        faqText.run(id, locale, ui[item.question], item.answer ? ui[item.answer] : null);
      }
    });

    prepareInsert('INSERT INTO contact_methods (id, label, url) VALUES (?, ?, ?)')
      .run('instagram', studio.instagramHandle, studio.instagramUrl);
    prepareInsert('INSERT INTO site_settings (id, brand_name, owns_equipment) VALUES (1, ?, ?)')
      .run(studio.name, Number(studio.ownsEquipment));
  });
  console.log('DINAMI.VS content seeded. Existing records were preserved.');
} finally {
  db.close();
}
