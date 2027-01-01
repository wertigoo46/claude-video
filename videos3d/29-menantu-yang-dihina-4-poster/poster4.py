"""IG story poster, Menantu Yang Dihina Episod 4 ("Kerusi Aku"): a corporate-noir one-sheet, deliberately unlike the Ep3 line-up.
One full 3D frame (shot 0: from Din's place down the long board table, Arif in the big chair, Mak at his shoulder, the blurred police report
on the table), a steel-teal grade with a crimson light behind the chair and light shafts through the tower windows; the title on top in
Bodoni Moda silver with a Great Vibes crimson script, a Cormorant tagline, a glass date bar in Bebas Neue, Oswald billing.
Fonts (SIL OFL, fonts/). IG safe zone: text sits in y 250..1600.   usage: python3 poster4.py <stills dir> <out base> "<date line>" """
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase, DATE = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1080, 1920
A = np.asarray(Image.open(f'{S}/shot000.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
SH = 120; A = np.concatenate([np.repeat(A[:1] * .6, SH, 0), A[:H - SH]], 0)   # the frame pushed down so the title sits clear above the chair
ramp = lambda y0, y1: np.clip((yy - y0) / (y1 - y0), 0, 1)
G = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
screen = lambda a, b: 1 - (1 - a) * (1 - np.clip(b, 0, 1))
blur = lambda m, r: np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
lum = lambda a: (a @ np.array([.3, .59, .11]))[..., None]
# ---- grade: the bright windows pulled down to a steel dusk, teal shadows, skin kept warm
l = lum(A); A = l + (A - l) * .95
A = A * (1 - .7 * (l ** 2.0) * (1 - ramp(1070, 1170))[..., None])                 # tame the window glare
A = np.clip((A - .5) * 1.18 + .5 - .03, 0, 1)                                           # more contrast
sh = (1 - lum(A)) ** 2; hi = lum(A) ** 2
A = np.clip(A + sh * np.array([-.045, .01, .04]) + hi * np.array([.05, .02, -.03]), 0, 1) * np.array([.86, .95, 1.02])
# ---- a crimson light behind the big chair, light shafts slanting through the windows
A = screen(A, (G(380, 860, 340, 280) * .34)[..., None] * np.array([1, .12, .14]) * (1 - ramp(1120, 1180))[..., None])
A = screen(A, (G(850, 820, 190, 260) * .12)[..., None] * np.array([1, .8, .62]))         # a soft warm key on Mak's face
shaft = np.zeros((H, W), np.float32)
for x0, w, a in ((120, 70, .16), (300, 40, .1), (760, 90, .14), (980, 50, .1)):
    shaft += a * np.exp(-((xx - (x0 + (yy - 0) * .32)) / w) ** 2) * (1 - ramp(200, 1500))
A = screen(A, blur(shaft, 18)[..., None] * np.array([.75, .9, 1.0]))
# ---- dust in the shafts
rb = np.random.default_rng(4); dust = np.zeros((H, W), np.float32)
for _ in range(160):
    cx, cy = rb.uniform(0, W), rb.uniform(200, 1300); r = rb.choice([1.1, 1.6, 2.4, 4, 7], p=[.4, .28, .18, .09, .05])
    if 250 < cx < 940 and 680 < cy < 1120 and r > 2: continue
    x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(W, cx + r * 3)), int(max(0, cy - r * 3)), int(min(H, cy + r * 3))
    dust[y0:y1, x0:x1] += np.exp(-((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2) / r ** 2) * rb.uniform(.2, .7) * (.5 if r > 5 else 1)
A = screen(A, dust[..., None] * np.array([.85, .92, 1.0]))
# ---- dark top for the title, dark foot for the tagline and the date, vignette, grain
A = A * (1 - .8 * (1 - ramp(120, 560)) ** 1.3)[..., None]
A = A * (1 - .75 * ramp(1200, 1420) ** 1.2)[..., None]
v = 1 - .55 * np.clip(np.hypot((xx - W / 2) / (W * .62), (yy - H * .46) / (H * .6)) ** 2.4, 0, 1); A = A * v[..., None]
A = np.clip(A + np.random.default_rng(9).normal(0, .013, A.shape[:2])[..., None], 0, 1)
img = Image.fromarray((A * 255).astype(np.uint8)).convert('RGBA')
# ---------------- typography ----------------
F = 'fonts/'
def font(name, size, axes=None):
    f = ImageFont.truetype(F + name, size)
    if axes: f.set_variation_by_axes(axes)
    return f
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0): tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
def metal(mask, y0, h, top, mid, bot, glint=.45):
    t = ((yy - y0) / h).clip(0, 1)[..., None]; col = np.where(t < .5, top + (mid - top) * (t / .5), mid + (bot - mid) * ((t - .5) / .5))
    col = col + glint * np.exp(-((yy - y0 - h * .45) / (h * .03)) ** 2)[..., None]
    m = np.asarray(mask).astype(np.float32) / 255; bev = np.clip(m - np.roll(m, 3, 0), 0, 1)[..., None]
    im = Image.fromarray((np.clip(col + bev * .5, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(mask); return im
def stamp(img, mask, metal_im, glow_col, glow=22, ga=.5, edge=(10, 12, 16)):
    g = Image.new('RGBA', (W, H), glow_col + (0,)); g.putalpha(mask.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: int(v * ga))); img = Image.alpha_composite(img, g)
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.putalpha(mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * .95))); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(s), 6, 0)))
    e = Image.new('RGBA', (W, H), edge + (0,)); e.putalpha(mask.filter(ImageFilter.MaxFilter(5))); img = Image.alpha_composite(img, e)
    return Image.alpha_composite(img, metal_im)
