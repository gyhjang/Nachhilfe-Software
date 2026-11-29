/**
 * Data access layer: the only place that reads and writes the database.
 * Every write is validated, and mastery changes are logged automatically.
 */
import type { Table } from 'dexie';
import { APP_VERSION } from '../app/config';
import { db as defaultDb, type LernspurDb } from './db';
import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  TABLE_NAMES,
  backupSchema,
  childSchema,
  customGoalSchema,
  enrollmentSchema,
  gradeSchema,
  groupSchema,
  masteryHistorySchema,
  masterySchema,
  noteSchema,
  sessionSchema,
  type Backup,
  type BackupData,
  type Child,
  type CustomGoal,
  type Enrollment,
  type Grade,
  type Group,
  type Mastery,
  type MasteryHistory,
  type MasteryLevel,
  type Note,
  type Session,
  type TableName,
} from './schema';

type Draft<T extends { id: string; createdAt: string; updatedAt: string }> = Omit<
  T,
  'id' | 'createdAt' | 'updatedAt'
> & { id?: string };

export type ChildDraft = Draft<Child>;
export type GroupDraft = Draft<Group>;
export type GradeDraft = Draft<Grade>;
export type SessionDraft = Draft<Session>;
export type NoteDraft = Draft<Note>;
export type CustomGoalDraft = Draft<CustomGoal>;

export interface GoalRating {
  goalId: string;
  level: MasteryLevel;
}

/** Everything that belongs to one child; used for delete with undo. */
export interface ChildSnapshot {
  child: Child;
  enrollments: Enrollment[];
  customGoals: CustomGoal[];
  mastery: Mastery[];
  masteryHistory: MasteryHistory[];
  grades: Grade[];
  sessions: Session[];
  notes: Note[];
}

export type ImportMode = 'replace' | 'merge';

/** Tables whose rows carry a childId and are removed together with the child. */
const CHILD_TABLES = [
  'enrollments',
  'customGoals',
  'mastery',
  'masteryHistory',
  'grades',
  'sessions',
  'notes',
] as const;

/** Single records that can be deleted with an undo window. */
export type UndoableTable = 'grades' | 'sessions' | 'notes' | 'customGoals';

export interface RepoOptions {
  now?: () => Date;
  newId?: () => string;
}

