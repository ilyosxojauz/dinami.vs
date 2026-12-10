import Link from 'next/link';
import {adminSections} from '@/server/admin-sections';
import {getAdminOverview} from '@/server/db/admin-content';

export default async function AdminDashboard() {
  const metrics = await getAdminOverview();
  return (
    <>
      <h1>Dashboard</h1>
      <dl className="admin-metrics">
        {metrics.map(({label, value}) => (
          <div className="admin-panel" key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <section className="admin-panel admin-section-list">
        <h2>Site content</h2>
        <ul>
          {Object.entries(adminSections).map(([key, label]) => (
            <li key={key}><Link href={`/admin/${key}`}>{label}</Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
