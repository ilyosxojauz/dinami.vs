import type {Metadata} from 'next';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {readAdmin} from '@/server/auth/session';

export const metadata: Metadata = {title: 'Admin sign-in'};

function loginError(error: string | undefined) {
  switch (error) {
    case 'invalid': return 'Sign-in failed. Check your email and password, or try again later.';
    case 'origin': return 'The sign-in request could not be verified. Open this sign-in page directly and try again.';
    case 'request': return 'The sign-in form could not be read. Enter your email and password and try again.';
    case 'unavailable': return 'Sign-in is temporarily unavailable. Try again in a moment.';
  }
}

export default async function AdminLogin({searchParams}: {searchParams: Promise<{error?: string}>}) {
  if (await readAdmin()) redirect('/admin');
  const {error} = await searchParams;
  const message = loginError(error);

  return (
    <main className="admin-login">
      <section className="admin-panel admin-login-panel">
        <Link className="wordmark" href="/">DINAMI.VS</Link>
        <h1>Admin sign-in</h1>
        {message && <p className="admin-error" role="alert">{message}</p>}
        <form action="/admin/session" method="post" className="admin-form">
          <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required /></label>
          <button type="submit" className="button">Sign in</button>
        </form>
      </section>
    </main>
  );
}
