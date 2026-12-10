import {NextResponse, type NextRequest} from 'next/server';
import {isLoginPassword, normalizeEmail, verifyPassword} from '@/server/auth/password';
import {createAdminSession, getAdminCredentials, reserveLoginAttempt, revokeAdminSession} from '@/server/auth/repository';
import {acceptsAdminPost, adminCookieName, adminCookieOptions} from '@/server/auth/session';

const fail = (reason: 'invalid' | 'origin' | 'request' | 'unavailable' = 'invalid') =>
  new NextResponse(null, {status: 303, headers: {Location: `/admin/login?error=${reason}`}});

export async function POST(request: NextRequest) {
  if (!acceptsAdminPost(request)) return fail('origin');

  const contentLength = request.headers.get('content-length');
  if (!contentLength || !/^\d{1,4}$/.test(contentLength) || Number(contentLength) > 4096) {
    return fail('request');
  }
  const contentType = request.headers.get('content-type')?.split(';')[0].trim();
  if (contentType !== 'application/x-www-form-urlencoded') return fail('request');

  let fields: URLSearchParams;
  try {
    fields = new URLSearchParams(await request.text());
  } catch {
    return fail('request');
  }
  const emails = fields.getAll('email');
  const passwords = fields.getAll('password');
  if (fields.size !== 2 || emails.length !== 1 || passwords.length !== 1) return fail('request');
  const email = normalizeEmail(emails[0]);
  const password = passwords[0];
  if (!email || !isLoginPassword(password)) return fail();

  try {
    if (!reserveLoginAttempt(email)) return fail();

    const admin = getAdminCredentials(email);
    const verified = await verifyPassword(password, admin?.password_hash);
    if (!verified || !admin) return fail();

    const session = createAdminSession(admin.id, admin.password_hash);
    if (!session) return fail();
    revokeAdminSession(request.cookies.get(adminCookieName)?.value);

    const response = new NextResponse(null, {status: 303, headers: {Location: '/admin'}});
    response.cookies.set(adminCookieName, session.token, {
      ...adminCookieOptions, expires: new Date(session.expiresAt * 1000)
    });
    return response;
  } catch (error) {
    console.error('Admin sign-in is unavailable.', error);
    return fail('unavailable');
  }
}
