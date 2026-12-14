import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { useApp } from '../context/useApp';

export function Navbar() {
  const { theme, language, toggleTheme, toggleLanguage, stats, t } = useApp();
  const { pathname } = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    opacity: 0,
  });

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 24);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { to: '/', label: t.nav.tasks, end: true },
    { to: '/calendar', label: t.nav.calendar, end: false },
    { to: '/stats', label: t.nav.stats, end: false },
    { to: '/settings', label: t.nav.settings, end: false },
  ];

  const activePath =
    navItems.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to)
    )?.to ?? '/';

  useLayoutEffect(() => {
    function updatePill() {
      const navEl = navRef.current;
      const activeEl = linkRefs.current[activePath];
      if (!navEl || !activeEl) return;

      const navRect = navEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setPillStyle({
        left: activeRect.left - navRect.left,
        top: activeRect.top - navRect.top,
        width: activeRect.width,
        height: activeRect.height,
        opacity: 1,
      });
    }

    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activePath, language, isScrolled]);

  return (
    <header
      className={`sticky top-2 z-40 mx-auto mb-4 flex flex-col gap-2 rounded-2xl backdrop-blur-md transition-[padding,background-color,box-shadow] duration-200 sm:top-3 sm:mb-6 sm:rounded-3xl md:flex-row md:items-center md:justify-between md:gap-3 ${
        isScrolled
          ? 'max-w-4xl bg-white/95 px-3 py-2 shadow-lg shadow-slate-900/5 ring-1 ring-slate-200 sm:px-3.5 dark:bg-slate-900/95 dark:shadow-black/40 dark:ring-slate-700'
          : 'max-w-5xl bg-white/90 px-3 py-2.5 shadow-sm ring-1 ring-slate-200/90 sm:px-4 sm:py-3 dark:bg-slate-900/90 dark:ring-slate-800'
      }`}
    >
      <div className="flex items-center justify-between gap-2 md:contents">
        <div className="flex items-center gap-2 sm:px-1">
          <span
            className={`flex items-center justify-center rounded-xl bg-indigo-600 font-bold text-white shadow-sm shadow-indigo-600/30 transition-all duration-300 ${
              isScrolled ? 'h-7 w-7 text-xs' : 'h-8 w-8 text-sm'
            }`}
          >
            TB
          </span>
          <div>
            <p className="text-sm font-bold text-slate-950 dark:text-white">
              Todo Bento
            </p>
            {!isScrolled && (
              <p className="hidden text-[11px] font-medium text-slate-600 sm:block dark:text-slate-400">
                {t.openTasks(stats.activeCount)}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 md:order-3">
          <button
            type="button"
            onClick={toggleLanguage}
            className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 sm:rounded-2xl sm:px-3 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {language === 'vi' ? 'VI' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark
            }
            className="group flex items-center gap-1.5 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 sm:gap-2 sm:rounded-2xl sm:px-3 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <span className="relative flex h-5 w-9 items-center rounded-full bg-slate-300 p-0.5 transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-slate-700">
              <span
                style={{ viewTransitionName: 'theme-knob' }}
                className={`flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] text-slate-900 shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                }`}
              >
                {theme === 'dark' ? '☾' : '☀'}
              </span>
            </span>
            <span className="w-8 text-left sm:w-9">
              {theme === 'dark' ? t.theme.dark : t.theme.light}
            </span>
          </button>
        </div>
      </div>

      <nav
        ref={navRef}
        className="relative grid w-full grid-cols-4 gap-1 md:order-2 md:flex md:w-auto md:items-center md:gap-1.5"
        aria-label="Điều hướng chính"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute rounded-xl bg-slate-950 shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-2xl dark:bg-indigo-600"
          style={{
            left: pillStyle.left,
            top: pillStyle.top,
            width: pillStyle.width,
            height: pillStyle.height,
            opacity: pillStyle.opacity,
          }}
        />
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            ref={(el) => {
              linkRefs.current[item.to] = el;
            }}
            className={({ isActive }) =>
              `relative z-10 rounded-xl px-2 text-center text-xs font-semibold transition-colors duration-300 sm:rounded-2xl sm:px-3.5 sm:text-sm ${
                isScrolled ? 'py-1.5' : 'py-1.5 sm:py-2'
              } ${
                isActive
                  ? 'text-white'
                  : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
