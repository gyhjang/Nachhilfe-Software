import { useLiveQuery } from 'dexie-react-hooks';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { useManifest, useSubjectFiles, type ChildContext } from '../app/hooks';
import { Badge, ButtonLink, PageHeader, linkClass, mutedClass } from '../components/ui';
import { DEFAULT_PACKAGE_ID, findSubjects } from '../curriculum/loader';
import { repo } from '../data/repo';
import { t } from '../i18n/de';

const tabs = [
  { to: '', label: t.child.tabs.overview, end: true },
  { to: 'lehrplan', label: t.child.tabs.curriculum, end: false },
  { to: 'noten', label: t.child.tabs.grades, end: false },
  { to: 'verlauf', label: t.child.tabs.timeline, end: false },
  { to: 'bericht', label: t.child.tabs.report, end: false },
] as const;

function tabClass({ isActive }: { isActive: boolean }): string {
  const base = 'inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-medium';
  return isActive
    ? `${base} border-teal-800 text-teal-900 dark:border-teal-300 dark:text-teal-200`
    : `${base} border-transparent text-stone-700 hover:border-stone-400 dark:text-stone-300`;
}

/** Frame for all pages of one child: name, main action and tabs. */
export function ChildLayout() {
  const { childId = '' } = useParams();
  const child = useLiveQuery(async () => (await repo.getChild(childId)) ?? null, [childId]);
  const enrollments = useLiveQuery(() => repo.listEnrollments(childId), [childId]);
  const packageId = child?.packageId ?? DEFAULT_PACKAGE_ID;
  const manifest = useManifest(packageId);
  const subjectIds = enrollments?.map((entry) => entry.subjectId) ?? [];
  const files = useSubjectFiles(packageId, child?.schoolType ?? 'grundschule', subjectIds);

  if (child === null) {
    return (
      <section>
        <p>{t.child.notFound}</p>
        <Link className={linkClass} to="/">
          {t.notFound.back}
        </Link>
      </section>
    );
  }
  if (!child || !enrollments || !manifest || !files) {
    return <p>{t.app.loading}</p>;
  }

  const context: ChildContext = {
    child,
    enrollments,
    subjects: findSubjects(manifest, child.schoolType).filter((subject) =>
      subjectIds.includes(subject.id),
    ),
    files,
  };

  return (
    <section aria-labelledby="seitentitel">
      <PageHeader title={child.name}>
        <ButtonLink variant="primary" to="stunde">
          {t.child.addSession}
        </ButtonLink>
        <ButtonLink to="bearbeiten">{t.common.edit}</ButtonLink>
      </PageHeader>
      <p className={`-mt-3 mb-3 ${mutedClass}`}>
        {t.child.meta(child.classLevel, t.schoolTypes[child.schoolType])}{' '}
        {child.archived ? <Badge>{t.child.archivedBadge}</Badge> : null}
      </p>
      <nav aria-label={t.child.tabsLabel} className="mb-4 print:hidden">
        <ul className="flex flex-wrap border-b border-stone-300 dark:border-stone-700">
          {tabs.map((tab) => (
            <li key={tab.to}>
              <NavLink to={tab.to} end={tab.end} className={tabClass}>
                {tab.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <Outlet context={context} />
    </section>
  );
}
