'use client';

import { useEffect, useRef } from 'react';
import { PAPER02_DATA } from '@/lib/paper02';

export function BrotatoCoverCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cover = wrapRef.current;
    const canvas = canvasRef.current;
    if (!cover || !canvas) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rootStyle = getComputedStyle(document.documentElement);
    const INK = rootStyle.getPropertyValue('--ink').trim() || '#0E0D0C';
    const RED = rootStyle.getPropertyValue('--red').trim() || '#E0342A';

    let prog = still ? 1 : 0;
    let rafId = 0;

    const paint = () => {
      const W = cover.clientWidth;
      const H = cover.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const g = canvas.getContext('2d');
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const C = PAPER02_DATA.cover;
      const s = Math.min((W - 3) / C.W, (H - 3) / C.H);
      const ox = (W - C.W * s) / 2;
      const oy = (H - C.H * s) / 2;
      const p = C.p;
      const n = p.length / 3;
      const upto = Math.floor(n * prog);

      g.clearRect(0, 0, W, H);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.strokeRect(ox, oy, C.W * s, C.H * s);
      g.lineJoin = 'round';
      g.lineCap = 'round';

      for (const boss of [false, true]) {
        g.beginPath();
        g.strokeStyle = boss ? RED : INK;
        g.globalAlpha = boss ? 0.9 : 0.32;
        g.lineWidth = boss ? 1.4 : 0.8;
        for (let i = 1; i < upto; i++) {
          const w0 = p[3 * i - 1];
          const w1 = p[3 * i + 2];
          if ((w1 === 20) !== boss || w0 !== w1) continue;
          g.moveTo(ox + p[3 * i - 3] * s, oy + p[3 * i - 2] * s);
          g.lineTo(ox + p[3 * i] * s, oy + p[3 * i + 1] * s);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    };

    const play = () => {
      if (still) {
        prog = 1;
        paint();
        return;
      }
      const t0 = performance.now();
      const tick = (t: number) => {
        const raw = Math.min(1, (t - t0) / 3200);
        prog = 1 - Math.pow(1 - raw, 2);
        paint();
        if (raw < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => paint());
    const io = new IntersectionObserver(
      (entries, obs) => {
        if (entries[0]?.isIntersecting) {
          obs.disconnect();
          play();
        }
      },
      { threshold: 0.3 },
    );

    const fonts = document.fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    fonts.then(() => {
      if (cancelled) return;
      paint();
      ro.observe(cover);
      io.observe(cover);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      className="run-canvas"
      id="cover"
      ref={wrapRef}
      role="img"
      aria-label="The path the Knight agent walked through all 20 waves of one run, drawn as a dense tangle of lines inside the arena, with the boss wave in red"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}

