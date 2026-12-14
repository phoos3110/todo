import { useEffect, useRef, useState } from 'react';
import { PomodoroCard } from '../components/PomodoroCard';
import { ProgressCard } from '../components/ProgressCard';
import { ScrollReveal } from '../components/ScrollReveal';
import { TodoForm } from '../components/TodoForm';
import { TodoItemRow } from '../components/TodoItemRow';
import { useApp } from '../context/useApp';
import type { TodoFilter, TodoPriority } from '../types/todo';

export function TasksPage() {
  const {
    todos,
    stats,
    addTodo: onAdd,
    toggleTodo: onToggle,
    editTodo: onEdit,
    deleteTodo: onDelete,
    reorderTodos: onReorder,
    addSubtask: onAddSubtask,
    toggleSubtask: onToggleSubtask,
    deleteSubtask: onDeleteSubtask,
    t,
  } = useApp();
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<TodoPriority | 'all'>('all');
  const [search, setSearch] = useState('');
  const [focusedTodoId, setFocusedTodoId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);

  const draggedIdRef = useRef<number | null>(null);
  const addInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTyping || event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        addInputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filterOptions: { value: TodoFilter; label: string }[] = [
    { value: 'all', label: t.tasks.all },
    { value: 'active', label: t.tasks.active },
    { value: 'completed', label: t.tasks.completed },
  ];

  const keyword = search.trim().toLowerCase();

  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active' && todo.completed) return false;
    if (filter === 'completed' && !todo.completed) return false;
    if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;
    if (keyword) {
      const matchTitle = todo.title.toLowerCase().includes(keyword);
      const matchTag = todo.tags.some((tag) =>
        tag.toLowerCase().includes(keyword)
      );
      if (!matchTitle && !matchTag) return false;
    }
    return true;
  });

  const filterCounts: Record<TodoFilter, number> = {
    all: stats.total,
    active: stats.activeCount,
    completed: stats.completedCount,
  };

  const currentFilterLabel =
    filterOptions.find((option) => option.value === filter)?.label ?? t.tasks.all;

  const focusedTask =
    todos.find((todo) => todo.id === focusedTodoId)?.title ?? null;

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-12">
      {/* Bento 1: Tiêu đề & Thêm nhanh */}
      <ScrollReveal className="order-1 md:order-none md:col-span-8" delayMs={0}>
        <section className="flex h-full flex-col justify-between rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90 sm:p-6 dark:bg-slate-900 dark:ring-slate-800">
          <div>
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
              {t.appTagline}
            </span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-950 sm:mt-3 sm:text-3xl dark:text-white">
              {t.tasks.heading}
            </h1>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
              {t.tasks.subtitle}
            </p>
          </div>

          <TodoForm onAdd={onAdd} inputRef={addInputRef} t={t} />
        </section>
      </ScrollReveal>

      {/* Bento 2: Thẻ tiến độ */}
      <ScrollReveal className="order-3 md:order-none md:col-span-4" delayMs={80}>
        <ProgressCard
          completedCount={stats.completedCount}
          totalCount={stats.total}
          activeCount={stats.activeCount}
          progressPercent={stats.progressPercent}
          t={t}
        />
      </ScrollReveal>

      {/* Bento 3: Thống kê, Pomodoro & Bộ lọc */}
      <ScrollReveal className="order-4 md:order-none md:col-span-4" delayMs={140}>
        <aside className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.tasks.active}
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
              {stats.activeCount}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.tasks.completed}
            </p>
            <p className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
              {stats.completedCount}
            </p>
          </div>
        </div>

        <PomodoroCard focusedTaskTitle={focusedTask} t={t} />

        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t.tasks.filterStatus}
          </h2>
          <div className="grid grid-cols-3 gap-2 md:flex md:flex-col">
            {filterOptions.map((option) => {
              const isActive = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  className={`flex items-center justify-between gap-1 rounded-2xl px-2.5 py-2 text-xs font-medium transition md:px-4 md:py-2.5 md:text-sm ${
                    isActive
                      ? 'bg-slate-950 text-white shadow-sm dark:bg-indigo-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-slate-950/35 text-white'
                        : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {filterCounts[option.value]}
                  </span>
                </button>
              );
            })}
          </div>

          <h2 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t.tasks.filterPriority}
          </h2>
          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as TodoPriority | 'all')
            }
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">{t.tasks.allPriorities}</option>
            <option value="high">{t.tasks.high}</option>
            <option value="medium">{t.tasks.medium}</option>
            <option value="low">{t.tasks.low}</option>
          </select>
        </div>
        </aside>
      </ScrollReveal>

      {/* Bento 4: Danh sách công việc */}
      <ScrollReveal className="order-2 md:order-none md:col-span-8" delayMs={200}>
        <main className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/90 sm:p-6 dark:bg-slate-900 dark:ring-slate-800">
        <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              {t.tasks.listTitle} — {currentFilterLabel}
            </h2>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.tasks.showing(visibleTodos.length)}
            </span>
          </div>

          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.tasks.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-indigo-600 focus:bg-white sm:w-56 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
          />
        </div>

        {visibleTodos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.tasks.emptyTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {t.tasks.emptySub}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {visibleTodos.map((todo) => (
              <TodoItemRow
                key={todo.id}
                todo={todo}
                isFocused={focusedTodoId === todo.id}
                isDropTarget={dragOverId === todo.id}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onFocus={setFocusedTodoId}
                onAddSubtask={onAddSubtask}
                onToggleSubtask={onToggleSubtask}
                onDeleteSubtask={onDeleteSubtask}
                onDragStart={(id) => {
                  draggedIdRef.current = id;
                }}
                onDragTargetChange={setDragOverId}
                onDropOn={(targetId) => {
                  if (draggedIdRef.current !== null) {
                    onReorder(draggedIdRef.current, targetId);
                    draggedIdRef.current = null;
                  }
                  setDragOverId(null);
                }}
                t={t}
              />
            ))}
          </ul>
        )}
        </main>
      </ScrollReveal>
    </div>
  );
}
