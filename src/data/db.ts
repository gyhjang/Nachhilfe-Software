import Dexie, { type Table } from 'dexie';
import type {
  Child,
  CustomGoal,
  Enrollment,
  Grade,
  Group,
  Mastery,
  MasteryHistory,
  Note,
  Session,
  Setting,
} from './schema';

export const DEFAULT_DB_NAME = 'lernspur';

/**
 * The IndexedDB database. All data stays in the browser of this device.
 *
 * Schema changes: add a new `this.version(n + 1).stores({...}).upgrade(...)`
 * block below and never edit an existing version. Dexie then migrates
 * existing data automatically (see the migration test in db.test.ts).
 */
export class LernspurDb extends Dexie {
  children!: Table<Child, string>;
  groups!: Table<Group, string>;
  enrollments!: Table<Enrollment, string>;
  customGoals!: Table<CustomGoal, string>;
  mastery!: Table<Mastery, string>;
  masteryHistory!: Table<MasteryHistory, string>;
  grades!: Table<Grade, string>;
  sessions!: Table<Session, string>;
  notes!: Table<Note, string>;
  settings!: Table<Setting, string>;

  constructor(name: string = DEFAULT_DB_NAME) {
    super(name);
    this.version(1).stores({
      children: 'id, *groupIds',
      groups: 'id',
      enrollments: 'id, childId, &[childId+subjectId]',
      customGoals: 'id, childId, subjectId',
      mastery: 'id, childId, &[childId+goalId]',
      masteryHistory: 'id, childId, masteryId',
      grades: 'id, childId, [childId+subjectId]',
      sessions: 'id, childId',
      notes: 'id, childId',
      settings: 'key',
    });
  }
}

export const db = new LernspurDb();
