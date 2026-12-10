'use client';

import { useEffect, useRef, useState } from 'react';
import {
  LIVE_CHECK_ROWS,
  LOSSES_BEFORE,
  LOSSES_HERMIT,
  LOSSES_NOW,
  STARTER_SPELLS,
} from '@/lib/paper01';

const pct = (a: number, b: number) => (100 * a) / b;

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

export function LiveGapChart() {
  return (
    <div className="rows dumb" id="live">
      {LIVE_CHECK_ROWS.map((row, index) => {
        const a = pct(row.simWins, row.runs);
        const b = pct(row.liveWins, row.runs);
        return (
          <div
            key={row.label}
            className="row"
            style={
              index === 1
                ? { borderTop: '1px solid var(--rule)', paddingTop: 9, fontWeight: 700 }
                : undefined
            }
          >
            <span>{row.label}</span>
            <div className="track line">
              <span
                className="seg"
                style={{ left: `${Math.min(a, b)}%`, width: `${Math.abs(a - b)}%` }}
              />
              <i className="dot" style={{ left: `${a}%`, background: 'var(--ink)' }} />
              <i className="dot" style={{ left: `${b}%`, background: 'var(--end)' }} />
            </div>
            <span className="v">
              {row.simWins} · {row.liveWins}
            </span>
          </div>
        );
      })}
      <Axis
        ticks={[
          [0, '0%'],
          [50, '50%'],
          [100, '100%'],
        ]}
      />
    </div>
  );
}

