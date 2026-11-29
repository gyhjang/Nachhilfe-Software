import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { LernspurDb } from './db';
import { createRepo, type ChildDraft, type Repo } from './repo';

let counter = 0;
let clock = Date.parse('2026-11-29T10:00:00.000Z');
let database: LernspurDb;
let repo: Repo;

const childDraft = (overrides: Partial<ChildDraft> = {}): ChildDraft => ({
  name: 'Kind A',
  packageId: 'de-nw',
  schoolType: 'gymnasium',
  classLevel: 6,
  schoolYear: '2026/27',
  school: '',
  note: '',
  archived: false,
  gradesEnabled: null,
  groupIds: [],
  ...overrides,
});

beforeEach(() => {
  counter += 1;
  database = new LernspurDb(`test-${counter}`);
  let ids = 0;
  repo = createRepo(database, {
    now: () => new Date((clock += 1000)),
    newId: () => `id-${counter}-${(ids += 1)}`,
  });
});

describe('children', () => {
  it('creates and updates a child, keeping createdAt', async () => {
    const created = await repo.saveChild(childDraft());
    const updated = await repo.saveChild({ ...created, name: 'Kind B' });
    expect(updated.id).toBe(created.id);
    expect(updated.createdAt).toBe(created.createdAt);
    expect(updated.updatedAt > created.updatedAt).toBe(true);
    expect((await repo.getChild(created.id))?.name).toBe('Kind B');
  });

  it('rejects invalid data', async () => {
    await expect(repo.saveChild(childDraft({ name: '   ' }))).rejects.toThrow();
    await expect(repo.saveChild(childDraft({ classLevel: 0 }))).rejects.toThrow();
    expect(await repo.countChildren()).toBe(0);
  });

  it('archives without deleting anything', async () => {
    const child = await repo.saveChild(childDraft());
    await repo.setArchived(child.id, true);
    expect((await repo.getChild(child.id))?.archived).toBe(true);
    await expect(repo.setArchived('missing', true)).rejects.toThrow();
  });

  it('deletes a child with all its records and can restore them', async () => {
    const child = await repo.saveChild(childDraft());
    const other = await repo.saveChild(childDraft({ name: 'Kind C' }));
    await repo.setEnrollments(child.id, ['mathematik']);
    await repo.setMastery(child.id, 'goal-1', 'angefangen');
    await repo.saveGrade({
      childId: child.id,
      subjectId: 'mathematik',
      value: 3,
      tendency: 'none',
      kind: 'test',
      date: '2026-11-01',
      weight: 1,
      comment: '',
    });
    await repo.saveSession({
      childId: child.id,
      date: '2026-11-02',
      durationMinutes: 60,
      subjectId: 'mathematik',
      goalIds: ['goal-1'],
      note: '',
      homework: '',
    });
    await repo.saveNote({
      childId: child.id,
      kind: 'notiz',
      text: 'Hallo',
      date: '2026-11-02',
      subjectId: null,
    });
    await repo.saveCustomGoal({
      title: 'Eigenes Ziel',
      description: '',
      subjectId: 'mathematik',
      childId: child.id,
    });
    await repo.setMastery(other.id, 'goal-1', 'sicher');

    const snapshot = await repo.deleteChild(child.id);
    expect(snapshot?.grades).toHaveLength(1);
    expect(await repo.getChild(child.id)).toBeUndefined();
    for (const list of [
      await repo.listEnrollments(child.id),
      await repo.listMastery(child.id),
      await repo.listMasteryHistory(child.id),
      await repo.listGrades(child.id),
      await repo.listSessions(child.id),
      await repo.listNotes(child.id),
    ]) {
      expect(list).toHaveLength(0);
    }
    expect(await repo.listMastery(other.id)).toHaveLength(1);
    expect(await repo.deleteChild(child.id)).toBeNull();

    await repo.restoreChild(snapshot!);
    expect((await repo.getChild(child.id))?.name).toBe('Kind A');
    expect(await repo.listGrades(child.id)).toHaveLength(1);
    expect(await repo.listMasteryHistory(child.id)).toHaveLength(1);
    expect(await repo.listCustomGoals(child.id)).toHaveLength(1);
  });
});

