import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ZodError } from 'zod';
import { useManifest } from '../app/hooks';
import { Button, ButtonLink, Field, PageHeader, inputClass, mutedClass } from '../components/ui';
import { findSubjects } from '../curriculum/loader';
import type { Manifest } from '../curriculum/schema';
import { repo } from '../data/repo';
import { SCHOOL_TYPES, type Child, type Group, type SchoolType } from '../data/schema';
import { schoolYearOf, toDay } from '../domain/dates';
import { t } from '../i18n/de';

const fieldsetClass = 'rounded-lg border border-stone-300 p-4 dark:border-stone-700';
const legendClass = 'px-1 font-semibold';
const checkLabelClass = 'flex min-h-11 items-center gap-2';

export function ChildFormPage() {
  const { childId } = useParams();
  const manifest = useManifest();
  const groups = useLiveQuery(() => repo.listGroups(), []);
  const existing = useLiveQuery(
    async () => (childId ? ((await repo.getChild(childId)) ?? null) : null),
    [childId],
  );
  const enrolled = useLiveQuery(
    async () => (childId ? await repo.listEnrollments(childId) : []),
    [childId],
  );

  if (!manifest || !groups || existing === undefined || !enrolled) {
    return <p>{t.app.loading}</p>;
  }
  if (childId && existing === null) {
    return <p>{t.child.notFound}</p>;
  }
  return (
    <ChildForm
      key={childId ?? 'neu'}
      manifest={manifest}
      groups={groups}
      existing={existing}
      enrolledSubjects={enrolled.map((entry) => entry.subjectId)}
    />
  );
}

