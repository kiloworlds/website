// A radio telescope on the far ridge, drawn behind the navigable cells.
export function station(
  g: CanvasRenderingContext2D,
  time: number,
  light: import('./daylight').Light,
  scale = 1,
) {
  g.save();
  g.translate(-65 * scale, -178 * scale);
  const { a, d } = g.getTransform();
  g.scale(Math.max(1, Math.min(d / a, 1.34)), 1);
  const navy = '#102b99',
    ice = light.snow,
    blue = light.pillar,
    sky = light.roof,
    hot = '#fa5b08';
  function shape(fill: string, ...xy: number[]) {
    g.beginPath();
    for (let i = 0; i < xy.length; i += 2) g.lineTo(xy[i], xy[i + 1]);
    g.fillStyle = fill;
    g.fill();
  }
  function line(a: number, b: number, c: number, d: number, w: number, color: string) {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  }
  for (const [x, y, h, r] of [
    [-172, 65, 84, 60],
    [150, 51, 103, 58],
    [71, 45, 131, 48],
    [0, 65, 163, 79],
    [-90, 20, 71, 48],
  ]) {
    const z = y - h;
    shape(blue, x - r, z - r / 2, x, z, x, y, x - r, y - r / 2);
    shape(navy, x + r, z - r / 2, x, z, x, y, x + r, y - r / 2);
    shape(ice, x - r, z - r / 2, x, z, x + r, z - r / 2, x, z - r);
    for (let j = 0; j < 3; j++) line(x - r, z - r / 2 + 10 + j * 9, x, z + 10 + j * 9, 5, sky);
    for (let j = 1; j < 6; j++)
      line(x + j * 7, z + 8 - j * 3.5, x + j * 7, z + 19 - j * 3.5, 3, hot);
  }
  line(152, -78, 152, -194, 3, navy);
  for (let i = 0; i < 5; i++) line(152, -115 - i * 14, 152, -122 - i * 14, 5, i % 2 ? hot : ice);
  line(137, -130, 168, -130, 4, blue);
  line(125, -98, 152, -165, 2, blue);
  line(179, -98, 152, -165, 2, blue);
  shape(hot, -35, -133, -5, -196, 11, -196, 18, -131);
  shape(navy, 18, -131, 11, -196, 40, -146);
  g.translate(0, -210);
  g.rotate(-0.51 + 0.13 * Math.sin(time * 0.55));
  g.beginPath();
  g.moveTo(-98, 0);
  g.bezierCurveTo(-80, 94, 74, 88, 98, 0);
  g.fillStyle = blue;
  g.fill();
  for (let i = -4; i < 5; i++) {
    g.beginPath();
    g.moveTo(i * 22, 0);
    g.quadraticCurveTo(i * 19, 46, i * 7, 65 - 1.2 * i * i);
    g.lineWidth = 3;
    g.strokeStyle = sky;
    g.stroke();
  }
  for (const [r, c] of [
    [99, navy],
    [96, ice],
    [79, sky],
    [71, ice],
  ] as const) {
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.32, 0, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
  }
  for (const x of [-75, 0, 75]) line(x, x === 0 ? 28 : -1, 0, -82, 3, navy);
  line(0, -79, 0, -95, 13, hot);
  g.restore();
}
