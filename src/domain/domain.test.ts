import { describe, expect, it } from 'vitest';
import { attentionReasons, backupDue } from './attention';
import {
  addDays,
  daysBetween,
  formatDay,
  halfYearOf,
  inRange,
  previousHalfYear,
  schoolYearOf,
  toDay,
} from './dates';
import {
  formatAverage,
  gradeLabel,
  gradesEnabled,
  gradesInRange,
  isFalling,
  targetDistance,
  trend,
  type DatedGrade,
} from './grades';
import { countLevels, percentSecure, stageForClass, stagesUpToClass } from './progress';
import { buildReport } from './report';
import { buildTimeline } from './timeline';

const grade = (date: string, value: DatedGrade['value'], extra: Partial<DatedGrade> = {}) =>
  ({ date, value, tendency: 'none', kind: 'test', weight: 1, ...extra }) satisfies DatedGrade;

describe('dates', () => {
  it('formats and calculates days', () => {
    expect(toDay(new Date(2026, 10, 9, 23, 30))).toBe('2026-11-09');
    expect(formatDay('2026-11-29')).toBe('29.11.2026');
    expect(formatDay('2026-11-29T10:00:00.000Z')).toBe('29.11.2026');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetween('2026-11-01', '2026-11-29')).toBe(28);
    expect(daysBetween('2026-11-29', '2026-11-01')).toBe(-28);
    expect(inRange('2026-11-15', '2026-11-01', '2026-11-30')).toBe(true);
    expect(inRange('2026-12-01', '2026-11-01', '2026-11-30')).toBe(false);
  });

  it('knows school years and half-years', () => {
    expect(schoolYearOf('2026-08-01')).toBe('2026/27');
    expect(schoolYearOf('2026-07-31')).toBe('2025/26');
    expect(halfYearOf('2026-11-29')).toEqual({
      key: '2026/27-1',
      label: '1. Halbjahr 2026/27',
      start: '2026-08-01',
      end: '2027-01-31',
    });
    expect(halfYearOf('2027-01-15').key).toBe('2026/27-1');
    expect(halfYearOf('2027-02-01')).toMatchObject({
      key: '2026/27-2',
      start: '2027-02-01',
      end: '2027-07-31',
    });
    expect(previousHalfYear(halfYearOf('2026-11-29')).key).toBe('2025/26-2');
    expect(previousHalfYear(halfYearOf('2027-03-01')).key).toBe('2026/27-1');
    expect(schoolYearOf('2099-09-01')).toBe('2099/00');
  });
});

describe('grades helpers', () => {
  it('labels grades and averages', () => {
    expect(gradeLabel(2, 'plus')).toBe('2+');
    expect(gradeLabel(4, 'minus')).toBe('4−');
    expect(gradeLabel(6, 'minus')).toBe('6');
    expect(gradeLabel(3, 'none')).toBe('3');
    expect(formatAverage(2.5)).toBe('2,50');
    expect(formatAverage(null)).toBe('–');
  });

  it('filters by date range', () => {
    const grades = [grade('2026-09-01', 2), grade('2027-03-01', 3)];
    expect(gradesInRange(grades, '2026-08-01', '2027-01-31')).toHaveLength(1);
  });

  it('describes trends and the distance to a target', () => {
    expect(trend(2.0, 2.5)).toBe('besser');
    expect(trend(3.0, 2.5)).toBe('schlechter');
    expect(trend(2.5, 2.52)).toBe('gleich');
    expect(trend(null, 2)).toBeNull();
    expect(trend(2, null)).toBeNull();
    expect(targetDistance(2.7, 2)).toBe(0.7);
    expect(targetDistance(null, 2)).toBeNull();
    expect(targetDistance(2, null)).toBeNull();
  });

  it('detects three worsening grades in a row', () => {
    expect(
      isFalling([grade('2026-09-01', 2), grade('2026-10-01', 3), grade('2026-11-01', 4)]),
    ).toBe(true);
    expect(
      isFalling([grade('2026-11-01', 4), grade('2026-09-01', 2), grade('2026-10-01', 3)]),
    ).toBe(true);
    expect(
      isFalling([grade('2026-09-01', 2), grade('2026-10-01', 3), grade('2026-11-01', 3)]),
    ).toBe(false);
    expect(isFalling([grade('2026-09-01', 2), grade('2026-10-01', 3)])).toBe(false);
    expect(
      isFalling([
        grade('2026-09-01', 2),
        grade('2026-10-01', 3),
        grade('2026-11-01', 5, { kind: 'zeugnis' }),
      ]),
    ).toBe(false);
  });

  it('turns grades off for classes 1 and 2 unless overridden', () => {
    expect(gradesEnabled({ classLevel: 2, gradesEnabled: null })).toBe(false);
    expect(gradesEnabled({ classLevel: 3, gradesEnabled: null })).toBe(true);
    expect(gradesEnabled({ classLevel: 1, gradesEnabled: true })).toBe(true);
    expect(gradesEnabled({ classLevel: 5, gradesEnabled: false })).toBe(false);
  });
});

