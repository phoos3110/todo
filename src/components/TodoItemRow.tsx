import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { TranslationDict } from '../i18n/translations';
import type { TodoItem, TodoPriority } from '../types/todo';

interface TodoItemRowProps {
  todo: TodoItem;
  isFocused: boolean;
  isDropTarget: boolean;
  onToggle: (id: number) => void;
  onEdit: (
    id: number,
    updates: {
      title: string;
      priority: TodoPriority;
      dueDate?: string;
      tags: string[];
    }
  ) => void;
  onDelete: (id: number) => void;
  onFocus: (id: number) => void;
  onAddSubtask: (todoId: number, title: string) => void;
  onToggleSubtask: (todoId: number, subtaskId: number) => void;
  onDeleteSubtask: (todoId: number, subtaskId: number) => void;
  onDragStart: (id: number) => void;
  onDragTargetChange: (targetId: number | null) => void;
  onDropOn: (targetId: number) => void;
  t: TranslationDict;
}

const PRESET_TAGS = ['#Học', '#Việc', '#CáNhân'];

export function TodoItemRow({
  todo,
  isFocused,
  isDropTarget,
  onToggle,
  onEdit,
  onDelete,
  onFocus,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onDragStart,
  onDragTargetChange,
  onDropOn,
  t,
}: TodoItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [draftTitle, setDraftTitle] = useState(todo.title);
  const [draftPriority, setDraftPriority] = useState<TodoPriority>(todo.priority);
  const [draftDueDate, setDraftDueDate] = useState(todo.dueDate ?? '');
  const [draftTags, setDraftTags] = useState<string[]>(todo.tags);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isTouchDragging, setIsTouchDragging] = useState(false);
  const [touchOffsetY, setTouchOffsetY] = useState(0);
  const touchStartYRef = useRef(0);
  const longPressTimerRef = useRef<number | null>(null);
  const justDraggedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isTouchDragging) return;

    function preventScroll(event: TouchEvent) {
      event.preventDefault();
    }

    document.body.style.overflow = 'hidden';
    window.addEventListener('touchmove', preventScroll, { passive: false });

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('touchmove', preventScroll);
    };
  }, [isTouchDragging]);

  const priorityStyles: Record<
    TodoPriority,
    { label: string; className: string }
  > = {
    high: {
      label: t.tasks.high,
      className:
        'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
    },
    medium: {
      label: t.tasks.medium,
      className:
        'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
    },
    low: {
      label: t.tasks.low,
      className:
        'bg-slate-100 text-slate-700 ring-1 ring-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:ring-slate-600',
    },
  };

  function toggleDraftTag(tag: string) {
    setDraftTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftTitle.trim()) return;
    onEdit(todo.id, {
      title: draftTitle,
      priority: draftPriority,
      dueDate: draftDueDate || undefined,
      tags: draftTags,
    });
    setIsEditing(false);
  }

  function handleCancel() {
    setDraftTitle(todo.title);
    setDraftPriority(todo.priority);
    setDraftDueDate(todo.dueDate ?? '');
    setDraftTags(todo.tags);
    setIsEditing(false);
  }

  function handleAddSubtaskSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!subtaskTitle.trim()) return;
    onAddSubtask(todo.id, subtaskTitle);
    setSubtaskTitle('');
  }

  const priorityBadge = priorityStyles[todo.priority];
  const completedSubtasks = todo.subtasks.filter((s) => s.completed).length;

  if (isEditing) {
    return (
      <li className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-3.5 dark:border-indigo-500/40 dark:bg-indigo-950/30">
        <form
          onSubmit={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Escape') handleCancel();
          }}
          className="space-y-3"
        >
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={draftPriority}
                onChange={(e) => setDraftPriority(e.target.value as TodoPriority)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="low">{t.tasks.low}</option>
                <option value="medium">{t.tasks.medium}</option>
                <option value="high">{t.tasks.high}</option>
              </select>
              <input
                type="date"
                value={draftDueDate}
                onChange={(e) => setDraftDueDate(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {PRESET_TAGS.map((tag) => {
                const active = draftTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleDraftTag(tag)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? 'bg-slate-950 text-white dark:bg-indigo-600'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {t.tasks.cancel}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {t.tasks.save}
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  function clearLongPress() {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  function startTouchDrag(clientY: number) {
    touchStartYRef.current = clientY;
    setTouchOffsetY(0);
    setIsTouchDragging(true);
    justDraggedRef.current = true;
    onDragStart(todo.id);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(15);
    }
  }

  function handleRowTouchStart(event: React.TouchEvent<HTMLLIElement>) {
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, input, select')) return;

    const touch = event.touches[0];
    if (!touch) return;
    touchStartYRef.current = touch.clientY;
    justDraggedRef.current = false;

    clearLongPress();
    longPressTimerRef.current = window.setTimeout(() => {
      startTouchDrag(touch.clientY);
      longPressTimerRef.current = null;
    }, 120);
  }

  function findTargetTodoId(clientX: number, clientY: number): number | null {
    const elements = document.elementsFromPoint(clientX, clientY);
    for (const el of elements) {
      const targetRow = el.closest<HTMLElement>('[data-todo-id]');
      const targetIdAttr = targetRow?.dataset.todoId;
      if (!targetIdAttr) continue;
      const targetId = Number(targetIdAttr);
      if (!Number.isNaN(targetId) && targetId !== todo.id) {
        return targetId;
      }
    }
    return null;
  }

  function handleRowTouchMove(event: React.TouchEvent<HTMLLIElement>) {
    const touch = event.touches[0];
    if (!touch) return;

    if (!isTouchDragging) {
      if (Math.abs(touch.clientY - touchStartYRef.current) > 8) {
        clearLongPress();
      }
      return;
    }

    setTouchOffsetY(touch.clientY - touchStartYRef.current);
    onDragTargetChange(findTargetTodoId(touch.clientX, touch.clientY));
  }

  function handleRowTouchEnd(event: React.TouchEvent<HTMLLIElement>) {
    clearLongPress();
    if (!isTouchDragging) return;

    setIsTouchDragging(false);
    setTouchOffsetY(0);
    onDragTargetChange(null);

    const touch = event.changedTouches[0];
    if (!touch) return;

    const targetId = findTargetTodoId(touch.clientX, touch.clientY);
    if (targetId !== null) {
      onDropOn(targetId);
    }
  }

  return (
    <li
      data-todo-id={todo.id}
      draggable
      onDragStart={() => onDragStart(todo.id)}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
        onDragTargetChange(todo.id);
      }}
      onDragLeave={() => {
        setIsDragOver(false);
        onDragTargetChange(null);
      }}
      onDragEnd={() => {
        setIsDragOver(false);
        onDragTargetChange(null);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        onDropOn(todo.id);
      }}
      onTouchStart={handleRowTouchStart}
      onTouchMove={handleRowTouchMove}
      onTouchEnd={handleRowTouchEnd}
      onTouchCancel={() => {
        clearLongPress();
        setIsTouchDragging(false);
        setTouchOffsetY(0);
        onDragTargetChange(null);
      }}
      style={
        isTouchDragging
          ? {
              transform: `translate3d(0, ${touchOffsetY}px, 0) scale(1.02)`,
              zIndex: 30,
              position: 'relative',
            }
          : undefined
      }
      className={`rounded-2xl border px-4 py-3 ${
        isTouchDragging
          ? 'touch-none select-none border-indigo-500 bg-indigo-50/90 opacity-95 shadow-xl ring-2 ring-indigo-500/30 dark:border-indigo-400 dark:bg-slate-800'
          : isDragOver || isDropTarget
            ? 'border-2 border-dashed border-indigo-500 bg-indigo-50/70 opacity-60 transition dark:border-indigo-400 dark:bg-indigo-950/50'
            : isFocused
              ? 'border-indigo-300 bg-indigo-50/40 transition dark:border-indigo-500/50 dark:bg-indigo-950/30'
              : 'border-slate-100 bg-slate-50/70 transition hover:border-indigo-200/80 hover:bg-indigo-50/30 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800'
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-start gap-2.5">
          <span
            aria-hidden="true"
            onTouchStart={(e) => {
              e.stopPropagation();
              clearLongPress();
              const touch = e.touches[0];
              if (touch) startTouchDrag(touch.clientY);
            }}
            className="-ml-1 mt-0.5 cursor-grab touch-none select-none px-1.5 py-1 text-sm text-slate-400 active:cursor-grabbing"
          >
            ⋮⋮
          </span>
          <label
            onClick={(e) => {
              if (justDraggedRef.current) {
                e.preventDefault();
                justDraggedRef.current = false;
              }
            }}
            className="flex flex-1 cursor-pointer items-start gap-3"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo.id)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-indigo-600 focus:ring-indigo-600"
            />
            <div className="flex flex-1 flex-col gap-1.5">
              <span
                className={`text-sm transition ${
                  todo.completed
                    ? 'text-slate-600 line-through dark:text-slate-400'
                    : 'font-medium text-slate-900 dark:text-slate-100'
                }`}
              >
                {todo.title}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${priorityBadge.className}`}
                >
                  {priorityBadge.label}
                </span>
                {todo.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                  >
                    {tag}
                  </span>
                ))}
                {todo.dueDate && (
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {t.tasks.dueLabel} {todo.dueDate}
                  </span>
                )}
              </div>
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-200/60 pt-2 sm:border-0 sm:pt-0 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => setShowSubtasks((prev) => !prev)}
            className="rounded-xl px-2 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {t.tasks.subtasks} ({completedSubtasks}/{todo.subtasks.length})
          </button>
          <button
            type="button"
            onClick={() => onFocus(todo.id)}
            className="rounded-xl px-2 py-1 text-xs font-semibold text-slate-800 transition hover:bg-slate-200/70 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {t.tasks.focus}
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-xl px-2 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
          >
            {t.tasks.edit}
          </button>
          <button
            type="button"
            onClick={() => onDelete(todo.id)}
            className="rounded-xl px-2 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/15"
          >
            {t.tasks.delete}
          </button>
        </div>
      </div>

      {showSubtasks && (
        <div className="mt-3 border-t border-slate-200/80 pt-3 pl-6 dark:border-slate-700">
          {todo.subtasks.length > 0 && (
            <ul className="mb-2.5 space-y-1.5">
              {todo.subtasks.map((sub) => (
                <li
                  key={sub.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => onToggleSubtask(todo.id, sub.id)}
                      className="h-3.5 w-3.5 rounded accent-indigo-600"
                    />
                    <span
                      className={
                        sub.completed
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-800 dark:text-slate-200'
                      }
                    >
                      {sub.title}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onDeleteSubtask(todo.id, sub.id)}
                    aria-label={t.tasks.delete}
                    className="rounded px-1.5 py-0.5 text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/15"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddSubtaskSubmit} className="flex gap-2">
            <input
              type="text"
              value={subtaskTitle}
              onChange={(e) => setSubtaskTitle(e.target.value)}
              placeholder={t.tasks.addSubtaskPlaceholder}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none placeholder:text-slate-500 focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              {t.tasks.addSubtaskBtn}
            </button>
          </form>
        </div>
      )}
    </li>
  );
}
