import {chmodSync, existsSync, mkdirSync} from 'node:fs';
import {dirname, isAbsolute, relative, resolve, sep} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

export function databasePath() {
  const path = resolve(/* turbopackIgnore: true */ process.env.DINAMI_DATABASE_PATH || '.data/dinami.sqlite');

  for (const directory of [resolve('public'), resolve('dist'), resolve('.next')]) {
    const fromDirectory = relative(directory, path);
    if (!fromDirectory || (!isAbsolute(fromDirectory) && fromDirectory !== '..' && !fromDirectory.startsWith('..' + sep))) {
      throw new Error('DINAMI_DATABASE_PATH must be outside served directories.');
    }
  }

  return path;
}

export function openDatabase(options: {create?: boolean; readOnly?: boolean} = {}) {
  const path = databasePath();
  if (options.create) mkdirSync(dirname(path), {recursive: true, mode: 0o700});
  const exists = existsSync(/* turbopackIgnore: true */ path);
  if (!options.create && !exists) return null;

  const db = new DatabaseSync(path, {readOnly: options.readOnly, enableForeignKeyConstraints: true});
  try {
    if (!exists && process.platform !== 'win32') chmodSync(path, 0o600);
    db.exec('PRAGMA busy_timeout = 5000');
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export function transaction<T>(db: DatabaseSync, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
