'use client';

import { useEffect, useRef } from 'react';

interface Card {
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  drift: number;
  phase: number;
}

// A drifting field of pinned index cards joined by red string, with a faint
// halftone shimmer. Pure decoration behind the hero. devicePixelRatio aware,
// paused when the tab is hidden, fully disabled under reduced-motion.
export function CorkboardCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cards: Card[] = [];
    let raf = 0;
    let running = true;
    let w = 0;
    let h = 0;

    const seed = () => {
      const count = Math.max(6, Math.min(16, Math.round((w * h) / 90000)));
      cards = Array.from({ length: count }, () => {
        const cw = 60 + Math.random() * 60;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          w: cw,
          h: cw * (0.62 + Math.random() * 0.18),
          rot: (Math.random() * 2 - 1) * 0.22,
          drift: 6 + Math.random() * 12,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const drawCard = (c: Card, ox: number, oy: number) => {
      ctx.save();
      ctx.translate(c.x + ox, c.y + oy);
      ctx.rotate(c.rot);
      // hard offset shadow, zero blur
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(-c.w / 2 + 4, -c.h / 2 + 4, c.w, c.h);
      // manila card
      ctx.fillStyle = 'rgba(227,207,151,0.92)';
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      // ruled lines
      ctx.strokeStyle = 'rgba(90,64,20,0.22)';
      ctx.lineWidth = 1;
      for (let ly = -c.h / 2 + 12; ly < c.h / 2 - 4; ly += 9) {
        ctx.beginPath();
        ctx.moveTo(-c.w / 2 + 6, ly);
        ctx.lineTo(c.w / 2 - 6, ly);
        ctx.stroke();
      }
      // pin
      ctx.fillStyle = '#d6362f';
      ctx.beginPath();
      ctx.arc(0, -c.h / 2 + 7, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    let t = 0;
    const frame = () => {
      if (!running) return;
      t += reduced ? 0 : 0.006;
      ctx.clearRect(0, 0, w, h);

      const pts = cards.map((c) => ({
        x: c.x + Math.cos(t + c.phase) * c.drift,
        y: c.y + Math.sin(t * 0.8 + c.phase) * c.drift * 0.6,
      }));

      // red string between consecutive cards
      ctx.strokeStyle = 'rgba(214,54,47,0.5)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2 + 22;
        ctx.quadraticCurveTo(mx, my, pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }

      cards.forEach((c, i) => {
        const ox = Math.cos(t + c.phase) * c.drift;
        const oy = Math.sin(t * 0.8 + c.phase) * c.drift * 0.6;
        drawCard(c, ox, oy);
        void i;
      });

      if (!reduced) raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running && !reduced) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    frame();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
    />
  );
}
