"""Generates public/og-image.png (1200x630 share card). Requires Pillow.

Run from the repository root:  python3 scripts/generate-og-image.py
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
BRAND, DARK, PARCH, INK = (27, 122, 78), (14, 62, 41), (247, 245, 239), (18, 32, 26)
SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


img = Image.new('RGB', (W, H), PARCH)
d = ImageDraw.Draw(img)
d.rectangle([0, 0, 28, H], fill=BRAND)

# Logo tile with shield and tick
tx, ty, ts = 90, 86, 120
d.rounded_rectangle([tx, ty, tx + ts, ty + ts], radius=28, fill=BRAND)
cx, cy, w, h = tx + ts / 2, ty + ts / 2, ts * 0.56, ts * 0.63
pts = [(0.5, 0.0), (1.0, 0.18), (1.0, 0.52), (0.5, 1.0), (0.0, 0.52), (0.0, 0.18)]
pts = [(cx - w / 2 + x * w, cy - h / 2 + y * h) for x, y in pts]
d.line(pts + [pts[0]], fill='white', width=6, joint='curve')
d.line([(cx - w * 0.22, cy + h * 0.02), (cx - w * 0.05, cy + h * 0.2), (cx + w * 0.26, cy - h * 0.14)], fill='white', width=6, joint='curve')

d.text((240, 106), 'ScamBuster NG', font=font(SERIF, 54), fill=INK)
d.text((240, 176), 'Scam practice for Nigeria', font=font(SANS, 28), fill=BRAND)

d.text((90, 290), 'Can you spot the scam', font=font(SERIF, 76), fill=INK)
d.text((90, 384), 'before it spots you?', font=font(SERIF, 76), fill=INK)

d.text((90, 520), 'WhatsApp  ·  SMS  ·  Email  ·  Websites  ·  Calls', font=font(SANS, 30), fill=DARK)
d.text((90, 566), 'Free. Works offline. No sign-up.', font=font(SANS, 26), fill=(80, 96, 88))
img.save('public/og-image.png', optimize=True)
print('og-image written')
