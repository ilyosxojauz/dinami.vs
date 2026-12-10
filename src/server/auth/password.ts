import {randomBytes, scrypt, timingSafeEqual} from 'node:crypto';

const cost = {N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024};
const scheme = 'scrypt-v1';
const saltLength = 16;
const keyLength = 32;

export function normalizeEmail(value: string) {
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_{`}|~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)
    && email.split('@')[0].length <= 64 ? email : null;
}

export function isLoginPassword(value: string) {
  const bytes = Buffer.byteLength(value, 'utf8');
  return bytes > 0 && bytes <= 128;
}

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, cost, (error, key) => error ? reject(error) : resolve(key));
  });
}

export async function hashPassword(password: string) {
  if (Array.from(password).length < 15 || !isLoginPassword(password)) {
    throw new Error('Use at least 15 characters and at most 128 UTF-8 bytes.');
  }
  const salt = randomBytes(saltLength);
  const key = await derive(password, salt);
  return [scheme, salt.toString('hex'), key.toString('hex')].join('$');
}

export async function verifyPassword(password: string, storedHash: string | undefined) {
  const match = /^scrypt-v1\$([0-9a-f]{32})\$([0-9a-f]{64})$/.exec(storedHash ?? '');
  // Unknown accounts take the same scrypt path and cannot match.
  const salt = match ? Buffer.from(match[1], 'hex') : Buffer.alloc(saltLength);
  const expected = match ? Buffer.from(match[2], 'hex') : Buffer.alloc(keyLength);
  const valid = timingSafeEqual(await derive(password, salt), expected);
  return match !== null && valid;
}
