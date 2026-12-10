"""Puts the logo's globe on the headphone cup in the hero art, where the old mark was.

  python tools/stamp_mark.py

Run it after tools/make_mark.py, and again after tools/cut_art.py re-cuts the art:
it rubs out the old mark's cream ink on the cup and stamps the globe from
public/assets/img/mark.webp in the art's own cream. Coordinates are in the 2244px
image and halved for the 1122px one.
"""
import pathlib
import numpy as np
from PIL import Image

here = pathlib.Path(__file__).resolve().parent.parent
img = here / 'public/assets/img'
CREAM = (238, 213, 182)               # the old mark's ink, sampled from the art
OLD = (1052, 833, 1223, 1052)         # the old mark, with a few pixels to spare
CENTRE = (1131, 942)                  # middle of the cup's dark disc
SIZE = (212, 236)                     # the disc reads about 1.12 times taller than wide, so the globe does too

mark = Image.open(img / 'mark.webp').getchannel('A')

for name, z in (('hero-art-2244.webp', 1), ('hero-art-1122.webp', .5)):
    art = Image.open(img / name).convert('RGBA')
    px = np.asarray(art).copy()
    x0, y0, x1, y1 = (round(v * z) for v in OLD)
    box = px[y0:y1, x0:x1]
    box[box[..., :3].mean(-1) > 100, 3] = 0       # the cup behind the mark is clear, so clear its ink
    art = Image.fromarray(px)
    w, h = (round(v * z) for v in SIZE)
    a = mark.resize((w, h), Image.LANCZOS)
    stamp = Image.new('RGBA', (w, h), CREAM)
    stamp.putalpha(a)
    art.alpha_composite(stamp, (round(CENTRE[0] * z - w / 2), round(CENTRE[1] * z - h / 2)))
    art.save(img / name, quality=80, method=6, alpha_quality=90)    # as tools/cut_art.py saves it
    print('stamped', name)
