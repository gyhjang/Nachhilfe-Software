/** Builds the learning report for one child and a period. */
import { inRange } from './dates';
import { weightedAverage, type DatedGrade } from './grades';
import { countLevels, percentSecure, type Level, type LevelCounts } from './progress';

export interface ReportSubjectInput {
  id: string;
  name: string;
  goals: readonly { id: string; title: string }[];
}

interface MasteryLike {
  goalId: string;
  level: Level;
}

interface HistoryLike {
  goalId: string;
  from: Level | null;
  to: Level;
  /** Timestamp of the change. */
  date: string;
}

interface GradeLike extends DatedGrade {
  subjectId: string;
}

interface SessionLike {
  subjectId: string;
  date: string;
  durationMinutes: number;
}

interface NoteLike {
  date: string;
}

export interface ReportInput<G extends GradeLike, N extends NoteLike> {
  from: string;
  to: string;
  subjects: readonly ReportSubjectInput[];
  mastery: readonly MasteryLike[];
  history: readonly HistoryLike[];
  grades: readonly G[];
  sessions: readonly SessionLike[];
  notes: readonly N[];
}

export interface GoalChange {
  title: string;
  from: Level;
  to: Level;
}

export interface SubjectReport<G> {
  id: string;
  name: string;
  /** Current mastery over all goals of the subject. */
  counts: LevelCounts;
  percentSecure: number;
  /** Goals whose level changed within the period. */
  changes: GoalChange[];
  grades: G[];
  average: number | null;
  sessionCount: number;
  minutes: number;
}

export interface Report<G, N> {
  from: string;
  to: string;
  subjects: SubjectReport<G>[];
  sessionCount: number;
  minutes: number;
  notes: N[];
}

export function buildReport<G extends GradeLike, N extends NoteLike>(
  input: ReportInput<G, N>,
): Report<G, N> {
  const { from, to } = input;
  const levelByGoal = new Map(input.mastery.map((entry) => [entry.goalId, entry.level]));
  const historyInPeriod = input.history
    .filter((entry) => inRange(entry.date.slice(0, 10), from, to))
    .sort((a, b) => a.date.localeCompare(b.date));

  const subjects = input.subjects.map((subject): SubjectReport<G> => {
    const counts = countLevels(
      subject.goals.map((goal) => goal.id),
      levelByGoal,
    );
    const changes: GoalChange[] = [];
    for (const goal of subject.goals) {
      const entries = historyInPeriod.filter((entry) => entry.goalId === goal.id);
      const first = entries[0];
      const last = entries.at(-1);
      if (first && last) {
        const start = first.from ?? 'offen';
        if (start !== last.to) {
          changes.push({ title: goal.title, from: start, to: last.to });
        }
      }
    }
    const grades = input.grades
      .filter((grade) => grade.subjectId === subject.id && inRange(grade.date, from, to))
      .sort((a, b) => a.date.localeCompare(b.date));
    const sessions = input.sessions.filter(
      (session) => session.subjectId === subject.id && inRange(session.date, from, to),
    );
    return {
      id: subject.id,
      name: subject.name,
      counts,
      percentSecure: percentSecure(counts),
      changes,
      grades,
      average: weightedAverage(grades),
      sessionCount: sessions.length,
      minutes: sessions.reduce((sum, session) => sum + session.durationMinutes, 0),
    };
  });

  return {
    from,
    to,
    subjects,
    sessionCount: subjects.reduce((sum, subject) => sum + subject.sessionCount, 0),
    minutes: subjects.reduce((sum, subject) => sum + subject.minutes, 0),
    notes: input.notes
      .filter((note) => inRange(note.date, from, to))
      .sort((a, b) => a.date.localeCompare(b.date)),
  };
}
