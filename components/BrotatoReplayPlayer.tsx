'use client';

import { useEffect, useRef, useState } from 'react';

interface ReplayBuild {
  hp: number;
  armor: number;
  dodge: number;
  speed: number;
  dps: number;
  w: string[];
}

interface ReplayClip {
  label: string;
  char: string;
  wave: number;
  won: number;
  seed: number;
  W: number;
  H: number;
  fps: number;
  build: ReplayBuild;
  frames: [number, number, number, number, number, number, number[], number[], number[]][];
}

interface ReplayDataset {
  clips: ReplayClip[];
}

const fmt = (n: number) => n.toLocaleString('en-US');

function formatClock(tl: number): string {
  const s = Math.max(0, Math.round(tl / 10));
  return `0:${String(s).padStart(2, '0')}`.replace(
    /^0:(\d\d\d)/,
    (_, x) => `${Math.floor(Number(x) / 60)}:${String(Number(x) % 60).padStart(2, '0')}`,
  );
}

function formatWeapon(raw: string): string {
  return raw
    .replace(/^weapon_/, '')
    .replace(/_(\d)$/, ' $1')
    .replace(/_/g, ' ');
}

export function BrotatoReplayPlayer() {
  const [clips, setClips] = useState<ReplayClip[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [ci, setCi] = useState(0);
  const [fi, setFi] = useState(0);
  const [playing, setPlaying] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const autoPlayedRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let alive = true;

    const load = () => {
      fetch('/assets/data/brotato-replays.json')
        .then((r) => {
          if (!r.ok) throw new Error('fetch failed');
          return r.json() as Promise<ReplayDataset>;
        })
        .then((j) => {
          if (alive) setClips(j.clips);
        })
        .catch(() => {
          if (alive) setFailed(true);
        });
    };

    const io = new IntersectionObserver(
      (entries, obs) => {
        if (entries[0]?.isIntersecting) {
          obs.disconnect();
          load();
        }
      },
      { rootMargin: '600px', threshold: 0 },
    );
    io.observe(el);

    return () => {
      alive = false;
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !clips || autoPlayedRef.current) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return;

    const io = new IntersectionObserver(
      (entries, obs) => {
        if (entries[0]?.isIntersecting) {
          obs.disconnect();
          autoPlayedRef.current = true;
          setPlaying(true);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(stage);
    return () => io.disconnect();
  }, [clips]);

  const clip = clips?.[ci] ?? null;

  useEffect(() => {
    if (!playing || !clip) return;
    let rafId = 0;
    let acc = 0;
    let last = performance.now();
    const step = 1000 / clip.fps;
    const maxIdx = clip.frames.length - 1;

    const tick = (t: number) => {
      acc += Math.min(100, t - last);
      last = t;
      let delta = 0;
      while (acc >= step) {
        acc -= step;
        delta++;
      }
      if (delta > 0) {
        setFi((prev) => {
          const next = prev + delta;
          if (next >= maxIdx) {
            setPlaying(false);
            return maxIdx;
          }
          return next;
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, clip]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || !clip) return;

    const rootStyle = getComputedStyle(document.documentElement);
    const INK = rootStyle.getPropertyValue('--ink').trim() || '#0E0D0C';
    const RED = rootStyle.getPropertyValue('--red').trim() || '#E0342A';
    const MUTE = rootStyle.getPropertyValue('--mute').trim() || '#58524A';
    const HI = rootStyle.getPropertyValue('--paper-hi').trim() || '#FAF5EB';

    const draw = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const g = canvas.getContext('2d');
      if (!g) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const frameIdx = Math.min(fi, clip.frames.length - 1);
      const F = clip.frames[frameIdx];
      if (!F) return;

      const s = Math.min(W / clip.W, H / clip.H);
      const ox = (W - clip.W * s) / 2;
      const oy = (H - clip.H * s) / 2;
      const P = (x: number, y: number): [number, number] => [ox + x * s, oy + y * s];

      g.fillStyle = HI;
      g.fillRect(ox, oy, clip.W * s, clip.H * s);
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.strokeRect(ox, oy, clip.W * s, clip.H * s);

      const q = F[8];
      g.strokeStyle = MUTE;
      g.lineWidth = 1.2;
      for (let i = 0; i < q.length; i += 2) {
        const [x, y] = P(q[i], q[i + 1]);
        g.beginPath();
        g.arc(x, y, Math.max(1.8, 2.4 * s * 2), 0, 7);
        g.stroke();
      }

      const e = F[6];
      g.fillStyle = INK;
      for (let i = 0; i < e.length; i += 2) {
        const [x, y] = P(e[i], e[i + 1]);
        g.beginPath();
        g.arc(x, y, Math.max(2, 3.2 * s * 2), 0, 7);
        g.fill();
      }

      const el = F[7];
      for (let i = 0; i < el.length; i += 3) {
        const [x, y] = P(el[i], el[i + 1]);
        const boss = el[i + 2] >= 2;
        const r = Math.max(5, (boss ? 13 : 8) * s * 2);
        g.fillStyle = INK;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
        g.strokeStyle = HI;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, r * 0.55, 0, 7);
        g.stroke();
      }

      g.strokeStyle = RED;
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      const tr = clip.frames.slice(Math.max(0, frameIdx - 30), frameIdx + 1);
      for (let k = 1; k < tr.length; k++) {
        g.globalAlpha = (k / tr.length) * 0.7;
        g.beginPath();
        const a = P(tr[k - 1][1], tr[k - 1][2]);
        const b = P(tr[k][1], tr[k][2]);
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
      }

      g.globalAlpha = 1;
      const [px, py] = P(F[1], F[2]);
      g.fillStyle = RED;
      g.beginPath();
      g.arc(px, py, Math.max(5, 7 * s * 2), 0, 7);
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.stroke();

      if (frameIdx === clip.frames.length - 1) {
        g.font = `400 ${Math.round(Math.min(64, W / 9))}px Anton, Impact, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = clip.won ? INK : RED;
        g.globalAlpha = 0.9;
        g.fillText(clip.won ? 'WAVE WON' : 'RUN LOST', W / 2, H / 2);
        g.globalAlpha = 1;
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [clip, fi]);

  const frame = clip?.frames[Math.min(fi, (clip?.frames.length ?? 1) - 1)] ?? null;
  const maxFrame = clip ? clip.frames.length - 1 : 0;
  const atEnd = clip ? fi >= maxFrame : false;
  const buttonLabel = playing ? 'Pause' : atEnd && maxFrame > 0 ? 'Replay' : 'Play';

  const handleTab = (idx: number) => {
    setCi(idx);
    setFi(0);
    const still =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPlaying(!still);
  };

  const handlePlayClick = () => {
    if (!clip) return;
    if (playing) {
      setPlaying(false);
    } else {
      if (fi >= clip.frames.length - 1) setFi(0);
      setPlaying(true);
    }
  };

  return (
    <div className="replay" id="replay" ref={rootRef}>
      <div className="rp-tabs" role="tablist" aria-label="Recorded runs">
        {clips?.map((c, i) => (
          <button
            key={c.label}
            type="button"
            role="tab"
            aria-selected={i === ci}
            onClick={() => handleTab(i)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div
        className="rp-stage"
        ref={stageRef}
        role="img"
        aria-label="Replay of a recorded run: the agent in red, enemies in black, elites and bosses as large black discs, enemy projectiles as grey rings"
      >
        <canvas ref={canvasRef} />
      </div>

      <div className="rp-hud" aria-live="off">
        {failed ? (
          'The replays could not be loaded.'
        ) : clip && frame ? (
          <>
            <span>
              <b>Wave</b>
              {clip.wave}
            </span>
            <span>
              <b>Time left</b>
              {formatClock(frame[0])}
            </span>
            <span>
              <b>HP</b>
              {Math.max(0, frame[3])} / {frame[4]}
            </span>
            <span>
              <b>Enemies</b>
              {frame[6].length / 2 + frame[7].length / 3}
            </span>
            <span>
              <b>Kills</b>
              {fmt(frame[5])}
            </span>
          </>
        ) : null}
      </div>

      <div className="rp-ctrl">
        <button className="btn rp-play" type="button" onClick={handlePlayClick}>
          {buttonLabel}
        </button>
        <input
          className="rp-seek"
          type="range"
          min={0}
          max={maxFrame}
          value={fi}
          onChange={(e) => setFi(Number(e.target.value))}
          aria-label="Position in the replay"
        />
      </div>

      <p className="rp-build">
        {clip && (
          <>
            <b>Build entering the wave</b>{' '}
            {clip.build.w.map(formatWeapon).join(', ')} · max HP {clip.build.hp} · armor{' '}
            {clip.build.armor} · dodge {clip.build.dodge}% · speed {clip.build.speed}% ·{' '}
            {fmt(Math.round(clip.build.dps))} damage per second
          </>
        )}
      </p>
    </div>
  );
}

