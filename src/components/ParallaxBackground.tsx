import { useEffect, useRef } from 'react';

export function ParallaxBackground() {
  const topOrbRef = useRef<HTMLDivElement | null>(null);
  const bottomOrbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    let rafId: number | null = null;

    function updateParallax() {
      const y = window.scrollY;
      if (topOrbRef.current) {
        topOrbRef.current.style.transform = `translate3d(0, ${y * 0.22}px, 0)`;
      }
      if (bottomOrbRef.current) {
        bottomOrbRef.current.style.transform = `translate3d(0, ${-y * 0.14}px, 0)`;
      }
      rafId = null;
    }

    function handleScroll() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        ref={topOrbRef}
        className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-200/40 blur-2xl sm:h-96 sm:w-96 sm:blur-3xl sm:will-change-transform dark:bg-indigo-900/20"
      />
      <div
        ref={bottomOrbRef}
        className="absolute top-1/2 -left-24 h-64 w-64 rounded-full bg-slate-200/60 blur-2xl sm:h-80 sm:w-80 sm:blur-3xl sm:will-change-transform dark:bg-slate-800/25"
      />
    </div>
  );
}
