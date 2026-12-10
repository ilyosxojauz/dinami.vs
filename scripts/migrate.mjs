import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {openDatabase, transaction} from '../src/server/db/sqlite.ts';
import './load-env.mjs';

const directory = new URL('../database/migrations/', import.meta.url);
const files = readdirSync(directory).filter(name => /^\d+_[a-z0-9_]+\.sql$/.test(name)).sort();
if (!files.length) throw new Error('No database migrations found.');

const db = openDatabase({create: true});
try {
  db.exec('PRAGMA journal_mode = WAL');
  const applied = transaction(db, () => {
    db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL) STRICT');
    const history = db.prepare('SELECT name, checksum FROM schema_migrations ORDER BY name').all();
    if (history.some((entry, index) => entry.name !== files[index])) {
      throw new Error('Migration history does not match the migration files.');
    }

    const inserted = [];
    const record = db.prepare('INSERT INTO schema_migrations (name, checksum) VALUES (?, ?)');
    for (const [index, name] of files.entries()) {
      const sql = readFileSync(new URL(name, directory), 'utf8').replace(/\r\n/g, '\n');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const previous = history[index];
      if (previous) {
        if (previous.checksum !== checksum) throw new Error('Applied migration was modified: ' + name);
      } else {
        db.exec(sql);
        record.run(name, checksum);
        inserted.push(name);
      }
    }
    return inserted;
  });
  console.log(applied.length ? 'Applied migrations: ' + applied.join(', ') : 'Database migrations are current.');
} finally {
  db.close();
}
