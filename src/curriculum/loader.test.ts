import { describe, expect, it } from 'vitest';
import { availablePackageIds, findSubjects, loadManifest, loadSubject } from './loader';

describe('curriculum loader', () => {
  it('finds the NRW package', () => {
    expect(availablePackageIds()).toContain('de-nw');
  });

  it('loads the manifest with all three school types', async () => {
    const manifest = await loadManifest('de-nw');
    expect(manifest.schoolTypes.map((entry) => entry.id)).toEqual([
      'grundschule',
      'realschule',
      'gymnasium',
    ]);
    expect(findSubjects(manifest, 'gymnasium').length).toBeGreaterThan(10);
    expect(findSubjects(manifest, 'unbekannt')).toEqual([]);
  });

  it('loads a subject file with goals and caches it', async () => {
    const first = await loadSubject('de-nw', 'realschule', 'mathematik');
    const second = await loadSubject('de-nw', 'realschule', 'mathematik');
    expect(first?.goals.length).toBeGreaterThanOrEqual(40);
    expect(second).toBe(first);
    expect(await loadSubject('de-nw', 'realschule', 'gibt-es-nicht')).toBeNull();
  });

  it('rejects unknown packages', async () => {
    await expect(loadManifest('xx-nirgendwo')).rejects.toThrow('nicht vorhanden');
  });
});
