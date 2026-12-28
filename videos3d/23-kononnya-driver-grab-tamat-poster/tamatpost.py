"""IG story poster: thank you for watching Kononnya Driver Grab to the end, 100K views in all. A gala one-sheet: the whole cast smiling
(keyed layers, shots 0-4) over the AGM hall plate (shot 5), the solid 3D gold 100K (shot 6) blazing under them, gold confetti and light
rays, champagne-and-black grade. Fonts (SIL OFL, fonts/): Cinzel Decorative, Bodoni Moda, Great Vibes, Italiana.
IG safe zone: text in y 220..1650. The Season 2 call: Nak Season 2? Tekan like sekarang.  usage: python3 tamatpost.py <stills dir> <out base>"""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase = sys.argv[1], sys.argv[2]
W, H = 1080, 1920
def load(i): return np.asarray(Image.open(f'{S}/shot{i:03d}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
def key(a):   # green screen to straight RGBA, with despill
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; d = g - np.maximum(r, b); al = 1 - np.clip((d - .12) / .3, 0, 1)
    a = a.copy(); a[..., 1] = np.minimum(g, np.maximum(r, b) * 1.04)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    return np.dstack([a, al])
def place(dst, lay, sc, dx, dy, fade=None, gain=1.):
    im = Image.fromarray((np.clip(lay, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((int(W * sc), int(H * sc)), Image.LANCZOS)
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(im, (int(dx), int(dy)), im); c = np.asarray(C).astype(np.float32) / 255
    al = c[..., 3:] * (fade[..., None] if fade is not None else 1); return dst * (1 - al) + c[..., :3] * gain * al, al[..., 0]
def grade(a, sat=1.):   # champagne highlights, deep warm-black shadows
    l = (a @ np.array([.3, .59, .11]))[..., None]; a = l + (a - l) * sat; sh = (1 - l) ** 2; hi = l ** 2
    return np.clip(a + sh * np.array([.02, -.005, -.02]) + hi * np.array([.06, .035, -.03]), 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ramp = lambda y0, y1: np.clip((yy - y0) / (y1 - y0), 0, 1)
G = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
screen = lambda a, b: 1 - (1 - a) * (1 - np.clip(b, 0, 1))
# ---- plate: the AGM hall, dark and warm, the stage glow behind the cast
pl = load(5); plate = np.zeros_like(pl); sh = 260; plate[sh:] = pl[:H - sh]
plate = grade(plate, .55) * np.array([1.0, .82, .62]); plate = np.asarray(Image.fromarray((plate * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
A = plate * (.25 + .5 * ramp(500, 1100))[..., None]
A = screen(A, (G(540, 760, 620, 520) * .32)[..., None] * np.array([1, .62, .28]))   # the gold halo behind them
# ---- light rays from a spot above, fanning down over the cast
ang = np.arctan2(xx - 540, yy + 420); rays = (np.sin(ang * 19 + .6) * .5 + .5) ** 7 * np.exp(-((yy - 300) / 1000) ** 2) * .2
A = screen(A, rays[..., None] * np.array([1, .82, .55]))
# ---- the cast: back row Firdaus (left) and Tan Sri (right); front row Aina, Haziq in the middle, Rina
TS, FD, RN, AI, HZ = (key(load(i)) for i in range(5))
for L, g in ((TS, .82), (FD, .82), (RN, .9), (AI, .9), (HZ, 1.0)): L[..., :3] = grade(L[..., :3], .95) * g
A, _ = place(A, FD, .44, 140, 455, 1 - ramp(1000, 1120))
A, _ = place(A, TS, .44, 470, 440, 1 - ramp(1000, 1120))
A, _ = place(A, AI, .46, -75, 600, 1 - ramp(1110, 1230))
A, _ = place(A, RN, .46, 650, 610, 1 - ramp(1110, 1230))
A, _ = place(A, HZ, .52, 270, 585, 1 - ramp(1150, 1270))
# ---- dark stage under the title block, then the 3D gold 100K blazing out of it
A = A * (1 - .82 * G(540, 1400, 900, 260))[..., None] * (1 - .55 * ramp(1450, 1700)[..., None])
GL = key(load(6)); l6 = (GL[..., :3] @ np.array([.3, .59, .11]))[..., None]; GL[..., :3] = np.clip((l6 + (GL[..., :3] - l6) * 1.15) * .95, 0, 1)   # richer, deeper gold
gsc = .88; A, gal = place(A, GL, gsc, W * (1 - gsc) / 2, 1160 - 960 * gsc)
glow = np.asarray(Image.fromarray((gal * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(40))).astype(np.float32) / 255
A = screen(A, (glow * .42)[..., None] * np.array([1, .62, .2]) * (1 - gal[..., None]))
# star glints on the gold edges: four-point flares at a few bright rims
rb = np.random.default_rng(7); bright = (GL[..., :3] @ np.array([.3, .59, .11])) * gal
ys, xs = np.where(bright > np.quantile(bright[gal > .5], .995) if (gal > .5).any() else np.zeros_like(bright, bool))
star = np.zeros((H, W), np.float32)
for i in rb.choice(len(xs), size=min(7, len(xs)), replace=False):
    cx, cy, s = xs[i], ys[i], rb.uniform(.6, 1.2)
    star += s * (np.exp(-((yy - cy) / 1.6) ** 2) * np.exp(-np.abs(xx - cx) / 70) + np.exp(-((xx - cx) / 1.6) ** 2) * np.exp(-np.abs(yy - cy) / 28) + .8 * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / 60))
A = screen(A, np.clip(star, 0, 1)[..., None] * np.array([1, .93, .78]))
# ---- gold confetti and dust: flat tumbling flakes (sharp near, soft far), drifting through the light
conf = np.zeros((H, W, 3), np.float32)
for _ in range(170):
    cx, cy = rb.uniform(0, W), rb.uniform(160, 1700); far = rb.random() < .65; r = rb.uniform(3, 6) if far else rb.uniform(7, 15)
    if 330 < cx < 760 and 560 < cy < 1000 and not far: continue   # keep the faces clean
    th = rb.uniform(0, np.pi); c, s_ = np.cos(th), np.sin(th); asp = rb.uniform(.25, .7)
    x0, x1, y0, y1 = int(max(0, cx - r * 2)), int(min(W, cx + r * 2)), int(max(0, cy - r * 2)), int(min(H, cy + r * 2))
    if x1 <= x0 or y1 <= y0: continue
    dx, dy = xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy; u, v = dx * c + dy * s_, (-dx * s_ + dy * c) / asp
    soft = 2.5 if far else .9; m = np.clip((r - np.maximum(np.abs(u), np.abs(v))) / soft, 0, 1)
    col = np.array([1, .8, .38]) * rb.uniform(.55, 1.0) if rb.random() < .8 else np.array([1, .96, .88])
    conf[y0:y1, x0:x1] += m[..., None] * col * (.35 if far else .9)
for _ in range(500):
    cx, cy, r = rb.uniform(0, W), rb.uniform(150, 1800), rb.choice([1.0, 1.5, 2.2, 3.5], p=[.45, .3, .17, .08])
    x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(W, cx + r * 3)), int(max(0, cy - r * 3)), int(min(H, cy + r * 3))
    conf[y0:y1, x0:x1] += (np.exp(-((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2) / r ** 2) * rb.uniform(.2, .8))[..., None] * np.array([1, .85, .55])
A = screen(A, conf)
# ---- grade, vignette, top dark for the headline, grain
A = grade(A, 1.05)
A = A * (1 - .62 * (1 - ramp(120, 560)) ** 1.5)[..., None]
v = 1 - .62 * np.clip(np.hypot((xx - W / 2) / (W * .62), (yy - H * .5) / (H * .6)) ** 2.4, 0, 1); A = A * v[..., None]
A = np.clip(A + np.random.default_rng(9).normal(0, .012, A.shape[:2])[..., None], 0, 1)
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
def metal(mask, y0, h, top, mid, bot, glint=.5):   # polished metal: vertical gradient, a glint line, bevel light from above
    t = ((yy - y0) / h).clip(0, 1)[..., None]; col = np.where(t < .5, top + (mid - top) * (t / .5), mid + (bot - mid) * ((t - .5) / .5))
    col = col + glint * np.exp(-((yy - y0 - h * .44) / (h * .03)) ** 2)[..., None]
    m = np.asarray(mask).astype(np.float32) / 255; bev = np.clip(m - np.roll(m, 3, 0), 0, 1)[..., None]
    im = Image.fromarray((np.clip(col + bev * .5, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(mask); return im
def stamp(img, mask, metal_im, glow_col=(255, 160, 60), glow=24, ga=.6):
    g = Image.new('RGBA', (W, H), glow_col + (0,)); g.putalpha(mask.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: int(v * ga))); img = Image.alpha_composite(img, g)
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.putalpha(mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * .95))); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(s), 6, 0)))
    e = Image.new('RGBA', (W, H), (50, 24, 6, 0)); e.putalpha(mask.filter(ImageFilter.MaxFilter(5))); img = Image.alpha_composite(img, e)
    return Image.alpha_composite(img, metal_im)
GOLD = (np.array([1., .95, .7]), np.array([.95, .72, .3]), np.array([.6, .34, .1]))
CHAMP = (np.array([1., 1., .97]), np.array([.93, .88, .78]), np.array([.66, .58, .46]))
CREAM, GOLDC = (244, 236, 220, 255), (240, 196, 110, 255)
# series line: KONONNYA DRIVER GRAB in Italiana, wide, between two ornament rules with diamonds
fs = font('Italiana-Regular.ttf', 40)
def series(d):
    x, tw = ctext(d, 232, 'KONONNYA DRIVER GRAB', fs, GOLDC, 12); y = 256
    for a, b in ((x - 150, x - 30), (x + tw + 30, x + tw + 150)):
        d.line([(a, y), (b, y)], fill=(230, 180, 90, 230), width=2); m = (b + 12) if a > x else (a - 12)
    for cx in (x - 22, x + tw + 22): d.polygon([(cx, y - 6), (cx + 6, y), (cx, y + 6), (cx - 6, y)], fill=(240, 196, 110, 255))
img = Image.alpha_composite(img, layer(series))
# headline: TERIMA KASIH in Cinzel Decorative Black, champagne metal with a warm glow
fT = font('CinzelDecorative-Black.ttf', 112); YT = 282; T1 = 'TERIMA KASIH'; x1 = (W - width(D, T1, fT, 2)) / 2
m1 = layer(lambda d: run(d, x1, YT, T1, fT, (255, 255, 255, 255), 2)).split()[3]
img = stamp(img, m1, metal(m1, YT + 22, 110, *CHAMP, .45), (255, 170, 70), 26, .55)
# the line under it: Bodoni Moda italic, cream, the last word in gold script
fi = font('BodoniModa-Italic.ttf', 50, [500, 28]); fsc = font('GreatVibes-Regular.ttf', 92)
def tag(d, shadow=False):
    a, b = 'sebab tonton siri ni ', 'sampai habis.'; wa, wb = width(d, a, fi), width(d, b, fsc); x = (W - wa - wb) / 2; o = 4 if shadow else 0
    run(d, x, 428 + o, a, fi, (0, 0, 0, 220) if shadow else CREAM); run(d, x + wa, 400 + o, b, fsc, (0, 0, 0, 220) if shadow else GOLDC)
img = Image.alpha_composite(img, layer(lambda d: tag(d, True)).filter(ImageFilter.GaussianBlur(5))); img = Image.alpha_composite(img, layer(tag))
# under the gold 100K: JUMLAH TONTONAN (Bodoni Moda caps, wide), the script thank-you, the ribbon and the billing
fc = font('BodoniModa.ttf', 40, [800, 11]); fk = font('BodoniModa-Italic.ttf', 60, [900, 6])
def under(d, shadow=False):
    o, k = (4, (0, 0, 0, 230)) if shadow else (0, None)
    x, tw = ctext(d, 1318 + o, 'JUMLAH TONTONAN', fc, k or CREAM, 14)
    if not shadow:
        for a, b in ((x - 120, x - 28), (x + tw + 28, x + tw + 120)): d.line([(a, 1342), (b, 1342)], fill=(230, 180, 90, 220), width=2)
    ctext(d, 1366 + o, 'Nak Season 2?', fk, k or (252, 246, 232, 255), 1)
img = Image.alpha_composite(img, layer(lambda d: under(d, True)).filter(ImageFilter.GaussianBlur(6))); img = Image.alpha_composite(img, layer(under))
fr = font('BodoniModa.ttf', 36, [900, 6]); fb = font('BodoniModa.ttf', 31, [700, 6])
nm = 'HAZIQ  ·  AINA  ·  FIRDAUS  ·  RINA  ·  TAN SRI'
def ribbon(d):
    s = 'SEASON 1 TAMAT  ·  6 EPISOD'; tw = width(d, s, fr, 6); bx0, bx1, y0, y1 = (W - tw) / 2 - 40, (W + tw) / 2 + 40, 1540, 1598
    d.rectangle([bx0, y0, bx1, y1], fill=(10, 6, 3, 245)); d.rectangle([bx0, y0, bx1, y1], outline=(235, 190, 100, 255), width=2); d.rectangle([bx0 + 5, y0 + 5, bx1 - 5, y1 - 5], outline=(235, 190, 100, 120), width=1)
    run(d, (W - tw) / 2, y0 + 4, s, fr, (255, 214, 120, 255), 6)
fC = font('BodoniModa.ttf', 50, [900, 6])
def heart(d, cx, cy, s, fill, outline=None):   # the classic parametric heart, s = half width in px
    t = np.linspace(0, 2 * np.pi, 160); hx = 16 * np.sin(t) ** 3; hy = 13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)
    pts = [(cx + x * s / 16, cy - y * s / 16) for x, y in zip(hx, hy)]; d.polygon(pts, fill=fill)
    if outline: d.line(pts + [pts[0]], fill=outline, width=3)
CA, CB, HS = 'TEKAN', 'LIKE SEKARANG', 30
def cta(d, shadow=False):
    wa, wb = width(d, CA, fC, 2), width(d, CB, fC, 3); gap = 22; tot = wa + gap + HS * 2 + gap + wb; x = (W - tot) / 2; y = 1458; o = 4 if shadow else 0
    col = (0, 0, 0, 235) if shadow else (255, 216, 120, 255)
    run(d, x, y + o, CA, fC, col, 2); hx = x + wa + gap + HS
    if shadow: heart(d, hx, y + 34 + o, HS, (0, 0, 0, 235))
    else: heart(d, hx, y + 34, HS, (232, 36, 62, 255), (255, 214, 120, 255))
    run(d, hx + HS + gap, y + o, CB, fC, col, 3)
redglow = layer(lambda d: cta(d)).split()[3].filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * .55))
g = Image.new('RGBA', (W, H), (255, 60, 40, 0)); g.putalpha(redglow); img = Image.alpha_composite(img, g)
img = Image.alpha_composite(img, layer(lambda d: cta(d, True)).filter(ImageFilter.GaussianBlur(6)))
img = Image.alpha_composite(img, layer(cta))
img = Image.alpha_composite(img, layer(ribbon))
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 1611, nm, fb, (0, 0, 0, 240), 4)).filter(ImageFilter.GaussianBlur(4)))
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 1608, nm, fb, (246, 236, 214, 255), 4)))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=94, subsampling=0, icc_profile=icc)
