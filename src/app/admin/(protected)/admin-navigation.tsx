'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';

export function AdminNavigation({links}: {links: {href: string; label: string}[]}) {
  const current = usePathname();
  return (
    <nav aria-label="Admin navigation">
      {links.map(({href, label}) => <Link key={href} href={href}
        aria-current={current === href ? 'page' : undefined}>{label}</Link>)}
    </nav>
  );
}
