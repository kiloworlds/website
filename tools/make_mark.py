"""Makes the logo mark and the favicons from the globe artwork.

  python tools/make_mark.py PATH/TO/globe.png

The artwork is cream ink on black. Its brightness becomes the mask's alpha, so the
site can fill the mark with any ink (site.css paints .logo-mark with currentColor).
Writes public/assets/img/mark.webp, public/favicon.png and public/apple-touch-icon.png.
"""
import pathlib, sys
import numpy as np
from PIL import Image

here = pathlib.Path(__file__).resolve().parent.parent
pub = here / 'public'
INK, CREAM = (0x0e, 0x0d, 0x0c), (0xea, 0xd3, 0xb5)    # --ink and --cream in site.css

lum = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(float)
alpha = np.clip((lum - 30) / (235 - 30), 0, 1)          # black ground to clear, cream to solid
ys, xs = np.where(alpha > .25)
cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
half = max(xs.max() - xs.min(), ys.max() - ys.min()) / 2 + 6
box = tuple(int(round(v)) for v in (cx - half, cy - half, cx + half, cy + half))
a = Image.fromarray((alpha * 255).astype(np.uint8)).crop(box)

def mark(size):
    """The mask at a size: white everywhere, the globe in the alpha."""
    m = a.resize((size, size), Image.LANCZOS)
    return Image.merge('RGBA', (*[Image.new('L', m.size, 255)] * 3, m))

mark(320).save(pub / 'assets/img/mark.webp', lossless=True, quality=100, method=6)

def icon(size, pad):
    """Cream globe on an ink square, so it reads on light and dark tabs alike."""
    inner = size - 2 * pad
    m = a.resize((inner, inner), Image.LANCZOS)
    tile = Image.new('RGB', (size, size), INK)
    tile.paste(Image.new('RGB', (inner, inner), CREAM), (pad, pad), m)
    return tile

icon(64, 5).save(pub / 'favicon.png', optimize=True)
icon(180, 22).save(pub / 'apple-touch-icon.png', optimize=True)
print('wrote mark.webp, favicon.png, apple-touch-icon.png; crop', box)
