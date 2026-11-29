import { useState } from 'react';
import { useManifest, useSubjectFiles } from '../app/hooks';
import { Field, PageHeader, inputClass, linkClass, mutedClass } from '../components/ui';
import { DEFAULT_PACKAGE_ID, findSubjects } from '../curriculum/loader';
import { SCHOOL_TYPES, type SchoolType } from '../data/schema';
import { t } from '../i18n/de';

/** Read-only view of the curriculum package, independent of any child. */
export function CurriculumBrowserPage() {
  const manifest = useManifest();
  const [schoolType, setSchoolType] = useState<SchoolType>('grundschule');
  const [subjectId, setSubjectId] = useState('');
  const [query, setQuery] = useState('');
  const subjects = manifest ? findSubjects(manifest, schoolType) : [];
  const wanted = subjectId
    ? [subjectId]
    : subjects.filter((subject) => subject.depth === 'full').map((subject) => subject.id);
  const files = useSubjectFiles(DEFAULT_PACKAGE_ID, schoolType, wanted);

  if (!manifest) {
    return <p>{t.app.loading}</p>;
  }

  const needle = query.trim().toLowerCase();
  const shownFiles = subjects
    .map((subject) => files?.get(subject.id))
    .filter((file) => file !== undefined);
  const matches = (title: string) => needle === '' || title.toLowerCase().includes(needle);
  const total = shownFiles.reduce(
    (sum, file) =>
      sum + file.goals.filter((goal) => goal.status === 'aktiv' && matches(goal.title)).length,
    0,
  );

  return (
    <section aria-labelledby="seitentitel">
      <PageHeader title={t.browser.title} />
      <p className={`mb-4 ${mutedClass}`}>
        {t.browser.intro} {t.browser.packageVersion(manifest.name, manifest.version)}
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t.browser.schoolType} htmlFor="schulform">
          <select
            id="schulform"
            className={inputClass}
            value={schoolType}
            onChange={(event) => {
              setSchoolType(event.target.value as SchoolType);
              setSubjectId('');
            }}
          >
            {SCHOOL_TYPES.map((type) => (
              <option key={type} value={type}>
                {t.schoolTypes[type]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.common.subject} htmlFor="fach">
          <select
            id="fach"
            className={inputClass}
            value={subjectId}
            onChange={(event) => setSubjectId(event.target.value)}
          >
            <option value="">{t.browser.allSubjects}</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.browser.search} htmlFor="suche">
          <input
            id="suche"
            type="search"
            className={inputClass}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </Field>
      </div>

      {!files ? <p className="mt-4">{t.app.loading}</p> : null}
      {files ? (
        <p className={`mt-4 ${mutedClass}`} aria-live="polite">
          {t.browser.results(total)}
        </p>
      ) : null}

      {shownFiles.map((file) => (
        <section key={file.id} className="mt-6">
          <h2 className="text-xl font-semibold">{file.name}</h2>
          <p className={mutedClass}>
            {t.common.source}:{' '}
            {t.curriculum.sourceLine(file.source.title, file.source.officialVersion)}
            {'. '}
            <a className={linkClass} href={file.source.url} rel="noreferrer">
              {t.curriculum.openSource}
            </a>
          </p>
          {file.review.status === 'offen' ? (
            <p role="note" className="mt-2 rounded-md bg-amber-100 p-3 text-sm text-stone-950">
              <strong>{t.curriculum.reviewOpen}:</strong> {file.review.note}
            </p>
          ) : null}
          {file.goals.length === 0 ? <p className="mt-2">{t.browser.skeleton}</p> : null}
          {file.stages.map((stage) => {
            const stageGoals = file.goals.filter(
              (goal) => goal.status === 'aktiv' && goal.stage === stage.id && matches(goal.title),
            );
            if (stageGoals.length === 0) {
              return null;
            }
            return (
              <div key={stage.id} className="mt-4">
                <h3 className="text-lg font-semibold">{stage.name}</h3>
                {file.areas.map((area) => {
                  const areaGoals = stageGoals.filter((goal) => goal.area === area.id);
                  if (areaGoals.length === 0) {
                    return null;
                  }
                  return (
                    <div key={area.id} className="mt-2">
                      <h4 className="font-medium">{area.name}</h4>
                      <ul className="list-disc pl-5">
                        {areaGoals.map((goal) => (
                          <li key={goal.id}>{goal.title}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </section>
      ))}
    </section>
  );
}
