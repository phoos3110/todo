import { useEffect, useRef } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
}

export function CursorFollower() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    const trail: TrailPoint[] = [];
    const sparkles: Sparkle[] = [];
    let lastX = -100;
    let lastY = -100;
    let rafId: number | null = null;

    function handleMouseMove(event: MouseEvent) {
      const x = event.clientX;
      const y = event.clientY;
      const dist = Math.hypot(x - lastX, y - lastY);

      trail.push({ x, y, age: 0 });
      if (trail.length > 26) {
        trail.shift();
      }

      if (dist > 6) {
        const count = Math.min(2, Math.floor(dist / 12) + 1);
        for (let i = 0; i < count; i += 1) {
          sparkles.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.7,
            vy: (Math.random() - 0.5) * 0.7 + 0.25,
            size: Math.random() * 2 + 1,
            life: 0,
            maxLife: 24 + Math.random() * 18,
          });
        }
        if (sparkles.length > 48) {
          sparkles.splice(0, sparkles.length - 48);
        }
      }

      lastX = x;
      lastY = y;
    }

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const headColor = isDark ? '199, 210, 254' : '79, 70, 229';
      const tailColor = isDark ? '129, 140, 248' : '99, 102, 241';

      // Cập nhật và vẽ dải đuôi sao băng
      for (let i = trail.length - 1; i >= 0; i -= 1) {
        trail[i].age += 1;
        if (trail[i].age > 22) {
          trail.splice(i, 1);
        }
      }

      if (trail.length > 1) {
        for (let i = 1; i < trail.length; i += 1) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const progress = i / trail.length;
          const alpha = progress * (1 - p1.age / 24) * (isDark ? 0.75 : 0.45);
          if (alpha <= 0.01) continue;

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${tailColor}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1, progress * 4.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // Cập nhật và vẽ các hạt sáng nhỏ li ti
      for (let i = sparkles.length - 1; i >= 0; i -= 1) {
        const s = sparkles[i];
        s.life += 1;
        s.x += s.vx;
        s.y += s.vy;

        if (s.life >= s.maxLife) {
          sparkles.splice(i, 1);
          continue;
        }

        const alpha = (1 - s.life / s.maxLife) * (isDark ? 0.85 : 0.6);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - s.life / s.maxLife * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${headColor}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    }

    rafId = window.requestAnimationFrame(render);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', resize);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
