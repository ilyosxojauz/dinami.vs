import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import '../globals.css';
import './admin.css';

export const metadata: Metadata = {
  title: {default: 'DINAMI.VS Admin', template: '%s | DINAMI.VS Admin'},
  robots: {index: false, follow: false}
};

export const runtime = 'nodejs';

export default function AdminRootLayout({children}: {children: ReactNode}) {
  return (
    <html lang="en" data-theme="dark">
      <body className="admin-root">{children}</body>
    </html>
  );
}
