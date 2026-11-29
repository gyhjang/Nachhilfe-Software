/**
 * Validation rules and types for everything the app stores.
 * The same schemas guard writes, backup import and tests.
 * Object overview: docs/datenmodell.md.
 */
import { z } from 'zod';

export const SCHOOL_TYPES = ['grundschule', 'realschule', 'gymnasium'] as const;
export const MASTERY_LEVELS = ['offen', 'angefangen', 'mit-hilfe', 'sicher'] as const;
export const TENDENCIES = ['plus', 'minus', 'none'] as const;
export const GRADE_KINDS = ['klassenarbeit', 'test', 'muendlich', 'zeugnis', 'sonstiges'] as const;
export const NOTE_KINDS = ['notiz', 'einschaetzung'] as const;

const id = z.string().min(1).max(200);
/** Calendar day, e.g. 2026-11-29. */
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum im Format JJJJ-MM-TT erwartet');
/** ISO timestamp, e.g. 2026-11-29T10:15:00.000Z. */
const timestamp = z.string().regex(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/, 'Zeitstempel erwartet');
const text = (max: number) => z.string().trim().max(max);

const base = { id, createdAt: timestamp, updatedAt: timestamp };

export const childSchema = z.object({
  ...base,
  /** Display name or short code; a real name is not required. */
  name: text(80).min(1, 'Bitte einen Namen oder ein Kürzel eingeben'),
  /** Curriculum package, e.g. "de-nw". */
  packageId: z.string().min(1),
  schoolType: z.enum(SCHOOL_TYPES),
  classLevel: z.number().int().min(1).max(13),
  schoolYear: text(20),
  school: text(120),
  note: text(2000),
  archived: z.boolean(),
  /** Per-child override for grade entry; null means "follow the class default". */
  gradesEnabled: z.boolean().nullable(),
  groupIds: z.array(id),
});

export const groupSchema = z.object({
  ...base,
  name: text(60).min(1, 'Bitte einen Gruppennamen eingeben'),
  color: z.string().regex(/^[a-z]+$/),
});

/** Which subjects are supported for a child ("Fachbelegung"). */
export const enrollmentSchema = z.object({
  ...base,
  childId: id,
  subjectId: z.string().min(1),
  since: day,
  targetGrade: z.number().int().min(1).max(6).nullable(),
});

export const customGoalSchema = z.object({
  ...base,
  title: text(200).min(1, 'Bitte ein Lernziel eingeben'),
  description: text(1000),
  subjectId: z.string().min(1),
  /** null = goal for all children with this subject. */
  childId: id.nullable(),
});

export const masterySchema = z.object({
  ...base,
  childId: id,
  goalId: id,
  level: z.enum(MASTERY_LEVELS),
  date: day,
  note: text(1000),
});

export const masteryHistorySchema = z.object({
  id,
  masteryId: id,
  childId: id,
  goalId: id,
  from: z.enum(MASTERY_LEVELS).nullable(),
  to: z.enum(MASTERY_LEVELS),
  date: timestamp,
});

export const gradeSchema = z.object({
  ...base,
  childId: id,
  subjectId: z.string().min(1),
  value: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
  ]),
  tendency: z.enum(TENDENCIES),
  kind: z.enum(GRADE_KINDS),
  date: day,
  weight: z.number().positive().max(10),
  comment: text(1000),
});

export const sessionSchema = z.object({
  ...base,
  childId: id,
  date: day,
  durationMinutes: z.number().int().min(5).max(600),
  subjectId: z.string().min(1),
  goalIds: z.array(id),
  note: text(4000),
  homework: text(1000),
});

export const noteSchema = z.object({
  ...base,
  childId: id,
  kind: z.enum(NOTE_KINDS),
  text: text(4000).min(1, 'Bitte einen Text eingeben'),
  date: day,
  subjectId: z.string().min(1).nullable(),
});

export const settingSchema = z.object({
  key: z.string().min(1),
  value: z.unknown(),
});

export type SchoolType = (typeof SCHOOL_TYPES)[number];
export type MasteryLevel = (typeof MASTERY_LEVELS)[number];
export type NoteKind = (typeof NOTE_KINDS)[number];
export type Child = z.infer<typeof childSchema>;
export type Group = z.infer<typeof groupSchema>;
export type Enrollment = z.infer<typeof enrollmentSchema>;
export type CustomGoal = z.infer<typeof customGoalSchema>;
export type Mastery = z.infer<typeof masterySchema>;
export type MasteryHistory = z.infer<typeof masteryHistorySchema>;
export type Grade = z.infer<typeof gradeSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type Note = z.infer<typeof noteSchema>;
export type Setting = z.infer<typeof settingSchema>;

/** Table name → schema. The order is also the export order. */
export const tableSchemas = {
  children: childSchema,
  groups: groupSchema,
  enrollments: enrollmentSchema,
  customGoals: customGoalSchema,
  mastery: masterySchema,
  masteryHistory: masteryHistorySchema,
  grades: gradeSchema,
  sessions: sessionSchema,
  notes: noteSchema,
  settings: settingSchema,
} as const;

export type TableName = keyof typeof tableSchemas;
export const TABLE_NAMES = Object.keys(tableSchemas) as TableName[];

export const BACKUP_FORMAT = 'lernspur-sicherung';
export const BACKUP_FORMAT_VERSION = 1;

/** Content of a backup file (before optional encryption). */
export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  formatVersion: z.literal(BACKUP_FORMAT_VERSION),
  exportedAt: timestamp,
  appVersion: z.string(),
  data: z.object({
    children: z.array(childSchema),
    groups: z.array(groupSchema),
    enrollments: z.array(enrollmentSchema),
    customGoals: z.array(customGoalSchema),
    mastery: z.array(masterySchema),
    masteryHistory: z.array(masteryHistorySchema),
    grades: z.array(gradeSchema),
    sessions: z.array(sessionSchema),
    notes: z.array(noteSchema),
    settings: z.array(settingSchema),
  }),
});

export type Backup = z.infer<typeof backupSchema>;
export type BackupData = Backup['data'];
