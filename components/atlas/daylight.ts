const clamp = (x: number) => Math.min(1, Math.max(0, x));
function smooth(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}
function mix(a: number, b: number, t: number) {
  const channel = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}
function color(n: number) {
  return '#' + n.toString(16).padStart(6, '0');
}

// The sky and every material follow one clock. A pause stops the sun, too.
export function atmosphere(seconds: number) {
  const phase = (seconds % 56) / 56;
  const elevation = Math.cos(phase * 2 * Math.PI);
  const twilight = smooth((0.87 - elevation) / 0.91);
  const night = smooth((0.04 - elevation) / 0.84);
  const dusk = phase < 0.5;
  function tone(day: number, sunset: number, midnight: number) {
    return color(mix(mix(day, sunset, twilight), midnight, night));
  }
  return {
    phase,
    night,
    sky: color(
      night < 0.48
        ? mix(
            mix(0xe3f0ff, dusk ? 0xffd9bc : 0xecdfff, twilight),
            dusk ? 0x8b74c1 : 0x687fc4,
            night / 0.48,
          )
        : mix(dusk ? 0x8b74c1 : 0x687fc4, 0x0d1748, (night - 0.48) / 0.52),
    ),
    dots: tone(0x4573c8, 0x926897, 0x97b0fd) + '39',
    dark: night > 0.5,
    cloud: [
      tone(0xffffff, 0xfffbec, 0x4359b1),
      tone(0xf9fcff, 0xffb293, 0x27397d),
      tone(0xbdd6ff, 0xd391ab, 0x1e2b69),
    ] as const,
    birds: tone(0x172b91, 0x693467, 0xc8dbff),
    path: tone(0xff5800, 0xff4600, 0xffad36),
    floor: tone(0xf8fbff, 0xffe0bb, 0x8196f0),
    roof: tone(0xa4caff, 0xebaff1, 0x516ae5),
    snow: tone(0xf7fcff, 0xffedcb, 0x9eb6ff),
    west: tone(0x578afe, 0x956cef, 0x203eba),
    east: tone(0x2748d6, 0x4833bb, 0x142675),
    pillar: tone(0x3e6cff, 0x5b54e6, 0x1e38b2),
    shadow: tone(0x1836c8, 0x392b9f, 0x081b65),
    windows: Array.from({ length: 12 }, (_, i) =>
      color(mix(0x9eceff, 0xffec81, smooth((night - 0.04 - i * 0.046) * 2.2))),
    ),
    mast: tone(0x0a1847, 0x26103c, 0xffffff),
  };
}
export type Light = ReturnType<typeof atmosphere>;
export function sky(g: CanvasRenderingContext2D, time: number, light: Light) {
  const { night, phase } = light;
  const { a, d, e, f } = g.getTransform();
  const half = e / a,
    top = f / d;
  g.save();
  if (night > 0) {
    for (let i = 1; i <= 186; i++) {
      const x = ((((i * 731) % 997) / 997) * 2 - 1) * half,
        y = ((((i * 439) % 863) / 863) * 2 - 1) * top;
      const r = 1.2 + Math.sin(1.7 * time + i) * 0.6;
      g.globalAlpha = night * (0.7 + 0.3 * Math.sin(time * 1.2 + 2 * i));
      g.fillStyle = '#fff';
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      if (i % 9 === 0) {
        g.fillRect(x - 1, y - r * 5, 2, r * 10);
        g.fillRect(x - r * 5, y - 1, r * 10, 2);
      }
    }
  }
  // Sun and moon follow opposite arcs, with the horizon behind the maze.
  for (const moon of [true, false]) {
    const theta = (phase + (moon ? 0.5 : 0)) * 2 * Math.PI;
    const high = Math.cos(theta);
    const opacity = smooth((high + 0.29) / 0.52);
    if (!opacity) continue;
    const x = half * (0.61 + 0.13 * Math.sin(theta)),
      y = -Math.min(top * 0.74, 380) + 147 * (1 - high);
    g.save();
    g.translate(x, y);
    g.scale(1, a / d);
    g.globalAlpha = opacity;
    g.fillStyle = moon ? '#fff3ba' : '#ffae26';
    g.beginPath();
    g.arc(0, 0, 51, 0, Math.PI * 2);
    g.fill();
    if (moon) {
      g.fillStyle = light.sky;
      g.beginPath();
      g.arc(21, -15, 47, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = '#ff7c10';
      g.beginPath();
      g.arc(0, 0, 51, 0, Math.PI);
      g.fill();
      g.fillStyle = light.sky;
      for (let k = 0; k < 4; k++) g.fillRect(-52, 5 + k * 12, 104, 2 + k);
    }
    g.restore();
  }
  g.restore();
}
