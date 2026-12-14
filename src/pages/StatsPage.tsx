import { ProgressCard } from '../components/ProgressCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { useApp } from '../context/useApp';
import type { TodoPriority } from '../types/todo';

export function StatsPage() {
  const { stats, language, t } = useApp();

  const priorityMeta: {
    key: TodoPriority;
    label: string;
    barClass: string;
  }[] = [
    { key: 'high', label: t.stats.high, barClass: 'bg-rose-500' },
    { key: 'medium', label: t.stats.medium, barClass: 'bg-amber-500' },
    { key: 'low', label: t.stats.low, barClass: 'bg-indigo-500' },
  ];

  const maxDayCount = Math.max(1, ...stats.last7Days.map((d) => d.count));

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-12">
      <ScrollReveal className="md:col-span-5" delayMs={0}>
        <ProgressCard
          completedCount={stats.completedCount}
          totalCount={stats.total}
          activeCount={stats.activeCount}
          progressPercent={stats.progressPercent}
          t={t}
        />
      </ScrollReveal>

      <ScrollReveal className="md:col-span-7" delayMs={90}>
        <section className="h-full rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-950 dark:text-white">
              {t.stats.heading}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t.stats.subtitle(stats.total)}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 px-3.5 py-2 text-right ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:ring-amber-500/30">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {language === 'vi' ? 'Chuỗi ngày' : 'Streak'}
            </p>
            <p className="text-lg font-bold text-amber-950 dark:text-white">
              {stats.streak} {language === 'vi' ? 'ngày' : 'days'}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {priorityMeta.map((item) => {
            const count = stats.byPriority[item.key];
            const percent =
              stats.total === 0 ? 0 : Math.round((count / stats.total) * 100);
            return (
              <div key={item.key}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {item.label}
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {count} {t.stats.unit} ({percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        </section>
      </ScrollReveal>

      <ScrollReveal className="md:col-span-12" delayMs={160}>
        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
        <h2 className="text-base font-bold text-slate-950 dark:text-white">
          {language === 'vi'
            ? 'Hoàn thành trong 7 ngày gần nhất'
            : 'Completed in the last 7 days'}
        </h2>
        <div className="mt-6 grid grid-cols-7 items-end gap-1.5 sm:gap-3">
          {stats.last7Days.map((day) => {
            const heightPercent =
              day.count === 0 ? 8 : Math.round((day.count / maxDayCount) * 100);
            return (
              <div key={day.date} className="flex flex-col items-center gap-1.5 sm:gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {day.count}
                </span>
                <div className="flex h-28 w-full items-end justify-center rounded-xl bg-slate-100 p-1 sm:h-32 sm:rounded-2xl sm:p-1.5 dark:bg-slate-800">
                  <div
                    className={`w-full rounded-lg transition-all duration-300 sm:rounded-xl ${
                      day.count > 0
                        ? 'bg-indigo-600 dark:bg-indigo-500'
                        : 'bg-slate-300/70 dark:bg-slate-700'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-600 sm:text-[11px] dark:text-slate-400">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
