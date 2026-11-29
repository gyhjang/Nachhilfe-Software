/** Mastery counting and stage selection for the curriculum view. */

export const LEVELS = ['offen', 'angefangen', 'mit-hilfe', 'sicher'] as const;
export type Level = (typeof LEVELS)[number];

export interface LevelCounts {
  offen: number;
  angefangen: number;
  'mit-hilfe': number;
  sicher: number;
  total: number;
}

/** Counts goals per mastery level; goals without an entry count as "offen". */
export function countLevels(
  goalIds: readonly string[],
  levelByGoal: ReadonlyMap<string, Level>,
): LevelCounts {
  const counts: LevelCounts = {
    offen: 0,
    angefangen: 0,
    'mit-hilfe': 0,
    sicher: 0,
    total: goalIds.length,
  };
  for (const goalId of goalIds) {
    counts[levelByGoal.get(goalId) ?? 'offen'] += 1;
  }
  return counts;
}

/** Share of goals on "sicher" in whole percent; 0 for an empty list. */
export function percentSecure(counts: LevelCounts): number {
  return counts.total === 0 ? 0 : Math.round((counts.sicher / counts.total) * 100);
}

interface StageLike {
  id: string;
  grades: readonly number[];
}

/**
 * The stage a class belongs to. If no stage lists the class, the closest
 * earlier stage is used, and the first stage for classes before all stages.
 */
export function stageForClass<T extends StageLike>(
  stages: readonly T[],
  classLevel: number,
): T | undefined {
  const exact = stages.find((stage) => stage.grades.includes(classLevel));
  if (exact) {
    return exact;
  }
  const earlier = stages.filter((stage) => Math.max(...stage.grades) < classLevel);
  return earlier.at(-1) ?? stages[0];
}

/** Stages that start at or before the given class (current and earlier ones). */
export function stagesUpToClass<T extends StageLike>(
  stages: readonly T[],
  classLevel: number,
): T[] {
  const current = stageForClass(stages, classLevel);
  return stages.filter((stage) => stage === current || Math.min(...stage.grades) <= classLevel);
}
