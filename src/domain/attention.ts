/** "Braucht Aufmerksamkeit" on the start page, and the backup reminder. */
import { daysBetween } from './dates';
import { isFalling, type DatedGrade } from './grades';

export type AttentionReason = 'keine-stunde' | 'noten-fallen';

/** A child without a session for more than this many days is flagged. */
export const QUIET_DAYS = 28;
/** Days without a backup before the app reminds. */
export const BACKUP_REMINDER_DAYS = 14;

export interface AttentionInput {
  today: string;
  archived: boolean;
  /** Day the child was added; used while there is no session yet. */
  createdOn: string;
  sessionDates: readonly string[];
  /** Grades grouped by subject. */
  gradesBySubject: readonly (readonly DatedGrade[])[];
}

export function attentionReasons(input: AttentionInput): AttentionReason[] {
  if (input.archived) {
    return [];
  }
  const reasons: AttentionReason[] = [];
  const lastActivity = input.sessionDates.reduce(
    (latest, date) => (date > latest ? date : latest),
    input.createdOn,
  );
  if (daysBetween(lastActivity, input.today) > QUIET_DAYS) {
    reasons.push('keine-stunde');
  }
  if (input.gradesBySubject.some((grades) => isFalling(grades))) {
    reasons.push('noten-fallen');
  }
  return reasons;
}

/**
 * True when a backup reminder is due: there is data, and the last backup
 * (or, without any backup, the first entry) is older than 14 days.
 */
export function backupDue(
  today: string,
  lastBackupOn: string | null,
  firstDataOn: string | null,
): boolean {
  const reference = lastBackupOn ?? firstDataOn;
  return reference !== null && daysBetween(reference, today) > BACKUP_REMINDER_DAYS;
}
