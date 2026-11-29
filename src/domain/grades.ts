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
