import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useManifest } from '../app/hooks';
import { useToast } from '../components/Toaster';
import {
  Badge,
  Button,
  ButtonLink,
  EmptyState,
  Field,
  PageHeader,
  inputClass,
  linkClass,
  mutedClass,
} from '../components/ui';
import { loadDemoData } from '../data/demo';
import { repo } from '../data/repo';
import { attentionReasons, backupDue } from '../domain/attention';
import { formatDay, toDay } from '../domain/dates';
import { t } from '../i18n/de';

export function StartPage() {
  const children = useLiveQuery(() => repo.listChildren(), []);
  const groups = useLiveQuery(() => repo.listGroups(), [], []);
  const sessions = useLiveQuery(() => repo.listAllSessions(), [], []);
  const grades = useLiveQuery(() => repo.listAllGrades(), [], []);
  const enrollments = useLiveQuery(() => repo.listAllEnrollments(), [], []);
  const lastBackupAt = useLiveQuery(
    () => repo.getSetting<string | null>('lastBackupAt', null),
    [],
    null,
  );
  const manifest = useManifest();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [groupId, setGroupId] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  if (!children) {
    return <p>{t.app.loading}</p>;
  }

  const today = toDay(new Date());
  const subjectName = (schoolType: string, subjectId: string) =>
    manifest?.schoolTypes
      .find((entry) => entry.id === schoolType)
      ?.subjects.find((subject) => subject.id === subjectId)?.name ?? subjectId;

  const firstDataOn = children.reduce<string | null>(
    (first, child) =>
      first === null || child.createdAt.slice(0, 10) < first ? child.createdAt.slice(0, 10) : first,
    null,
  );
  const needle = search.trim().toLowerCase();
  const hasArchived = children.some((child) => child.archived);
  const visible = children
    .filter((child) => showArchived || !child.archived)
    .filter((child) => groupId === '' || child.groupIds.includes(groupId))
    .filter((child) => needle === '' || child.name.toLowerCase().includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  async function addDemo() {
    await loadDemoData();
    toast({ message: t.settings.demoLoaded });
  }

  return (
    <section aria-labelledby="seitentitel">
      <PageHeader title={t.start.title}>
        <ButtonLink variant="primary" to="/kind/neu">
          {t.start.add}
        </ButtonLink>
      </PageHeader>

      {backupDue(today, lastBackupAt?.slice(0, 10) ?? null, firstDataOn) ? (
        <p className="mb-4 rounded-md bg-amber-100 p-3 text-sm text-stone-950">
          {t.start.backupDue}{' '}
          <Link className="font-medium underline" to="/einstellungen">
            {t.start.backupLink}
          </Link>
        </p>
      ) : null}

      {children.length === 0 ? (
        <EmptyState title={t.start.emptyTitle} text={t.start.emptyText}>
          <ButtonLink variant="primary" to="/kind/neu">
            {t.start.addFirst}
          </ButtonLink>
          <Button onClick={() => void addDemo()}>{t.start.loadDemo}</Button>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Field label={t.start.search} htmlFor="suche">
              <input
                id="suche"
                type="search"
                className={inputClass}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Field>
            {groups.length > 0 ? (
              <Field label={t.start.groupFilter} htmlFor="gruppenfilter">
                <select
                  id="gruppenfilter"
                  className={inputClass}
                  value={groupId}
                  onChange={(event) => setGroupId(event.target.value)}
                >
                  <option value="">{t.common.all}</option>
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}
          </div>
          {hasArchived ? (
            <label className="mb-4 flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-5"
                checked={showArchived}
                onChange={(event) => setShowArchived(event.target.checked)}
              />
              {t.start.showArchived}
            </label>
          ) : null}
          {visible.length === 0 ? <p className={mutedClass}>{t.start.noMatch}</p> : null}
          <ul className="grid gap-3 sm:grid-cols-2">
            {visible.map((child) => {
              const childSessions = sessions.filter((session) => session.childId === child.id);
              const lastSession = childSessions.reduce<string | null>(
                (latest, session) =>
                  latest === null || session.date > latest ? session.date : latest,
                null,
              );
              const subjects = enrollments
                .filter((entry) => entry.childId === child.id)
                .map((entry) => entry.subjectId);
              const reasons = attentionReasons({
                today,
                archived: child.archived,
                createdOn: child.createdAt.slice(0, 10),
                sessionDates: childSessions.map((session) => session.date),
                gradesBySubject: subjects.map((subjectId) =>
                  grades.filter(
                    (grade) => grade.childId === child.id && grade.subjectId === subjectId,
                  ),
                ),
              });
              return (
                <li key={child.id}>
                  <Link
                    to={`/kind/${child.id}`}
                    className="block h-full rounded-lg border border-stone-300 bg-white p-4 hover:border-teal-700 dark:border-stone-700 dark:bg-stone-900"
                  >
                    <span className={`text-lg ${linkClass}`}>{child.name}</span>
                    <span className={`block ${mutedClass}`}>
                      {t.child.meta(child.classLevel, t.schoolTypes[child.schoolType])}
                    </span>
                    <span className={`block ${mutedClass}`}>
                      {subjects.map((id) => subjectName(child.schoolType, id)).join(', ')}
                    </span>
                    <span className={`block ${mutedClass}`}>
                      {lastSession
                        ? t.start.lastSession(formatDay(lastSession))
                        : t.start.noSession}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      {child.archived ? <Badge>{t.start.archived}</Badge> : null}
                      {reasons.map((reason) => (
                        <Badge key={reason}>{t.attention[reason]}</Badge>
                      ))}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
