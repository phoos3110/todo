import type { User } from '@supabase/supabase-js';
import { createContext, useContext } from 'react';
import type { useTodos } from '../hooks/useTodos';
import type { TranslationDict } from '../i18n/translations';
import type { Language, ThemeMode } from '../types/todo';

type TodosState = ReturnType<typeof useTodos>;

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface AppContextValue extends TodosState {
  theme: ThemeMode;
  language: Language;
  t: TranslationDict;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  user: User | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
