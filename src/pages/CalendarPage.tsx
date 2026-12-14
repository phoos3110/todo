import { useState } from 'react';
import { ScrollReveal } from '../components/ScrollReveal';
import { useApp } from '../context/useApp';

export function CalendarPage() {
  const { todos, toggleTodo: onToggle, t } = useApp();
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  const overdue = todos.filter(
    (todo) => !todo.completed && todo.dueDate && todo.dueDate < today
  );
  const dueToday = todos.filter((todo) => todo.dueDate === today);
  const upcoming = todos.filter((todo) => todo.dueDate && todo.dueDate > today);
  const noDate = todos.filter((todo) => !todo.dueDate);

  const sections = [
    {
      title: t.calendar.overdue,
      items: overdue,
      badgeClass:
        'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    },
    {
      title: t.calendar.today,
      items: dueToday,
      badgeClass:
        'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    },
    {
      title: t.calendar.upcoming,
      items: upcoming,
      badgeClass:
        'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    },
    {
      title: t.calendar.noDate,
      items: noDate,
      badgeClass:
        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          {t.calendar.heading}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t.calendar.subtitle(today)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sections.map((section, idx) => (
          <ScrollReveal key={section.title} delayMs={idx * 80}>
            <section className="h-full rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                {section.title}
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${section.badgeClass}`}
              >
                {section.items.length}
              </span>
            </div>

            {section.items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
                {t.calendar.empty}
              </p>
            ) : (
              <ul className="space-y-2">
                {section.items.map((todo) => (
                  <li
                    key={todo.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60"
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => onToggle(todo.id)}
                        className="h-4 w-4 rounded accent-indigo-600"
                      />
                      <span
                        className={`text-sm ${
                          todo.completed
                            ? 'text-slate-600 line-through dark:text-slate-400'
                            : 'font-medium text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {todo.title}
                      </span>
                    </label>
                    {todo.dueDate && (
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {todo.dueDate}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            </section>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
