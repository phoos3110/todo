import type { TranslationDict } from '../i18n/translations';

interface UndoToastProps {
  title: string;
  onUndo: () => void;
  onDismiss: () => void;
  t: TranslationDict;
}

export function UndoToast({ title, onUndo, onDismiss, t }: UndoToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 bottom-4 z-50 flex items-center justify-between gap-3 rounded-2xl bg-slate-950 px-4 py-3 text-sm text-white shadow-xl ring-1 ring-slate-800 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-sm dark:bg-slate-800 dark:ring-slate-700"
    >
      <span className="truncate font-medium">{t.undo.deleted(title)}</span>
      <button
        type="button"
        onClick={onUndo}
        className="shrink-0 rounded-xl bg-indigo-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-indigo-500"
      >
        {t.undo.action}
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="shrink-0 rounded-lg px-1.5 py-0.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
      >
        ✕
      </button>
    </div>
  );
}