describe('groups', () => {
  it('assigns members and cleans up on delete', async () => {
    const a = await repo.saveChild(childDraft());
    const b = await repo.saveChild(childDraft({ name: 'Kind B' }));
    const group = await repo.saveGroup({ name: 'Dienstag 16 Uhr', color: 'teal' });
    await repo.setGroupMembers(group.id, [a.id, b.id]);
    await repo.setGroupMembers(group.id, [b.id]);
    expect((await repo.getChild(a.id))?.groupIds).toEqual([]);
    expect((await repo.getChild(b.id))?.groupIds).toEqual([group.id]);
    await repo.deleteGroup(group.id);
    expect(await repo.listGroups()).toHaveLength(0);
    expect((await repo.getChild(b.id))?.groupIds).toEqual([]);
  });
});

describe('enrollments', () => {
  it('sets the subjects of a child and a target grade', async () => {
    const child = await repo.saveChild(childDraft());
    await repo.setEnrollments(child.id, ['deutsch', 'mathematik']);
    await repo.setTargetGrade(child.id, 'mathematik', 2);
    await repo.setEnrollments(child.id, ['mathematik', 'englisch']);
    const subjects = (await repo.listEnrollments(child.id)).map((entry) => entry.subjectId).sort();
    expect(subjects).toEqual(['englisch', 'mathematik']);
    const math = (await repo.listEnrollments(child.id)).find(
      (entry) => entry.subjectId === 'mathematik',
    );
    expect(math?.targetGrade).toBe(2);
    await expect(repo.setTargetGrade(child.id, 'kunst', 1)).rejects.toThrow();
    expect(await repo.listAllEnrollments()).toHaveLength(2);
  });
});

describe('mastery', () => {
  it('keeps one current level per goal and logs every change', async () => {
    const child = await repo.saveChild(childDraft());
    await repo.setMastery(child.id, 'goal-1', 'angefangen', 'erster Versuch');
    await repo.setMastery(child.id, 'goal-1', 'angefangen');
    await repo.setMastery(child.id, 'goal-1', 'sicher');
    const mastery = await repo.listMastery(child.id);
    expect(mastery).toHaveLength(1);
    expect(mastery[0]).toMatchObject({ level: 'sicher', note: 'erster Versuch' });
    const history = (await repo.listMasteryHistory(child.id)).sort((x, y) =>
      x.date.localeCompare(y.date),
    );
    expect(history.map((entry) => [entry.from, entry.to])).toEqual([
      [null, 'angefangen'],
      ['angefangen', 'sicher'],
    ]);
  });

  it('stores a note on an open goal without logging a change', async () => {
    const child = await repo.saveChild(childDraft());
    await repo.setMastery(child.id, 'goal-9', 'offen', 'Braucht noch Material');
    expect((await repo.listMastery(child.id))[0]).toMatchObject({
      level: 'offen',
      note: 'Braucht noch Material',
    });
    expect(await repo.listMasteryHistory(child.id)).toHaveLength(0);
  });

  it('applies ratings given in a session', async () => {
    const child = await repo.saveChild(childDraft());
    await repo.saveSession(
      {
        childId: child.id,
        date: '2026-11-03',
        durationMinutes: 45,
        subjectId: 'deutsch',
        goalIds: ['g1', 'g2'],
        note: 'gut gearbeitet',
        homework: 'S. 12',
      },
      [
        { goalId: 'g1', level: 'mit-hilfe' },
        { goalId: 'g2', level: 'sicher' },
      ],
    );
    expect(await repo.listMastery(child.id)).toHaveLength(2);
    expect(await repo.listAllSessions()).toHaveLength(1);
  });
});

describe('custom goals and single records', () => {
  it('lists own goals and goals for all children', async () => {
    const a = await repo.saveChild(childDraft());
    const b = await repo.saveChild(childDraft({ name: 'Kind B' }));
    await repo.saveCustomGoal({ title: 'Nur A', description: '', subjectId: 'm', childId: a.id });
    await repo.saveCustomGoal({ title: 'Alle', description: '', subjectId: 'm', childId: null });
    expect((await repo.listCustomGoals(a.id)).map((goal) => goal.title).sort()).toEqual([
      'Alle',
      'Nur A',
    ]);
    expect((await repo.listCustomGoals(b.id)).map((goal) => goal.title)).toEqual(['Alle']);
  });

  it('deletes and restores a single record', async () => {
    const child = await repo.saveChild(childDraft());
    const note = await repo.saveNote({
      childId: child.id,
      kind: 'notiz',
      text: 'Notiz',
      date: '2026-11-04',
      subjectId: null,
    });
    const removed = await repo.deleteRecord('notes', note.id);
    expect(await repo.listNotes(child.id)).toHaveLength(0);
    await repo.restoreRecord('notes', removed);
    expect(await repo.listNotes(child.id)).toHaveLength(1);
    expect(await repo.deleteRecord('notes', 'missing')).toBeNull();
    expect(await repo.listAllGrades()).toHaveLength(0);
  });
});