export function StrandsCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const strands = wrapRef.current;
    const scv = canvasRef.current;
    if (!strands || !scv) return;
    const sg = scv.getContext('2d');
    if (!sg) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rootStyle = getComputedStyle(document.documentElement);
    const INK = rootStyle.getPropertyValue('--ink').trim() || '#0E0D0C';
    const RED = rootStyle.getPropertyValue('--red').trim() || '#E0342A';
    const MUTE = rootStyle.getPropertyValue('--mute').trim() || '#58524A';

    type StrandsPlot = {
      W: number;
      H: number;
      won: Path2D;
      lost: Path2D;
      dots: [number, number][];
      X: (w: number) => number;
      b: number;
    };

    let sP: StrandsPlot | null = null;
    let sprog = 1;
    let splayed = false;
    let sseen = false;
    let lastW = 0;
    let rafId = 0;

    const buildStrands = () => {
      const W = strands.clientWidth;
      const H = strands.clientHeight;
      if (!W) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      scv.width = Math.round(W * dpr);
      scv.height = Math.round(H * dpr);
      sg.setTransform(dpr, 0, 0, dpr, 0, 0);

      let seed = 198623411;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const ends: number[] = [];
      for (const [w, c] of Object.entries(LOSSES_NOW)) {
        for (let i = 0; i < c; i++) ends.push(+w);
      }
      while (ends.length < 1536) ends.push(21);

      const l = 2;
      const r = 2;
      const t = 10;
      const b = 30;
      const iw = W - l - r;
      const ih = H - t - b;
      const X = (w: number) => l + ((w - 1) / 19.4) * iw;
      const won = new Path2D();
      const lost = new Path2D();
      const dots: [number, number][] = [];

      ends.forEach((end) => {
        const mid = t + ih / 2;
        const lane = t + ih * (0.06 + 0.88 * rnd());
        let drift = 0;
        const pts: [number, number][] = [];
        const last = Math.min(end, 20.6);
        for (let w = 1; w <= last + 1e-9; w += 1) {
          drift += (rnd() - 0.5) * ih * 0.035;
          const f = Math.min(1, (w - 1) / 4);
          let y = mid + (lane - mid) * (f * f * (3 - 2 * f)) + drift * f;
          y = Math.max(t + 3, Math.min(t + ih - 3, y));
          pts.push([X(w), y]);
        }
        const y = pts[pts.length - 1][1];
        if (end < 21) {
          pts.push([X(end - 0.5 + rnd() * 0.45), y + (rnd() - 0.5) * ih * 0.03]);
        } else {
          pts.push([W - r, y]);
        }
        const path = end >= 21 ? won : lost;
        path.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) {
          const p0 = pts[k - 1];
          const p1 = pts[k];
          const mx = (p0[0] + p1[0]) / 2;
          path.bezierCurveTo(mx, p0[1], mx, p1[1], p1[0], p1[1]);
        }
        if (end < 21) dots.push(pts[pts.length - 1]);
      });

      sP = { W, H, won, lost, dots, X, b };
    };

    const paintStrands = () => {
      if (!sP) return;
      const { W, H, won, lost, dots, X, b } = sP;
      const small = W < 520;
      sg.clearRect(0, 0, W, H);
      sg.save();
      sg.beginPath();
      sg.rect(0, 0, W * sprog, H - b + 2);
      sg.clip();
      sg.strokeStyle = INK;
      sg.lineWidth = small ? 0.5 : 0.7;
      sg.globalAlpha = small ? 0.1 : 0.14;
      sg.stroke(won);
      sg.globalAlpha = small ? 0.34 : 0.48;
      sg.stroke(lost);
      sg.globalAlpha = 1;
      sg.restore();

      sg.fillStyle = RED;
      for (const p of dots) {
        if (p[0] > W * sprog) continue;
        sg.beginPath();
        sg.arc(p[0], p[1], small ? 1.5 : 2.1, 0, 7);
        sg.fill();
      }

      sg.strokeStyle = MUTE;
      sg.fillStyle = MUTE;
      sg.lineWidth = 1;
      sg.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
      sg.textBaseline = 'alphabetic';
      for (const w of [1, 5, 10, 15, 20]) {
        sg.beginPath();
        sg.moveTo(X(w), H - b + 6);
        sg.lineTo(X(w), H - b + 12);
        sg.stroke();
        sg.textAlign = w === 1 ? 'start' : w === 20 ? 'end' : 'center';
        sg.fillText(
          w === 1 ? 'WAVE 01' : w === 20 ? 'BOSS 20' : String(w).padStart(2, '0'),
          X(w),
          H - 4,
        );
      }
    };

    const playStrands = () => {
      splayed = true;
      if (still) {
        sprog = 1;
        paintStrands();
        return;
      }
      const t0 = performance.now();
      const tick = (tnow: number) => {
        const t = Math.min(1, (tnow - t0) / 2400);
        sprog = 1 - Math.pow(1 - t, 2);
        paintStrands();
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      if (Math.abs(strands.clientWidth - lastW) > 2) {
        lastW = strands.clientWidth;
        buildStrands();
        if (sseen && !splayed) playStrands();
        else paintStrands();
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        sseen = Boolean(entries[0]?.isIntersecting);
        if (sseen && sP && !splayed) playStrands();
      },
      { threshold: 0.35 },
    );

    const fonts = document.fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    fonts.then(() => {
      if (cancelled) return;
      ro.observe(strands);
      io.observe(strands);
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
      className="strands"
      id="strands"
      ref={wrapRef}
      role="img"
      aria-label="1,536 agent runs drawn as lines from the first wave to where each ended; most lost runs end in waves 3 to 7, and some at the wave 20 boss"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}

export function LossesByWaveChart() {
  const ref = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = useContainerSize(ref);
  const [activeWave, setActiveWave] = useState<number | null>(null);

  const l = 30;
  const r = 6;
  const t = 34;
  const b = 26;
  const max = 75;
  const grid = [0, 20, 40, 60];
  const narrow = W < 480;
  const iw = W - l - r;
  const ih = H - t - b;
  const band = iw / 20;
  const bw = Math.max(5, band * 0.62);
  const X = (w: number) => l + (w - 1) * band + band / 2;
  const Y = (v: number) => t + ih - (v / max) * ih;

  const selTotal = activeWave ? LOSSES_NOW[activeWave] || 0 : 0;
  const selHermit = activeWave ? LOSSES_HERMIT[activeWave] || 0 : 0;
  const selOther = selTotal - selHermit;

  return (
    <>
      <div
        className="chart wall"
        ref={ref}
        role="img"
        aria-label="Lost runs by wave: most end in waves 3 to 7; 61 end at the boss"
        onMouseLeave={() => setActiveWave(null)}
      >
        {W > 0 && H > 0 && (
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {grid.map((v) => (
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
            {Array.from({ length: 20 }, (_, i) => i + 1).map((w) => {
              const h = LOSSES_HERMIT[w] || 0;
              const a = (LOSSES_NOW[w] || 0) - h;
              const key = w === 7 || w === 20;
              const hi = activeWave === w;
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
                      <title>{`Wave ${w}: ${a} lost by the other three`}</title>
                    </rect>
                  )}
                  {h > 0 && (
                    <rect
                      x={X(w) - bw / 2}
                      y={Y(a + h)}
                      width={bw}
                      height={Y(a) - Y(a + h)}
                      fill="var(--end)"
                    >
                      <title>{`Wave ${w}: ${h} lost by the Hermit`}</title>
                    </rect>
                  )}
                  {(!narrow || w % 5 === 0 || w === 1 || key) && (
                    <text
                      x={X(w)}
                      y={H - 6}
                      textAnchor="middle"
                      fill={hi || key ? 'var(--ink)' : 'var(--mute)'}
                      fontWeight={hi ? 700 : 500}
                      stroke="none"
                    >
                      {w}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={X(5)} y={Y(60) - 10} textAnchor="middle" fill="var(--ink)">
              {narrow ? '2–7: 271' : 'WAVES 2–7: 271'}
            </text>
            <text x={X(20) + bw / 2} y={Y(61) - 8} textAnchor="end" fill="var(--ink)">
              BOSS: 61
            </text>
          </svg>
        )}
      </div>
      <div className={activeWave ? 'chart-tip on' : 'chart-tip'}>
        {activeWave ? (
          <>
            <b>{activeWave === 20 ? 'Wave 20 (boss)' : `Wave ${activeWave}`}</b>
            {`: ${selTotal} lost (${selHermit} Hermit, ${selOther} other three)`}
          </>
        ) : (
          'Hover or tap any wave bar for exact counts.'
        )}
      </div>
    </>
  );
}

export function StartersDumbbellChart() {
  const sorted = [...STARTER_SPELLS].sort(
    (x, y) => pct(y.hermitFinalWins, y.hermitGames) - pct(x.hermitFinalWins, x.hermitGames),
  );

  return (
    <div className="rows dumb" id="starters">
      {sorted.map((s) => {
        const a = pct(s.otherWins, s.otherGames);
        const b = pct(s.hermitFinalWins, s.hermitGames);
        return (
          <div key={s.name} className="row">
            <span>{s.name}</span>
            <div className="track line">
              <span
                className="seg"
                style={{ left: `${Math.min(a, b)}%`, width: `${Math.abs(a - b)}%` }}
              />
              <i className="dot" style={{ left: `${a}%`, background: 'var(--ink)' }} />
              <i className="dot" style={{ left: `${b}%`, background: 'var(--end)' }} />
            </div>
            <span className="v">
              {s.hermitFinalWins} / {s.hermitGames}
            </span>
          </div>
        );
      })}
      <Axis
        ticks={[
          [0, '0%'],
          [50, '50%'],
          [100, '100%'],
        ]}
      />
    </div>
  );
}

export function EarlyLossBarsChart() {
  const sorted = [...STARTER_SPELLS].sort(
    (x, y) => pct(y.earlyLossesByW7, y.totalGames) - pct(x.earlyLossesByW7, x.totalGames),
  );

  return (
    <div className="rows" id="early-bars">
      {sorted.map((s) => {
        const v = pct(s.earlyLossesByW7, s.totalGames);
        const hot = s.name === 'Gravity Bolt';
        return (
          <div key={s.name} className="row">
            <span>{s.name}</span>
            <div className="track">
              <div className={hot ? 'fill e' : 'fill'} style={{ left: 0, width: `${v}%` }} />
            </div>
            <span className="v">
              {s.earlyLossesByW7} / {s.totalGames}
            </span>
          </div>
        );
      })}
      <Axis
        ticks={[
          [0, '0%'],
          [50, '50%'],
          [100, '100%'],
        ]}
      />
    </div>
  );
}

export function PatchComparisonChart() {
  const ref = useRef<HTMLDivElement>(null);
  const { width: W, height: H } = useContainerSize(ref);
  const [activeWave, setActiveWave] = useState<number | null>(null);

  const l = 30;
  const r = 6;
  const t = 34;
  const b = 26;
  const max = 115;
  const grid = [0, 40, 80];
  const narrow = W < 480;
  const iw = W - l - r;
  const ih = H - t - b;
  const band = iw / 20;
  const bw = Math.max(2.5, band * 0.34);
  const X = (w: number) => l + (w - 1) * band + band / 2;
  const Y = (v: number) => t + ih - (v / max) * ih;

  const selBefore = activeWave ? LOSSES_BEFORE[activeWave] || 0 : 0;
  const selAfter = activeWave ? LOSSES_NOW[activeWave] || 0 : 0;
  const selDelta = selAfter - selBefore;

  return (
    <>
      <div
        className="chart wall"
        ref={ref}
        role="img"
        aria-label="Deaths by wave before and after the patch: wave 7 falls from 101 to 60; the boss goes from 52 to 61, within the noise"
        onMouseLeave={() => setActiveWave(null)}
      >
        {W > 0 && H > 0 && (
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {grid.map((v) => (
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
            {Array.from({ length: 20 }, (_, i) => i + 1).map((w) => {
              const a = LOSSES_BEFORE[w] || 0;
              const c = LOSSES_NOW[w] || 0;
              const key = w === 7 || w === 20;
              const hi = activeWave === w;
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
                      x={X(w) - bw - 0.5}
                      y={Y(a)}
                      width={bw}
                      height={Y(0) - Y(a)}
                      fill="var(--end)"
                      fillOpacity={hi || w === 7 ? 1 : 0.8}
                    >
                      <title>{`Wave ${w}, before: ${a}`}</title>
                    </rect>
                  )}
                  {c > 0 && (
                    <rect
                      x={X(w) + 0.5}
                      y={Y(c)}
                      width={bw}
                      height={Y(0) - Y(c)}
                      fill="var(--done)"
                      fillOpacity={hi || w === 7 ? 1 : 0.8}
                    >
                      <title>{`Wave ${w}, after: ${c}`}</title>
                    </rect>
                  )}
                  {(!narrow || w % 5 === 0 || w === 1 || key) && (
                    <text
                      x={X(w)}
                      y={H - 6}
                      textAnchor="middle"
                      fill={hi || key ? 'var(--ink)' : 'var(--mute)'}
                      fontWeight={hi ? 700 : 500}
                      stroke="none"
                    >
                      {w}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={X(7) + bw + 6} y={Y(101) + 12} fill="var(--ink)">
              {narrow ? '101 → 60' : 'WAVE 7: 101 → 60'}
            </text>
            <text x={X(20) + bw} y={Y(61) - 8} textAnchor="end" fill="var(--ink)">
              {narrow ? '52 → 61' : 'BOSS: 52 → 61'}
            </text>
          </svg>
        )}
      </div>
      <div className={activeWave ? 'chart-tip on' : 'chart-tip'}>
        {activeWave ? (
          <>
            <b>{activeWave === 20 ? 'Wave 20 (boss)' : `Wave ${activeWave}`}</b>
            {`: ${selBefore} before → ${selAfter} after (${selDelta > 0 ? `+${selDelta}` : selDelta})`}
          </>
        ) : (
          'Hover or tap any wave pair for exact before/after counts.'
        )}
      </div>
    </>
  );
}
