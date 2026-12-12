'use client';
import { useState, useMemo, useRef, useCallback } from 'react';
import { Dices, Flag } from 'lucide-react';
import { makeWorld, paint, redirect, type Point, type Trip } from './world';

import { Motion, Research, useDrawing, useMotion } from './motion';
import { atmosphere } from './daylight';

// Match the drawing and hit testing, including the steeper view on narrow screens.
function camera(w: number, h: number) {
  const ux = Math.min(w / (w <= 800 ? 1850 : 2040), h / 735);
  return { ux, uy: Math.min(h / 944, ux * 1.47), cy: h * 0.526 };
}
const firstGoal: Point = [25, 9];
export function Atlas() {
  const [seed, change] = useState(2);
  const [on, toggle] = useMotion();
  const world = useMemo(() => makeWorld(seed), [seed]);
  const time = useRef(0);
  const trip = useRef<Trip | undefined>(undefined);
  const [target, set] = useState(firstGoal);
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
      trip.current ??= redirect(world, target, time.current);
      const { ux, uy, cy } = camera(w, h);
      paint(g.canvas, world, time.current, trip.current, {
        ux: ux * ratio,
        uy: uy * ratio,
        cy: cy * ratio,
        light,
      });
    },
    [world, target],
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
            const { ux, uy, cy } = camera(r.width, r.height);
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
        <button
          onClick={() => {
            trip.current = undefined;
            set(firstGoal);
            change(seed + 1);
          }}
        >
          <Dices size={17} /> New maze
        </button>
        <button onClick={() => aim(world.open[Math.floor(Math.random() * world.open.length)])}>
          <Flag size={16} fill="#ff5900" color="#ff5900" /> Move flag
        </button>
        <Research />
      </div>
    </main>
  );
}
