import {NextResponse, type NextRequest} from 'next/server';
import {findAdminSession, revokeAdminSession} from '@/server/auth/repository';
import {acceptsAdminPost, adminCookieName, adminCookieOptions} from '@/server/auth/session';

export function POST(request: NextRequest) {
  if (!acceptsAdminPost(request)) return new NextResponse(null, {status: 403});

  const token = request.cookies.get(adminCookieName)?.value;
  if (findAdminSession(token)) revokeAdminSession(token);

  const response = new NextResponse(null, {status: 303, headers: {Location: '/admin/login'}});
  response.cookies.set(adminCookieName, '', {...adminCookieOptions, expires: new Date(0), maxAge: 0});
  return response;
}