function ChildForm({
  manifest,
  groups,
  existing,
  enrolledSubjects,
}: {
  manifest: Manifest;
  groups: Group[];
  existing: Child | null;
  enrolledSubjects: string[];
}) {
  const navigate = useNavigate();
  const [name, setName] = useState(existing?.name ?? '');
  const [schoolType, setSchoolType] = useState<SchoolType>(existing?.schoolType ?? 'grundschule');
  const [classLevel, setClassLevel] = useState(existing?.classLevel ?? 1);
  const [school, setSchool] = useState(existing?.school ?? '');
  const [schoolYear, setSchoolYear] = useState(
    existing?.schoolYear ?? schoolYearOf(toDay(new Date())),
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [subjectIds, setSubjectIds] = useState<string[]>(enrolledSubjects);
  const [groupIds, setGroupIds] = useState<string[]>(existing?.groupIds ?? []);
  const [gradesOverride, setGradesOverride] = useState(existing?.gradesEnabled === true);
  const [error, setError] = useState<string | null>(null);
  const [subjectError, setSubjectError] = useState<string | null>(null);

  const typeEntry = manifest.schoolTypes.find((entry) => entry.id === schoolType);
  const grades = typeEntry?.grades ?? [];
  const subjects = findSubjects(manifest, schoolType);

  function changeSchoolType(next: SchoolType) {
    setSchoolType(next);
    const nextEntry = manifest.schoolTypes.find((entry) => entry.id === next);
    if (nextEntry && !nextEntry.grades.includes(classLevel)) {
      setClassLevel(nextEntry.grades[0] ?? 1);
    }
    const available = new Set(nextEntry?.subjects.map((subject) => subject.id));
    setSubjectIds((current) => current.filter((id) => available.has(id)));
  }

  function toggle(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((entry) => entry !== id) : [...list, id];
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubjectError(null);
    if (subjectIds.length === 0) {
      setSubjectError(t.childForm.subjectsRequired);
      return;
    }
    const keepOverride = classLevel <= 2 ? (gradesOverride ? true : null) : null;
    try {
      const child = await repo.saveChild({
        id: existing?.id,
        name,
        packageId: manifest.id,
        schoolType,
        classLevel,
        schoolYear,
        school,
        note,
        archived: existing?.archived ?? false,
        gradesEnabled: classLevel <= 2 ? keepOverride : (existing?.gradesEnabled ?? null),
        groupIds,
      });
      await repo.setEnrollments(child.id, subjectIds);
      await navigate(`/kind/${child.id}`);
    } catch (caught) {
      setError(
        caught instanceof ZodError
          ? (caught.issues[0]?.message ?? t.childForm.invalid)
          : t.childForm.invalid,
      );
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} aria-labelledby="seitentitel" noValidate>
      <PageHeader title={existing ? t.childForm.editTitle : t.childForm.newTitle} />
      <div className="grid gap-4">
        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>{t.childForm.stepWho}</legend>
          <div className="grid gap-3">
            <Field
              label={t.childForm.name}
              htmlFor="name"
              hint={t.childForm.nameHint}
              error={error}
            >
              <input
                id="name"
                className={inputClass}
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="off"
                required
              />
            </Field>
            <Field label={`${t.childForm.note} ${t.childForm.optional}`} htmlFor="notiz">
              <textarea
                id="notiz"
                className={inputClass}
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>{t.childForm.stepSchool}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.childForm.schoolType} htmlFor="schulform">
              <select
                id="schulform"
                className={inputClass}
                value={schoolType}
                onChange={(event) => changeSchoolType(event.target.value as SchoolType)}
              >
                {SCHOOL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t.schoolTypes[type]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.childForm.classLevel} htmlFor="klasse">
              <select
                id="klasse"
                className={inputClass}
                value={classLevel}
                onChange={(event) => setClassLevel(Number(event.target.value))}
              >
                {grades.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={`${t.childForm.school} ${t.childForm.optional}`} htmlFor="schule">
              <input
                id="schule"
                className={inputClass}
                value={school}
                onChange={(event) => setSchool(event.target.value)}
              />
            </Field>
            <Field label={`${t.childForm.schoolYear} ${t.childForm.optional}`} htmlFor="schuljahr">
              <input
                id="schuljahr"
                className={inputClass}
                value={schoolYear}
                onChange={(event) => setSchoolYear(event.target.value)}
              />
            </Field>
          </div>
          {classLevel <= 2 ? (
            <label className={`mt-3 ${checkLabelClass}`}>
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={gradesOverride}
                onChange={(event) => setGradesOverride(event.target.checked)}
              />
              {t.childForm.gradesOverride}
            </label>
          ) : null}
        </fieldset>

        <fieldset className={fieldsetClass}>
          <legend className={legendClass}>{t.childForm.stepSubjects}</legend>
          <p className={mutedClass}>{t.childForm.subjectsHint}</p>
          <ul className="mt-2 grid gap-x-4 sm:grid-cols-2">
            {subjects.map((subject) => (
              <li key={subject.id}>
                <label className={checkLabelClass}>
                  <input
                    type="checkbox"
                    className="size-5 shrink-0"
                    checked={subjectIds.includes(subject.id)}
                    onChange={() => setSubjectIds((current) => toggle(current, subject.id))}
                  />
                  <span>
                    {subject.name}
                    {subject.depth === 'full' ? (
                      <span className={mutedClass}> · {t.childForm.fullDepth}</span>
                    ) : null}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {subjectError ? (
            <p role="alert" className="mt-1 text-sm font-medium text-red-800 dark:text-red-300">
              {subjectError}
            </p>
          ) : null}
          {groups.length > 0 ? (
            <div className="mt-4">
              <p className="font-medium">{t.childForm.groups}</p>
              <ul className="grid gap-x-4 sm:grid-cols-2">
                {groups.map((group) => (
                  <li key={group.id}>
                    <label className={checkLabelClass}>
                      <input
                        type="checkbox"
                        className="size-5 shrink-0"
                        checked={groupIds.includes(group.id)}
                        onChange={() => setGroupIds((current) => toggle(current, group.id))}
                      />
                      {group.name}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </fieldset>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary">
            {t.common.save}
          </Button>
          <ButtonLink to={existing ? `/kind/${existing.id}` : '/'}>{t.common.cancel}</ButtonLink>
        </div>
      </div>
    </form>
  );
}
