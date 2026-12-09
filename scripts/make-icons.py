# Draws the YAKKIT app icon (speech bubble with two sun-yellow chevrons on coral).
# Usage: python3 scripts/make-icons.py  -> writes assets/*.png and public/icons/*.png
import os
from PIL import Image, ImageDraw
CORAL, SUN, CREAM = (255, 79, 46), (255, 197, 61), (255, 246, 239)

def bubble(size, bg=True, pad=0.18):
    S = size * 4
    im = Image.new('RGBA', (S, S), CORAL + (255,) if bg else (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    p = S * pad; w = S - 2 * p
    x0, y0, x1, y1 = p, p + w * 0.08, S - p, p + w * 0.70
    d.rounded_rectangle([x0, y0, x1, y1], radius=w * 0.14, fill=CREAM if bg else CORAL)
    d.polygon([(x0 + w * 0.18, y1 - 2), (x0 + w * 0.42, y1 - 2), (x0 + w * 0.14, p + w * 0.92)], fill=CREAM if bg else CORAL)
    lw = int(w * 0.075); cy = (y0 + y1) / 2
    for cx in (S / 2 - w * 0.17, S / 2 + w * 0.17):
        pts = [(cx - w * 0.115, cy - w * 0.085), (cx, cy + w * 0.085), (cx + w * 0.115, cy - w * 0.085)]
        d.line(pts, fill=CORAL if bg else SUN, width=lw, joint='curve')
        for q in (pts[0], pts[2]): d.ellipse([q[0] - lw / 2, q[1] - lw / 2, q[0] + lw / 2, q[1] + lw / 2], fill=CORAL if bg else SUN)
    return im.resize((size, size), Image.LANCZOS)

os.makedirs('public/icons', exist_ok=True)
bubble(1024).save('assets/icon.png')
bubble(1024, bg=False, pad=0.28).save('assets/android-icon-foreground.png')
Image.new('RGBA', (1024, 1024), CORAL + (255,)).save('assets/android-icon-background.png')
bubble(48).save('assets/favicon.png')
for n in (192, 512): bubble(n).save(f'public/icons/icon-{n}.png')
bubble(512, pad=0.26).save('public/icons/maskable-512.png')
bubble(180).save('public/icons/apple-touch-icon.png')
print('ok')
