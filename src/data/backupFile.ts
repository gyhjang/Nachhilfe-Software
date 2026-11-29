/**
 * Turns a backup into file text and back, optionally encrypted with a
 * password (AES-GCM, key derived with PBKDF2). Uses only the Web Crypto API
 * built into the browser.
 */
import { BACKUP_FORMAT, backupSchema, type Backup } from './schema';

export const ENCRYPTED_FORMAT = 'lernspur-sicherung-verschluesselt';
const PBKDF2_ITERATIONS = 600_000;

export type BackupErrorCode = 'invalid' | 'needs-password' | 'wrong-password';

export class BackupError extends Error {
  readonly code: BackupErrorCode;

  constructor(code: BackupErrorCode, message: string) {
    super(message);
    this.name = 'BackupError';
    this.code = code;
  }
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** File text for a backup. With a non-empty password the content is encrypted. */
export async function serializeBackup(backup: Backup, password = ''): Promise<string> {
  const plain = JSON.stringify(backup, null, 2);
  if (password === '') {
    return plain;
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, PBKDF2_ITERATIONS);
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plain),
  );
  return JSON.stringify(
    {
      format: ENCRYPTED_FORMAT,
      formatVersion: 1,
      kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: PBKDF2_ITERATIONS, salt: toBase64(salt) },
      cipher: { name: 'AES-GCM', iv: toBase64(iv) },
      data: toBase64(new Uint8Array(cipher)),
    },
    null,
    2,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** True when the file text is an encrypted backup that needs a password. */
export function isEncryptedBackup(fileText: string): boolean {
  try {
    const parsed: unknown = JSON.parse(fileText);
    return isRecord(parsed) && parsed.format === ENCRYPTED_FORMAT;
  } catch {
    return false;
  }
}

async function decrypt(envelope: Record<string, unknown>, password: string): Promise<unknown> {
  const { kdf, cipher, data } = envelope;
  if (
    !isRecord(kdf) ||
    !isRecord(cipher) ||
    typeof data !== 'string' ||
    typeof kdf.salt !== 'string' ||
    typeof kdf.iterations !== 'number' ||
    typeof cipher.iv !== 'string'
  ) {
    throw new BackupError('invalid', 'Die verschlüsselte Sicherung ist beschädigt.');
  }
  if (password === '') {
    throw new BackupError('needs-password', 'Diese Sicherung ist mit einem Passwort geschützt.');
  }
  try {
    const key = await deriveKey(password, fromBase64(kdf.salt), kdf.iterations);
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(cipher.iv) },
      key,
      fromBase64(data),
    );
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new BackupError('wrong-password', 'Das Passwort passt nicht zu dieser Sicherung.');
  }
}

/** Reads file text into a validated backup. Throws BackupError with a code. */
export async function parseBackup(fileText: string, password = ''): Promise<Backup> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(fileText);
  } catch {
    throw new BackupError('invalid', 'Die Datei ist keine Lernspur-Sicherung.');
  }
  if (isRecord(parsed) && parsed.format === ENCRYPTED_FORMAT) {
    parsed = await decrypt(parsed, password);
  }
  if (!isRecord(parsed) || parsed.format !== BACKUP_FORMAT) {
    throw new BackupError('invalid', 'Die Datei ist keine Lernspur-Sicherung.');
  }
  const result = backupSchema.safeParse(parsed);
  if (!result.success) {
    const first = result.error.issues[0];
    const where = first ? ` (${first.path.join('.')}: ${first.message})` : '';
    throw new BackupError('invalid', `Die Sicherung enthält ungültige Daten${where}.`);
  }
  return result.data;
}

export function backupFileName(date: Date): string {
  return `lernspur-sicherung-${date.toISOString().slice(0, 10)}.json`;
}
