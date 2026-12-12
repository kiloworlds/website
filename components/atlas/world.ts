import { sky, type Light } from './daylight';
import { station } from './station';
import { scenery } from './sky';

export type Point = [number, number];
// n is the side of the grid; it must be 3 mod 4 so the center, where digging starts, is an odd cell.
// 39 is the full desktop maze; phones get a smaller one.
export function makeWorld(seed: number, n = 39) {
  let state = seed * 97823 + 15;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const center = (n - 1) / 2;
  // Every shape constant below was tuned for n = 39.
  const s = (n - 1) / 38;
  // The phone maze has a third of the area, so it gets half the agents and towers.
  const small = n < 39;
  const terrain = Array.from({ length: n }, (_, x) =>
    Array.from({ length: n }, (_, y): number => {
      const edge = Math.abs(x + y - 2 * center) + random() * 3;
      if (edge > 23 * s || Math.abs(x - y) + 0.54 * edge > 37 * s) return -1;
      if (x % 2 && y % 2) return 0;
      return random() < 0.75 ? 1 : 0;
    }),
  );
  const steps: Point[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const height = (x: number, y: number) => terrain[x]?.[y] ?? -1;
  // A random spanning tree of the odd cells keeps the walk connected.
  const seen = new Set<number>();
  function dig(x: number, y: number) {
    seen.add(x * n + y);
    const options = steps.slice();
    while (options.length) {
      const [u, v] = options.splice(Math.floor(random() * options.length), 1)[0];
      const a = x + 2 * u,
        b = y + 2 * v;
      if (height(a, b) < 0 || height(x + u, y + v) < 0 || seen.has(a * n + b)) continue;
      terrain[x + u][y + v] = 0;
      dig(a, b);
    }
  }
  dig(center, center);
  const open: Point[] = [];
  terrain.forEach((row, x) =>
    row.forEach((z, y) => {
      if (z === 0 && seen.has(x * n + y)) open.push([x, y]);
      if (z > 0) row[y] = random() < (small ? 0.05 : 0.1) ? 1.35 + Math.floor(random() * 4) * 0.64 : 0.6;
    }),
  );
  function route(a: Point, b: Point) {
    const queue: Point[][] = [[a]],
      visited = new Set([a.join()]);
    for (const path of queue) {
      const [x, y] = path[path.length - 1];
      if (x === b[0] && y === b[1]) return path;
      for (const [u, v] of steps) {
        const p: Point = [x + u, y + v];
        if (height(...p) === 0 && !visited.has(p.join())) {
          queue.push([...path, p]);
          visited.add(p.join());
        }
      }
    }
    return [a];
  }
  const far = (a: Point) => open.filter((p) => Math.hypot(a[0] - p[0], a[1] - p[1]) > 14 * s);
  const pick = (ps: Point[]) => ps[Math.floor(random() * ps.length)];
  const trails = [
    open[0],
    open[open.length - 1],
    pick(open.slice(22, -22)),
    pick(open.slice(10, 50)),
    pick(open.slice(-50, -10)),
    pick(open),
  ]
    .slice(0, small ? 3 : 6)
    .map((a) => {
    const b = pick(far(a)),
      c = pick(far(b));
    return [...route(a, b).slice(1), ...route(b, c).slice(1), ...route(c, a).slice(1)];
  });
  const nearest = ([u, v]: Point) =>
    open.reduce((p, q) => (Math.hypot(p[0] - u, p[1] - v) <= Math.hypot(q[0] - u, q[1] - v) ? p : q));
  const at = (i: number, j: number): Point => [Math.round(i * s), Math.round(j * s)];
  return {
    terrain,
    trails,
    open,
    route,
    scale: s,
    small,
    goal: nearest(at(25, 9)),
    beacons: [at(7, 17), at(29, 5)].map((p) => p.join()),
    falls: [at(12, 38), at(23, 35), at(38, 10), at(34, 25)].map((p) => p.join()),
  };
}
type WorldData = ReturnType<typeof makeWorld>;
// Phones shorten the pillars under the island, so the maze keeps the height.
export const PHONE_PILLARS = 0.6;
const xw = 23,
  yh = 11;
const speed = (i: number) => 2.5 + i * 0.26;
function step(t: Point[], time: number, i: number) {
  const f = (time * speed(i) + t.length * (0.21 + i * 0.16)) % t.length;
  const k = Math.floor(f);
  const p = t[k],
    q = t[(k + 1) % t.length];
  const pos: Point = [p[0] + (f - k) * (q[0] - p[0]), p[1] + (f - k) * (q[1] - p[1])];
  return { pos, k, fraction: f - k };
}
export type Trip = { paths: Point[][]; target: Point; start: number };
function tripStep(trip: Trip, time: number, i: number, period: number) {
  const path = trip.paths[i];
  const f = 22 + (time - trip.start) * speed(i),
    end = path.length - 1;
  const k = f < end ? Math.floor(f) : end - period + (Math.floor(f - end) % period);
  return { k, pos: interpolate(path[k], path[k + 1], f % 1) };
}
// Splice the shortest detour into each patrol at the next tile, preserving the
// path already drawn behind it. Each agent rejoins its patrol after the flag.
export function redirect(world: WorldData, target: Point, time: number, previous?: Trip): Trip {
  const paths = world.trails.map((loop, i) => {
    const { k, pos } = previous ? tripStep(previous, time, i, loop.length) : step(loop, time, i);
    const old = previous?.paths[i] ?? loop;
    const at = k;
    const tile = (d: number) => old[(at + d + old.length) % old.length];
    const outward = world.route(tile(1), target);
    const back = world.route(target, loop[(k + 2) % loop.length]);
    const path = [
      ...Array.from({ length: 24 }, (_, j) => tile(j - 22)),
      ...outward.slice(1),
      ...back.slice(1),
    ];
    for (let j = 3; j <= loop.length + 2; j++) path.push(loop[(k + j) % loop.length]);
    // The new path starts at the current sub-tile position.
    path[22] = pos;
    return path;
  });
  return { paths, target, start: time };
}
function interpolate(a: Point, b: Point, f: number): Point {
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
export function paint(
  canvas: HTMLCanvasElement,
  world: WorldData,
  time: number,
  trip: Trip,
  { ux, uy, cy, light }: { ux: number; uy: number; cy: number; light: Light },
) {
  const cx = canvas.width / 2;
  const X = (x: number, y: number) => (x - y) * xw;
  const Y = (x: number, y: number) => (x + y - world.terrain.length + 1) * yh;
  const g = canvas.getContext('2d')!;
  const { terrain, trails, scale: s, small } = world;
  const pillars = small ? PHONE_PILLARS : 1;
  g.resetTransform();
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.setTransform(ux, 0, 0, uy, cx, cy);
  function poly(color: string, ...p: number[]) {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  }
  function block(x: number, y: number, w: number, h: number, top: string, l: string, r: string) {
    const a = xw * w,
      b = yh * w;
    poly(l, x - a, y, x, y + b, x, y + b - h, x - a, y - h);
    poly(r, x + a, y, x, y + b, x, y + b - h, x + a, y - h);
    poly(top, x - a, y - h, x, y - b - h, x + a, y - h, x, y + b - h);
  }
  const positions: Point[] = [];
  const lines: Point[][] = [];
  trails.forEach((loop, i) => {
    const path = trip.paths[i];
    const { k, pos } = tripStep(trip, time, i, loop.length);
    positions.push(pos);
    lines.push([
      ...Array.from({ length: 22 }, (_, j) => path[(k - 21 + j + path.length) % path.length]),
      pos,
    ]);
  });
  const { cloud, tree, flock, waterfall, beacon, line } = scenery(g, time, poly, block, light);
  sky(g, time, light);
  cloud(-748 * s, -201 * s, 1.32);
  cloud(660 * s, -172 * s, 1.35);
  cloud(918 * s, 84 * s, 1.1);
  cloud(-730 * s, 208 * s, 1.42);
  cloud(575 * s, 259 * s, 0.93);
  flock(-476 * s, -213 * s, 1.21);
  flock(359 * s, -298 * s, 0.85);
  station(g, time, light, s);
  // Render the underside and paved walkways first.
  terrain.forEach((row, i) =>
    row.forEach((z, j) => {
      if (z < 0) return;
      const x = X(i, j),
        y = Y(i, j);
      const hash = Math.abs(i * 317 + j * 13 + i * j * 29) % 19;
      const depth = (86 + hash * 2 + (hash === 12 || hash === 17 ? 48 : 0)) * pillars;
      block(x, y + depth, 1, depth, '#cfdeff', light.pillar, light.shadow);

      for (let k = 0; k < 3; k++) {
        const v = y + (48 + k * 8) * pillars;
        line(x - 23, v - 11, x, v, k === 1 ? '#d4f4ff' : '#83c5ff', 4);
        line(x, v, x + 23, v - 11, k === 1 ? '#66a6f9' : '#467dff', 4);
      }
      if (hash % 6 === 0) {
        block(x, y + depth - 8 * pillars, 1, 6 * pillars, '#92afff', '#98cdff', '#446dff');
      }
      poly(light.floor, x - 22.5, y, x, y - 10.7, x + 22.5, y, x, y + 10.7);
    }),
  );
  terrain.forEach((row, i) =>
    row.forEach((z, j) => {
      if (z <= 0) return;
      const x = X(i, j),
        y = Y(i, j),
        d = Math.min(16, z * 18);
      poly(
        '#102d962e',
        x - 23,
        y,
        x,
        y - 11,
        x + 23,
        y,
        x + 23 + d,
        y + d * 0.46,
        x + d,
        y + 11 + d * 0.46,
        x,
        y + 11,
      );
    }),
  );
  lines.forEach((t) => {
    g.beginPath();
    t.forEach(([x, y]) => g.lineTo(X(x, y), Y(x, y)));
    g.lineJoin = 'round';
    g.strokeStyle = light.path;
    g.lineWidth = 9;
    g.stroke();
  });
  terrain.forEach((row, i) =>
    row.forEach((z, j) => {
      const x = X(i, j),
        y = Y(i, j);
      if (z > 0) {
        const hash = (i * 29 + j * 13 + 5) % 23;
        const tower = z > 1;
        const h = tower ? z * 29 : 18;
        block(
          x,
          y,
          1,
          h,
          tower ? light.snow : light.roof,
          tower ? light.pillar : light.west,
          tower ? light.shadow : light.east,
        );
        if (tower) {
          block(x, y - h + 10, 1.04, 10, '#fdfdff', '#9fcdff', '#507dfa');
          if (hash % 3 === 0) block(x, y - h - 1, 0.65, 18, '#fff', '#88b3ff', '#2642da');
          for (let k = 0; k < 3; k++) {
            const v = x + 5 + k * 5,
              w = y - h + 22 - k * 2.4;
            poly(
              light.windows[(hash + k) % 12],
              v,
              w,
              v + 2.5,
              w - 1.2,
              v + 2.5,
              w + 5,
              v,
              w + 6.2,
            );
          }
        } else if (hash === 1 || hash === 12 || (hash === 4 && !small)) {
          tree(x, y - h, 0.66 + hash * 0.023, hash === 1);
        } else if (hash === 8) {
          for (let k = 0; k < 5; k++)
            block(
              x + 12 - k * 6,
              y - h + 5 - k * 2.9,
              0.4,
              3 + k * 5,
              '#fff',
              '#91bdff',
              '#2e51d9',
            );
        }
      }
      if (world.beacons.includes(i + ',' + j))
        beacon(x, y - Math.max(z > 1 ? z * 29 : 18, 18), 1.08);
      if (world.falls.includes(i + ',' + j)) {
        const flip = i < j ? 1 : -1;
        const top = y - (z > 1 ? z * 29 : z > 0 ? 18 : 0);
        if (z >= 0) waterfall(x - 23 * flip, top, 0.92, flip);
      }
      positions.forEach(([a, b]) => {
        if (Math.round(a) !== i || Math.round(b) !== j) return;
        const u = X(a, b),
          v = Y(a, b);
        if (light.night) {
          g.save();
          g.globalAlpha = light.night;
          const glow = g.createRadialGradient(u, v - 10, 2, u, v - 10, 55);
          glow.addColorStop(0, '#ffd454bd');
          glow.addColorStop(1, '#ffd45400');
          g.fillStyle = glow;
          g.fillRect(u - 55, v - 65, 110, 110);
          g.restore();
        }
        block(u, v, 1, 38, '#ffae29', '#ff5b00', '#f13804');
        poly('#241b2b', u - 15, v - 27, u - 4, v - 22, u - 4, v - 16, u - 15, v - 21);
        poly('#fff', u - 13, v - 25, u - 10, v - 23.6, u - 10, v - 20.6, u - 13, v - 22);
      });
    }),
  );
  const goal = trip.target;
  const x = X(...goal),
    y = Y(...goal);
  if (time - trip.start < 1.1) {
    const t = (time - trip.start) / 1.1;
    g.save();
    g.globalAlpha = (1 - t) * 0.8;
    g.beginPath();
    g.ellipse(x, y, 18 + t * 70, 9 + t * 34, 0, 0, 2 * Math.PI);
    g.lineWidth = 5;
    g.strokeStyle = '#ff5600';
    g.stroke();
    g.restore();
  }
  g.fillStyle = light.mast;
  g.fillRect(x - 1.7, y - 102, 3.4, 102);
  const wave = 5 * Math.sin(time * 3);
  poly(
    '#ff5400',
    x + 1,
    y - 102,
    x + 26,
    y - 107 + wave,
    x + 49,
    y - 103,
    x + 47,
    y - 74,
    x + 23,
    y - 78 + wave,
    x + 1,
    y - 73,
  );
}
