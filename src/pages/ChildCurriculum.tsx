import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type FormEvent } from 'react';
import { useChild, useUndoableDelete } from '../app/hooks';
import { Button, Field, inputClass, linkClass, mutedClass } from '../components/ui';
import { MasteryControl, StackedBar } from '../components/widgets';
import { repo } from '../data/repo';
import { MASTERY_LEVELS, type MasteryLevel } from '../data/schema';
import { countLevels, stageForClass, stagesUpToClass } from '../domain/progress';
import { t } from '../i18n/de';

/** Optional note on one goal; saved when the field loses focus. */
function GoalNote({
  title,
  note,
  onSave,
}: {
  title: string;
  note: string;
  onSave: (note: string) => void;
}) {
  return (
    <details className="text-sm">
      <summary className="min-h-11 cursor-pointer py-3 text-stone-700 dark:text-stone-300">
        {note ? t.curriculum.noteShown(note) : t.curriculum.noteAdd}
      </summary>
      <input
        key={note}
        aria-label={t.curriculum.noteFor(title)}
        className={inputClass}
        defaultValue={note}
        onBlur={(event) => {
          if (event.target.value.trim() !== note) {
            onSave(event.target.value);
          }
        }}
      />
    </details>
  );
}

const UP_TO_NOW = '__bisher';
const ALL_STAGES = '__alle';

