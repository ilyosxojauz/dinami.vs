import {serveCover} from '@/server/cms/media';

export async function GET(_request: Request, {params}: {params: Promise<{key: string}>}) {
  return serveCover((await params).key, false);
}
