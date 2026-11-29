import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { useChild, useUndoableDelete } from '../app/hooks';
import { Button, Card, Field, inputClass, mutedClass } from '../components/ui';
import { NoteHint } from '../components/widgets';
import { repo, type UndoableTable } from '../data/repo';
import { formatDay, toDay } from '../domain/dates';
import { gradeLabel } from '../domain/grades';
import { buildTimeline } from '../domain/timeline';
import { t } from '../i18n/de';

export function ChildTimeline() {
  const { child, subjects, files } = useChild();
  const removeWithUndo = useUndoableDelete();
  const today = toDay(new Date());
  const [text, setText] = useState('');
  const [date, setDate] = useState(today);
  const sessions = useLiveQuery(() => repo.listSessions(child.id), [child.id], []);
  const grades = useLiveQuery(() => repo.listGrades(child.id), [child.id], []);
  const notes = useLiveQuery(() => repo.listNotes(child.id), [child.id], []);
  const history = useLiveQuery(() => repo.listMasteryHistory(child.id), [child.id], []);
  const customGoals = useLiveQuery(() => repo.listCustomGoals(child.id), [child.id], []);

  const titleByGoal = new Map<string, string>(customGoals.map((goal) => [goal.id, goal.title]));
  for (const file of files.values()) {
    for (const goal of file.goals) {
      titleByGoal.set(goal.id, goal.title);
    }
  }
  const subjectName = (id: string | null) =>
    subjects.find((subject) => subject.id === id)?.name ?? '';
  const timeline = buildTimeline({ sessions, grades, notes, history });

  async function addNote(event: FormEvent) {
    event.preventDefault();
    if (text.trim() === '') {
      return;
    }
    await repo.saveNote({ childId: child.id, kind: 'notiz', text, date, subjectId: null });
    setText('');
  }

  const deleteButton = (table: UndoableTable, id: string, kindLabel: string, day: string) => (
    <Button
      aria-label={t.timeline.deleteEntry(kindLabel, formatDay(day))}
      onClick={() => void removeWithUndo(table, id)}
    >
      {t.common.delete}
    </Button>
  );

  return (
    <>
      <form onSubmit={(event) => void addNote(event)}>
        <Card>
          <h2 className="mb-2 text-lg font-semibold">{t.timeline.addNote}</h2>
          <div className="grid gap-3">
            <Field label={t.timeline.noteText} htmlFor="notiztext">
              <textarea
                id="notiztext"
                className={inputClass}
                rows={3}
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            </Field>
            <NoteHint />
            <Field label={t.common.date} htmlFor="notizdatum">
              <input
                id="notizdatum"
                type="date"
                className={inputClass}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </Field>
            <div>
              <Button type="submit" variant="primary">
                {t.timeline.saveNote}
              </Button>
            </div>
          </div>
        </Card>
      </form>

      {timeline.length === 0 ? <p className={`mt-4 ${mutedClass}`}>{t.timeline.empty}</p> : null}
      <ol className="mt-4 divide-y divide-stone-200 dark:divide-stone-800">
        {timeline.map((entry) => {
          const head = (label: string, extra = '') => (
            <span className={mutedClass}>
              {formatDay(entry.day)} · <strong>{label}</strong>
              {extra ? ` · ${extra}` : ''}
            </span>
          );
          if (entry.kind === 'stunde') {
            const session = entry.item;
            return (
              <li key={`s-${session.id}`} className="flex flex-wrap justify-between gap-2 py-3">
                <div>
                  {head(
                    t.timeline.kinds.stunde,
                    `${subjectName(session.subjectId)} · ${t.common.minutes(session.durationMinutes)}`,
                  )}
                  {session.note ? <p className="whitespace-pre-wrap">{session.note}</p> : null}
                  {session.homework ? (
                    <p className="text-sm">
                      {t.timeline.homework}: {session.homework}
                    </p>
                  ) : null}
                  {session.goalIds.length > 0 ? (
                    <p className={mutedClass}>{t.timeline.goalsWorked(session.goalIds.length)}</p>
                  ) : null}
                </div>
                {deleteButton('sessions', session.id, t.timeline.kinds.stunde, entry.day)}
              </li>
            );
          }
          if (entry.kind === 'note') {
            const grade = entry.item;
            return (
              <li key={`g-${grade.id}`} className="flex flex-wrap justify-between gap-2 py-3">
                <div>
                  {head(
                    t.timeline.kinds.note,
                    `${subjectName(grade.subjectId)} · ${t.gradeKinds[grade.kind]}`,
                  )}
                  <p>
                    <strong>{gradeLabel(grade.value, grade.tendency)}</strong>
                  </p>
                  {grade.comment ? <p className="whitespace-pre-wrap">{grade.comment}</p> : null}
                </div>
                {deleteButton('grades', grade.id, t.timeline.kinds.note, entry.day)}
              </li>
            );
          }
          if (entry.kind === 'notiz') {
            const note = entry.item;
            const label =
              note.kind === 'einschaetzung' ? t.timeline.assessment : t.timeline.kinds.notiz;
            return (
              <li key={`n-${note.id}`} className="flex flex-wrap justify-between gap-2 py-3">
                <div>
                  {head(label, subjectName(note.subjectId))}
                  <p className="whitespace-pre-wrap">{note.text}</p>
                </div>
                {deleteButton('notes', note.id, label, entry.day)}
              </li>
            );
          }
          const change = entry.item;
          return (
            <li key={`h-${change.id}`} className="py-3">
              {head(t.timeline.kinds.lernstand)}
              <p>
                {t.timeline.change(
                  titleByGoal.get(change.goalId) ?? t.timeline.unknownGoal,
                  t.mastery.levels[change.from ?? 'offen'].label,
                  t.mastery.levels[change.to].label,
                )}
              </p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
