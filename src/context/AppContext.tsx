import type { User } from '@supabase/supabase-js';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTodos } from '../hooks/useTodos';
import { TRANSLATIONS } from '../i18n/translations';
import { supabase } from '../lib/supabase';
import type { Language, ThemeMode, TodoItem } from '../types/todo';
import { AppContext, type SyncStatus } from './useApp';

interface DbTodoRow {
  id: number;
  user_id: string;
  title: string;
  completed: boolean;
  priority: string;
  due_date: string | null;
  tags: string[] | null;
  subtasks: TodoItem['subtasks'] | null;
  created_at: string;
  completed_at: string | null;
  position: number;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<ThemeMode>('todo-bento-theme', 'light');
  const [language, setLanguage] = useLocalStorage<Language>('todo-bento-lang', 'vi');
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);
  const todosState = useTodos();
  const t = TRANSLATIONS[language];

  const isHydratingRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Tải danh sách công việc từ Supabase khi người dùng đăng nhập
  useEffect(() => {
    if (!supabase || !user) return;
    const client = supabase;
    const userId = user.id;

    let cancelled = false;
    isHydratingRef.current = true;

    async function fetchFromCloud() {
      setSyncStatus('syncing');
      const { data, error } = await client
        .from('todos')
        .select('*')
        .eq('user_id', userId)
        .order('position', { ascending: true });

      if (cancelled) return;

      if (error) {
        setSyncStatus('error');
        setSyncError(error.message);
        isHydratingRef.current = false;
        return;
      }

      if (data && data.length > 0) {
        const mapped = (data as DbTodoRow[]).map((row) => ({
          id: row.id,
          title: row.title,
          completed: row.completed,
          priority: row.priority,
          dueDate: row.due_date ?? undefined,
          tags: row.tags ?? [],
          subtasks: row.subtasks ?? [],
          createdAt: row.created_at,
          completedAt: row.completed_at ?? undefined,
        }));
        todosState.importTodos(mapped);
      }

      setSyncError(null);
      setSyncStatus('synced');
      window.setTimeout(() => {
        isHydratingRef.current = false;
      }, 150);
    }

    void fetchFromCloud();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Tự động đồng bộ thay đổi lên Supabase (debounce 600ms)
  useEffect(() => {
    if (!supabase || !user || isHydratingRef.current) return;
    const client = supabase;
    const userId = user.id;

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }

    syncTimerRef.current = window.setTimeout(() => {
      async function syncToCloud() {
        setSyncStatus('syncing');

        const rows = todosState.todos.map((todo, idx) => ({
          id: Math.trunc(todo.id),
          user_id: userId,
          title: todo.title,
          completed: todo.completed,
          priority: todo.priority,
          due_date: todo.dueDate ?? null,
          tags: todo.tags,
          subtasks: todo.subtasks,
          created_at: todo.createdAt,
          completed_at: todo.completedAt ?? null,
          position: idx,
        }));

        const { error: deleteErr } = await client
          .from('todos')
          .delete()
          .eq('user_id', userId);

        if (deleteErr) {
          setSyncStatus('error');
          setSyncError(deleteErr.message);
          return;
        }

        if (rows.length > 0) {
          const { error: insertErr } = await client.from('todos').insert(rows);
          if (insertErr) {
            setSyncStatus('error');
            setSyncError(insertErr.message);
            return;
          }
        }

        setSyncError(null);
        setSyncStatus('synced');
      }

      void syncToCloud();
    }, 600);

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [todosState.todos, user]);

  async function signIn(email: string, password: string): Promise<string | null> {
    if (!supabase) return 'Supabase chưa được cấu hình.';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }

  async function signUp(email: string, password: string): Promise<string | null> {
    if (!supabase) return 'Supabase chưa được cấu hình.';
    const { error } = await supabase.auth.signUp({ email, password });
    return error ? error.message : null;
  }

  async function signOut(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSyncStatus('idle');
  }

  function toggleLanguage() {
    setLanguage((prev) => (prev === 'vi' ? 'en' : 'vi'));
  }

  function toggleTheme() {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    const docWithTransition = document as Document & {
      startViewTransition?: (callback: () => void) => { ready: Promise<void> };
    };

    if (!docWithTransition.startViewTransition) {
      setTheme(nextTheme);
      return;
    }

    const x = window.innerWidth;
    const y = 0;
    const maxRadius = Math.hypot(window.innerWidth, window.innerHeight);

    const transition = docWithTransition.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    });

    void transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 1200,
          easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });
  }

  return (
    <AppContext.Provider
      value={{
        ...todosState,
        theme,
        language,
        t,
        toggleTheme,
        toggleLanguage,
        user,
        syncStatus,
        syncError,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
