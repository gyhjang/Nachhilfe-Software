import { HashRouter, Route, Routes } from 'react-router-dom';
import { useApplyTheme, useRequestPersistence } from './app/theme';
import { AppShell } from './components/AppShell';
import { ToastProvider } from './components/Toaster';
import { ChildCurriculum } from './pages/ChildCurriculum';
import { ChildFormPage } from './pages/ChildFormPage';
import { ChildGrades } from './pages/ChildGrades';
import { ChildLayout } from './pages/ChildLayout';
import { ChildOverview } from './pages/ChildOverview';
import { ChildTimeline } from './pages/ChildTimeline';
import { CurriculumBrowserPage } from './pages/CurriculumBrowserPage';
import { GroupsPage } from './pages/GroupsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ReportPage } from './pages/ReportPage';
import { SessionFormPage } from './pages/SessionFormPage';
import { SettingsPage } from './pages/SettingsPage';
import { StartPage } from './pages/StartPage';

/** Route table without a router, so tests can mount it in a MemoryRouter. */
export function AppRoutes() {
  useApplyTheme();
  useRequestPersistence();
  return (
    <ToastProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<StartPage />} />
          <Route path="kind/neu" element={<ChildFormPage />} />
          <Route path="kind/:childId/bearbeiten" element={<ChildFormPage />} />
          <Route path="kind/:childId" element={<ChildLayout />}>
            <Route index element={<ChildOverview />} />
            <Route path="lehrplan" element={<ChildCurriculum />} />
            <Route path="noten" element={<ChildGrades />} />
            <Route path="verlauf" element={<ChildTimeline />} />
            <Route path="stunde" element={<SessionFormPage />} />
            <Route path="bericht" element={<ReportPage />} />
          </Route>
          <Route path="lehrplan" element={<CurriculumBrowserPage />} />
          <Route path="gruppen" element={<GroupsPage />} />
          <Route path="einstellungen" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ToastProvider>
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
