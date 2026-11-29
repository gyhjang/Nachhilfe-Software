import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useChild } from '../app/hooks';
import { Button, Field, inputClass, mutedClass } from '../components/ui';
import { StackedBar } from '../components/widgets';
import { repo } from '../data/repo';
import { formatDay, halfYearOf, toDay } from '../domain/dates';
import { formatAverage, gradeLabel, gradesEnabled } from '../domain/grades';
import { stageForClass } from '../domain/progress';
import { buildReport } from '../domain/report';
import { t } from '../i18n/de';

export function ReportPage() {
  const { child, subjects, files } = useChild();
  const today = toDay(new Date());
  const [from, setFrom] = useState(halfYearOf(today).start);
  const [to, setTo] = useState(today);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [includeNotes, setIncludeNotes] = useState(false);
  const mastery = useLiveQuery(() => repo.listMastery(child.id), [child.id], []);
  const history = useLiveQuery(() => repo.listMasteryHistory(child.id), [child.id], []);
  const grades = useLiveQuery(() => repo.listGrades(child.id), [child.id], []);
  const sessions = useLiveQuery(() => repo.listSessions(child.id), [child.id], []);
  const notes = useLiveQuery(() => repo.listNotes(child.id), [child.id], []);
  const showGrades = gradesEnabled(child);

  const report = buildReport({
    from,
    to,
    subjects: subjects
      .filter((subject) => !excluded.includes(subject.id))
      .map((subject) => {
        const file = files.get(subject.id);
        const stage = file ? stageForClass(file.stages, child.classLevel) : undefined;
        return {
          id: subject.id,
          name: subject.name,
          goals:
            file?.goals
              .filter((goal) => goal.status === 'aktiv' && goal.stage === stage?.id)
              .map((goal) => ({ id: goal.id, title: goal.title })) ?? [],
        };
      }),
    mastery,
    history,
    grades,
    sessions,
    notes,
  });

  return (
    <>
      <div className="mb-6 grid gap-3 print:hidden">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t.report.from} htmlFor="von">
            <input
              id="von"
              type="date"
              className={inputClass}
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
          </Field>
          <Field label={t.report.to} htmlFor="bis">
            <input
              id="bis"
              type="date"
              className={inputClass}
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium">{t.report.subjects}</legend>
          <div className="flex flex-wrap gap-x-4">
            {subjects.map((subject) => (
              <label key={subject.id} className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={!excluded.includes(subject.id)}
                  onChange={(event) =>
                    setExcluded((current) =>
                      event.target.checked
                        ? current.filter((id) => id !== subject.id)
                        : [...current, subject.id],
                    )
                  }
                />
                {subject.name}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="size-5"
            checked={includeNotes}
            onChange={(event) => setIncludeNotes(event.target.checked)}
          />
          {t.report.includeNotes}
        </label>
        <div>
          <Button variant="primary" onClick={() => window.print()}>
            {t.report.print}
          </Button>
        </div>
      </div>

      <article aria-label={t.report.title} className="grid gap-4">
        <header>
          <h2 className="text-xl font-semibold">{t.report.heading(child.name)}</h2>
          <p>
            {t.child.meta(child.classLevel, t.schoolTypes[child.schoolType])} ·{' '}
            {t.report.period(formatDay(report.from), formatDay(report.to))}
          </p>
          <p>{t.report.sessions(report.sessionCount, report.minutes)}</p>
        </header>

        {report.subjects.map((subject) => (
          <section key={subject.id} className="break-inside-avoid border-t border-stone-300 pt-3">
            <h3 className="text-lg font-semibold">{subject.name}</h3>
            <h4 className="mt-2 font-medium">{t.report.progress}</h4>
            <StackedBar counts={subject.counts} label={t.mastery.progressOf(subject.name)} />
            <h4 className="mt-3 font-medium">{t.report.changes}</h4>
            {subject.changes.length === 0 ? (
              <p className={mutedClass}>{t.report.noChanges}</p>
            ) : (
              <ul className="list-disc pl-5">
                {subject.changes.map((change) => (
                  <li key={change.title}>
                    {t.timeline.change(
                      change.title,
                      t.mastery.levels[change.from].label,
                      t.mastery.levels[change.to].label,
                    )}
                  </li>
                ))}
              </ul>
            )}
            {showGrades ? (
              <>
                <h4 className="mt-3 font-medium">{t.report.grades}</h4>
                {subject.grades.length === 0 ? (
                  <p className={mutedClass}>{t.report.noGrades}</p>
                ) : (
                  <>
                    <ul className="list-disc pl-5">
                      {subject.grades.map((grade) => (
                        <li key={grade.id}>
                          {formatDay(grade.date)}: {gradeLabel(grade.value, grade.tendency)} (
                          {t.gradeKinds[grade.kind]})
                        </li>
                      ))}
                    </ul>
                    <p>{t.report.average(formatAverage(subject.average))}</p>
                  </>
                )}
              </>
            ) : null}
          </section>
        ))}

        {includeNotes && report.notes.length > 0 ? (
          <section className="border-t border-stone-300 pt-3">
            <h3 className="text-lg font-semibold">{t.report.notes}</h3>
            <ul className="grid gap-2">
              {report.notes.map((note) => (
                <li key={note.id}>
                  <span className={mutedClass}>{formatDay(note.date)}</span>
                  <span className="block whitespace-pre-wrap">{note.text}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <footer className={mutedClass}>{t.report.createdWith(formatDay(today))}</footer>
      </article>
    </>
  );
}
