import type { TranslationDict } from '../i18n/translations';

interface ProgressCardProps {
  completedCount: number;
  totalCount: number;
  activeCount: number;
  progressPercent: number;
  t: TranslationDict;
}

export function ProgressCard({
  completedCount,
  totalCount,
  activeCount,
  progressPercent,
  t,
}: ProgressCardProps) {
  return (
    <section className="flex h-full flex-col justify-between rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-white shadow-md shadow-indigo-950/15 ring-1 ring-slate-800">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
          {t.progress.title}
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15">
          {completedCount}/{totalCount}
        </span>
      </div>

      <div className="my-4">
        <div className="text-5xl font-bold tracking-tight text-white">
          {progressPercent}%
        </div>
        <p className="mt-1 text-sm text-slate-300">
          {activeCount === 0
            ? t.progress.allDone
            : t.progress.remaining(activeCount)}
        </p>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-white transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </section>
  );
}
