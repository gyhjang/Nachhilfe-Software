import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChild } from '../app/hooks';
import { useToast } from '../components/Toaster';
import { Button, ButtonLink, Field, inputClass, mutedClass } from '../components/ui';
import { MasteryControl, NoteHint } from '../components/widgets';
import { repo } from '../data/repo';
import type { MasteryLevel } from '../data/schema';
import { toDay } from '../domain/dates';
import { stageForClass } from '../domain/progress';
import { t } from '../i18n/de';

export function SessionFormPage() {
  const { child, subjects, files } = useChild();
  const navigate = useNavigate();
  const toast = useToast();
  const [date, setDate] = useState(toDay(new Date()));
  const [duration, setDuration] = useState('60');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [ratings, setRatings] = useState<Record<string, MasteryLevel>>({});
  const [note, setNote] = useState('');
  const [homework, setHomework] = useState('');
  const [error, setError] = useState<string | null>(null);
  const mastery = useLiveQuery(() => repo.listMastery(child.id), [child.id], []);
  const customGoals = useLiveQuery(() => repo.listCustomGoals(child.id), [child.id], []);

  if (subjects.length === 0) {
    return <p className={mutedClass}>{t.curriculum.noSubjects}</p>;
  }

  const file = files.get(subjectId);
  const stage = file ? stageForClass(file.stages, child.classLevel) : undefined;
  const levelByGoal = new Map(mastery.map((entry) => [entry.goalId, entry.level]));
  const groups = [
    ...(file?.areas ?? []).map((area) => ({
      id: area.id,
      name: area.name,
      goals:
        file?.goals
          .filter(
            (goal) => goal.status === 'aktiv' && goal.area === area.id && goal.stage === stage?.id,
          )
          .map((goal) => ({ id: goal.id, title: goal.title })) ?? [],
    })),
    {
      id: '__eigene',
      name: t.curriculum.custom,
      goals: customGoals
        .filter((goal) => goal.subjectId === subjectId)
        .map((goal) => ({ id: goal.id, title: goal.title })),
    },
  ].filter((group) => group.goals.length > 0);

  function toggleGoal(goalId: string, checked: boolean) {
    setRatings((current) => {
      const next = { ...current };
      if (checked) {
        const known = levelByGoal.get(goalId);
        next[goalId] = known && known !== 'offen' ? known : 'angefangen';
      } else {
        delete next[goalId];
      }
      return next;
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await repo.saveSession(
        {
          childId: child.id,
          date,
          durationMinutes: Number(duration),
          subjectId,
          goalIds: Object.keys(ratings),
          note,
          homework,
        },
        Object.entries(ratings).map(([goalId, level]) => ({ goalId, level })),
      );
      toast({ message: t.session.saved });
      await navigate(`/kind/${child.id}/verlauf`);
    } catch {
      setError(t.childForm.invalid);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate>
      <h2 className="mb-3 text-lg font-semibold">{t.session.title}</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t.common.date} htmlFor="datum">
          <input
            id="datum"
            type="date"
            className={inputClass}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </Field>
        <Field label={t.session.duration} htmlFor="dauer" error={error}>
          <input
            id="dauer"
            inputMode="numeric"
            className={inputClass}
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          />
        </Field>
        <Field label={t.common.subject} htmlFor="fach">
          <select
            id="fach"
            className={inputClass}
            value={subjectId}
            onChange={(event) => {
              setSubjectId(event.target.value);
              setRatings({});
            }}
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <h3 className="mt-5 font-semibold">{t.session.goals}</h3>
      <p className={mutedClass}>{groups.length > 0 ? t.session.goalsHint : t.session.noGoals}</p>
      {groups.map((group, index) => (
        <details
          key={group.id}
          open={index === 0}
          className="mt-2 rounded-lg border border-stone-300 p-3 dark:border-stone-700"
        >
          <summary className="min-h-11 cursor-pointer py-2 font-medium">{group.name}</summary>
          <ul className="divide-y divide-stone-200 dark:divide-stone-800">
            {group.goals.map((goal) => {
              const rating = ratings[goal.id];
              return (
                <li key={goal.id} className="grid gap-2 py-2">
                  <label className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-5 shrink-0"
                      checked={rating !== undefined}
                      onChange={(event) => toggleGoal(goal.id, event.target.checked)}
                    />
                    {goal.title}
                  </label>
                  {rating !== undefined ? (
                    <MasteryControl
                      value={rating}
                      label={t.mastery.forGoal(goal.title)}
                      onChange={(level) =>
                        setRatings((current) => ({ ...current, [goal.id]: level }))
                      }
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </details>
      ))}

      <div className="mt-5 grid gap-3">
        <Field label={t.session.note} htmlFor="stundennotiz">
          <textarea
            id="stundennotiz"
            className={inputClass}
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
        <NoteHint />
        <Field label={t.session.homework} htmlFor="hausaufgabe">
          <input
            id="hausaufgabe"
            className={inputClass}
            value={homework}
            onChange={(event) => setHomework(event.target.value)}
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary">
            {t.common.save}
          </Button>
          <ButtonLink to={`/kind/${child.id}`}>{t.common.cancel}</ButtonLink>
        </div>
      </div>
    </form>
  );
}
