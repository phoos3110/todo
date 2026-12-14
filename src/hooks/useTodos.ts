import { useEffect, useRef, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { NewTodoInput, Subtask, TodoItem, TodoPriority } from '../types/todo';

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getOffsetDateIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const INITIAL_TODOS: TodoItem[] = [
  {
    id: 1,
    title: 'Khởi tạo Vite + React + TypeScript + Tailwind CSS',
    completed: true,
    priority: 'medium',
    dueDate: getTodayIso(),
    tags: ['#Học'],
    subtasks: [
      { id: 101, title: 'Cấu hình Tailwind v4', completed: true },
      { id: 102, title: 'Tạo bố cục Bento Grid', completed: true },
    ],
    createdAt: getTodayIso(),
    completedAt: getTodayIso(),
  },
  {
    id: 2,
    title: 'Tách component con và thực hành Props trong TypeScript',
    completed: false,
    priority: 'high',
    dueDate: getTodayIso(),
    tags: ['#Học', '#Việc'],
    subtasks: [
      { id: 201, title: 'Viết TodoItemRow với inline edit', completed: true },
      { id: 202, title: 'Thử kéo thả sắp xếp thứ tự', completed: false },
    ],
    createdAt: getTodayIso(),
    completedAt: getTodayIso(),
  },
  {
    id: 3,
    title: 'Khám phá Pomodoro, Undo Toast và Xuất/Nhập JSON',
    completed: false,
    priority: 'low',
    dueDate: getOffsetDateIso(2),
    tags: ['#CáNhân'],
    subtasks: [],
    createdAt: getTodayIso(),
    completedAt: getTodayIso(),
  },
];

function isValidPriority(value: unknown): value is TodoPriority {
  return value === 'low' || value === 'medium' || value === 'high';
}

function normalizeTodo(item: unknown): TodoItem | null {
  if (!item || typeof item !== 'object') return null;
  const obj = item as Record<string, unknown>;
  if (typeof obj.title !== 'string' || !obj.title.trim()) return null;

  const rawSubtasks = Array.isArray(obj.subtasks) ? obj.subtasks : [];
  const subtasks: Subtask[] = rawSubtasks
    .filter(
      (sub): sub is Record<string, unknown> =>
        Boolean(sub) && typeof sub === 'object'
    )
    .map((sub, idx) => ({
      id: typeof sub.id === 'number' ? sub.id : Date.now() + idx,
      title: typeof sub.title === 'string' ? sub.title : '',
      completed: Boolean(sub.completed),
    }))
    .filter((sub) => sub.title.trim().length > 0);

  const tags = Array.isArray(obj.tags)
    ? obj.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    id: typeof obj.id === 'number' ? obj.id : Date.now() + Math.random(),
    title: obj.title.trim(),
    completed: Boolean(obj.completed),
    priority: isValidPriority(obj.priority) ? obj.priority : 'medium',
    dueDate: typeof obj.dueDate === 'string' && obj.dueDate ? obj.dueDate : undefined,
    tags,
    subtasks,
    createdAt:
      typeof obj.createdAt === 'string' && obj.createdAt
        ? obj.createdAt
        : getTodayIso(),
    completedAt:
      typeof obj.completedAt === 'string' && obj.completedAt
        ? obj.completedAt
        : undefined,
  };
}