export function createRepo(database: LernspurDb = defaultDb, options: RepoOptions = {}) {
  const now = options.now ?? (() => new Date());
  const newId = options.newId ?? (() => crypto.randomUUID());
  const stamp = () => now().toISOString();
  const today = () => stamp().slice(0, 10);

  /** Fills id and timestamps, keeping createdAt of an existing record. */
  async function complete<T extends { id: string; createdAt: string; updatedAt: string }>(
    table: Table<T, string>,
    draft: Draft<T>,
  ): Promise<T> {
    const existing = draft.id ? await table.get(draft.id) : undefined;
    const time = stamp();
    return {
      ...draft,
      id: draft.id ?? newId(),
      createdAt: existing?.createdAt ?? time,
      updatedAt: time,
    } as T;
  }

  async function writeMastery(
    childId: string,
    goalId: string,
    level: MasteryLevel,
    note?: string,
  ): Promise<Mastery> {
    const existing = await database.mastery.where({ childId, goalId }).first();
    const time = stamp();
    const record = masterySchema.parse({
      id: existing?.id ?? newId(),
      createdAt: existing?.createdAt ?? time,
      updatedAt: time,
      childId,
      goalId,
      level,
      date: today(),
      note: note ?? existing?.note ?? '',
    });
    await database.mastery.put(record);
    // A first entry on "offen" (for example a note only) is not a change.
    if ((existing?.level ?? 'offen') !== level) {
      await database.masteryHistory.add(
        masteryHistorySchema.parse({
          id: newId(),
          masteryId: record.id,
          childId,
          goalId,
          from: existing?.level ?? null,
          to: level,
          date: time,
        }),
      );
    }
    return record;
  }

  return {
    // ----- children -------------------------------------------------------
    listChildren: () => database.children.orderBy('id').toArray(),
    getChild: (id: string) => database.children.get(id),

    async saveChild(draft: ChildDraft): Promise<Child> {
      const child = childSchema.parse(await complete(database.children, draft));
      await database.children.put(child);
      return child;
    },

    async setArchived(childId: string, archived: boolean): Promise<void> {
      const child = await database.children.get(childId);
      if (!child) {
        throw new Error(`Kind ${childId} nicht gefunden`);
      }
      await database.children.put({ ...child, archived, updatedAt: stamp() });
    },

    /** Removes a child with everything attached. Returns a snapshot for undo. */
    async deleteChild(childId: string): Promise<ChildSnapshot | null> {
      return database.transaction('rw', database.tables, async () => {
        const child = await database.children.get(childId);
        if (!child) {
          return null;
        }
        const byChild = <T>(table: Table<T, string>) => table.where({ childId }).toArray();
        const snapshot: ChildSnapshot = {
          child,
          enrollments: await byChild(database.enrollments),
          customGoals: await byChild(database.customGoals),
          mastery: await byChild(database.mastery),
          masteryHistory: await byChild(database.masteryHistory),
          grades: await byChild(database.grades),
          sessions: await byChild(database.sessions),
          notes: await byChild(database.notes),
        };
        for (const name of CHILD_TABLES) {
          await database.table(name).where({ childId }).delete();
        }
        await database.children.delete(childId);
        return snapshot;
      });
    },

    async restoreChild(snapshot: ChildSnapshot): Promise<void> {
      await database.transaction('rw', database.tables, async () => {
        await database.children.put(snapshot.child);
        for (const name of CHILD_TABLES) {
          await database.table(name).bulkPut(snapshot[name]);
        }
      });
    },

    // ----- groups ---------------------------------------------------------
    listGroups: () => database.groups.toArray(),

    async saveGroup(draft: GroupDraft): Promise<Group> {
      const group = groupSchema.parse(await complete(database.groups, draft));
      await database.groups.put(group);
      return group;
    },

    async deleteGroup(groupId: string): Promise<void> {
      await database.transaction('rw', database.groups, database.children, async () => {
        await database.groups.delete(groupId);
        await database.children
          .where('groupIds')
          .equals(groupId)
          .modify((child) => {
            child.groupIds = child.groupIds.filter((entry) => entry !== groupId);
          });
      });
    },

    async setGroupMembers(groupId: string, childIds: readonly string[]): Promise<void> {
      await database.transaction('rw', database.children, async () => {
        const wanted = new Set(childIds);
        await database.children.toCollection().modify((child) => {
          const isMember = child.groupIds.includes(groupId);
          if (wanted.has(child.id) && !isMember) {
            child.groupIds = [...child.groupIds, groupId];
          } else if (!wanted.has(child.id) && isMember) {
            child.groupIds = child.groupIds.filter((entry) => entry !== groupId);
          }
        });
      });
    },

    // ----- enrollments ----------------------------------------------------
    listEnrollments: (childId: string) => database.enrollments.where({ childId }).toArray(),

    /** Makes the child's subjects exactly `subjectIds`; data of dropped subjects is kept. */
    async setEnrollments(childId: string, subjectIds: readonly string[]): Promise<void> {
      await database.transaction('rw', database.enrollments, async () => {
        const existing = await database.enrollments.where({ childId }).toArray();
        const wanted = new Set(subjectIds);
        const obsolete = existing.filter((entry) => !wanted.has(entry.subjectId));
        await database.enrollments.bulkDelete(obsolete.map((entry) => entry.id));
        const present = new Set(existing.map((entry) => entry.subjectId));
        const time = stamp();
        for (const subjectId of wanted) {
          if (!present.has(subjectId)) {
            await database.enrollments.add(
              enrollmentSchema.parse({
                id: newId(),
                createdAt: time,
                updatedAt: time,
                childId,
                subjectId,
                since: today(),
                targetGrade: null,
              }),
            );
          }
        }
      });
    },

    async setTargetGrade(
      childId: string,
      subjectId: string,
      targetGrade: number | null,
    ): Promise<void> {
      const enrollment = await database.enrollments.where({ childId, subjectId }).first();
      if (!enrollment) {
        throw new Error(`Fach ${subjectId} ist für dieses Kind nicht belegt`);
      }
      await database.enrollments.put(
        enrollmentSchema.parse({ ...enrollment, targetGrade, updatedAt: stamp() }),
      );
    },

    // ----- mastery --------------------------------------------------------
    listMastery: (childId: string) => database.mastery.where({ childId }).toArray(),
    listMasteryHistory: (childId: string) => database.masteryHistory.where({ childId }).toArray(),

    /** Sets the mastery level of one goal and logs the change. */
    setMastery(
      childId: string,
      goalId: string,
      level: MasteryLevel,
      note?: string,
    ): Promise<Mastery> {
      return database.transaction('rw', database.mastery, database.masteryHistory, () =>
        writeMastery(childId, goalId, level, note),
      );
    },

    // ----- custom goals ---------------------------------------------------
    /** Own goals of this child plus goals marked "for all". */
    async listCustomGoals(childId: string): Promise<CustomGoal[]> {
      const all = await database.customGoals.toArray();
      return all.filter((goal) => goal.childId === childId || goal.childId === null);
    },

    async saveCustomGoal(draft: CustomGoalDraft): Promise<CustomGoal> {
      const goal = customGoalSchema.parse(await complete(database.customGoals, draft));
      await database.customGoals.put(goal);
      return goal;
    },

    // ----- grades, sessions, notes -----------------------------------------
    listGrades: (childId: string) => database.grades.where({ childId }).toArray(),

    async saveGrade(draft: GradeDraft): Promise<Grade> {
      const grade = gradeSchema.parse(await complete(database.grades, draft));
      await database.grades.put(grade);
      return grade;
    },

    listSessions: (childId: string) => database.sessions.where({ childId }).toArray(),
    listAllSessions: () => database.sessions.toArray(),
    listAllGrades: () => database.grades.toArray(),
    listAllEnrollments: () => database.enrollments.toArray(),

    /** Saves a session and applies the mastery ratings given during it. */
    async saveSession(draft: SessionDraft, ratings: readonly GoalRating[] = []): Promise<Session> {
      return database.transaction(
        'rw',
        database.sessions,
        database.mastery,
        database.masteryHistory,
        async () => {
          const session = sessionSchema.parse(await complete(database.sessions, draft));
          await database.sessions.put(session);
          for (const rating of ratings) {
            await writeMastery(session.childId, rating.goalId, rating.level);
          }
          return session;
        },
      );
    },

    listNotes: (childId: string) => database.notes.where({ childId }).toArray(),

    async saveNote(draft: NoteDraft): Promise<Note> {
      const note = noteSchema.parse(await complete(database.notes, draft));
      await database.notes.put(note);
      return note;
    },

    /** Deletes one record and returns it so the UI can offer undo. */
    async deleteRecord(table: UndoableTable, id: string): Promise<unknown> {
      const record: unknown = await database.table(table).get(id);
      await database.table(table).delete(id);
      return record ?? null;
    },

    async restoreRecord(table: UndoableTable, record: unknown): Promise<void> {
      await database.table(table).put(record);
    },

    // ----- settings -------------------------------------------------------
    async getSetting<T>(key: string, fallback: T): Promise<T> {
      const entry = await database.settings.get(key);
      return entry === undefined ? fallback : (entry.value as T);
    },

    async setSetting(key: string, value: unknown): Promise<void> {
      await database.settings.put({ key, value });
    },

    // ----- backup ---------------------------------------------------------
    async exportBackup(): Promise<Backup> {
      const data = {} as Record<TableName, unknown[]>;
      for (const name of TABLE_NAMES) {
        data[name] = await database.table(name).toArray();
      }
      return backupSchema.parse({
        format: BACKUP_FORMAT,
        formatVersion: BACKUP_FORMAT_VERSION,
        exportedAt: stamp(),
        appVersion: APP_VERSION,
        data,
      });
    },

    /**
     * Imports a backup. The whole file is validated before anything is
     * written. "replace" wipes the device first; "merge" keeps existing data
     * and, for a record present on both sides, keeps the newer one.
     */
    async importBackup(input: unknown, mode: ImportMode): Promise<BackupData> {
      const backup = backupSchema.parse(input);
      await database.transaction('rw', database.tables, async () => {
        if (mode === 'replace') {
          for (const name of TABLE_NAMES) {
            await database.table(name).clear();
          }
        }
        for (const name of TABLE_NAMES) {
          const table = database.table(name);
          for (const record of backup.data[name]) {
            const key = 'key' in record ? record.key : record.id;
            const existing = (await table.get(key)) as { updatedAt?: string } | undefined;
            const incoming = 'updatedAt' in record ? record.updatedAt : undefined;
            const keepExisting =
              mode === 'merge' &&
              existing !== undefined &&
              existing.updatedAt !== undefined &&
              incoming !== undefined &&
              existing.updatedAt >= incoming;
            if (!keepExisting) {
              await table.put(record);
            }
          }
        }
      });
      return backup.data;
    },

    /** Deletes everything on this device. */
    async wipeAll(): Promise<void> {
      await database.transaction('rw', database.tables, async () => {
        for (const name of TABLE_NAMES) {
          await database.table(name).clear();
        }
      });
    },

    async countChildren(): Promise<number> {
      return database.children.count();
    },
  };
}

export type Repo = ReturnType<typeof createRepo>;

export const repo = createRepo();
