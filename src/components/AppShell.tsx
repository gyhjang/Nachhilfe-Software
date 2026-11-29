import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { t } from '../i18n/de';

const navItems = [
  { to: '/', label: t.nav.children, end: true },
  { to: '/lehrplan', label: t.nav.curriculum, end: false },
  { to: '/gruppen', label: t.nav.groups, end: false },
  { to: '/einstellungen', label: t.nav.settings, end: false },
] as const;

function navLinkClass({ isActive }: { isActive: boolean }): string {
  const base = 'rounded-md px-3 py-2 text-sm font-medium';
  return isActive
    ? `${base} bg-teal-800 text-white dark:bg-teal-300 dark:text-stone-950`
    : `${base} text-stone-700 hover:bg-stone-200 dark:text-stone-200 dark:hover:bg-stone-800`;
}

export function AppShell() {
  const { pathname } = useLocation();
  // The children area also covers the pages of a single child.
  const inChildren = pathname === '/' || pathname.startsWith('/kind');
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-stone-900"
      >
        {t.app.skipToContent}
      </a>
      <header className="print:hidden flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-stone-200 py-3 dark:border-stone-800">
        <p className="text-lg font-semibold">
          {t.app.name}{' '}
          <span className="hidden text-sm font-normal text-stone-600 sm:inline dark:text-stone-400">
            {t.app.tagline}
          </span>
        </p>
        <nav aria-label={t.app.mainNavigation}>
          <ul className="flex flex-wrap gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    navLinkClass({ isActive: item.to === '/' ? inChildren : isActive })
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="inhalt" tabIndex={-1} className="flex-1 py-6">
        <Outlet />
      </main>
    </div>
  );
}
