import { describe, expect, it } from 'vitest';
import {
  BackupError,
  backupFileName,
  isEncryptedBackup,
  parseBackup,
  serializeBackup,
} from './backupFile';
import type { Backup } from './schema';

const backup: Backup = {
  format: 'lernspur-sicherung',
  formatVersion: 1,
  exportedAt: '2026-11-29T10:00:00.000Z',
  appVersion: '0.1.0',
  data: {
    children: [
      {
        id: 'c1',
        createdAt: '2026-11-29T10:00:00.000Z',
        updatedAt: '2026-11-29T10:00:00.000Z',
        name: 'Kind A',
        packageId: 'de-nw',
        schoolType: 'grundschule',
        classLevel: 3,
        schoolYear: '',
        school: '',
        note: '',
        archived: false,
        gradesEnabled: null,
        groupIds: [],
      },
    ],
    groups: [],
    enrollments: [],
    customGoals: [],
    mastery: [],
    masteryHistory: [],
    grades: [],
    sessions: [],
    notes: [],
    settings: [],
  },
};

async function codeOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return 'no error';
  } catch (error) {
    return error instanceof BackupError ? error.code : 'other error';
  }
}

describe('backup file', () => {
  it('round-trips a plain backup as readable JSON', async () => {
    const text = await serializeBackup(backup);
    expect(text).toContain('"Kind A"');
    expect(isEncryptedBackup(text)).toBe(false);
    expect(await parseBackup(text)).toEqual(backup);
  });

  it('round-trips an encrypted backup without leaking content', async () => {
    const text = await serializeBackup(backup, 'geheim-123');
    expect(text).not.toContain('Kind A');
    expect(isEncryptedBackup(text)).toBe(true);
    expect(await parseBackup(text, 'geheim-123')).toEqual(backup);
  });

  it('uses a fresh salt and nonce for every export', async () => {
    const first = await serializeBackup(backup, 'pw');
    const second = await serializeBackup(backup, 'pw');
    expect(first).not.toBe(second);
  });

  it('reports a missing or wrong password', async () => {
    const text = await serializeBackup(backup, 'richtig');
    expect(await codeOf(parseBackup(text))).toBe('needs-password');
    expect(await codeOf(parseBackup(text, 'falsch'))).toBe('wrong-password');
  });

  it('rejects files that are not a backup', async () => {
    expect(await codeOf(parseBackup('kein json'))).toBe('invalid');
    expect(await codeOf(parseBackup('{"format":"etwas anderes"}'))).toBe('invalid');
    expect(await codeOf(parseBackup('[1,2,3]'))).toBe('invalid');
    expect(isEncryptedBackup('kein json')).toBe(false);
  });

  it('rejects a backup with invalid records and a damaged envelope', async () => {
    const broken = JSON.stringify({
      ...backup,
      data: { ...backup.data, children: [{ id: 'x' }] },
    });
    expect(await codeOf(parseBackup(broken))).toBe('invalid');
    const envelope = JSON.stringify({ format: 'lernspur-sicherung-verschluesselt', data: 5 });
    expect(await codeOf(parseBackup(envelope, 'pw'))).toBe('invalid');
  });

  it('names the file after the day', () => {
    expect(backupFileName(new Date('2026-11-29T23:10:00.000Z'))).toBe(
      'lernspur-sicherung-2026-11-29.json',
    );
  });
});