SILVER = (np.array([1., 1., 1.]), np.array([.8, .84, .88]), np.array([.42, .46, .52]))
RED = (np.array([1., .6, .55]), np.array([.86, .12, .14]), np.array([.42, .02, .05]))
# EPISOD 4: Oswald, tracked wide, crimson, between two thin rules
fe = font('Oswald.ttf', 40, [600])
def ep(d):
    x, tw = ctext(d, 262, 'EPISOD 4', fe, (236, 70, 70, 255), 16); y = 290
    for a, b in ((x - 150, x - 28), (x + tw + 28, x + tw + 150)): d.line([(a, y), (b, y)], fill=(236, 70, 70, 220), width=2)
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 266, 'EPISOD 4', fe, (0, 0, 0, 230), 16)).filter(ImageFilter.GaussianBlur(5))); img = Image.alpha_composite(img, layer(ep))
# MENANTU: Bodoni Moda Black, silver metal; Yang Dihina: Great Vibes script, a signature in rose-crimson metal
fM = font('BodoniModa.ttf', 150, [900, 11]); T1 = 'MENANTU'; x1 = (W - width(D, T1, fM, 2)) / 2; Y1 = 300
m1 = layer(lambda d: run(d, x1, Y1, T1, fM, (255, 255, 255, 255), 2)).split()[3]
img = stamp(img, m1, metal(m1, Y1 + 40, 150, *SILVER), (140, 180, 230), 26, .35)
fY = font('GreatVibes-Regular.ttf', 124); T2 = 'Yang Dihina'; x2 = (W - width(D, T2, fY, 2)) / 2; Y2 = 440
m2 = layer(lambda d: run(d, x2, Y2, T2, fY, (255, 255, 255, 255), 2)).split()[3]
img = stamp(img, m2, metal(m2, Y2 + 40, 100, np.array([1., .78, .74]), np.array([.9, .22, .24]), np.array([.55, .04, .08]), .35), (255, 60, 70), 22, .55, (24, 0, 4))
# tagline: Cormorant italic, two lines
ft = font('CormorantGaramond-Italic.ttf', 54, [600])
def tag(d, shadow=False):
    o, k = (4, (0, 0, 0, 240)) if shadow else (0, None)
    ctext(d, 1212 + o, 'Dia duduk di kerusi aku…', ft, k or (240, 236, 228, 255))
    ctext(d, 1272 + o, 'Aku pula… dalam laporan polis.', ft, k or (236, 120, 110, 255))
img = Image.alpha_composite(img, layer(lambda d: tag(d, True)).filter(ImageFilter.GaussianBlur(6))); img = Image.alpha_composite(img, layer(tag))
# the date on a dark glass bar between two crimson hairlines
fD = ImageFont.truetype(F + 'BebasNeue-Regular.ttf', 92)
def bar(d):
    d.rectangle([0, 1372, W, 1492], fill=(6, 8, 12, 170)); d.line([(0, 1372), (W, 1372)], fill=(200, 40, 44, 255), width=3); d.line([(0, 1492), (W, 1492)], fill=(200, 40, 44, 255), width=3)
img = Image.alpha_composite(img, layer(bar))
dm = layer(lambda d: ctext(d, 1384, DATE, fD, (255, 255, 255, 255), 6)).split()[3]
img = Image.alpha_composite(img, Image.merge('RGBA', [Image.new('L', (W, H), 250), Image.new('L', (W, H), 246), Image.new('L', (W, H), 238), dm]))
# billing: Oswald
fb = font('Oswald.ttf', 25, [500]); fb2 = font('Oswald.ttf', 21, [300])
def bill(d):
    ctext(d, 1520, 'IZZUDDIN    IZZAH    ARIF    MAK MERTUA    KAK IRA', fb, (220, 222, 228, 235), 6)
    ctext(d, 1556, 'SEBUAH SIRI DRAMA KELUARGA  ·  ANIMASI 3D  ·  EPISOD 4', fb2, (150, 156, 166, 220), 2)
img = Image.alpha_composite(img, layer(bill))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
