import {randomUUID} from 'node:crypto';
import {stdin, stderr} from 'node:process';
import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {hashPassword, normalizeEmail} from '../src/server/auth/password.ts';
import {openDatabase, transaction} from '../src/server/db/sqlite.ts';
import './load-env.mjs';

async function readHiddenPassword() {
  // Readline retains native editing, but its password output is discarded.
  const mutedOutput = new Writable({write(_chunk, _encoding, done) { done(); }});
  const input = createInterface({input: stdin, output: mutedOutput, terminal: true, historySize: 0});
  const prompt = async (label) => {
    stderr.write(label);
    try {
      return await input.question('');
    } finally {
      stderr.write('\n');
    }
  };
  try {
    const password = await prompt('New admin password: ');
    if (password !== await prompt('Confirm password: ')) throw new Error('Passwords do not match.');
    return password;
  } finally {
    input.close();
  }
}

async function readPasswordFromStdin() {
  const parts = [];
  let size = 0;
  for await (const chunk of stdin) {
    size += chunk.length;
    if (size > 131) throw new Error('Password input is too long.');
    parts.push(chunk);
  }
  const password = Buffer.concat(parts).toString('utf8').replace(/\r?\n$/, '');
  if (/[\r\n]/.test(password)) throw new Error('Provide exactly one password.');
  return password;
}

const [emailArg, mode, ...extra] = process.argv.slice(2);
const email = normalizeEmail(emailArg ?? '');
if (!email || extra.length || (mode && mode !== '--password-stdin')) {
  throw new Error('Usage: npm run admin:create -- <email> [--password-stdin]');
}
if (!stdin.isTTY && mode !== '--password-stdin') {
  throw new Error('Use an interactive terminal or explicitly supply a password on standard input.');
}

const db = openDatabase();
if (!db) throw new Error('Run the database migrations before creating an admin.');

try {
  if (db.prepare('SELECT 1 FROM admin_users LIMIT 1').get()) {
    throw new Error('Initial admin setup is already complete.');
  }

  const password = mode === '--password-stdin' ? await readPasswordFromStdin() : await readHiddenPassword();
  const hash = await hashPassword(password);
  transaction(db, () => {
    if (db.prepare('SELECT 1 FROM admin_users LIMIT 1').get()) {
      throw new Error('Initial admin setup is already complete.');
    }
    db.prepare('INSERT INTO admin_users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
      .run(randomUUID(), email, hash, Math.floor(Date.now() / 1000));
  });
  console.log('Initial admin created.');
} finally {
  db.close();
}
