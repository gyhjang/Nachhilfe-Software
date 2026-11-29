/** Calendar helpers. Days are strings like "2026-11-29" (local calendar day). */

export function toDay(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const dayOfMonth = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${dayOfMonth}`;
}

/** German display format: 29.11.2026. */
export function formatDay(day: string): string {
  const [year, month, dayOfMonth] = day.slice(0, 10).split('-');
  return `${dayOfMonth}.${month}.${year}`;
}

function toUtcNoon(day: string): number {
  return Date.parse(`${day}T12:00:00Z`);
}

export function addDays(day: string, amount: number): string {
  return new Date(toUtcNoon(day) + amount * 86_400_000).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtcNoon(to) - toUtcNoon(from)) / 86_400_000);
}

export function inRange(day: string, start: string, end: string): boolean {
  return day >= start && day <= end;
}

export interface HalfYear {
  /** Stable key, e.g. "2026/27-1". */
  key: string;
  /** e.g. "1. Halbjahr 2026/27". */
  label: string;
  start: string;
  end: string;
}

function schoolYearLabel(startYear: number): string {
  return `${startYear}/${String((startYear + 1) % 100).padStart(2, '0')}`;
}

/** School year of a day; it starts on 1 August. Example: "2026/27". */
export function schoolYearOf(day: string): string {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  return schoolYearLabel(month >= 8 ? year : year - 1);
}

/**
 * School half-year of a day: the first runs from 1 August to 31 January,
 * the second from 1 February to 31 July.
 */
export function halfYearOf(day: string): HalfYear {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  if (month >= 8 || month === 1) {
    const startYear = month === 1 ? year - 1 : year;
    const name = schoolYearLabel(startYear);
    return {
      key: `${name}-1`,
      label: `1. Halbjahr ${name}`,
      start: `${startYear}-08-01`,
      end: `${startYear + 1}-01-31`,
    };
  }
  const name = schoolYearLabel(year - 1);
  return {
    key: `${name}-2`,
    label: `2. Halbjahr ${name}`,
    start: `${year}-02-01`,
    end: `${year}-07-31`,
  };
}

export function previousHalfYear(halfYear: HalfYear): HalfYear {
  return halfYearOf(addDays(halfYear.start, -1));
}
