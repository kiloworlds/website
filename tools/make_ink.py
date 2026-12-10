"""Draws the poster's hand-made pieces once, as files, so the page does not fake them with filters.

  brush-1..4.webp   dry brush strokes, as alpha masks (the page supplies the ink colour)
  tear-a..d.svg     torn paper edges, 1600px tiles that repeat sideways
  edge-l/r.svg      the torn left and right sides of the hero artwork
  ring.webp         the loop painted round the hero's red line, also a mask (prints its curve for the page)

Usage: python tools/make_ink.py            writes into public/assets/img
       python tools/make_ink.py <dir>      also writes preview PNGs into <dir>
"""
import pathlib, sys
import numpy as np
from PIL import Image

out = pathlib.Path(__file__).resolve().parent.parent / 'public/assets/img'
preview = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
smooth = lambda t: t * t * (3 - 2 * t)
step = lambda a, b, x: smooth(np.clip((x - a) / (b - a), 0, 1))


def noise1(n, cells, rng):
    p = rng.random(cells + 2)
    x = np.linspace(0, cells, n, endpoint=False)
    i = x.astype(int); f = smooth(x - i)
    return p[i] * (1 - f) + p[i + 1] * f


def noise2(h, w, cy, cx, rng):
    g = rng.random((cy + 2, cx + 2))
    y = np.linspace(0, cy, h, endpoint=False); x = np.linspace(0, cx, w, endpoint=False)
    yi = y.astype(int); xi = x.astype(int)
    fy = smooth(y - yi)[:, None]; fx = smooth(x - xi)[None, :]
    a, b, c, d = g[yi][:, xi], g[yi][:, xi + 1], g[yi + 1][:, xi], g[yi + 1][:, xi + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def brush(seed, w=1600, h=440, body=.56, bow=.10, dry=1.0):
    """One stroke, left to right: a loaded start, a solid body, then the bristles run dry and split."""
    rng = np.random.default_rng(seed)
    W, H = w * 2, h * 2
    u = np.linspace(0, 1, W)[None, :]
    v = np.linspace(-1, 1, H)[:, None] - bow * (4 * (u - .5) ** 2 - .4)
    # each bristle (a row) has its own start and its own end; clumps of bristles share them
    clump = lambda c: noise1(H, c, rng)[:, None]
    # the stroke's outline: wide where the brush lands, narrowing as it lifts
    half = (.82 - .22 * u ** 1.5) * (.62 + .38 * step(0, .06, u)) + .05 * (noise1(W, 6, rng)[None, :] - .5)
    edge = np.abs(v) / half
    start = .02 + .05 * clump(5) + .014 * clump(26) + .05 * edge ** 3
    end = body + (1 - body) * (.30 + 1.0 * (.58 * clump(5) + .30 * clump(15) + .12 * clump(48)))
    # ink load: long thin streaks that run with the stroke
    streak = .40 * noise2(H, W, 46, 4, rng) + .36 * noise2(H, W, 150, 7, rng) + .24 * noise2(H, W, 420, 16, rng)
    # how much load a spot needs to print: none in the body, more and more as a bristle runs dry,
    # more at the outline and where the brush first touched, and along a few scratches
    t = np.clip((u - (body - .30)) / (end - (body - .30)), 0, 2)
    need = -.30 + dry * 1.22 * t ** 1.5
    need += 1.05 * edge ** 6 + .62 * step(.05, 0, u - start)
    need += .78 * step(.80, .90, clump(110)) * step(.35, .75, noise2(H, W, 9, 5, rng))
    ink = np.clip((streak - need) * 16, 0, 1)
    ink *= np.clip((u - start) * 300 + 1, 0, 1) * np.clip((1 - edge) * 40, 0, 1)
    a = Image.fromarray((ink * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)
    return Image.merge('RGBA', [Image.new('L', (w, h), 255)] * 3 + [a])


def profile(n, rng, big, small):
    """A torn edge: mostly small ragged steps, now and then a bite, over slow swells. Ends where it began."""
    xs = [0]
    while xs[-1] < n - 12:
        xs.append(xs[-1] + int(rng.choice([2, 3, 3, 4, 4, 5, 6, 7, 9, 12])))
    xs = np.array(xs, float)
    y = np.zeros(len(xs))
    for k in (2, 3, 5, 7, 11, 17, 26):
        y += big / k ** .62 * np.sin(2 * np.pi * (k * xs / n + rng.random()))
    y += rng.normal(0, small, len(xs))
    bite = rng.random(len(xs)) < .07
    y[bite] += rng.normal(0, small * 3.6, bite.sum())
    return xs, y


def tear(seed, w=1600, h=48, mid=21, big=7.4, small=1.3):
    rng = np.random.default_rng(seed)
    xs, y = profile(w, rng, big, small)
    y = np.clip(mid + y, 2, h - 8)
    pts = ' '.join(f'{x:.0f},{v:.1f}' for x, v in zip(xs, y))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" preserveAspectRatio="none">'
            f'<path d="M0,{h} L{pts} {w},{y[0]:.1f} {w},{h}Z"/></svg>\n')


def edge(seed, right, w=64, h=1600):
    rng = np.random.default_rng(seed)
    ys, x = profile(h, rng, 12.5, 1.6)
    x = np.clip(30 + x, 2, w - 5)
    if right: x = w - x
    far = 0 if right else w
    pts = ' '.join(f'{v:.1f},{y:.0f}' for y, v in zip(ys, x))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" preserveAspectRatio="none">'
            f'<path d="M{far},0 L{pts} {x[0]:.1f},{h} {far},{h}Z"/></svg>\n')


