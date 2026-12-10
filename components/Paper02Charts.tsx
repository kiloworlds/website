'use client';

import { useEffect, useRef, useState } from 'react';
import { CHAR_NAMES, PAPER02_DATA } from '@/lib/paper02';

const fmt = (n: number) => n.toLocaleString('en-US');
const pct = (a: number, b: number) => (100 * a) / b;
const nice = (s: string) =>
  s === 'smg' ? 'SMG' : s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

function Axis({ ticks }: { ticks: [number, string][] }) {
  return (
    <div className="row axis">
      <span />
      <div className="ticks">
        {ticks.map(([pos, label]) => (
          <span key={label} style={{ left: `${pos}%` }}>
            {label}
          </span>
        ))}
      </div>
      <span />
    </div>
  );
}

function useContainerSize(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      if (!el.clientWidth) return;
      setSize({ width: el.clientWidth, height: el.clientHeight });
    };

    const ro = new ResizeObserver(measure);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    fonts.then(() => {
      if (cancelled) return;
      measure();
      ro.observe(el);
    });

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [ref]);

  return size;
}

export function TrapBarsChart() {
  const rows: [string, number][] = [
    ['Run A, before', 29993],
    ['Run A, after', 2005],
    ['Run B, before', 10909],
    ['Run B, after', 1370],
  ];

  return (
    <div className="rows" id="trap">
      {rows.map(([label, value]) => {
        const hot = /after/.test(label);
        return (
          <div key={label} className="row">
            <span>{label}</span>
            <div className="track">
              <div
                className={hot ? 'fill e' : 'fill'}
                style={{ left: 0, width: `${(value / 30000) * 100}%` }}
              />
            </div>
            <span className="v">{fmt(value)}</span>
          </div>
        );
      })}
      <Axis
        ticks={[
          [0, '0'],
          [50, '15,000'],
          [100, '30,000'],
        ]}
      />
    </div>
  );
}

export function AttemptsDumbbellChart() {
  const attempts: [number, number][] = [
    [74.0, 86.5],
    [81.5, 85.75],
    [86.5, 77.5],
    [85.8, 79.5],
    [85.8, 84.3],
    [85.8, 81.5],
    [83.3, 76.5],
    [85.8, 79.5],
    [81.5, 77.0],
    [81.8, 79.0],
  ];
  const S = (v: number) => ((v - 70) / 20) * 100;

  return (
    <div className="rows dumb wide-v" id="attempts">
      {attempts.map((a, i) => {
        const left = S(a[0]);
        const right = S(a[1]);
        const endColor = a[1] > a[0] ? 'var(--ink)' : 'var(--red)';
        return (
          <div key={i} className="row">
            <span>{`Run ${i + 1}`}</span>
            <div className="track line">
              <span
                className="seg"
                style={{
                  left: `${Math.min(left, right)}%`,
                  width: `${Math.abs(left - right)}%`,
                }}
              />
              <i className="dot" style={{ left: `${left}%`, background: 'var(--mute)' }} />
              <i className="dot" style={{ left: `${right}%`, background: endColor }} />
            </div>
            <span className="v">{`${a[0]} → ${a[1]}`}</span>
          </div>
        );
      })}
      <Axis
        ticks={[
          [0, '70%'],
          [50, '80%'],
          [100, '90%'],
        ]}
      />
    </div>
  );
}

