/**
 * Grade arithmetic for the German 1–6 scale (1 is best).
 * Rules: docs/datenmodell.md, section "Noten".
 */

export type GradeValue = 1 | 2 | 3 | 4 | 5 | 6;
export type Tendency = 'plus' | 'minus' | 'none';
export type GradeKind = 'klassenarbeit' | 'test' | 'muendlich' | 'zeugnis' | 'sonstiges';

export interface GradeForAverage {
  value: GradeValue;
  tendency: Tendency;
  kind: GradeKind;
  /** Relative weight; defaults to 1 in the UI. Non-positive weights are ignored. */
  weight: number;
}

export interface DatedGrade extends GradeForAverage {
  date: string;
}

/** A tendency shifts the grade by 0.3: a 2+ counts as 1.7, a 2− as 2.3. */
const TENDENCY_STEP = 0.3;

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/**
 * Numeric value of a grade including its tendency.
 * A "6−" does not exist in practice, so a minus on a 6 has no effect.
 */
export function gradeToNumber(value: GradeValue, tendency: Tendency): number {
  if (tendency === 'plus') {
    return round(value - TENDENCY_STEP, 1);
  }
  if (tendency === 'minus' && value < 6) {
    return round(value + TENDENCY_STEP, 1);
  }
  return value;
}

/** Display form such as "2+", "3" or "4−". */
export function gradeLabel(value: GradeValue, tendency: Tendency): string {
  if (tendency === 'plus') {
    return `${value}+`;
  }
  return tendency === 'minus' && value < 6 ? `${value}−` : String(value);
}

/**
 * Weighted average of grades, rounded to two decimals.
 * Certificate grades (Zeugnis) are shown in the app but never averaged.
 * Returns null when no grade counts.
 */
export function weightedAverage(grades: readonly GradeForAverage[]): number | null {
  let weightedSum = 0;
  let totalWeight = 0;
  for (const grade of grades) {
    if (grade.kind === 'zeugnis' || !(grade.weight > 0)) {
      continue;
    }
    weightedSum += gradeToNumber(grade.value, grade.tendency) * grade.weight;
    totalWeight += grade.weight;
  }
  if (totalWeight === 0) {
    return null;
  }
  return round(weightedSum / totalWeight, 2);
}

/** German number format with two decimals, or a dash when there is no average. */
export function formatAverage(average: number | null): string {
  return average === null ? '–' : average.toFixed(2).replace('.', ',');
}

export function gradesInRange<T extends { date: string }>(
  grades: readonly T[],
  start: string,
  end: string,
): T[] {
  return grades.filter((grade) => grade.date >= start && grade.date <= end);
}

export type Trend = 'besser' | 'schlechter' | 'gleich';

/** Compares two averages; a lower number is the better grade. */
export function trend(current: number | null, previous: number | null): Trend | null {
  if (current === null || previous === null) {
    return null;
  }
  const difference = current - previous;
  if (Math.abs(difference) < 0.05) {
    return 'gleich';
  }
  return difference < 0 ? 'besser' : 'schlechter';
}

/** How far the average is from the target grade; positive means "not there yet". */
export function targetDistance(average: number | null, target: number | null): number | null {
  if (average === null || target === null) {
    return null;
  }
  return round(average - target, 2);
}

/**
 * True when the three most recent counted grades got worse each time.
 * This is the "falling grades" signal on the start page.
 */
export function isFalling(grades: readonly DatedGrade[]): boolean {
  const counted = grades
    .filter((grade) => grade.kind !== 'zeugnis' && grade.weight > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-3)
    .map((grade) => gradeToNumber(grade.value, grade.tendency));
  const [first, second, third] = counted;
  if (first === undefined || second === undefined || third === undefined) {
    return false;
  }
  return second > first && third > second;
}

/** Grades are off by default in classes 1 and 2 (no grades in the NRW entry phase). */
export function gradesEnabled(child: {
  classLevel: number;
  gradesEnabled: boolean | null;
}): boolean {
  return child.gradesEnabled ?? child.classLevel >= 3;
}
