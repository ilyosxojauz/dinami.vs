import {readAdmin} from '@/server/auth/session';
import {serveCover} from '@/server/cms/media';

export async function GET(_request: Request, {params}: {params: Promise<{key: string}>}) {
  if (!await readAdmin()) return new Response(null, {status: 404});
  return serveCover((await params).key, true);
}
