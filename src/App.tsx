import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { t } from './i18n/de';
import { NotFoundPage } from './pages/NotFoundPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { SettingsPage } from './pages/SettingsPage';

/** Route table without a router, so tests can mount it in a MemoryRouter. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route
          index
          element={
            <PlaceholderPage title={t.pages.children.title} intro={t.pages.children.intro} />
          }
        />
        <Route
          path="lehrplan"
          element={
            <PlaceholderPage title={t.pages.curriculum.title} intro={t.pages.curriculum.intro} />
          }
        />
        <Route
          path="gruppen"
          element={<PlaceholderPage title={t.pages.groups.title} intro={t.pages.groups.intro} />}
        />
        <Route path="einstellungen" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

/** Hash routing works on GitHub Pages without any server rewrite rules. */
export function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
