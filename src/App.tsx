import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { PageSkeleton } from './components/BentoSkeleton';
import { CursorFollower } from './components/CursorFollower';
import { Navbar } from './components/Navbar';
import { ParallaxBackground } from './components/ParallaxBackground';
import { UndoToast } from './components/UndoToast';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';
import { CalendarPage } from './pages/CalendarPage';
import { SettingsPage } from './pages/SettingsPage';
import { StatsPage } from './pages/StatsPage';
import { TasksPage } from './pages/TasksPage';

function AppShell() {
  const { lastDeleted, undoDelete, dismissUndo, t } = useApp();
  const { pathname } = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timerId = window.setTimeout(() => setIsLoading(false), 350);
    return () => window.clearTimeout(timerId);
  }, []);

  return (
    <div className="relative isolate min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 px-4 py-6 text-slate-900 sm:px-6 lg:py-8 dark:bg-black dark:bg-none dark:text-slate-100">
      <ParallaxBackground />
      <CursorFollower />
      <Navbar />

      {isLoading ? (
        <PageSkeleton pathname={pathname} />
      ) : (
        <Routes>
          <Route path="/" element={<TasksPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}

      {lastDeleted && (
        <UndoToast
          title={lastDeleted.title}
          onUndo={undoDelete}
          onDismiss={dismissUndo}
          t={t}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
