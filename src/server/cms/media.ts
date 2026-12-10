import 'server-only';

import {randomUUID} from 'node:crypto';
import {mkdir, readFile, unlink, writeFile} from 'node:fs/promises';
import {dirname, isAbsolute, join, relative, resolve, sep} from 'node:path';
import sharp from 'sharp';
import {databasePath, openDatabase} from '@/server/db/sqlite';

export const coverLimit = 5 * 1024 * 1024;
const keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.webp$/;

interface CoverStorage {
  put(bytes: Uint8Array): Promise<string>;
  read(key: string): Promise<Uint8Array | null>;
  remove(key: string): Promise<void>;
}

function mediaDirectory() {
  const directory = resolve(/* turbopackIgnore: true */ process.env.DINAMI_MEDIA_PATH || join(dirname(databasePath()), 'covers'));
  for (const served of [resolve('public'), resolve('dist'), resolve('.next')]) {
    const inside = relative(served, directory);
    if (!inside || (!isAbsolute(inside) && inside !== '..' && !inside.startsWith('..' + sep))) {
      throw new Error('DINAMI_MEDIA_PATH must be outside served directories.');
    }
  }
  return directory;
}

function filePath(key: string) {
  if (!keyPattern.test(key)) throw new Error('Invalid cover key.');
  return join(/* turbopackIgnore: true */ mediaDirectory(), key);
}

export const coverStorage: CoverStorage = {
  async put(bytes) {
    const key = randomUUID() + '.webp';
    await mkdir(/* turbopackIgnore: true */ mediaDirectory(), {recursive: true, mode: 0o700});
    await writeFile(/* turbopackIgnore: true */ filePath(key), bytes, {flag: 'wx', mode: 0o600});
    return key;
  },
  async read(key) {
    try {
      return new Uint8Array(await readFile(/* turbopackIgnore: true */ filePath(key)));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  },
  async remove(key) {
    try {
      await unlink(/* turbopackIgnore: true */ filePath(key));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
};

export class CoverValidationError extends Error {}

export async function prepareCover(file: File) {
  if (file.size > coverLimit) throw new CoverValidationError('Choose an image no larger than 5 MB.');
  const bytes = Buffer.from(await file.arrayBuffer());
  const header = bytes.subarray(0, 12);
  let format: string | undefined;

  if (header.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) format = 'jpeg';
  if (header.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) format = 'png';
  if (header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8, 12) === 'WEBP') format = 'webp';
  if (!format) throw new CoverValidationError('Choose a JPEG, PNG, or WebP image.');

  try {
    const image = sharp(bytes, {limitInputPixels: 16_000_000, failOn: 'warning'});
    const metadata = await image.metadata();
    if (metadata.format !== format || (metadata.pages ?? 1) > 1 ||
      !metadata.width || !metadata.height || metadata.width > 4096 || metadata.height > 4096) {
      throw new CoverValidationError('Use a still image no larger than 4096 × 4096 pixels.');
    }
    return await image.rotate().resize({width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true}).webp({quality: 84}).toBuffer();
  } catch (error) {
    if (error instanceof CoverValidationError) throw error;
    throw new CoverValidationError('The image could not be decoded. Choose a valid JPEG, PNG, or WebP.');
  }
}

export async function serveCover(key: string, includePrivate: boolean) {
  if (!keyPattern.test(key)) return new Response(null, {status: 404});
  const db = openDatabase({readOnly: true});
  if (!db) return new Response(null, {status: 404});
  try {
    const exists = db.prepare(
      'SELECT 1 FROM portfolio WHERE cover_key = ? AND (? = 1 OR (visible = 1 AND archived = 0))'
    ).get(key, Number(includePrivate));
    if (!exists) return new Response(null, {status: 404});
  } finally {
    db.close();
  }

  const bytes = await coverStorage.read(key);
  return bytes ? new Response(new Uint8Array(bytes), {headers: {
    'Content-Type': 'image/webp',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store'
  }}) : new Response(null, {status: 404});
}
