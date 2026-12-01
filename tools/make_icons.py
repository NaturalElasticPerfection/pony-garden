"""Draws the simple placeholder app icons (www/icons). Run: python tools/make_icons.py"""
import math
from PIL import Image, ImageDraw

def icon(size):
    s = size / 512
    im = Image.new('RGB', (size, size), '#ffd6ec')
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, size, int(330 * s)], fill='#bfe6ff')
    for i, c in enumerate(['#ff8fab', '#ffb86b', '#fff07a', '#9be58f', '#8fd3ff', '#b79cff']):
        r = (300 - i * 26) * s
        d.arc([256 * s - r, 360 * s - r, 256 * s + r, 360 * s + r], 180, 360, fill=c, width=int(26 * s))
    d.ellipse([-80 * s, 300 * s, 600 * s, 700 * s], fill='#9be58f')
    d.line([256 * s, 430 * s, 256 * s, 250 * s], fill='#4fae6f', width=int(18 * s))
    d.ellipse([170 * s, 330 * s, 250 * s, 370 * s], fill='#72cc76')
    for k in range(6):
        a = k / 6 * math.tau
        cx, cy = 256 * s + math.cos(a) * 62 * s, 220 * s + math.sin(a) * 62 * s
        d.ellipse([cx - 46 * s, cy - 46 * s, cx + 46 * s, cy + 46 * s], fill='#ff8fbf', outline='#e0609a', width=max(1, int(4 * s)))
    d.ellipse([256 * s - 40 * s, 220 * s - 40 * s, 256 * s + 40 * s, 220 * s + 40 * s], fill='#ffe066', outline='#e0b400', width=max(1, int(4 * s)))
    return im

for n in (192, 512):
    icon(n).save(f'www/icons/icon-{n}.png')
