import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { ZodError } from 'zod';
import { useChild, useUndoableDelete } from '../app/hooks';
import { Button, Card, EmptyState, Field, inputClass, mutedClass } from '../components/ui';
import { GradeChart, NoteHint } from '../components/widgets';
import { repo } from '../data/repo';
import { GRADE_KINDS, TENDENCIES } from '../data/schema';
import { formatDay, halfYearOf, toDay, type HalfYear } from '../domain/dates';
import {
  formatAverage,
  gradeLabel,
  gradesEnabled,
  gradesInRange,
  targetDistance,
  weightedAverage,
  type GradeKind,
  type GradeValue,
  type Tendency,
} from '../domain/grades';
import { t } from '../i18n/de';

const GRADE_VALUES: GradeValue[] = [1, 2, 3, 4, 5, 6];

export function ChildGrades() {
  const { child, enrollments, subjects } = useChild();
  const removeWithUndo = useUndoableDelete();
  const today = toDay(new Date());
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [value, setValue] = useState<GradeValue>(2);
  const [tendency, setTendency] = useState<Tendency>('none');
  const [kind, setKind] = useState<GradeKind>('klassenarbeit');
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState('1');
  const [comment, setComment] = useState('');
  const [period, setPeriod] = useState('');
  const [assessment, setAssessment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const grades = useLiveQuery(() => repo.listGrades(child.id), [child.id], []);
  const notes = useLiveQuery(() => repo.listNotes(child.id), [child.id], []);

  if (subjects.length === 0) {
    return <p className={mutedClass}>{t.curriculum.noSubjects}</p>;
  }

  const subjectName = subjects.find((subject) => subject.id === subjectId)?.name ?? '';
  const subjectSelect = (
    <Field label={t.common.subject} htmlFor="fach">
      <select
        id="fach"
        className={inputClass}
        value={subjectId}
        onChange={(event) => setSubjectId(event.target.value)}
      >
        {subjects.map((subject) => (
          <option key={subject.id} value={subject.id}>
            {subject.name}
          </option>
        ))}
      </select>
    </Field>
  );
  const toggleGrades = (enabled: boolean) =>
    void repo.saveChild({ ...child, gradesEnabled: enabled });

  if (!gradesEnabled(child)) {
    const assessments = notes
      .filter((note) => note.kind === 'einschaetzung' && note.subjectId === subjectId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const saveAssessment = async (event: FormEvent) => {
      event.preventDefault();
      if (assessment.trim() === '') {
        return;
      }
      await repo.saveNote({
        childId: child.id,
        kind: 'einschaetzung',
        text: assessment,
        date: today,
        subjectId,
      });
      setAssessment('');
    };
    return (
      <>
        <EmptyState title={t.grades.disabledTitle} text={t.grades.disabledText}>
          <Button onClick={() => toggleGrades(true)}>{t.grades.enable}</Button>
        </EmptyState>
        <form onSubmit={(event) => void saveAssessment(event)} className="mt-4 grid gap-3">
          {subjectSelect}
          <Field label={t.grades.assessment} htmlFor="einschaetzung">
            <textarea
              id="einschaetzung"
              className={inputClass}
              rows={3}
              value={assessment}
              onChange={(event) => setAssessment(event.target.value)}
            />
          </Field>
          <NoteHint />
          <div>
            <Button type="submit" variant="primary">
              {t.grades.assessmentAdd}
            </Button>
          </div>
        </form>
        <h2 className="mb-2 mt-6 text-lg font-semibold">{t.grades.assessments}</h2>
        {assessments.length === 0 ? (
          <p className={mutedClass}>{t.grades.assessmentsEmpty}</p>
        ) : (
          <ul className="grid gap-2">
            {assessments.map((note) => (
              <li key={note.id}>
                <span className={mutedClass}>{formatDay(note.date)}</span>
                <span className="block whitespace-pre-wrap">{note.text}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  const subjectGrades = grades
    .filter((grade) => grade.subjectId === subjectId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const halfYears = new Map<string, HalfYear>();
  for (const grade of subjectGrades) {
    const halfYear = halfYearOf(grade.date);
    halfYears.set(halfYear.key, halfYear);
  }
  const selected = halfYears.get(period);
  const shown = selected
    ? gradesInRange(subjectGrades, selected.start, selected.end)
    : subjectGrades;
  const average = weightedAverage(shown);
  const target = enrollments.find((entry) => entry.subjectId === subjectId)?.targetGrade ?? null;
  const distance = targetDistance(average, target);

  async function addGrade(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await repo.saveGrade({
        childId: child.id,
        subjectId,
        value,
        tendency,
        kind,
        date,
        weight: Number(weight.replace(',', '.')),
        comment,
      });
      setComment('');
    } catch (caught) {
      setError(
        caught instanceof ZodError
          ? (caught.issues[0]?.message ?? t.childForm.invalid)
          : t.childForm.invalid,
      );
    }
  }

  return (
    <>
      <form onSubmit={(event) => void addGrade(event)} noValidate>
        <Card>
          <h2 className="mb-2 text-lg font-semibold">{t.grades.add}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {subjectSelect}
            <Field label={t.grades.value} htmlFor="note">
              <select
                id="note"
                className={inputClass}
                value={value}
                onChange={(event) => setValue(Number(event.target.value) as GradeValue)}
              >
                {GRADE_VALUES.map((entry) => (
                  <option key={entry} value={entry}>
                    {entry}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.grades.tendency} htmlFor="tendenz">
              <select
                id="tendenz"
                className={inputClass}
                value={tendency}
                onChange={(event) => setTendency(event.target.value as Tendency)}
              >
                {TENDENCIES.map((entry) => (
                  <option key={entry} value={entry}>
                    {t.tendencies[entry]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.grades.kind} htmlFor="art">
              <select
                id="art"
                className={inputClass}
                value={kind}
                onChange={(event) => setKind(event.target.value as GradeKind)}
              >
                {GRADE_KINDS.map((entry) => (
                  <option key={entry} value={entry}>
                    {t.gradeKinds[entry]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.common.date} htmlFor="datum">
              <input
                id="datum"
                type="date"
                className={inputClass}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </Field>
            <Field label={t.grades.weight} htmlFor="gewicht" error={error}>
              <input
                id="gewicht"
                inputMode="decimal"
                className={inputClass}
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </Field>
          </div>
          <div className="mt-3">
            <Field label={t.grades.comment} htmlFor="kommentar">
              <textarea
                id="kommentar"
                className={inputClass}
                rows={2}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </Field>
          </div>
          <div className="mt-3">
            <Button type="submit" variant="primary">
              {t.grades.add}
            </Button>
          </div>
        </Card>
      </form>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label={t.grades.halfYear} htmlFor="zeitraum">
          <select
            id="zeitraum"
            className={inputClass}
            value={selected ? period : ''}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="">{t.grades.allTime}</option>
            {[...halfYears.values()]
              .sort((a, b) => b.start.localeCompare(a.start))
              .map((halfYear) => (
                <option key={halfYear.key} value={halfYear.key}>
                  {halfYear.label}
                </option>
              ))}
          </select>
        </Field>
        <Field label={t.overview.target} htmlFor="zielnote">
          <select
            id="zielnote"
            className={inputClass}
            value={target ?? ''}
            onChange={(event) =>
              void repo.setTargetGrade(
                child.id,
                subjectId,
                event.target.value === '' ? null : Number(event.target.value),
              )
            }
          >
            <option value="">{t.grades.noTarget}</option>
            {GRADE_VALUES.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <p className="mt-4 text-lg">
        {t.overview.average}: <strong data-testid="durchschnitt">{formatAverage(average)}</strong>
      </p>
      {distance !== null ? (
        <p className="text-sm">
          {distance > 0
            ? t.overview.targetDistance(formatAverage(distance))
            : t.overview.targetReached}
        </p>
      ) : null}
      <p className={mutedClass}>{t.grades.averageNote}</p>

      <div className="mt-4">
        <GradeChart grades={shown} label={t.grades.chartLabel(subjectName, shown.length)} />
      </div>

      <h2 className="mb-2 mt-6 text-lg font-semibold">{t.grades.list}</h2>
      {shown.length === 0 ? (
        <p className={mutedClass}>{t.grades.empty}</p>
      ) : (
        <ul className="divide-y divide-stone-200 dark:divide-stone-800">
          {shown.map((grade) => {
            const label = gradeLabel(grade.value, grade.tendency);
            return (
              <li key={grade.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <strong>{label}</strong> · {t.gradeKinds[grade.kind]} · {formatDay(grade.date)} ·{' '}
                  {t.grades.weightTimes(grade.weight)}
                  {grade.comment ? (
                    <span className={`block whitespace-pre-wrap ${mutedClass}`}>
                      {grade.comment}
                    </span>
                  ) : null}
                </span>
                <Button
                  aria-label={t.grades.deleteGrade(label, formatDay(grade.date))}
                  onClick={() => void removeWithUndo('grades', grade.id)}
                >
                  {t.common.delete}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {child.classLevel <= 2 ? (
        <div className="mt-4">
          <Button onClick={() => toggleGrades(false)}>{t.grades.disable}</Button>
        </div>
      ) : null}
    </>
  );
}
