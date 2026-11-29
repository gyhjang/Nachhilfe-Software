import { describe, expect, it } from 'vitest';
import { gradeToNumber, weightedAverage, type GradeForAverage } from './grades';

function grade(partial: Partial<GradeForAverage>): GradeForAverage {
  return { value: 2, tendency: 'none', kind: 'klassenarbeit', weight: 1, ...partial };
}

describe('gradeToNumber', () => {
  it('returns the plain value without tendency', () => {
    expect(gradeToNumber(3, 'none')).toBe(3);
  });

  it('counts a plus as 0.3 better', () => {
    expect(gradeToNumber(2, 'plus')).toBe(1.7);
    expect(gradeToNumber(1, 'plus')).toBe(0.7);
  });

  it('counts a minus as 0.3 worse', () => {
    expect(gradeToNumber(2, 'minus')).toBe(2.3);
    expect(gradeToNumber(5, 'minus')).toBe(5.3);
  });

  it('ignores a minus on a 6', () => {
    expect(gradeToNumber(6, 'minus')).toBe(6);
  });
});

describe('weightedAverage', () => {
  it('returns null without grades', () => {
    expect(weightedAverage([])).toBeNull();
  });

  it('averages equally weighted grades', () => {
    expect(weightedAverage([grade({ value: 2 }), grade({ value: 3 })])).toBe(2.5);
  });

  it('respects weights', () => {
    const grades = [grade({ value: 1, weight: 2 }), grade({ value: 4, weight: 1 })];
    expect(weightedAverage(grades)).toBe(2);
  });

  it('includes tendencies', () => {
    const grades = [grade({ value: 2, tendency: 'plus' }), grade({ value: 2, tendency: 'minus' })];
    expect(weightedAverage(grades)).toBe(2);
  });

  it('rounds to two decimals', () => {
    const grades = [grade({ value: 1 }), grade({ value: 2 }), grade({ value: 2 })];
    expect(weightedAverage(grades)).toBe(1.67);
  });

  it('leaves out certificate grades', () => {
    const grades = [grade({ value: 2 }), grade({ value: 5, kind: 'zeugnis' })];
    expect(weightedAverage(grades)).toBe(2);
  });

  it('ignores grades with a non-positive or invalid weight', () => {
    const grades = [
      grade({ value: 3 }),
      grade({ value: 6, weight: 0 }),
      grade({ value: 6, weight: -1 }),
      grade({ value: 6, weight: Number.NaN }),
    ];
    expect(weightedAverage(grades)).toBe(3);
  });

  it('returns null when only certificate grades exist', () => {
    expect(weightedAverage([grade({ kind: 'zeugnis' })])).toBeNull();
  });
});
