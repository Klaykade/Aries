import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const KEY_FILE = path.join(here, 'data', 'secret.key');

let cachedKey = null;

function parseKey(value) {
  const clean = value.trim();
  if (/^[a-fA-F0-9]{64}$/.test(clean)) return Buffer.from(clean, 'hex');
  try {
    const buf = Buffer.from(clean, 'base64');
    if (buf.length === 32) return buf;
  } catch {
    /* fall through */
  }
  throw new Error('EMBER_SECRET_KEY must be 32 bytes, as 64 hex characters or base64.');
}

/**
 * Master key for bot-held wallet seeds and platform fee wallets.
 * Set EMBER_SECRET_KEY in production. Without it, a local key file is created
 * in server/data (ignored by git). Keep this key safe: losing it loses the wallets.
 */
export function getMasterKey() {
  if (cachedKey) return cachedKey;
  if (process.env.EMBER_SECRET_KEY) {
    cachedKey = parseKey(process.env.EMBER_SECRET_KEY);
    return cachedKey;
  }
  fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true });
  if (fs.existsSync(KEY_FILE)) {
    const raw = fs.readFileSync(KEY_FILE, 'utf8').trim();
    cachedKey = parseKey(raw);
    return cachedKey;
  }
  const key = crypto.randomBytes(32);
  fs.writeFileSync(KEY_FILE, key.toString('hex'), { mode: 0o600 });
  cachedKey = key;
  return cachedKey;
}

export function encryptSecret(plain) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getMasterKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ['v1', iv.toString('base64url'), tag.toString('base64url'), ciphertext.toString('base64url')].join('.');
}

export function decryptSecret(payload) {
  const parts = String(payload).split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') throw new Error('Stored secret has an unknown format.');
  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  const ciphertext = Buffer.from(parts[3], 'base64url');
  const decipher = crypto.createDecipheriv('aes-256-gcm', getMasterKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}