export function ChildCurriculum() {
  const { child, subjects, files } = useChild();
  const removeWithUndo = useUndoableDelete();
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [stageChoice, setStageChoice] = useState('');
  const [levelFilter, setLevelFilter] = useState<MasteryLevel | ''>('');
  const [customTitle, setCustomTitle] = useState('');
  const [customForAll, setCustomForAll] = useState(false);
  const mastery = useLiveQuery(() => repo.listMastery(child.id), [child.id], []);
  const customGoals = useLiveQuery(() => repo.listCustomGoals(child.id), [child.id], []);

  const file = files.get(subjectId);
  if (subjects.length === 0 || !file) {
    return <p className={mutedClass}>{t.curriculum.noSubjects}</p>;
  }

  const levelByGoal = new Map(mastery.map((entry) => [entry.goalId, entry.level]));
  const levelOf = (goalId: string): MasteryLevel => levelByGoal.get(goalId) ?? 'offen';
  const noteByGoal = new Map(mastery.map((entry) => [entry.goalId, entry.note]));
  const currentStage = stageForClass(file.stages, child.classLevel);
  const choice = stageChoice || currentStage?.id || ALL_STAGES;
  const stageIds =
    choice === ALL_STAGES
      ? file.stages.map((stage) => stage.id)
      : choice === UP_TO_NOW
        ? stagesUpToClass(file.stages, child.classLevel).map((stage) => stage.id)
        : [choice];
  const stageGoals = file.goals.filter(
    (goal) => goal.status === 'aktiv' && stageIds.includes(goal.stage),
  );
  const visibleGoals = stageGoals.filter(
    (goal) => levelFilter === '' || levelOf(goal.id) === levelFilter,
  );
  const ownGoals = customGoals.filter((goal) => goal.subjectId === subjectId);

  async function addCustomGoal(event: FormEvent) {
    event.preventDefault();
    if (customTitle.trim() === '') {
      return;
    }
    await repo.saveCustomGoal({
      title: customTitle,
      description: '',
      subjectId,
      childId: customForAll ? null : child.id,
    });
    setCustomTitle('');
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t.common.subject} htmlFor="fach">
          <select
            id="fach"
            className={inputClass}
            value={subjectId}
            onChange={(event) => {
              setSubjectId(event.target.value);
              setStageChoice('');
            }}
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t.curriculum.stage} htmlFor="stufe">
          <select
            id="stufe"
            className={inputClass}
            value={choice}
            onChange={(event) => setStageChoice(event.target.value)}
          >
            {file.stages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.name}
              </option>
            ))}
            <option value={UP_TO_NOW}>{t.curriculum.currentAndEarlier}</option>
            <option value={ALL_STAGES}>{t.common.all}</option>
          </select>
        </Field>
        <Field label={t.curriculum.levelFilter} htmlFor="standfilter">
          <select
            id="standfilter"
            className={inputClass}
            value={levelFilter}
            onChange={(event) => setLevelFilter(event.target.value as MasteryLevel | '')}
          >
            <option value="">{t.common.all}</option>
            {MASTERY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {t.mastery.levels[level].label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {file.review.status === 'offen' && file.goals.length > 0 ? (
        <p role="note" className="mt-3 rounded-md bg-amber-100 p-3 text-sm text-stone-950">
          <strong>{t.curriculum.reviewOpen}:</strong> {file.review.note}
        </p>
      ) : null}

      <div className="mt-4">
        {stageGoals.length > 0 ? (
          <StackedBar
            counts={countLevels(
              stageGoals.map((goal) => goal.id),
              levelByGoal,
            )}
            label={t.mastery.progressOf(file.name)}
          />
        ) : (
          <p className={mutedClass}>{t.curriculum.skeleton}</p>
        )}
      </div>

      {stageGoals.length > 0 && visibleGoals.length === 0 ? (
        <p className={`mt-3 ${mutedClass}`}>{t.curriculum.noGoalsFiltered}</p>
      ) : null}

      {file.areas.map((area) => {
        const areaGoals = visibleGoals.filter((goal) => goal.area === area.id);
        if (areaGoals.length === 0) {
          return null;
        }
        const allAreaGoals = stageGoals.filter((goal) => goal.area === area.id);
        return (
          <details
            key={area.id}
            open
            className="mt-4 rounded-lg border border-stone-300 p-3 dark:border-stone-700"
          >
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">{area.name}</summary>
            <StackedBar
              counts={countLevels(
                allAreaGoals.map((goal) => goal.id),
                levelByGoal,
              )}
              label={t.mastery.progressOf(area.name)}
            />
            <ul className="mt-2 divide-y divide-stone-200 dark:divide-stone-800">
              {areaGoals.map((goal) => (
                <li key={goal.id} className="grid gap-2 py-3">
                  <span>{goal.title}</span>
                  <MasteryControl
                    value={levelOf(goal.id)}
                    label={t.mastery.forGoal(goal.title)}
                    onChange={(level) => void repo.setMastery(child.id, goal.id, level)}
                  />
                  <GoalNote
                    title={goal.title}
                    note={noteByGoal.get(goal.id) ?? ''}
                    onSave={(note) =>
                      void repo.setMastery(child.id, goal.id, levelOf(goal.id), note)
                    }
                  />
                </li>
              ))}
            </ul>
          </details>
        );
      })}

      <h2 className="mb-2 mt-6 text-lg font-semibold">{t.curriculum.custom}</h2>
      {ownGoals.length === 0 ? <p className={mutedClass}>{t.curriculum.customEmpty}</p> : null}
      <ul className="divide-y divide-stone-200 dark:divide-stone-800">
        {ownGoals.map((goal) => (
          <li key={goal.id} className="grid gap-2 py-3">
            <span>{goal.title}</span>
            <div className="flex flex-wrap items-center gap-2">
              <MasteryControl
                value={levelOf(goal.id)}
                label={t.mastery.forGoal(goal.title)}
                onChange={(level) => void repo.setMastery(child.id, goal.id, level)}
              />
              <Button
                aria-label={t.curriculum.customDelete(goal.title)}
                onClick={() => void removeWithUndo('customGoals', goal.id)}
              >
                {t.common.delete}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={(event) => void addCustomGoal(event)} className="mt-3 grid gap-2">
        <Field label={t.curriculum.customTitle} htmlFor="eigenes-ziel">
          <input
            id="eigenes-ziel"
            className={inputClass}
            value={customTitle}
            onChange={(event) => setCustomTitle(event.target.value)}
          />
        </Field>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-5"
            checked={customForAll}
            onChange={(event) => setCustomForAll(event.target.checked)}
          />
          {t.curriculum.customForAll}
        </label>
        <div>
          <Button type="submit">{t.curriculum.customAdd}</Button>
        </div>
      </form>

      <p className={`mt-6 ${mutedClass}`}>
        {t.common.source}: {t.curriculum.sourceLine(file.source.title, file.source.officialVersion)}
        {'. '}
        <a className={linkClass} href={file.source.url} rel="noreferrer">
          {t.curriculum.openSource}
        </a>
      </p>
    </>
  );
}
