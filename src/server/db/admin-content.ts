import 'server-only';

import {requireAdmin} from '@/server/auth/session';
import {openDatabase} from './sqlite';

export async function getAdminOverview() {
  await requireAdmin();
  const db = openDatabase({readOnly: true});
  if (!db) return [];

  try {
    const counts = db.prepare(`
      SELECT
        (SELECT count(*) FROM portfolio) AS reels,
        (SELECT count(*) FROM pricing_packages) AS packages,
        (SELECT count(*) FROM services) AS services,
        (SELECT count(*) FROM page_content) AS page_versions
    `).get();

    return [
      {label: 'Portfolio items', value: Number(counts?.reels ?? 0)},
      {label: 'Pricing offers', value: Number(counts?.packages ?? 0)},
      {label: 'Services', value: Number(counts?.services ?? 0)},
      {label: 'Localized pages', value: Number(counts?.page_versions ?? 0)}
    ];
  } finally {
    db.close();
  }
}
