import { useState, type FormEvent } from 'react';
import { useApp } from '../context/useApp';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Language } from '../types/todo';

function formatAuthError(message: string, language: Language): string {
  if (language === 'en') return message;

  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu không đúng.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư của bạn.';
  }
  if (lower.includes('already registered') || lower.includes('already been registered')) {
    return 'Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.';
  }
  if (lower.includes('rate limit')) {
    return 'Bạn gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau ít phút.';
  }
  if (lower.includes('password should be at least')) {
    return 'Mật khẩu phải có ít nhất 6 ký tự.';
  }
  if (lower.includes('unable to validate email') || lower.includes('invalid email')) {
    return 'Địa chỉ email không hợp lệ.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại mạng.';
  }
  return 'Có lỗi xảy ra khi xác thực. Vui lòng thử lại.';
}

export function AuthCard() {
  const { user, signIn, signUp, signOut, syncStatus, syncError, language } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
        {language === 'vi'
          ? 'Chưa cấu hình VITE_SUPABASE_URL trong file .env (đang lưu cục bộ bằng localStorage).'
          : 'VITE_SUPABASE_URL is not configured in .env (using localStorage).'}
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-50/60 p-4 ring-1 ring-indigo-200/80 dark:bg-indigo-950/30 dark:ring-indigo-500/30">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {user.email}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            {syncStatus === 'syncing'
              ? language === 'vi'
                ? 'Đang đồng bộ với Supabase...'
                : 'Syncing with Supabase...'
              : syncStatus === 'error'
                ? language === 'vi'
                  ? `Lỗi đồng bộ: ${syncError ?? 'hãy kiểm tra lại bảng todos và quyền truy cập.'}`
                  : `Sync error: ${syncError ?? 'check todos table and permissions.'}`
                : language === 'vi'
                  ? 'Đã kết nối Supabase Cloud (tự động đồng bộ).'
                  : 'Connected to Supabase Cloud (auto-sync enabled).'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="rounded-2xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
        >
          {language === 'vi' ? 'Đăng xuất' : 'Sign out'}
        </button>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || password.length < 6) {
      setFeedback({
        type: 'err',
        text:
          language === 'vi'
            ? 'Nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.'
            : 'Enter a valid email and a password of at least 6 characters.',
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const errorMessage =
      mode === 'login'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password);

    setIsSubmitting(false);

    if (errorMessage) {
      setFeedback({ type: 'err', text: formatAuthError(errorMessage, language) });
    } else if (mode === 'signup') {
      setFeedback({
        type: 'ok',
        text:
          language === 'vi'
            ? 'Đăng ký thành công! Nếu Supabase bật xác nhận email, hãy kiểm tra hộp thư hoặc đăng nhập ngay.'
            : 'Signed up! Check your inbox if email confirmation is enabled, or sign in now.',
      });
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setFeedback(null);
          }}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            mode === 'login'
              ? 'bg-slate-950 text-white dark:bg-indigo-600'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {language === 'vi' ? 'Đăng nhập' : 'Sign in'}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setFeedback(null);
          }}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            mode === 'signup'
              ? 'bg-slate-950 text-white dark:bg-indigo-600'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          {language === 'vi' ? 'Đăng ký' : 'Sign up'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email..."
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-600 focus:border-indigo-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-300 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={language === 'vi' ? 'Mật khẩu (≥ 6 ký tự)' : 'Password (≥ 6 chars)'}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-600 focus:border-indigo-600 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-300 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-2xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting
            ? '...'
            : mode === 'login'
              ? language === 'vi'
                ? 'Đăng nhập Supabase'
                : 'Sign in with Supabase'
              : language === 'vi'
                ? 'Tạo tài khoản'
                : 'Create account'}
        </button>

        {feedback && (
          <p
            className={`text-xs font-medium ${
              feedback.type === 'ok'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </form>
  );
}