describe('settings', () => {
  it('stores values with a fallback', async () => {
    expect(await repo.getSetting('theme', 'system')).toBe('system');
    await repo.setSetting('theme', 'dark');
    expect(await repo.getSetting('theme', 'system')).toBe('dark');
  });
});

describe('backup', () => {
  async function fill(): Promise<string> {
    const child = await repo.saveChild(childDraft());
    await repo.setEnrollments(child.id, ['mathematik']);
    await repo.setMastery(child.id, 'goal-1', 'sicher');
    await repo.setSetting('theme', 'dark');
    return child.id;
  }

  it('round-trips through export, wipe and import', async () => {
    const childId = await fill();
    const backup = await repo.exportBackup();
    expect(backup.data.children).toHaveLength(1);
    await repo.wipeAll();
    expect(await repo.countChildren()).toBe(0);
    await repo.importBackup(JSON.parse(JSON.stringify(backup)), 'replace');
    expect((await repo.getChild(childId))?.name).toBe('Kind A');
    expect(await repo.listMastery(childId)).toHaveLength(1);
    expect(await repo.getSetting('theme', 'system')).toBe('dark');
  });

  it('replace removes data that is not in the backup', async () => {
    await fill();
    const backup = await repo.exportBackup();
    const extra = await repo.saveChild(childDraft({ name: 'Nachzügler' }));
    await repo.importBackup(backup, 'replace');
    expect(await repo.getChild(extra.id)).toBeUndefined();
  });

  it('merge keeps existing data and the newer version of a record', async () => {
    const childId = await fill();
    const backup = await repo.exportBackup();
    const extra = await repo.saveChild(childDraft({ name: 'Nachzügler' }));
    const child = await repo.getChild(childId);
    await repo.saveChild({ ...child!, name: 'Neuer Name' });
    await repo.importBackup(backup, 'merge');
    expect(await repo.getChild(extra.id)).toBeDefined();
    expect((await repo.getChild(childId))?.name).toBe('Neuer Name');

    const newer = structuredClone(backup);
    newer.data.children[0]!.name = 'Aus Sicherung';
    newer.data.children[0]!.updatedAt = '2099-01-01T00:00:00.000Z';
    await repo.importBackup(newer, 'merge');
    expect((await repo.getChild(childId))?.name).toBe('Aus Sicherung');
  });

  it('writes nothing when the backup is invalid', async () => {
    await fill();
    const backup = await repo.exportBackup();
    const broken = structuredClone(backup) as unknown as {
      data: { children: { classLevel: unknown }[] };
    };
    broken.data.children[0]!.classLevel = 'sechs';
    await repo.wipeAll();
    await expect(repo.importBackup(broken, 'replace')).rejects.toThrow();
    expect(await repo.countChildren()).toBe(0);
  });
});

describe('database versions', () => {
  it('keeps data when a later version adds a table and upgrades records', async () => {
    const name = `migration-${counter}`;
    const first = new LernspurDb(name);
    const firstRepo = createRepo(first);
    const child = await firstRepo.saveChild(childDraft());
    first.close();

    const second = new Dexie(name);
    second.version(1).stores({ children: 'id, *groupIds' });
    second
      .version(2)
      .stores({ children: 'id, *groupIds', tags: 'id' })
      .upgrade((tx) =>
        tx
          .table('children')
          .toCollection()
          .modify((record: { nickname?: string; name: string }) => {
            record.nickname = record.name.toUpperCase();
          }),
      );
    await second.open();
    const migrated = (await second.table('children').get(child.id)) as { nickname: string };
    expect(migrated.nickname).toBe('KIND A');
    expect(second.verno).toBe(2);
    second.close();
  });
});
