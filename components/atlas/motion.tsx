import { ArrowRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function Motion({ on, toggle }: { on: boolean; toggle: (value: boolean) => void }) {
  return (
    <button className="icon" aria-label={on ? 'Pause motion' : 'Play motion'} onClick={() => toggle(!on)}>
      {on ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
    </button>
  );
}
export function Research() {
  return (
    <a className="go" href="/research">
      Explore research <ArrowRight size={21} />
    </a>
  );
}
export function useDrawing(
  on: boolean,
  paint: (g: CanvasRenderingContext2D, w: number, h: number, dt: number) => void,
) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext('2d')!;
    let frame = 0,
      prev = performance.now(),
      w = 0,
      h = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = (dt: number) => {
      if (!w || !h) return;
      g.clearRect(0, 0, w, h);
      g.save();
      paint(g, w, h, dt);
      g.restore();
    };
    const ro = new ResizeObserver(() => {
      resize();
      render(0);
    });
    ro.observe(c);
    function tick(t: number) {
      if (t - prev >= 32) {
        render(Math.min(0.1, (t - prev) / 1000));
        prev = t;
      }
      frame = requestAnimationFrame(tick);
    }
    resize();
    render(0);
    if (on) frame = requestAnimationFrame(tick);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [on, paint]);
  return ref;
}
export function useMotion() {
  const [on, toggle] = useState(false);
  useEffect(() => {
    const pref = matchMedia('(prefers-reduced-motion: reduce)');
    const reset = () => toggle(!pref.matches);
    reset();
    pref.addEventListener('change', reset);
    return () => pref.removeEventListener('change', reset);
  }, []);
  return [on, toggle] as const;
}
