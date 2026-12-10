import Link from 'next/link';
import type {ReactNode} from 'react';
import {adminSections} from '@/server/admin-sections';
import {requireAdmin} from '@/server/auth/session';
import {AdminNavigation} from './admin-navigation';

const links = [
  {href: '/admin', label: 'Overview'},
  ...Object.entries(adminSections).map(([key, label]) => ({href: `/admin/${key}`, label}))
];

export default async function AdminLayout({children}: {children: ReactNode}) {
  const admin = await requireAdmin();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="wordmark" href="/admin">DINAMI.VS</Link>
        <AdminNavigation links={links} />
        <div className="admin-account">
          <p>{admin.email}</p>
          <form action="/admin/logout" method="post">
            <button className="button button-secondary" type="submit">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
