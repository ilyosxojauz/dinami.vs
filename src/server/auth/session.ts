import 'server-only';

import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import type {NextRequest} from 'next/server';
import {cache} from 'react';
import {findAdminSession} from './repository';

export const adminCookieName = 'dinami_admin_session';

export const adminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/admin'
} as const;

export const readAdmin = cache(async () => {
  const token = (await cookies()).get(adminCookieName)?.value;
  return findAdminSession(token);
});

export async function requireAdmin() {
  const admin = await readAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

export function acceptsAdminPost(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin || origin === 'null' || request.headers.get('sec-fetch-site') === 'cross-site') {
    return false;
  }

  const configuredOrigin = process.env.DINAMI_ADMIN_ORIGIN;
  if (configuredOrigin) return origin === configuredOrigin;

  // Next may build nextUrl with the server's listening hostname. For direct
  // requests compare against the authority the browser actually requested.
  const host = request.headers.get('host');
  const protocol = request.nextUrl.protocol;
  if (!host || !/^(?:[a-z0-9.-]+|\[[0-9a-f:.]+\])(?::\d+)?$/i.test(host) ||
      (protocol !== 'http:' && protocol !== 'https:')) return false;

  try {
    return origin === new URL(`${protocol}//${host}`).origin;
  } catch {
    return false;
  }
}
