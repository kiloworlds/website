'use client';
import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { makeWorld, paint, redirect, type Point, type Trip } from './world';

import { Motion, Research, useDrawing, useMotion } from './motion';
import { atmosphere } from './daylight';

// Match the drawing and hit testing, including the steeper view on narrow screens.
// s is the world's scale, so a smaller maze fills the same frame with larger tiles.
function camera(w: number, h: number, s: number) {
  if (s < 1) {
    // Phones: fit the whole scene, from the dish top to the pillar bottoms, inside the canvas.
    const top = 178 * s + 295,
      bottom = 253 * s + 150;
    const uy = Math.min((w / (1850 * s)) * 1.47, (h * 0.96) / (top + bottom));
    return { ux: uy / 1.47, uy, cy: h / 2 + ((top - bottom) / 2) * uy };
  }
  const ux = Math.min(w / ((w <= 800 ? 1850 : 2040) * s), h / (735 * s));
  return { ux, uy: Math.min(h / (944 * s), ux * 1.47), cy: h * 0.526 };
}
// Phones get a 23-tile maze instead of 39 so the tiles stay readable.
function useMazeSize() {
  const [n, setN] = useState(39);
  useEffect(() => {
    const phone = matchMedia('(max-width: 640px)');
    const update = () => setN(phone.matches ? 23 : 39);
    update();
    phone.addEventListener('change', update);
    return () => phone.removeEventListener('change', update);
  }, []);
  return n;
}
export function Atlas() {
  const [seed, change] = useState(2);
  const [on, toggle] = useMotion();
  const n = useMazeSize();
  const world = useMemo(() => makeWorld(seed, n), [seed, n]);
  const time = useRef(0);
  const trip = useRef<Trip | undefined>(undefined);
  const [target, set] = useState<Point | null>(null);
  const goal = target ?? world.goal;
  useEffect(() => {
    trip.current = undefined;
    set(null);
  }, [world]);
  function aim(p: Point) {
    trip.current = redirect(world, p, time.current, trip.current);
    set([...p]);
  }
  const render = useCallback(
    (g: CanvasRenderingContext2D, w: number, h: number, dt: number) => {
      time.current += dt;
      const ratio = g.canvas.width / w;
      const light = atmosphere(time.current);
      const page = g.canvas.closest<HTMLElement>('.atlas')!;
      if (page.style.getPropertyValue('--sky') !== light.sky) {
        page.style.setProperty('--sky', light.sky);
        page.style.setProperty('--dots', light.dots);
        page.classList.toggle('after-dark', light.dark);
      }
      trip.current ??= redirect(world, goal, time.current);
      const { ux, uy, cy } = camera(w, h, world.scale);
      paint(g.canvas, world, time.current, trip.current, {
        ux: ux * ratio,
        uy: uy * ratio,
        cy: cy * ratio,
        light,
      });
    },
    [world, goal],
  );
  const ref = useDrawing(on, render);
  return (
    <main id="main" className="field">
      <div className="mast">
        <h1>KiloWorlds</h1>
        <p className="intro">
          We build simulated worlds to study how AI agents learn through play.
        </p>
      </div>
      <div className="land">
        <canvas
          role="img"
          aria-label="Illustrative maze with six agents. Select a tile to move the flag."
          ref={ref}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const { ux, uy, cy } = camera(r.width, r.height, world.scale);
            const x = (e.clientX - r.left - r.width / 2) / ux,
              y = (e.clientY - r.top - cy) / uy;
            const center = (world.terrain.length - 1) / 2;
            const u = center + (x / 23 + y / 11) / 2;
            const v = center + (-x / 23 + y / 11) / 2;
            const d = ([i, j]: Point) => Math.hypot(i - u, j - v);
            aim(world.open.reduce((p, q) => (d(p) < d(q) ? p : q)));
          }}
        />
      </div>
      <div className="field-tools">
        <Motion on={on} toggle={toggle} />
        <button className="icon" aria-label="New maze" title="New maze" onClick={() => change(seed + 1)}>
          <RefreshCw size={16} />
        </button>
        <Research />
      </div>
    </main>
  );
}
