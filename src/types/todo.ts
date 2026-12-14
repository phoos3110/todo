export type TodoPriority = 'low' | 'medium' | 'high';

export type TodoFilter = 'all' | 'active' | 'completed';

export type ThemeMode = 'light' | 'dark';

export type Language = 'vi' | 'en';

export interface Subtask {
  id: number;
  title: string;
  completed: boolean;
}

export interface TodoItem {
  id: number;
  title: string;
  completed: boolean;
  priority: TodoPriority;
  dueDate?: string;
  tags: string[];
  subtasks: Subtask[];
  createdAt: string;
  completedAt?: string;
}

export interface NewTodoInput {
  title: string;
  priority: TodoPriority;
  dueDate?: string;
  tags: string[];
}
