// All dimensions are in the same isometric coordinates as the maze.
type Poly = (color: string, ...points: number[]) => void;
type Block = (
  x: number,
  y: number,
  w: number,
  h: number,
  top: string,
  left: string,
  right: string,
) => void;

export function scenery(
  g: CanvasRenderingContext2D,
  time: number,
  poly: Poly,
  block: Block,
  light: import('./daylight').Light,
) {
  const { sin, cos, PI } = Math;
  function line(x: number, y: number, u: number, v: number, stroke: string, width = 2) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.stroke();
  }
  function tree(x: number, y: number, s: number, autumn = false) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    line(0, 0, 0, -22, '#131e84', 4);
    const light = autumn ? '#ff7f11' : '#2455fb',
      dark = autumn ? '#f04306' : '#1025a7';
    for (let i = 0; i < 3; i++) {
      const w = 17 - i * 3,
        h = -12 - i * 16;
      poly(light, -w, h, 0, h + 7, 0, h - 31);
      poly(dark, w, h, 0, h + 7, 0, h - 31);
    }
    g.restore();
  }
  function waterfall(x: number, y: number, s: number, flip = 1) {
    g.save();
    g.translate(x, y);
    g.scale(flip * s, s);
    const colors = [
      '#1983ff',
      '#a0ebff',
      '#51c7ff',
      '#2499ff',
      '#62deff',
      '#b6f7ff',
      '#fff',
      '#88ecff',
      '#2eb1ff',
      '#e1fcff',
    ];
    for (let i = 0; i < 10; i++) {
      const d = i * 3.2,
        h = 140 + sin(time * 3 + i * 15) * 13 + cos(i * 6.8) * 17,
        top = (d * 11) / 23;
      g.fillStyle = colors[i];
      g.fillRect(d, top, 3.4, h);
      g.fillStyle = '#fbffff';
      g.fillRect(d, top + ((time * 95 + i * 83) % 115), 1.6, 15);
      const splash = (i * 47 + time * 86) % 46;
      g.fillStyle = colors[i];
      g.fillRect(d, h + top + splash + 7, 3, 4 + (i % 4));
    }
    g.restore();
  }
  function cloud(x: number, y: number, scale: number) {
    g.save();
    g.translate(x + sin(time * 0.115 + x) * 31, y);
    g.scale(scale, scale);
    for (const [a, b, w] of [
      [-54, 2, 2.2],
      [-4, -4, 2.3],
      [49, 2, 1.5],
      [-74, -9, 1.5],
      [-27, -22, 2.35],
      [4, -31, 1.5],
      [67, 4, 0.8],
      [106, 1, 0.5],
    ]) {
      block(a, b, w, w * 10, light.cloud[0], light.cloud[1], light.cloud[2]);
    }
    g.restore();
  }
  function flock(x: number, y: number, s: number) {
    g.save();
    g.translate(x + 24 * sin(time * 0.32 + x), y + 6 * sin(time * 0.8));
    g.scale(s, s);
    for (const [a, b, w] of [
      [0, 0, 1],
      [32, -22, 0.72],
      [63, -6, 0.6],
      [-32, 17, 0.51],
    ]) {
      const lift = sin(time * 4 + a) * 9 * w;
      poly(
        light.birds,
        a,
        b,
        a - 15 * w,
        b - 4 * w + lift,
        a - 4 * w,
        b - 4 * w,
        a,
        b - 2 * w,
        a + 6 * w,
        b - 6 * w,
        a + 15 * w,
        b - 7 * w + lift,
        a + 3 * w,
        b,
      );
    }
    g.restore();
  }
  function beacon(x: number, y: number, scale: number) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    for (let i = 0; i < 5; i++)
      block(
        0,
        -i * 15,
        0.93 - i * 0.069,
        15,
        i === 4 ? '#f9fdff' : '#ff6800',
        i % 2 ? '#ff6800' : '#fcffff',
        i % 2 ? '#e23b00' : '#a6c6ff',
      );
    block(0, -75, 0.82, 5, '#406fff', '#2d50e2', '#1026a8');
    block(0, -80, 0.48, 15, '#fff', '#ffcf4a', '#ff7800');
    poly('#264bfa', -17, -96, 0, -118, 0, -88);
    poly('#0a2196', 17, -96, 0, -118, 0, -88);
    line(0, -117, 0, -128, '#122394');
    if (light.night) {
      g.globalAlpha = light.night;
      const glow = g.createRadialGradient(0, -87, 2, 0, -87, 58);
      glow.addColorStop(0, '#fffac7');
      glow.addColorStop(0.22, '#ffbf49b0');
      glow.addColorStop(1, '#ffaf3100');
      g.fillStyle = glow;
      g.fillRect(-58, -145, 116, 116);
    }
    g.restore();
  }
  return { cloud, flock, tree, waterfall, beacon, line };
}
