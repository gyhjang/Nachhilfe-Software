import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { repo } from '../data/repo';
import { MASTERY_LEVELS, type MasteryLevel } from '../data/schema';
import { formatDay } from '../domain/dates';
import { gradeLabel, gradeToNumber, type GradeValue, type Tendency } from '../domain/grades';
import { percentSecure, type LevelCounts } from '../domain/progress';
import { t } from '../i18n/de';
import { Button, mutedClass } from './ui';

const selectedLevelClass: Record<MasteryLevel, string> = {
  offen: 'bg-stone-700 text-white border-stone-700',
  angefangen: 'bg-orange-800 text-white border-orange-800',
  'mit-hilfe': 'bg-yellow-300 text-stone-950 border-yellow-500',
  sicher: 'bg-green-800 text-white border-green-800',
};

/** Four buttons to set the mastery level of a goal with one tap. */
export function MasteryControl({
  value,
  onChange,
  label,
}: {
  value: MasteryLevel;
  onChange: (level: MasteryLevel) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
      {MASTERY_LEVELS.map((level) => {
        const selected = level === value;
        return (
          <button
            key={level}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(level)}
            className={`inline-flex min-h-11 items-center gap-1 rounded-md border px-2 text-sm ${
              selected
                ? `font-semibold ${selectedLevelClass[level]}`
                : 'border-stone-500 bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100'
            }`}
          >
            <span aria-hidden="true">{t.mastery.levels[level].symbol}</span>
            {t.mastery.levels[level].label}
          </button>
        );
      })}
    </div>
  );
}

export function MasteryBadge({ level }: { level: MasteryLevel }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm ${selectedLevelClass[level]}`}
    >
      <span aria-hidden="true">{t.mastery.levels[level].symbol}</span>
      {t.mastery.levels[level].label}
    </span>
  );
}

const barFill: Record<MasteryLevel, string> = {
  sicher: 'fill-green-700',
  'mit-hilfe': 'fill-yellow-400',
  angefangen: 'fill-orange-600',
  offen: 'fill-stone-400',
};

/** Stacked progress bar over the four mastery levels, with a text summary. */
export function StackedBar({ counts, label }: { counts: LevelCounts; label: string }) {
  if (counts.total === 0) {
    return <p className={mutedClass}>{t.mastery.noGoals}</p>;
  }
  const order: MasteryLevel[] = ['sicher', 'mit-hilfe', 'angefangen', 'offen'];
  const summary = t.mastery.summary(counts.sicher, counts.total, percentSecure(counts));
  const detail = order
    .map((level) => `${t.mastery.levels[level].label}: ${counts[level]}`)
    .join(', ');
  const segments = order.reduce<{ level: MasteryLevel; x: number; width: number }[]>(
    (list, level) => {
      const previous = list.at(-1);
      const x = previous ? previous.x + previous.width : 0;
      return [...list, { level, x, width: (counts[level] / counts.total) * 100 }];
    },
    [],
  );
  return (
    <div>
      <svg
        viewBox="0 0 100 4"
        preserveAspectRatio="none"
        className="h-3 w-full rounded"
        role="img"
        aria-label={`${label}: ${detail}`}
      >
        {segments.map((segment) => (
          <rect
            key={segment.level}
            x={segment.x}
            y="0"
            width={segment.width}
            height="4"
            className={barFill[segment.level]}
          />
        ))}
      </svg>
      <p className={mutedClass}>{summary}</p>
    </div>
  );
}

export interface ChartGrade {
  id: string;
  date: string;
  value: GradeValue;
  tendency: Tendency;
}

/** Line chart of grades over time; the best grade (1) is at the top. */
export function GradeChart({ grades, label }: { grades: readonly ChartGrade[]; label: string }) {
  const sorted = [...grades].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 2) {
    return <p className={mutedClass}>{t.grades.chartEmpty}</p>;
  }
  const width = 320;
  const height = 170;
  const left = 28;
  const right = 12;
  const top = 12;
  const bottom = 22;
  const first = Date.parse(sorted[0]!.date);
  const last = Date.parse(sorted.at(-1)!.date);
  const span = Math.max(last - first, 1);
  const x = (date: string) => left + ((Date.parse(date) - first) / span) * (width - left - right);
  const y = (value: number) =>
    top + ((Math.min(Math.max(value, 1), 6) - 1) / 5) * (height - top - bottom);
  const points = sorted.map((grade) => ({
    grade,
    px: x(grade.date),
    py: y(gradeToNumber(grade.value, grade.tendency)),
  }));
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full max-w-md text-stone-700 dark:text-stone-300"
      role="img"
      aria-label={label}
    >
      {[1, 2, 3, 4, 5, 6].map((value) => (
        <g key={value}>
          <line
            x1={left}
            x2={width - right}
            y1={y(value)}
            y2={y(value)}
            className="stroke-stone-300 dark:stroke-stone-700"
            strokeWidth="1"
          />
          <text x={left - 8} y={y(value) + 4} textAnchor="end" fontSize="11" fill="currentColor">
            {value}
          </text>
        </g>
      ))}
      <polyline
        points={points.map((point) => `${point.px},${point.py}`).join(' ')}
        fill="none"
        className="stroke-teal-700 dark:stroke-teal-300"
        strokeWidth="2"
      />
      {points.map((point) => (
        <circle
          key={point.grade.id}
          cx={point.px}
          cy={point.py}
          r="4"
          className="fill-teal-700 dark:fill-teal-300"
        >
          <title>{`${formatDay(point.grade.date)}: ${gradeLabel(point.grade.value, point.grade.tendency)}`}</title>
        </circle>
      ))}
      <text x={left} y={height - 6} fontSize="11" fill="currentColor">
        {formatDay(sorted[0]!.date)}
      </text>
      <text x={width - right} y={height - 6} textAnchor="end" fontSize="11" fill="currentColor">
        {formatDay(sorted.at(-1)!.date)}
      </text>
    </svg>
  );
}

/** A delete button that first asks and says what will be removed. */
export function ConfirmDelete({
  label,
  message,
  onConfirm,
}: {
  label: string;
  message: string;
  onConfirm: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return <Button onClick={() => setOpen(true)}>{label}</Button>;
  }
  return (
    <div role="group" aria-label={label} className="rounded-md border border-red-700 p-3">
      <p className="text-sm">{message}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          variant="danger"
          onClick={() => {
            setOpen(false);
            void onConfirm();
          }}
        >
          {t.common.deleteForever}
        </Button>
        <Button onClick={() => setOpen(false)}>{t.common.cancel}</Button>
      </div>
    </div>
  );
}

const NOTE_HINT_KEY = 'noteHintSeen';

/** One-time reminder that free-text notes may contain sensitive details. */
export function NoteHint() {
  const seen = useLiveQuery(() => repo.getSetting(NOTE_HINT_KEY, false), [], true);
  if (seen) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md bg-amber-100 p-2 text-sm text-stone-950">
      <span>{t.noteHint}</span>
      <Button onClick={() => void repo.setSetting(NOTE_HINT_KEY, true)}>
        {t.common.understood}
      </Button>
    </div>
  );
}
