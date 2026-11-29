import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { useChild } from '../app/hooks';
import { useToast } from '../components/Toaster';
import { Button, Card, mutedClass } from '../components/ui';
import { ConfirmDelete, MasteryBadge, StackedBar } from '../components/widgets';
import { repo } from '../data/repo';
import { formatDay, halfYearOf, previousHalfYear, toDay } from '../domain/dates';
import {
  formatAverage,
  gradesEnabled,
  gradesInRange,
  targetDistance,
  trend,
  weightedAverage,
} from '../domain/grades';
import { countLevels, stageForClass } from '../domain/progress';
import { t } from '../i18n/de';

const headingClass = 'mb-2 mt-6 text-lg font-semibold';

export function ChildOverview() {
  const { child, enrollments, subjects, files } = useChild();
  const navigate = useNavigate();
  const toast = useToast();
  const mastery = useLiveQuery(() => repo.listMastery(child.id), [child.id], []);
  const grades = useLiveQuery(() => repo.listGrades(child.id), [child.id], []);
  const notes = useLiveQuery(() => repo.listNotes(child.id), [child.id], []);
  const sessions = useLiveQuery(() => repo.listSessions(child.id), [child.id], []);
  const customGoals = useLiveQuery(() => repo.listCustomGoals(child.id), [child.id], []);

  const levelByGoal = new Map(mastery.map((entry) => [entry.goalId, entry.level]));
  const titleByGoal = new Map<string, string>(customGoals.map((goal) => [goal.id, goal.title]));
  for (const file of files.values()) {
    for (const goal of file.goals) {
      titleByGoal.set(goal.id, goal.title);
    }
  }
  const halfYear = halfYearOf(toDay(new Date()));
  const before = previousHalfYear(halfYear);
  const showGrades = gradesEnabled(child);

  const recentGoals = [...mastery]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);
  const recentNotes = [
    ...notes.map((note) => ({ id: note.id, date: note.date, text: note.text })),
    ...sessions
      .filter((session) => session.note !== '')
      .map((session) => ({ id: session.id, date: session.date, text: session.note })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  async function removeChild() {
    const snapshot = await repo.deleteChild(child.id);
    toast({
      message: t.overview.deletedToast(child.name),
      actionLabel: t.common.undo,
      onAction: snapshot ? () => repo.restoreChild(snapshot) : undefined,
    });
    await navigate('/');
  }

  return (
    <>
      <h2 className="mb-2 text-lg font-semibold">{t.overview.subjects}</h2>
      {subjects.length === 0 ? <p className={mutedClass}>{t.curriculum.noSubjects}</p> : null}
      <ul className="grid gap-3 sm:grid-cols-2">
        {subjects.map((subject) => {
          const file = files.get(subject.id);
          const stage = file ? stageForClass(file.stages, child.classLevel) : undefined;
          const goalIds =
            file?.goals
              .filter((goal) => goal.status === 'aktiv' && goal.stage === stage?.id)
              .map((goal) => goal.id) ?? [];
          const subjectGrades = grades.filter((grade) => grade.subjectId === subject.id);
          const average = weightedAverage(
            gradesInRange(subjectGrades, halfYear.start, halfYear.end),
          );
          const previous = weightedAverage(gradesInRange(subjectGrades, before.start, before.end));
          const direction = trend(average, previous);
          const target =
            enrollments.find((entry) => entry.subjectId === subject.id)?.targetGrade ?? null;
          const distance = targetDistance(average, target);
          return (
            <li key={subject.id}>
              <Card className="h-full">
                <h3 className="font-semibold">{subject.name}</h3>
                <StackedBar
                  counts={countLevels(goalIds, levelByGoal)}
                  label={t.mastery.progressOf(subject.name)}
                />
                {showGrades ? (
                  <p className="mt-2 text-sm">
                    {t.overview.averageHalfYear(halfYear.label)}:{' '}
                    <strong>{formatAverage(average)}</strong>
                    {direction ? ` (${t.trends[direction]})` : ''}
                    {distance !== null ? (
                      <span className="block">
                        {distance > 0
                          ? t.overview.targetDistance(formatAverage(distance))
                          : t.overview.targetReached}
                      </span>
                    ) : null}
                  </p>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ul>

      <h2 className={headingClass}>{t.overview.recentGoals}</h2>
      {recentGoals.length === 0 ? (
        <p className={mutedClass}>{t.overview.noRecentGoals}</p>
      ) : (
        <ul className="grid gap-2">
          {recentGoals.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {titleByGoal.get(entry.goalId) ?? t.timeline.unknownGoal}
                <span className={`block ${mutedClass}`}>{formatDay(entry.date)}</span>
              </span>
              <MasteryBadge level={entry.level} />
            </li>
          ))}
        </ul>
      )}

      <h2 className={headingClass}>{t.overview.recentNotes}</h2>
      {recentNotes.length === 0 ? (
        <p className={mutedClass}>{t.overview.noNotes}</p>
      ) : (
        <ul className="grid gap-2">
          {recentNotes.map((note) => (
            <li key={note.id}>
              <span className={mutedClass}>{formatDay(note.date)}</span>
              <span className="block whitespace-pre-wrap">{note.text}</span>
            </li>
          ))}
        </ul>
      )}
      {child.note ? <p className={`mt-3 whitespace-pre-wrap ${mutedClass}`}>{child.note}</p> : null}

      <h2 className={headingClass}>{t.overview.manage}</h2>
      <p className={`mb-2 ${mutedClass}`}>{t.overview.archiveHint}</p>
      <div className="flex flex-wrap items-start gap-2 print:hidden">
        <Button onClick={() => void repo.setArchived(child.id, !child.archived)}>
          {child.archived ? t.overview.unarchive : t.overview.archive}
        </Button>
        <ConfirmDelete
          label={t.overview.deleteChild}
          message={t.overview.deleteMessage(child.name)}
          onConfirm={removeChild}
        />
      </div>
    </>
  );
}
