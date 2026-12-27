"""Teaser poster "Dah ready ke belum?" for the new series Menantu Yang Dihina: one gold pelamin chair under a spotlight, the kitchen apron
over its back and a plastic plate of rice on the seat. Light beam, gold dust, cool-black grade; Anton headline, Playfair Display italic,
Montserrat for the series line and date (all SIL OFL, in fonts/). IG safe zone: text in y 250..1600.
usage: python3 teaser.py <stills dir> <out base> ["<date line>"]"""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase = sys.argv[1], sys.argv[2]; DATE = sys.argv[3] if len(sys.argv) > 3 else ""   # no date line until the launch is set
W, H = 1080, 1920
A = np.asarray(Image.open(f'{S}/shot000.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
G = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
# the beam: a soft cone from the top down onto the chair, a little dust caught in it
L = Image.new('L', (W, H), 0); ImageDraw.Draw(L).polygon([(470, -40), (640, -40), (980, 1340), (110, 1340)], fill=255)
beam = np.asarray(L.filter(ImageFilter.GaussianBlur(70))).astype(np.float32) / 255 * (.25 + .75 * np.clip(1 - yy / 1500, 0, 1)) * .17
A = 1 - (1 - A) * (1 - beam[..., None] * np.array([1, .92, .78]))
rb = np.random.default_rng(3); dust = np.zeros((H, W), np.float32)
for _ in range(500):
    cx, cy = rb.uniform(80, 1000), rb.uniform(0, 1340); r = rb.choice([1., 1.5, 2.2, 3.5, 6], p=[.4, .3, .17, .09, .04])
    x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(W, cx + r * 3)), int(max(0, cy - r * 3)), int(min(H, cy + r * 3))
    d = np.hypot(xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy); dust[y0:y1, x0:x1] += np.exp(-(d / r) ** 2) * rb.uniform(.2, .8)
A = 1 - (1 - A) * (1 - np.clip(dust * beam / .17 * .9, 0, 1)[..., None] * np.array([1, .9, .7]))
# grade: deep cool blacks, warm highlights; a faint red glow on the floor behind the rug; vignette; grain
l = (A @ np.array([.3, .59, .11]))[..., None]; A = np.clip(A + (1 - l) ** 3 * np.array([-.01, .0, .02]) + l ** 2 * np.array([.05, .02, -.03]), 0, 1)
A = 1 - (1 - A) * (1 - (G(540, 1330, 520, 90) * .12)[..., None] * np.array([1, .2, .15]))
v = 1 - .65 * np.clip(np.hypot((xx - W / 2) / (W * .62), (yy - H * .45) / (H * .6)) ** 2.4, 0, 1); A = A * v[..., None]
A = np.clip(A + np.random.default_rng(9).normal(0, .012, A.shape[:2])[..., None], 0, 1)
img = Image.fromarray((A * 255).astype(np.uint8)).convert('RGBA')
F = 'fonts/'
def font(n, s, w=None):
    f = ImageFont.truetype(F + n, s)
    if w is not None: f.set_variation_by_axes([w])
    return f
def layer(fn): Lr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(Lr)); return Lr
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0): tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
def shadowed(img, fn, blur=10, off=6, a=230):
    sh = layer(lambda d: fn(d, (0, 0, 0, a), off)).filter(ImageFilter.GaussianBlur(blur)); img = Image.alpha_composite(img, sh)
    return Image.alpha_composite(img, layer(lambda d: fn(d, None, 0)))
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
# headline: DAH READY? (Anton, white, the "?" in red), then "…ke belum?" (Playfair italic, gold) tucked under the right side
fA = ImageFont.truetype(F + 'Anton-Regular.ttf', 210); fP = font('PlayfairDisplay-Italic.ttf', 92, 700)
T = 'DAH READY'; tw = width(D, T + '?', fA, 6); X0 = (W - tw) / 2; Y0 = 238
def head(d, col, off):
    x = X0; run(d, x, Y0 + off, T, fA, col or (246, 244, 240, 255), 6); x += width(d, T, fA, 6) + 6; run(d, x, Y0 + off, '?', fA, col or (222, 40, 46, 255))
img = shadowed(img, head, 14, 8)
def sub(d, col, off): s = '…ke belum?'; sw = width(d, s, fP); d.text((X0 + tw - sw + 4, Y0 + 262 + off), s, font=fP, fill=col or (240, 196, 110, 255))
img = shadowed(img, sub, 10, 5)
# a thin gold rule left of the italic line
img = Image.alpha_composite(img, layer(lambda d: d.line([(X0 + 6, Y0 + 330), (X0 + tw - width(D, '…ke belum?', fP) - 30, Y0 + 330)], fill=(240, 196, 110, 200), width=3)))
# bottom: SIRI BARU / MENANTU YANG DIHINA / date (Montserrat)
fS = font('Montserrat.ttf', 26, 700); fT = font('Montserrat.ttf', 58, 800); fD = font('Montserrat.ttf', 34, 600)
def bottom(d, col, off):
    x, sw = ctext(d, 1408 + off, 'SIRI BARU', fS, col or (226, 52, 56, 255), 16)
    if col is None: d.line([(x - 120, 1424), (x - 26, 1424)], fill=(226, 52, 56, 220), width=2); d.line([(x + sw + 26, 1424), (x + sw + 120, 1424)], fill=(226, 52, 56, 220), width=2)
    ctext(d, 1446 + off, 'MENANTU YANG DIHINA', fT, col or (248, 246, 242, 255), 5)
    if DATE: ctext(d, 1528 + off, DATE, fD, col or (240, 196, 110, 255), 9)
img = shadowed(img, bottom, 9, 5)
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
