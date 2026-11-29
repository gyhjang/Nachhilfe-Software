/** Merges everything that happened with a child into one list, newest first. */
import type { Level } from './progress';

interface Dated {
  id: string;
  date: string;
}

export type TimelineEntry<S extends Dated, G extends Dated, N extends Dated, H extends Dated> =
  | { kind: 'stunde'; day: string; sortKey: string; item: S }
  | { kind: 'note'; day: string; sortKey: string; item: G }
  | { kind: 'notiz'; day: string; sortKey: string; item: N }
  | { kind: 'lernstand'; day: string; sortKey: string; item: H };

export interface HistoryLike extends Dated {
  from: Level | null;
  to: Level;
}

interface Stamped extends Dated {
  createdAt?: string;
}

function sortKey(item: Stamped): string {
  // History entries carry a full timestamp in `date`; others a day plus createdAt.
  return item.date.length > 10 ? item.date : `${item.date}T${item.createdAt?.slice(11) ?? ''}`;
}

export function buildTimeline<
  S extends Stamped,
  G extends Stamped,
  N extends Stamped,
  H extends HistoryLike,
>(input: {
  sessions: readonly S[];
  grades: readonly G[];
  notes: readonly N[];
  history: readonly H[];
}): TimelineEntry<S, G, N, H>[] {
  const entries: TimelineEntry<S, G, N, H>[] = [
    ...input.sessions.map((item) => ({
      kind: 'stunde' as const,
      day: item.date.slice(0, 10),
      sortKey: sortKey(item),
      item,
    })),
    ...input.grades.map((item) => ({
      kind: 'note' as const,
      day: item.date.slice(0, 10),
      sortKey: sortKey(item),
      item,
    })),
    ...input.notes.map((item) => ({
      kind: 'notiz' as const,
      day: item.date.slice(0, 10),
      sortKey: sortKey(item),
      item,
    })),
    ...input.history.map((item) => ({
      kind: 'lernstand' as const,
      day: item.date.slice(0, 10),
      sortKey: sortKey(item),
      item,
    })),
  ];
  return entries.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
}