# the loop painted round the last words of the hero's red line, in the hero's units (1000 across = the
# poster's width): a start point, then cubic curves, three points each. It starts at the top right, goes down and round
# under the line, up through the gap before those words, and comes back over the top, so the dry end of the stroke is the part
# that crosses the cream letters. The page draws it on along the same curve. It was fitted to the old headline's "IT SHIPS"; site.css now narrows
# it about its middle to ring "LAB". If the headline changes again, refit these points or that transform.
RING = [(926, 268), (930, 282), (938, 308), (946, 328), (968, 382), (958, 468), (892, 484), (816, 500), (720, 512), (620, 528),
        (560, 540), (470, 548), (450, 492), (436, 452), (452, 312), (512, 294), (587, 272), (800, 252), (922, 254),
        (939, 255), (956, 252), (970, 246)]
RING_D = 'M{} {}'.format(*RING[0]) + ''.join(' C' + ' '.join(f'{x} {y}' for x, y in RING[i:i + 3]) for i in range(1, len(RING), 3))


def ring(seed=9, w=2400, units=(1000, 620), width=10.5):
    """One pass of a small round brush along the loop: it lands loaded, runs drier as it goes,
    slows and spreads in the turns, and lifts off in a split tail."""
    rng = np.random.default_rng(seed)
    k = w * 2 / units[0]                                    # render pixels per unit, at twice the final size
    W, H = w * 2, round(w * 2 * units[1] / units[0])
    p = np.array(RING, float) * k
    t = np.linspace(0, 1, 500, endpoint=False)[:, None]
    c = np.vstack([(1 - t) ** 3 * p[i] + 3 * (1 - t) ** 2 * t * p[i + 1] + 3 * (1 - t) * t * t * p[i + 2] + t ** 3 * p[i + 3]
                   for i in range(0, len(p) - 1, 3)] + [p[-1:]])
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    L = d[-1]; S = int(L / .5)
    s = np.linspace(0, L, S); u = s / L
    x, y = np.interp(s, d, c[:, 0]), np.interp(s, d, c[:, 1])

    def frame(x, y):
        tx, ty = np.gradient(x), np.gradient(y)
        n = np.hypot(tx, ty)
        return tx / n, ty / n
    tx, ty = frame(x, y)
    wob = ((noise1(S, 7, rng) - .5) * 5.0 + (noise1(S, 30, rng) - .5) * 1.3) * k * step(0, .04, u) * step(1, .96, u)
    x, y = x - ty * wob, y + tx * wob                       # a hand does not follow a curve exactly
    tx, ty = frame(x, y)
    # where the hand turns it slows: the brush spreads and leaves more ink
    bend = np.abs(np.gradient(np.unwrap(np.arctan2(ty, tx))))
    box = np.ones(S // 28) / (S // 28)
    turn = np.convolve(np.pad(bend, len(box), mode='edge'), box, 'same')[len(box):-len(box)]
    turn = np.clip(turn / turn.max(), 0, 1)
    half = width / 2 * k * (.74 + .46 * turn + .52 * (noise1(S, 11, rng) - .5) + .16 * (noise1(S, 80, rng) - .5))
    half *= (.55 + .45 * step(0, .008, u)) * (1 + .30 * step(0, .008, u) * step(.06, .02, u)) * (1 - .12 * step(.60, 1, u))
    V = int(half.max() * 2 / .5) + 2
    v = np.linspace(-1, 1, V)[:, None]
    clump = lambda cells: noise1(V, cells, rng)[:, None]
    along = lambda widths: max(2, int(L / (half.mean() * widths)))
    streak = .40 * noise2(V, S, 5, along(16), rng) + .36 * noise2(V, S, 15, along(8), rng) + .24 * noise2(V, S, 40, along(3), rng)
    start = .002 + .004 * clump(3)
    end = 1 - .02 * (1 - (.6 * clump(4) + .4 * clump(11)))
    lift = np.clip((u - .965) / (end - .965), 0, 2)
    need = .10 + .42 * u ** 1.1 + .6 * lift ** 1.5 - .16 * turn - .2 * step(.08, 0, u)
    need = need + .12 * step(.50, .80, noise1(S, 9, rng)) * step(.18, .45, u)     # dry skips on the fast runs
    need = need + .40 * np.abs(v) ** 8
    ink = np.clip((streak - need) * 16, 0, 1) * np.clip((u - start) * L / 3 + 1, 0, 1)
    px = np.rint(x - ty * v * half).astype(int); py = np.rint(y + tx * v * half).astype(int)
    ok = (px >= 0) & (px < W) & (py >= 0) & (py < H)
    a = np.zeros((H, W), np.float32)
    np.maximum.at(a, (py[ok], px[ok]), ink[ok].astype(np.float32))
    a = Image.fromarray((a * 255).astype(np.uint8)).resize((w, H // 2), Image.LANCZOS)
    return Image.merge('RGBA', [Image.new('L', a.size, 255)] * 3 + [a])


BRUSHES = {1: dict(seed=41, body=.58, bow=.10), 2: dict(seed=7, body=.50, bow=-.07, h=380),
           3: dict(seed=23, body=.64, bow=.05, h=500, dry=.9), 4: dict(seed=58, body=.46, bow=-.12, h=340, dry=1.1)}
for n, kw in BRUSHES.items():
    im = brush(**kw)
    im.save(out / f'brush-{n}.webp', quality=82, method=6, alpha_quality=88)
    if preview:
        bg = Image.new('RGBA', im.size, (14, 13, 12, 255))
        bg.alpha_composite(Image.merge('RGBA', [Image.new('L', im.size, c) for c in (217, 36, 31)] + [im.getchannel('A')]))
        bg.convert('RGB').save(preview / f'brush-{n}.png')
im = ring()
im.save(out / 'ring.webp', quality=84, method=6, alpha_quality=92)
if preview:
    bg = Image.new('RGBA', im.size, (234, 211, 181, 255)); bg.paste((14, 13, 12, 255), (0, im.height // 2, im.width, im.height))
    bg.alpha_composite(Image.merge('RGBA', [Image.new('L', im.size, c) for c in (217, 36, 31)] + [im.getchannel('A')]))
    bg.convert('RGB').save(preview / 'ring.png')
    bg.convert('RGB').crop((900, 560, 1800, 1360)).save(preview / 'ring-left.png')
    bg.convert('RGB').crop((1500, 480, 2400, 1280)).save(preview / 'ring-right.png')
for name, seed in dict(a=3, b=19, c=44, d=71).items():
    (out / f'tear-{name}.svg').write_text(tear(seed), encoding='utf-8', newline='\n')
(out / 'edge-l.svg').write_text(edge(5, False), encoding='utf-8', newline='\n')
(out / 'edge-r.svg').write_text(edge(12, True), encoding='utf-8', newline='\n')
print('ring curve:', RING_D)
print('wrote', ', '.join(sorted(p.name for p in out.glob('brush-*.webp'))), 'and', ', '.join(sorted(p.name for p in list(out.glob('tear-*.svg')) + list(out.glob('edge-*.svg')))))