export function ProgressChart() {
  const ref = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = useContainerSize(ref);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const P = PAPER02_DATA.progress;
  const narrow = W < 480;
  const l = 40;
  const r = narrow ? 88 : 110;
  const t = 26;
  const b = 30;
  const iw = W - l - r;
  const ih = H - t - b;
  const X = (h: number) => l + (h / 42) * iw;
  const Y = (v: number) => t + ih - (v / 100) * ih;
  const all = P.map((m) => pct(m[2].reduce((a, c) => a + c, 0), 2500));
  const last = P.length - 1;
  const ra = pct(P[last][2][4], 500);
  const progressNames = ['Bull', 'Knight', 'Demon', 'Well-Rounded', 'Ranger'];
  const xTicks = narrow ? [0, 12, 24, 42] : [0, 12, 24, 36, 42];
  const activePoint = activeIdx !== null ? P[activeIdx] : null;
  const activeTotal = activePoint ? activePoint[2].reduce((a, c) => a + c, 0) : 0;

  return (
    <>
      <div
        className="chart wall"
        ref={ref}
        role="img"
        aria-label="Win rate of each saved agent on the same 2,500 runs, rising from near zero to 93% over 42 hours; the Ranger line ends at 82%"
        onMouseLeave={() => setActiveIdx(null)}
      >
        {W > 0 && H > 0 && (
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1={l}
                  x2={W - r}
                  y1={Y(v)}
                  y2={Y(v)}
                  stroke={v === 0 ? 'var(--ink)' : 'var(--rule)'}
                  strokeOpacity={v === 0 ? 0.35 : 1}
                />
                <text x={l - 6} y={Y(v) + 4} textAnchor="end" fill="var(--mute)" stroke="none">
                  {`${v}%`}
                </text>
              </g>
            ))}
            {xTicks.map((h) => (
              <text
                key={h}
                x={X(h)}
                y={H - 8}
                textAnchor="middle"
                fill="var(--mute)"
                stroke="none"
              >
                {h === 0 ? '0 h' : `${h} h`}
              </text>
            ))}
            {[0, 1, 2, 3].map((c) => (
              <polyline
                key={c}
                points={P.map((m) => `${X(m[1])},${Y(pct(m[2][c], 500))}`).join(' ')}
                fill="none"
                stroke="var(--mute)"
                strokeWidth={1.5}
                strokeOpacity={0.55}
                strokeLinejoin="round"
              />
            ))}
            <polyline
              points={P.map((m) => `${X(m[1])},${Y(pct(m[2][4], 500))}`).join(' ')}
              fill="none"
              stroke="var(--red)"
              strokeWidth={2}
              strokeOpacity={1}
              strokeLinejoin="round"
            />
            <polyline
              points={all.map((v, i) => `${X(P[i][1])},${Y(v)}`).join(' ')}
              fill="none"
              stroke="var(--ink)"
              strokeWidth={2.5}
              strokeOpacity={1}
              strokeLinejoin="round"
            />
            {P.map((m, i) => {
              const total = m[2].reduce((a, c) => a + c, 0);
              const hi = activeIdx === i;
              const tip = `${i + 1}. ${m[0]}, hour ${m[1]}: ${fmt(total)} of 2,500 won (${all[i].toFixed(1)}%). ${m[2]
                .map((w, c) => `${progressNames[c]} ${w}`)
                .join(', ')}`;
              return (
                <g
                  key={i}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setActiveIdx(i)}
                  onClick={() => setActiveIdx((cur) => (cur === i ? null : i))}
                >
                  {hi && (
                    <line
                      x1={X(m[1])}
                      x2={X(m[1])}
                      y1={t}
                      y2={t + ih}
                      stroke="var(--ink)"
                      strokeOpacity={0.22}
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={X(m[1])}
                    cy={Y(all[i])}
                    r={hi ? 6 : 4.5}
                    fill={hi ? 'var(--red)' : 'var(--ink)'}
                    stroke="var(--paper)"
                    strokeWidth={2}
                  />
                  <circle cx={X(m[1])} cy={Y(all[i])} r={15} fill="transparent" stroke="none">
                    <title>{tip}</title>
                  </circle>
                  {(!narrow || i % 2 === 0 || i === P.length - 1 || hi) && (
                    <text
                      x={X(m[1])}
                      y={Y(all[i]) - 10}
                      textAnchor="middle"
                      fill={hi ? 'var(--red-dk)' : 'var(--ink)'}
                      fontWeight={hi ? 700 : 500}
                    >
                      {i + 1}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={X(42) + 8} y={Y(all[last]) + 4} fill="var(--ink)" fontWeight={700}>
              {`ALL ${all[last].toFixed(0)}%`}
            </text>
            <text x={X(42) + 8} y={Y(ra) + 4} fill="var(--red-dk)" fontWeight={700}>
              {`RANGER ${ra.toFixed(0)}%`}
            </text>
          </svg>
        )}
      </div>
      <div className={activePoint ? 'chart-tip on' : 'chart-tip'}>
        {activePoint && activeIdx !== null ? (
          <>
            <b>{`${activeIdx + 1}. ${activePoint[0]}`}</b>
            {` (hour ${activePoint[1]}): ${fmt(activeTotal)} / 2,500 won (${all[activeIdx].toFixed(1)}%) — `}
            {activePoint[2].map((w, c) => `${progressNames[c]} ${w}`).join(', ')}
          </>
        ) : (
          'Hover or tap any numbered milestone for per-character win counts.'
        )}
      </div>
    </>
  );
}

export function LanesCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lanes = wrapRef.current;
    const canvas = canvasRef.current;
    if (!lanes || !canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rootStyle = getComputedStyle(document.documentElement);
    const INK = rootStyle.getPropertyValue('--ink').trim() || '#0E0D0C';
    const RED = rootStyle.getPropertyValue('--red').trim() || '#E0342A';
    const MUTE = rootStyle.getPropertyValue('--mute').trim() || '#58524A';
    const RULE = rootStyle.getPropertyValue('--rule').trim() || '#C8BEAD';

    type LanesPlot = {
      W: number;
      H: number;
      won: Path2D;
      lost: Path2D;
      dots: [number, number][];
      X: (w: number) => number;
      b: number;
      t: number;
      lh: number;
      l: number;
    };

    let lP: LanesPlot | null = null;
    let lprog = still ? 1 : 0;
    let lastLW = 0;
    let rafId = 0;

    const buildLanes = () => {
      const W = lanes.clientWidth;
      const H = lanes.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      let seed = 7741;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const lw = W < 520 ? 70 : 104;
      const l = lw;
      const r = 4;
      const t = 6;
      const b = 26;
      const iw = W - l - r;
      const lh = (H - t - b) / 5;
      const X = (w: number) => l + ((w - 1) / 19.4) * iw;
      const won = new Path2D();
      const lost = new Path2D();
      const dots: [number, number][] = [];

      CHAR_NAMES.forEach((name, k) => {
        const top = t + k * lh;
        for (const end of PAPER02_DATA.ends[name]) {
          const mid = top + lh / 2;
          const lane = top + lh * (0.12 + 0.76 * rnd());
          let drift = 0;
          const pts: [number, number][] = [];
          const last = Math.min(end, 20.6);
          for (let w = 1; w <= last + 1e-9; w++) {
            drift += (rnd() - 0.5) * lh * 0.05;
            const f = Math.min(1, (w - 1) / 4);
            let y = mid + (lane - mid) * (f * f * (3 - 2 * f)) + drift * f;
            y = Math.max(top + 3, Math.min(top + lh - 3, y));
            pts.push([X(w), y]);
          }
          const y = pts[pts.length - 1][1];
          if (end < 21) pts.push([X(end - 0.5 + rnd() * 0.45), y]);
          else pts.push([W - r, y]);

          const path = end >= 21 ? won : lost;
          path.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const mx = (p0[0] + p1[0]) / 2;
            path.bezierCurveTo(mx, p0[1], mx, p1[1], p1[0], p1[1]);
          }
          if (end < 21) dots.push(pts[pts.length - 1]);
        }
      });

      lP = { W, H, won, lost, dots, X, b, t, lh, l };
    };

    const paintLanes = () => {
      if (!lP) return;
      const { W, H, won, lost, dots, X, b, t, lh, l } = lP;
      const small = W < 520;
      g.clearRect(0, 0, W, H);
      g.font = `600 ${small ? 10.5 : 12}px "IBM Plex Mono", ui-monospace, monospace`;
      g.fillStyle = INK;
      g.textBaseline = 'middle';
      g.textAlign = 'start';
      CHAR_NAMES.forEach((n, k) => {
        g.fillText(small && n === 'Well-Rounded' ? 'Well-Rnd.' : n, 0, t + k * lh + lh / 2);
        if (k) {
          g.strokeStyle = RULE;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(0, t + k * lh);
          g.lineTo(W, t + k * lh);
          g.stroke();
        }
      });

      g.save();
      g.beginPath();
      g.rect(l, 0, (W - l) * lprog, H - b + 2);
      g.clip();
      g.strokeStyle = INK;
      g.lineWidth = small ? 0.45 : 0.6;
      g.globalAlpha = small ? 0.06 : 0.08;
      g.stroke(won);
      g.globalAlpha = 0.5;
      g.stroke(lost);
      g.globalAlpha = 1;
      g.restore();

      g.fillStyle = RED;
      for (const p of dots) {
        if (p[0] > l + (W - l) * lprog) continue;
        g.beginPath();
        g.arc(p[0], p[1], small ? 1.6 : 2.2, 0, 7);
        g.fill();
      }

      g.strokeStyle = MUTE;
      g.fillStyle = MUTE;
      g.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
      g.textBaseline = 'alphabetic';
      for (const w of [1, 5, 10, 15, 20]) {
        g.beginPath();
        g.moveTo(X(w), H - b + 6);
        g.lineTo(X(w), H - b + 12);
        g.stroke();
        g.textAlign = w === 1 ? 'start' : w === 20 ? 'end' : 'center';
        g.fillText(
          w === 1 ? 'WAVE 01' : w === 20 ? 'BOSS 20' : String(w).padStart(2, '0'),
          X(w),
          H - 4,
        );
      }
    };

    const playLanes = () => {
      if (still) {
        lprog = 1;
        paintLanes();
        return;
      }
      const t0 = performance.now();
      const tick = (tn: number) => {
        const tt = Math.min(1, (tn - t0) / 2600);
        lprog = 1 - Math.pow(1 - tt, 2);
        paintLanes();
        if (tt < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      if (Math.abs(lanes.clientWidth - lastLW) > 2) {
        lastLW = lanes.clientWidth;
        buildLanes();
        paintLanes();
      }
    });

    const io = new IntersectionObserver(
      (entries, obs) => {
        if (entries[0]?.isIntersecting) {
          obs.disconnect();
          playLanes();
        }
      },
      { threshold: 0.3 },
    );

    const fonts = document.fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    fonts.then(() => {
      if (cancelled) return;
      ro.observe(lanes);
      io.observe(lanes);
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
      className="lanes"
      id="lanes"
      ref={wrapRef}
      role="img"
      aria-label="3,500 runs drawn as lines from wave 1, one band per character; nearly all lines reach the end, and the lost runs end between wave 11 and the boss, most of them in the Ranger's band"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}

export function DeathsByWaveChart() {
  const ref = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = useContainerSize(ref);
  const [activeWave, setActiveWave] = useState<number | null>(null);

  const l = 30;
  const r = 6;
  const t = 34;
  const b = 26;
  const iw = W - l - r;
  const ih = H - t - b;
  const narrow = W < 480;
  const band = iw / 20;
  const X = (w: number) => l + (w - 1) * band + band / 2;

  const other: Record<number, number> = {};
  const rng: Record<number, number> = {};
  for (let w = 1; w <= 20; w++) {
    rng[w] = PAPER02_DATA.deaths.Ranger[w] || 0;
    other[w] = (['Bull', 'Knight', 'Demon', 'Well-Rounded'] as const).reduce(
      (acc, n) => acc + (PAPER02_DATA.deaths[n][w] || 0),
      0,
    );
  }
  const max = Math.max(...Array.from({ length: 20 }, (_, i) => rng[i + 1] + other[i + 1]));
  const top = Math.ceil(max / 10) * 10;
  const Y = (v: number) => t + ih - (v / top) * ih;
  const bw = Math.max(5, band * 0.62);
  const step = top > 40 ? 20 : 10;
  const yTicks: number[] = [];
  for (let v = 0; v <= top; v += step) yTicks.push(v);

  const selRng = activeWave ? rng[activeWave] || 0 : 0;
  const selOther = activeWave ? other[activeWave] || 0 : 0;

  return (
    <>
      <div
        className="chart wall"
        ref={ref}
        role="img"
        aria-label="Lost runs by wave: almost none before wave 11, then clusters on the elite and horde waves and at the boss; the Ranger accounts for about half"
        onMouseLeave={() => setActiveWave(null)}
      >
        {W > 0 && H > 0 && (
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {[
              [11, 12],
              [14, 15],
              [17, 18],
            ].map(([a]) => (
              <rect
                key={a}
                x={X(a) - band / 2}
                y={t - 18}
                width={band * 2}
                height={ih + 18}
                fill="var(--rule)"
                fillOpacity={0.28}
              />
            ))}
            <rect
              x={X(20) - band / 2}
              y={t - 18}
              width={band}
              height={ih + 18}
              fill="var(--rule)"
              fillOpacity={0.28}
            />
            {yTicks.map((v) => (
              <g key={v}>
                <line
                  x1={l}
                  x2={W - r}
                  y1={Y(v)}
                  y2={Y(v)}
                  stroke={v === 0 ? 'var(--ink)' : 'var(--rule)'}
                  strokeOpacity={v === 0 ? 0.35 : 1}
                />
                <text x={l - 6} y={Y(v) + 4} textAnchor="end" fill="var(--mute)" stroke="none">
                  {v}
                </text>
              </g>
            ))}
            <text x={X(14.5)} y={t - 6} textAnchor="middle" fill="var(--ink)">
              {narrow ? 'ELITE / HORDE' : 'ELITE OR HORDE WAVES'}
            </text>
            <text x={X(20) + bw / 2} y={t - 6} textAnchor="end" fill="var(--ink)">
              {narrow ? 'BOSS' : 'BOSSES'}
            </text>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((w) => {
              const a = other[w];
              const rg = rng[w];
              const hi = activeWave === w;
              const showTick = !narrow || w === 1 || w === 5 || w === 11 || w === 15 || w === 20;
              return (
                <g
                  key={w}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setActiveWave(w)}
                  onClick={() => setActiveWave((cur) => (cur === w ? null : w))}
                >
                  {hi && (
                    <rect
                      x={X(w) - band / 2}
                      y={t}
                      width={band}
                      height={ih}
                      fill="var(--ink)"
                      fillOpacity={0.07}
                    />
                  )}
                  <rect
                    x={X(w) - band / 2}
                    y={t}
                    width={band}
                    height={ih + b}
                    fill="transparent"
                  />
                  {a > 0 && (
                    <rect
                      x={X(w) - bw / 2}
                      y={Y(a)}
                      width={bw}
                      height={Y(0) - Y(a)}
                      fill="var(--mute)"
                      fillOpacity={hi ? 0.9 : 0.6}
                    >
                      <title>{`Wave ${w}: ${a} lost by the other four`}</title>
                    </rect>
                  )}
                  {rg > 0 && (
                    <rect
                      x={X(w) - bw / 2}
                      y={Y(a + rg)}
                      width={bw}
                      height={Math.max(0, Y(a) - Y(a + rg) - (a ? 1.5 : 0))}
                      fill="var(--red)"
                    >
                      <title>{`Wave ${w}: ${rg} lost by the Ranger`}</title>
                    </rect>
                  )}
                  {showTick && (
                    <text
                      x={X(w)}
                      y={H - 6}
                      textAnchor="middle"
                      fill={hi ? 'var(--ink)' : 'var(--mute)'}
                      fontWeight={hi ? 700 : 500}
                      stroke="none"
                    >
                      {w}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <div className={activeWave ? 'chart-tip on' : 'chart-tip'}>
        {activeWave ? (
          <>
            <b>{activeWave === 20 ? 'Wave 20 (bosses)' : `Wave ${activeWave}`}</b>
            {`: ${selRng + selOther} lost (${selRng} Ranger, ${selOther} other four)`}
          </>
        ) : (
          'Hover or tap any wave bar for exact counts.'
        )}
      </div>
    </>
  );
}

export function BuildCompareChart() {
  const S = (v: number) => Math.min(100, v / 1.5);
  const rows: {
    key: string;
    label: string;
    a: number;
    b: number;
    value: string;
    tip: string;
  }[] = [];

  for (const name of CHAR_NAMES) {
    for (const r of PAPER02_DATA.compare[name]) {
      if (r[5] === null) continue;
      const lab = `${name}, ${r[0] === 'dps' ? 'damage' : 'max HP'}`;
      rows.push({
        key: `${name}-${r[0]}`,
        label: lab,
        a: S(100),
        b: S(100 * r[5]),
        value: `${Math.round(100 * r[5])}%`,
        tip: `${lab}: lost runs entered their last wave with a median ${fmt(r[1])} against ${fmt(r[2])} for winning runs at the same wave; ${r[3]} of ${r[4]} lost runs were below the winners' median`,
      });
    }
  }

  return (
    <div className="rows dumb wide-l" id="compare">
      {rows.map((row) => (
        <div key={row.key} className="row" title={row.tip}>
          <span>{row.label}</span>
          <div className="track line">
            <span
              className="seg"
              style={{
                left: `${Math.min(row.a, row.b)}%`,
                width: `${Math.abs(row.a - row.b)}%`,
              }}
            />
            <i className="dot" style={{ left: `${row.a}%`, background: 'var(--ink)' }} />
            <i className="dot" style={{ left: `${row.b}%`, background: 'var(--red)' }} />
          </div>
          <span className="v">{row.value}</span>
        </div>
      ))}
      <Axis
        ticks={[
          [0, '0%'],
          [100 / 1.5, '100%'],
          [100, '150%'],
        ]}
      />
    </div>
  );
}

export function BuysGridChart() {
  return (
    <div className="buys" id="buys">
      {CHAR_NAMES.map((name) => {
        const B = PAPER02_DATA.buys[name];
        const entries = [...B.weapons.slice(0, 2), ...B.items.slice(0, 5)];
        const hot = name === 'Ranger';
        return (
          <div key={name} className="buy">
            <b>{name}</b>
            <div className="rows">
              {entries.map(([k, v]) => {
                const p = pct(v, B.n);
                return (
                  <div
                    key={k}
                    className="row"
                    title={`${nice(k)}: bought in ${v} of ${B.n} runs`}
                  >
                    <span>{nice(k)}</span>
                    <div className="track">
                      <div
                        className={hot ? 'fill e' : 'fill'}
                        style={{ left: 0, width: `${p}%` }}
                      />
                    </div>
                    <span className="v">{`${Math.round(p)}%`}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
