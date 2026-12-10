"""Cuts the hero artwork out of the poster reference.

Black becomes transparent (the page supplies the black), the baked-in headline,
paragraph and two paper labels are erased so the page can set them as live text.
Usage: python -I cut_art.py <reference.png> <out dir> <site-packages>
"""
import sys, site
site.addsitedir(sys.argv[3])
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src = Image.open(sys.argv[1]).convert('RGB')
out = sys.argv[2]
X0, Y0, X1, Y1 = 0, 528, 1122, 1402          # the stage: everything under the headline
Z = 2

# ---- what to erase, in reference pixels ----
keep = Image.new('L', src.size, 255)
d = ImageDraw.Draw(keep)
rng = np.random.default_rng(11)
# headline: everything above a ragged line that runs just under the letters
cut = [(0, 668), (230, 668), (400, 660), (500, 650), (600, 636), (700, 615), (800, 587), (900, 566), (1000, 550), (1122, 528)]
pts = []
for (xa, ya), (xb, yb) in zip(cut, cut[1:]):
    n = max(2, int((xb - xa) / 6))
    for i in range(n):
        t = i / n
        pts.append((xa + (xb - xa) * t, ya + (yb - ya) * t + rng.normal(0, 1.6)))
d.polygon([(0, 0)] + pts + [(1122, 528), (1122, 0)], fill=0)
# paragraph
d.rectangle([0, 600, 535, 812], fill=0)
# tag label
d.polygon([(0, 850), (55, 838), (128, 824), (246, 804), (254, 850), (262, 866), (326, 866), (334, 932), (314, 960), (256, 996),
           (196, 1010), (122, 1016), (62, 1030), (16, 1026), (0, 1020)], fill=0)
# contact label
d.polygon([(618, 1289), (700, 1283), (760, 1279), (910, 1273), (1000, 1278), (1108, 1289), (1112, 1336), (1102, 1362), (1012, 1374),
           (860, 1382), (710, 1375), (626, 1380), (612, 1346)], fill=0)
keep = keep.filter(ImageFilter.GaussianBlur(0.8))

def cutout(box, z):
    im = src.crop(box)
    k = keep.crop(box)
    if z != 1:
        im = im.resize((im.width * z, im.height * z), Image.LANCZOS)
        k = k.resize((k.width * z, k.height * z), Image.LANCZOS)
    p = np.asarray(im).astype(np.float32)
    m = p.max(axis=2)
    lo, hi = 46.0, 150.0
    a = np.clip((m - lo) / (hi - lo), 0, 1)
    a = a * a * (3 - 2 * a)
    a = np.maximum(a, np.where(m > lo, m / 255.0, 0))      # never darker than the source over black
    a *= np.asarray(k).astype(np.float32) / 255.0
    rgb = np.clip(p / np.maximum(a, 1e-3)[..., None], 0, 255)
    rgb[a < 0.004] = (228, 216, 190)
    return Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA')

big = cutout((X0, Y0, X1, Y1), Z)
big.save(f'{out}/hero-art-2244.webp', quality=80, method=6, alpha_quality=90)
small = big.resize((1122, 874), Image.LANCZOS)
small.save(f'{out}/hero-art-1122.webp', quality=80, method=6, alpha_quality=90)
# a check image over the page black
chk = Image.new('RGBA', small.size, (14, 13, 12, 255)); chk.alpha_composite(small); chk.convert('RGB').save(f'{out}/_check.png')
# palette samples
s = np.asarray(src).astype(int)
for name, (x, y, w) in {'cream(face)': (900, 880, 14), 'red(brush)': (1080, 620, 14), 'black': (300, 300, 14), 'paper label': (150, 960, 10), 'cream headline': (120, 330, 8)}.items():
    print(name, s[y:y + w, x:x + w].reshape(-1, 3).mean(0).round())