describe('progress', () => {
  const stages = [
    { id: 'a', grades: [5, 6] },
    { id: 'b', grades: [7, 8] },
    { id: 'c', grades: [9, 10] },
  ];

  it('counts levels and the secure share', () => {
    const counts = countLevels(
      ['g1', 'g2', 'g3', 'g4'],
      new Map([
        ['g1', 'sicher'],
        ['g2', 'mit-hilfe'],
        ['g3', 'angefangen'],
      ]),
    );
    expect(counts).toEqual({ offen: 1, angefangen: 1, 'mit-hilfe': 1, sicher: 1, total: 4 });
    expect(percentSecure(counts)).toBe(25);
    expect(percentSecure(countLevels([], new Map()))).toBe(0);
  });

  it('finds the stage of a class', () => {
    expect(stageForClass(stages, 7)?.id).toBe('b');
    expect(stageForClass(stages, 11)?.id).toBe('c');
    expect(stageForClass(stages, 3)?.id).toBe('a');
    expect(stageForClass([], 3)).toBeUndefined();
    expect(stageForClass([{ id: 'x', grades: [3, 4] }], 2)?.id).toBe('x');
  });

  it('lists the current and earlier stages', () => {
    expect(stagesUpToClass(stages, 8).map((stage) => stage.id)).toEqual(['a', 'b']);
    expect(stagesUpToClass(stages, 5).map((stage) => stage.id)).toEqual(['a']);
    expect(stagesUpToClass([{ id: 'x', grades: [3, 4] }], 2).map((stage) => stage.id)).toEqual([
      'x',
    ]);
  });
});

describe('attention', () => {
  const base = {
    today: '2026-11-29',
    archived: false,
    createdOn: '2026-09-01',
    sessionDates: ['2026-11-20'],
    gradesBySubject: [],
  };

  it('is quiet for a child with a recent session', () => {
    expect(attentionReasons(base)).toEqual([]);
  });

  it('flags a child without a session for more than four weeks', () => {
    expect(attentionReasons({ ...base, sessionDates: ['2026-10-01', '2026-09-15'] })).toEqual([
      'keine-stunde',
    ]);
    expect(attentionReasons({ ...base, sessionDates: [] })).toEqual(['keine-stunde']);
    expect(attentionReasons({ ...base, sessionDates: [], createdOn: '2026-11-20' })).toEqual([]);
  });

  it('flags falling grades and ignores archived children', () => {
    const falling = [grade('2026-09-01', 2), grade('2026-10-01', 3), grade('2026-11-01', 4)];
    expect(attentionReasons({ ...base, gradesBySubject: [[], falling] })).toEqual(['noten-fallen']);
    expect(
      attentionReasons({ ...base, archived: true, sessionDates: [], gradesBySubject: [falling] }),
    ).toEqual([]);
  });

  it('reminds of a backup after 14 days', () => {
    expect(backupDue('2026-11-29', null, null)).toBe(false);
    expect(backupDue('2026-11-29', null, '2026-11-20')).toBe(false);
    expect(backupDue('2026-11-29', null, '2026-11-01')).toBe(true);
    expect(backupDue('2026-11-29', '2026-11-25', '2026-01-01')).toBe(false);
    expect(backupDue('2026-11-29', '2026-11-01', '2026-01-01')).toBe(true);
  });
});

