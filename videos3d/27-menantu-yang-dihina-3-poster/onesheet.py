"""IG story poster, Menantu Yang Dihina Episod 3: a cinema one-sheet. Keyed cast layers (shots 0-3: Arif huge under his umbrella with
the 51% share transfer on his phone, Mak arms folded, Izzah sad, Izzuddin soaked) over the rain plate (shot 4: a phone face up on the wet
road, Izzah's midnight message glowing at the foot of the poster), a cold-blue grade with a crimson rim, rain streaks, a metallic Cinzel title, Cormorant tagline, Bebas date strip, Oswald billing block.
Fonts: Cinzel, Cormorant Garamond, Bebas Neue, Oswald (all SIL Open Font License, in fonts/). IG safe zone: text sits in y 250..1600.
usage: python3 onesheet.py <stills dir> <out base> "<date line>" ["<ribbon>"] """
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase, DATE = sys.argv[1], sys.argv[2], sys.argv[3]; RIB = sys.argv[4] if len(sys.argv) > 4 else 'EPISOD 3'
W, H = 1080, 1920
def load(i): return np.asarray(Image.open(f'{S}/shot{i:03d}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
def key(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; d = g - np.maximum(r, b); al = 1 - np.clip((d - .12) / .3, 0, 1)
    a = a.copy(); a[..., 1] = np.minimum(g, np.maximum(r, b) * 1.04)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    return np.dstack([a, al])
def place(dst, lay, sc, dx, dy, fade=None, gain=1.):
    im = Image.fromarray((np.clip(lay, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((int(W * sc), int(H * sc)), Image.LANCZOS)
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(im, (int(dx), int(dy)), im); c = np.asarray(C).astype(np.float32) / 255
    al = c[..., 3:] * (fade[..., None] if fade is not None else 1); return dst * (1 - al) + c[..., :3] * gain * al
def grade(a, sat=1.):   # cold blue-teal shadows (the rain), warm highlights (skin, the porch light)
    l = (a @ np.array([.3, .59, .11]))[..., None]; a = l + (a - l) * sat; sh = (1 - l) ** 2; hi = l ** 2
    return np.clip(a + sh * np.array([-.03, .005, .055]) + hi * np.array([.06, .025, -.04]), 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ramp = lambda y0, y1: np.clip((yy - y0) / (y1 - y0), 0, 1)
G = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
# ---- plate: the phone on the table, pushed down so the alert glows at the foot of the poster; dark above, one pool of light on it
pl = load(4); sh = 600; plate = np.zeros_like(pl); plate[sh:] = pl[:H - sh]
plate = grade(plate, .75) * np.array([.85, .92, 1.05]); plate = np.asarray(Image.fromarray((plate * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32) / 255
plate *= (.05 + .95 * ramp(1300, 1650) ** 1.4)[..., None]; plate *= (.25 + .75 * G(580, 1760, 360, 260))[..., None]
plate = np.clip(plate * (1 + 1.1 * G(570, 1730, 300, 150))[..., None], 0, 1)   # the alert glows
A = plate + np.array([.05, .08, .14]) * (G(540, 700, 700, 700) * .55)[..., None] + np.array([.13, .02, .03]) * (G(540, 900, 520, 420) * .4)[..., None]   # a cold rain haze, crimson behind the cast
AR0, MK, IZ, ZD = key(load(0)), key(load(1)), key(load(2)), key(load(3))
# ---- Arif: huge, the gold key on one side of his face, the other in shadow; he dissolves into the dark at the collar
AR0[..., :3] = grade(AR0[..., :3], .8) * np.array([1.0, .9, .82]); AR0[..., :3] *= (1 - .62 * np.clip((xx - 560) / 420, 0, 1) ** 1.2 * ramp(700, 900))[..., None]
al = Image.fromarray((AR0[..., 3] * 255).astype(np.uint8)); er = np.asarray(al.filter(ImageFilter.MinFilter(25)).filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255
rim = np.clip(AR0[..., 3] - er, 0, 1) * (1 - ramp(900, 1400)) * ramp(700, 780)   # no rim on the umbrella; AR0[..., :3] = 1 - (1 - AR0[..., :3]) * (1 - rim[..., None] * np.array([.75, .32, .18]))   # a crimson rim on his hair and jaw
A = A + np.array([.10, .15, .24]) * (G(560, 400, 520, 190) * .9)[..., None]   # a cold glow in the rain behind the umbrella, so its canopy reads as a solid silhouette
A = place(A, AR0, .75, 215, 30, 1 - ramp(890, 1050) ** 1.1, .95)
UMB = place(np.zeros((H, W, 3), np.float32), np.dstack([np.ones((H, W, 3), np.float32), AR0[..., 3]]), .75, 215, 30)[..., 0] * (1 - ramp(560, 680))   # Arif's umbrella: the rain stops at its canopy
# ---- Mak on the left, arms folded; me on the right, staring; Izzah between them, eyes down
MK[..., :3] = grade(MK[..., :3], .85) * .86; A = place(A, MK, .52, -95, 690, 1 - ramp(1130, 1260))
ZD[..., :3] = grade(ZD[..., :3], .85) * .86; A = place(A, ZD, .52, 585, 690, 1 - ramp(1130, 1260))
IZ[..., :3] = grade(IZ[..., :3], .85) * .9; A = place(A, IZ, .44, 302, 770, 1 - ramp(1120, 1240))
# ---- the rain: thin bright streaks over everything, softer over the faces
rb = np.random.default_rng(11); rain = np.zeros((H, W), np.float32)
for _ in range(1000):
    cx, cy, ln, a = rb.uniform(-80, W + 80), rb.uniform(-100, H), rb.uniform(30, 130), rb.uniform(.08, .35)
    n = int(ln); ts = np.linspace(0, 1, n); px = (cx + ts * ln * .12).astype(int); py = (cy + ts * ln).astype(int); ok = (px >= 0) & (px < W) & (py >= 0) & (py < H)
    rain[py[ok], px[ok]] += a * np.sin(np.pi * ts[ok])
rain = np.asarray(Image.fromarray((np.clip(rain, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 255 * 1.6
A = 1 - (1 - A) * (1 - (rain * (1 - .9 * UMB) * (1 - .55 * G(540, 760, 420, 260)) * (1 - .5 * G(560, 1000, 520, 160)))[..., None] * np.array([.8, .88, 1.0]))
# ---- a little gold dust in the light, sharp near, soft far
dust = np.zeros((H, W), np.float32)
for _ in range(140):
    cx, cy = rb.uniform(0, W), rb.uniform(250, 1900); r = rb.choice([1.2, 1.8, 2.6, 4, 7, 11], p=[.35, .25, .18, .1, .07, .05])
    x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(W, cx + r * 3)), int(max(0, cy - r * 3)), int(min(H, cy + r * 3))
    d = np.hypot(xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy); dust[y0:y1, x0:x1] += np.exp(-(d / r) ** 2) * rb.uniform(.15, .7) * (1.4 / max(r, 1.4)) ** .3
dust *= (.35 + .65 * G(540, 900, 600, 700)); A = 1 - (1 - A) * (1 - np.clip(dust, 0, 1)[..., None] * np.array([1, .78, .42]))
# ---- light: a top spot on Arif, haze, vignette, letterbox-dark top and bottom, grain
A = 1 - (1 - A) * (1 - (G(520, 470, 420, 300) * .12 * (1 - UMB))[..., None] * np.array([.75, .85, 1.0]))
A = grade(A, 1.05)
A = A * (1 - .72 * G(540, 1300, 900, 140))[..., None] * (1 - .55 * G(540, 1560, 700, 90))[..., None]        # dark bands behind the title block and the date
v = 1 - .7 * np.clip(np.hypot((xx - W / 2) / (W * .6), (yy - H * .48) / (H * .6)) ** 2.3, 0, 1); v = np.maximum(v, .9 * G(580, 1760, 300, 200)); A = A * v[..., None]   # the phone keeps its glow
A = A * (1 - .45 * (1 - ramp(100, 300))[..., None])
A = np.clip(A + np.random.default_rng(25).normal(0, .014, A.shape[:2])[..., None], 0, 1)
img = Image.fromarray((A * 255).astype(np.uint8)).convert('RGBA')
# ---------------- typography ----------------
F = 'fonts/'
def font(name, size, wght=None):
    f = ImageFont.truetype(F + name, size)
    if wght is not None: f.set_variation_by_axes([wght])
    return f
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0): tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
def metal(mask, y0, h, top, mid, bot, glint=.55):   # brushed gold: vertical gradient, a bright glint line, bevel light from above
    t = ((yy - y0) / h).clip(0, 1)[..., None]; col = np.where(t < .5, top + (mid - top) * (t / .5), mid + (bot - mid) * ((t - .5) / .5))
    col = col + glint * np.exp(-((yy - y0 - h * .46) / (h * .035)) ** 2)[..., None]
    m = np.asarray(mask).astype(np.float32) / 255; up = np.roll(m, 3, 0); bev = np.clip(m - up, 0, 1)[..., None]
    col = np.clip(col + bev * .45 - np.clip(np.roll(m, -3, 0) - m, 0, 1)[..., None] * 0, 0, 1)
    im = Image.fromarray((col * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(mask); return im
def stamp(img, mask, metal_im, glow_col=(255, 150, 60), glow=26, ga=.65):
    g = Image.new('RGBA', (W, H), glow_col + (0,)); g.putalpha(mask.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: int(v * ga))); img = Image.alpha_composite(img, g)
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.putalpha(mask.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * .95))); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(s), 7, 0)))
    e = Image.new('RGBA', (W, H), (40, 18, 4, 0)); e.putalpha(mask.filter(ImageFilter.MaxFilter(5))); img = Image.alpha_composite(img, e)
    return Image.alpha_composite(img, metal_im)
GOLD = (np.array([1., .93, .62]), np.array([.93, .68, .26]), np.array([.55, .3, .08]))
# top: the tagline in an elegant italic, a thin rule under it
ftg = font('CormorantGaramond-Italic.ttf', 46, 500)
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 262, 'Dihalau dalam hujan…', ftg, (0, 0, 0, 220))).filter(ImageFilter.GaussianBlur(5)))
img = Image.alpha_composite(img, layer(lambda d: (ctext(d, 258, 'Dihalau dalam hujan…', ftg, (240, 230, 214, 245)), ctext(d, 310, '51% syarikat aku… dirampas.', ftg, (240, 210, 150, 245)))))
# title: MENANTU (huge Cinzel Black, gold) / YANG DIHINA (Cinzel, tracked wide, between two gold rules)
fT = font('Cinzel.ttf', 150, 900); fS = font('Cinzel.ttf', 60, 700)
YT, YS = 1150, 1325; T1 = 'MENANTU'; x1 = (W - width(D, T1, fT, 4)) / 2
m1 = layer(lambda d: run(d, x1, YT, T1, fT, (255, 255, 255, 255), 4)).split()[3]
img = stamp(img, m1, metal(m1, YT + 30, 125, *GOLD))
T2 = 'YANG DIHINA'; x2 = (W - width(D, T2, fS, 22)) / 2; tw2 = width(D, T2, fS, 22)
m2 = layer(lambda d: run(d, x2, YS, T2, fS, (255, 255, 255, 255), 22)).split()[3]
img = stamp(img, m2, metal(m2, YS + 10, 52, np.array([.97, .95, .92]), np.array([.78, .76, .74]), np.array([.5, .48, .5]), .35), (200, 60, 50), 18, .5)
img = Image.alpha_composite(img, layer(lambda d: (d.line([(x2 - 130, YS + 34), (x2 - 30, YS + 34)], fill=(230, 180, 90, 230), width=2), d.line([(x2 + tw2 + 30, YS + 34), (x2 + tw2 + 130, YS + 34)], fill=(230, 180, 90, 230), width=2))))
# a lens flare across the title
fl = np.exp(-((yy - YT - 92) / 4) ** 2) * np.exp(-((xx - 700) / 460) ** 2) + .6 * np.exp(-(((yy - YT - 92) / 26) ** 2 + ((xx - 700) / 70) ** 2))
fa = np.dstack([fl * 1.0, fl * .72, fl * .4]).clip(0, 1); base = np.asarray(img.convert('RGB')).astype(np.float32) / 255
img = Image.fromarray(((1 - (1 - base) * (1 - fa)) * 255).astype(np.uint8)).convert('RGBA')
# SIRI TERBARU ribbon and the date (Bebas Neue)
fR = ImageFont.truetype(F + 'BebasNeue-Regular.ttf', 40); fD = ImageFont.truetype(F + 'BebasNeue-Regular.ttf', 88)
def ribbon(d):
    s = RIB; tw = width(d, s, fR, 9); bx0, bx1 = (W - tw) / 2 - 26, (W + tw) / 2 + 26
    d.rectangle([bx0, 1412, bx1, 1462], fill=(150, 22, 30, 240)); d.rectangle([bx0, 1412, bx1, 1462], outline=(235, 190, 100, 255), width=2)
    run(d, (W - tw) / 2, 1417, s, fR, (255, 238, 210, 255), 9)
img = Image.alpha_composite(img, layer(ribbon))
dmask = layer(lambda d: ctext(d, 1470, DATE, fD, (255, 255, 255, 255), 6)).split()[3]
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 1476, DATE, fD, (0, 0, 0, 230), 6)).filter(ImageFilter.GaussianBlur(7)))
img = Image.alpha_composite(img, Image.merge('RGBA', [Image.new('L', (W, H), 250), Image.new('L', (W, H), 244), Image.new('L', (W, H), 232), dmask]))
# billing block (Oswald, condensed): the credits strip of a film poster
fb = font('Oswald.ttf', 24, 500); fb2 = font('Oswald.ttf', 21, 300)
def bill(d):
    ctext(d, 1568, 'IZZUDDIN     IZZAH     ARIF     MAK MERTUA', fb, (226, 214, 196, 235), 6)
    ctext(d, 1602, 'SEBUAH SIRI DRAMA KELUARGA  ·  ANIMASI 3D  ·  EPISOD 3 DI TIKTOK', fb2, (170, 158, 146, 220), 2)
img = Image.alpha_composite(img, layer(bill))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
