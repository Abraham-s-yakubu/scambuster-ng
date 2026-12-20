"""Generates the PWA icons in public/icons (requires Pillow: pip install pillow).

Run from the repository root:  python3 scripts/generate-icons.py
The artwork matches the in-app logo: acid-lime tile, ink border, shield with a tick.
"""
from PIL import Image, ImageDraw

ACID = (204, 255, 0, 255)
INK = (17, 17, 17, 255)
SS = 4  # supersampling factor for smooth edges


def shield_points(cx, cy, w, h):
    # Same silhouette as the favicon, scaled to a w x h box centred on (cx, cy)
    pts = [(0.5, 0.0), (1.0, 0.18), (1.0, 0.52), (0.5, 1.0), (0.0, 0.52), (0.0, 0.18)]
    return [(cx - w / 2 + x * w, cy - h / 2 + y * h) for x, y in pts]


def make(size, border, scale, path):
    s = size * SS
    img = Image.new('RGBA', (s, s), ACID)
    d = ImageDraw.Draw(img)
    if border:
        b = int(s * 0.04)
        d.rectangle([b // 2, b // 2, s - 1 - b // 2, s - 1 - b // 2], outline=INK, width=b)
    w = s * scale
    h = w * 1.12
    cx, cy = s / 2, s / 2
    line = max(2, int(s * 0.05))
    pts = shield_points(cx, cy, w, h)
    d.line(pts + [pts[0]], fill=INK, width=line, joint='curve')
    for x, y in pts:  # round the corners
        d.ellipse([x - line / 2, y - line / 2, x + line / 2, y + line / 2], fill=INK)
    tick = [(cx - w * 0.22, cy + h * 0.02), (cx - w * 0.05, cy + h * 0.2), (cx + w * 0.26, cy - h * 0.14)]
    d.line(tick, fill=INK, width=line, joint='curve')
    for x, y in tick:
        d.ellipse([x - line / 2, y - line / 2, x + line / 2, y + line / 2], fill=INK)
    img.resize((size, size), Image.LANCZOS).save(path, optimize=True)


make(192, True, 0.56, 'public/icons/icon-192.png')
make(512, True, 0.56, 'public/icons/icon-512.png')
make(180, False, 0.56, 'public/icons/apple-touch-icon.png')
# Maskable: content inside the central 80% "safe zone", full-bleed background
make(512, False, 0.40, 'public/icons/icon-maskable-512.png')
print('icons written')
