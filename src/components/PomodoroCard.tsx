import { useEffect, useState } from 'react';
import type { TranslationDict } from '../i18n/translations';
import { notifyPomodoroDone, playChime } from '../utils/sound';

interface PomodoroCardProps {
  focusedTaskTitle: string | null;
  t: TranslationDict;
}

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PomodoroCard({ focusedTaskTitle, t }: PomodoroCardProps) {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playChime();
          notifyPomodoroDone(
            'Todo Bento — Pomodoro',
            mode === 'focus'
              ? 'Hết 25 phút tập trung! Nghỉ ngơi 5 phút nhé.'
              : 'Hết giờ nghỉ! Sẵn sàng quay lại công việc.'
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isRunning, mode]);

  function handleToggleRun() {
    if (
      !isRunning &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      void Notification.requestPermission();
    }
    setIsRunning((prev) => !prev);
  }

  function handleSwitchMode(nextMode: 'focus' | 'break') {
    setMode(nextMode);
    setIsRunning(false);
    setSecondsLeft(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/90 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          {t.pomodoro.title}
        </h2>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => handleSwitchMode('focus')}
            className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
              mode === 'focus'
                ? 'bg-slate-950 text-white dark:bg-indigo-600'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.pomodoro.focusMode}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('break')}
            className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
              mode === 'break'
                ? 'bg-slate-950 text-white dark:bg-indigo-600'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.pomodoro.breakMode}
          </button>
        </div>
      </div>

      <div className="my-4 text-center">
        <p className="font-mono text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
          {formatTime(secondsLeft)}
        </p>
        <p className="mt-1.5 truncate text-xs text-slate-600 dark:text-slate-400">
          {focusedTaskTitle
            ? `${t.pomodoro.focusingOn} ${focusedTaskTitle}`
            : t.pomodoro.noTask}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleToggleRun}
          className="flex-1 rounded-2xl bg-indigo-600 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
        >
          {isRunning ? t.pomodoro.pause : t.pomodoro.start}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-2xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {t.pomodoro.reset}
        </button>
      </div>
    </section>
  );
}