describe('timeline', () => {
  it('merges all entries, newest first', () => {
    const timeline = buildTimeline({
      sessions: [{ id: 's1', date: '2026-11-10', createdAt: '2026-11-10T16:00:00.000Z' }],
      grades: [{ id: 'g1', date: '2026-11-12', createdAt: '2026-11-12T09:00:00.000Z' }],
      notes: [
        { id: 'n1', date: '2026-11-10', createdAt: '2026-11-10T18:00:00.000Z' },
        { id: 'n2', date: '2026-11-01' },
      ],
      history: [
        { id: 'h1', date: '2026-11-10T16:05:00.000Z', from: null, to: 'angefangen' as const },
      ],
    });
    expect(timeline.map((entry) => entry.item.id)).toEqual(['g1', 'n1', 'h1', 's1', 'n2']);
    expect(timeline.map((entry) => entry.kind)).toEqual([
      'note',
      'notiz',
      'lernstand',
      'stunde',
      'notiz',
    ]);
    expect(timeline[2]?.day).toBe('2026-11-10');
  });
});

describe('report', () => {
  const input = {
    from: '2026-08-01',
    to: '2026-11-30',
    subjects: [
      {
        id: 'mathematik',
        name: 'Mathematik',
        goals: [
          { id: 'g1', title: 'Kann A' },
          { id: 'g2', title: 'Kann B' },
          { id: 'g3', title: 'Kann C' },
        ],
      },
      { id: 'deutsch', name: 'Deutsch', goals: [] },
    ],
    mastery: [
      { goalId: 'g1', level: 'sicher' as const },
      { goalId: 'g2', level: 'angefangen' as const },
    ],
    history: [
      { goalId: 'g1', from: null, to: 'angefangen' as const, date: '2026-09-01T10:00:00.000Z' },
      {
        goalId: 'g1',
        from: 'angefangen' as const,
        to: 'sicher' as const,
        date: '2026-10-01T10:00:00.000Z',
      },
      { goalId: 'g2', from: null, to: 'angefangen' as const, date: '2026-05-01T10:00:00.000Z' },
      { goalId: 'g3', from: null, to: 'angefangen' as const, date: '2026-09-02T10:00:00.000Z' },
      {
        goalId: 'g3',
        from: 'angefangen' as const,
        to: 'offen' as const,
        date: '2026-09-03T10:00:00.000Z',
      },
    ],
    grades: [
      { subjectId: 'mathematik', ...grade('2026-10-10', 3) },
      { subjectId: 'mathematik', ...grade('2026-09-10', 2) },
      { subjectId: 'mathematik', ...grade('2026-03-10', 5) },
      { subjectId: 'deutsch', ...grade('2026-10-12', 1) },
    ],
    sessions: [
      { subjectId: 'mathematik', date: '2026-09-05', durationMinutes: 60 },
      { subjectId: 'mathematik', date: '2026-10-05', durationMinutes: 45 },
      { subjectId: 'mathematik', date: '2026-12-05', durationMinutes: 45 },
      { subjectId: 'deutsch', date: '2026-10-06', durationMinutes: 30 },
    ],
    notes: [
      { id: 'late', date: '2026-10-20' },
      { id: 'early', date: '2026-09-20' },
      { id: 'outside', date: '2026-12-20' },
    ],
  };

  it('summarises progress, grades and sessions per subject', () => {
    const report = buildReport(input);
    const math = report.subjects[0]!;
    expect(math.counts).toMatchObject({ sicher: 1, angefangen: 1, offen: 1, total: 3 });
    expect(math.percentSecure).toBe(33);
    expect(math.changes).toEqual([{ title: 'Kann A', from: 'offen', to: 'sicher' }]);
    expect(math.grades.map((entry) => entry.date)).toEqual(['2026-09-10', '2026-10-10']);
    expect(math.average).toBe(2.5);
    expect(math.sessionCount).toBe(2);
    expect(math.minutes).toBe(105);
    expect(report.subjects[1]).toMatchObject({ average: 1, sessionCount: 1, percentSecure: 0 });
    expect(report.sessionCount).toBe(3);
    expect(report.minutes).toBe(135);
    expect(report.notes.map((note) => note.id)).toEqual(['early', 'late']);
  });
});
