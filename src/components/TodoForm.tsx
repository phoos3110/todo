import { useState, type FormEvent, type RefObject } from 'react';
import type { TranslationDict } from '../i18n/translations';
import type { NewTodoInput, TodoPriority } from '../types/todo';

interface TodoFormProps {
  onAdd: (input: NewTodoInput) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  t: TranslationDict;
}

const PRESET_TAGS = ['#Học', '#Việc', '#CáNhân'];

export function TodoForm({ onAdd, inputRef, t }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title,
      priority,
      dueDate: dueDate || undefined,
      tags: selectedTags,
    });

    setTitle('');
    setPriority('medium');
    setDueDate('');
    setSelectedTags([]);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.tasks.placeholder}
          className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/15 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
        />
        <button
          type="submit"
          className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98]"
        >
          {t.tasks.addBtn}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="font-medium">{t.tasks.priority}</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TodoPriority)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="low">{t.tasks.low}</option>
            <option value="medium">{t.tasks.medium}</option>
            <option value="high">{t.tasks.high}</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <span className="font-medium">{t.tasks.dueDate}</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <span className="font-medium">{t.tasks.tags}</span>
          {PRESET_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-slate-950 text-white dark:bg-indigo-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