export function useTodos() {
  const [rawTodos, setRawTodos] = useLocalStorage<TodoItem[]>(
    'todo-bento-items-v1',
    INITIAL_TODOS
  );

  const todos: TodoItem[] = rawTodos.map((todo) => ({
    ...todo,
    tags: Array.isArray(todo.tags) ? todo.tags : [],
    subtasks: Array.isArray(todo.subtasks) ? todo.subtasks : [],
  }));

  const [lastDeleted, setLastDeleted] = useState<{
    item: TodoItem;
    index: number;
  } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  function addTodo(input: NewTodoInput) {
    const trimmed = input.title.trim();
    if (!trimmed) return;

    const newTodo: TodoItem = {
      id: Date.now(),
      title: trimmed,
      completed: false,
      priority: input.priority,
      dueDate: input.dueDate || undefined,
      tags: input.tags,
      subtasks: [],
      createdAt: getTodayIso(),
    };

    setRawTodos((prev) => [newTodo, ...prev]);
  }

  function toggleTodo(id: number) {
    const today = getTodayIso();
    setRawTodos((prev) =>
      prev.map((todo) => {
        if (todo.id !== id) return todo;
        const nextCompleted = !todo.completed;
        return {
          ...todo,
          completed: nextCompleted,
          completedAt: nextCompleted ? today : undefined,
        };
      })
    );
  }

  function editTodo(
    id: number,
    updates: {
      title: string;
      priority: TodoPriority;
      dueDate?: string;
      tags: string[];
    }
  ) {
    const trimmed = updates.title.trim();
    if (!trimmed) return;

    setRawTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              title: trimmed,
              priority: updates.priority,
              dueDate: updates.dueDate || undefined,
              tags: updates.tags,
            }
          : todo
      )
    );
  }

  function deleteTodo(id: number) {
    const index = todos.findIndex((todo) => todo.id === id);
    if (index === -1) return;
    const item = todos[index];

    setRawTodos((prev) => prev.filter((todo) => todo.id !== id));
    setLastDeleted({ item, index });

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setLastDeleted(null);
      undoTimerRef.current = null;
    }, 5000);
  }

  function undoDelete() {
    if (!lastDeleted) return;
    const { item, index } = lastDeleted;

    setRawTodos((prev) => {
      const next = [...prev];
      const insertAt = Math.min(index, next.length);
      next.splice(insertAt, 0, item);
      return next;
    });

    setLastDeleted(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }

  function dismissUndo() {
    setLastDeleted(null);
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
  }

  function reorderTodos(sourceId: number, targetId: number) {
    if (sourceId === targetId) return;
    setRawTodos((prev) => {
      const sourceIndex = prev.findIndex((todo) => todo.id === sourceId);
      const targetIndex = prev.findIndex((todo) => todo.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) return prev;

      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  function addSubtask(todoId: number, title: string) {
    const trimmed = title.trim();
    if (!trimmed) return;
    setRawTodos((prev) =>
      prev.map((todo) =>
        todo.id === todoId
          ? {
              ...todo,
              subtasks: [
                ...(todo.subtasks ?? []),
                { id: Date.now(), title: trimmed, completed: false },
              ],
            }
          : todo
      )
    );
  }

  function toggleSubtask(todoId: number, subtaskId: number) {
    setRawTodos((prev) =>
      prev.map((todo) =>
        todo.id === todoId
          ? {
              ...todo,
              subtasks: (todo.subtasks ?? []).map((sub) =>
                sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
              ),
            }
          : todo
      )
    );
  }

  function deleteSubtask(todoId: number, subtaskId: number) {
    setRawTodos((prev) =>
      prev.map((todo) =>
        todo.id === todoId
          ? {
              ...todo,
              subtasks: (todo.subtasks ?? []).filter((sub) => sub.id !== subtaskId),
            }
          : todo
      )
    );
  }

  function importTodos(raw: unknown): number | null {
    if (!Array.isArray(raw)) return null;
    const parsed = raw
      .map(normalizeTodo)
      .filter((item): item is TodoItem => item !== null);
    if (parsed.length === 0 && raw.length > 0) return null;
    setRawTodos(parsed);
    return parsed.length;
  }

  function clearCompleted() {
    setRawTodos((prev) => prev.filter((todo) => !todo.completed));
  }

  function resetTodos() {
    setRawTodos(INITIAL_TODOS);
  }

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;
  const progressPercent =
    todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  const byPriority: Record<TodoPriority, number> = {
    high: todos.filter((todo) => todo.priority === 'high').length,
    medium: todos.filter((todo) => todo.priority === 'medium').length,
    low: todos.filter((todo) => todo.priority === 'low').length,
  };

  const completedDates = new Set(
    todos
      .filter((todo) => todo.completed && todo.completedAt)
      .map((todo) => todo.completedAt as string)
  );

  let streak = 0;
  for (let offset = 0; offset < 365; offset += 1) {
    const day = getOffsetDateIso(-offset);
    if (completedDates.has(day)) {
      streak += 1;
    } else {
      break;
    }
  }

  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const offset = idx - 6;
    const date = getOffsetDateIso(offset);
    const label = date.slice(5); // MM-DD
    const count = todos.filter(
      (todo) => todo.completed && todo.completedAt === date
    ).length;
    return { date, label, count };
  });

  return {
    todos,
    lastDeleted: lastDeleted?.item ?? null,
    addTodo,
    toggleTodo,
    editTodo,
    deleteTodo,
    undoDelete,
    dismissUndo,
    reorderTodos,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    importTodos,
    clearCompleted,
    resetTodos,
    stats: {
      total: todos.length,
      activeCount,
      completedCount,
      progressPercent,
      byPriority,
      streak,
      last7Days,
    },
  };
}
