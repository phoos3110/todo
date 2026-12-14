import { useRef, useState, type ChangeEvent } from 'react';
import { AuthCard } from '../components/AuthCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { useApp } from '../context/useApp';

export function SettingsPage() {
  const {
    theme,
    language,
    todos,
    stats,
    toggleTheme: onToggleTheme,
    toggleLanguage: onToggleLanguage,
    importTodos: onImportTodos,
    clearCompleted: onClearCompleted,
    resetTodos: onResetTodos,
    t,
  } = useApp();
  const completedCount = stats.completedCount;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMessage, setImportMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(todos, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'todo-bento-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        const count = onImportTodos(parsed);
        if (count === null) {
          setImportMessage({ type: 'err', text: t.settings.importError });
        } else {
          setImportMessage({
            type: 'ok',
            text: t.settings.importSuccess(count),
          });
        }
      } catch {
        setImportMessage({ type: 'err', text: t.settings.importError });
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ScrollReveal delayMs={0}>
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">
            {language === 'vi'
              ? 'Tài khoản & Đồng bộ Supabase Cloud'
              : 'Account & Supabase Cloud Sync'}
          </h2>
          <p className="mt-1 mb-4 text-xs text-slate-600 dark:text-slate-400">
            {language === 'vi'
              ? 'Đăng nhập để đồng bộ công việc lên PostgreSQL trên nhiều thiết bị.'
              : 'Sign in to sync your tasks to PostgreSQL across devices.'}
          </p>
          <AuthCard />
        </section>
      </ScrollReveal>

      <ScrollReveal delayMs={80}>
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          {t.settings.heading}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.settings.subtitle}
        </p>

        <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.settings.themeTitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.settings.themeDesc(theme === 'dark')}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="rounded-2xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              {t.settings.themeBtn(theme === 'dark')}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.settings.langTitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.settings.langDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              {language === 'vi' ? 'Tiếng Việt → English' : 'English → Tiếng Việt'}
            </button>
          </div>

          <div className="py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.settings.backupTitle}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {t.settings.backupDesc}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="rounded-2xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  {t.settings.exportBtn}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-2xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  {t.settings.importBtn}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
            </div>
            {importMessage && (
              <p
                className={`mt-2 text-xs font-medium ${
                  importMessage.type === 'ok'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {importMessage.text}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.settings.clearTitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.settings.clearDesc(completedCount)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClearCompleted}
              disabled={completedCount === 0}
              className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              {t.settings.clearBtn}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.settings.resetTitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t.settings.resetDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onResetTodos}
              className="rounded-2xl bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
            >
              {t.settings.resetBtn}
            </button>
          </div>
        </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
