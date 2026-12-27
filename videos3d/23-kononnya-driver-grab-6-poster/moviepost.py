"""IG story poster Kononnya Driver Grab Episod 6 (Penamat), movie-poster style: composite the keyed character layers (shots 0-3: Tan Sri,
Firdaus in police light, Rina with the hospital record, Haziq holding the BMW key) over the AGM hall plate (shot 4), teal/orange grade, flare, title block and billing block. IG safe zones: important text in y 250..1580."""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase, DATE = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1080, 1920
def load(i): return np.asarray(Image.open(f'{S}/shot{i:03d}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
def key(a):   # green screen → straight RGBA, with despill
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; d = g - np.maximum(r, b)
    al = 1 - np.clip((d - .12) / .3, 0, 1)
    a = a.copy(); a[..., 1] = np.minimum(g, np.maximum(r, b) * 1.04)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    return np.dstack([a, al])
def place(dst, lay, sc, dx, dy, fade=None, gain=1.):   # scale a keyed layer, move it, alpha-over onto dst
    im = Image.fromarray((np.clip(lay, 0, 1) * 255).astype(np.uint8), 'RGBA'); im = im.resize((int(W * sc), int(H * sc)), Image.LANCZOS)
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(im, (int(dx), int(dy)), im); c = np.asarray(C).astype(np.float32) / 255
    al = c[..., 3:] * (fade[..., None] if fade is not None else 1); return dst * (1 - al) + c[..., :3] * gain * al
def grade(a, sat=1., warm=0.):
    l = (a @ np.array([.3, .59, .11]))[..., None]; a = l + (a - l) * sat
    sh = (1 - l) ** 2; hi = l ** 2
    return np.clip(a + sh * np.array([-.03, .02, .07]) + hi * np.array([.06, .02, -.04]) * (1 + warm), 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ramp = lambda y0, y1: np.clip((yy - y0) / (y1 - y0), 0, 1)
# ---- plate: the AGM hall, the big screen with the transfers glowing red, truss lamps; dark at the top
plate = load(4); plate = grade(plate, .85) * np.array([.95, .86, .84]); plate *= (.12 + .88 * ramp(700, 1250) ** 1.2)[..., None]
for gx, col in ((260, (1, .3, .2)), (820, (.3, .45, 1))):   # police lights spilling in from the doors
    glowc = np.exp(-(((xx - gx) / 360) ** 2 + ((yy - 1180) / 200) ** 2)); plate = 1 - (1 - plate) * (1 - .3 * glowc[..., None] * np.array(col))
A = plate
TS, F, R, Hz = key(load(0)), key(load(1)), key(load(2)), key(load(3))
# ---- Tan Sri, looming behind everything: huge, eyes down, half his face in shadow, dissolving into the dark at his chest
TS[..., :3] = grade(TS[..., :3], .7) * np.array([.78, .7, .66])
TS[..., :3] *= (1 - .5 * np.clip((xx - 460) / 520, 0, 1) ** 1.3)[..., None]
A = place(A, TS, .55, 243, 100, 1 - ramp(700, 900), .9)
# ---- Firdaus on the left, smaller, head down in the red and blue
F[..., :3] = grade(F[..., :3], .85) * .8
A = place(A, F, .46, -45, 520, 1 - ramp(1150, 1300))
# ---- Rina on the right, the hospital record at her chest
R[..., :3] = grade(R[..., :3], .8) * .8
A = place(A, R, .46, 630, 525, 1 - ramp(1150, 1300))
# ---- the hero, front and centre, Firdaus's BMW key held up; legs melt into the dark of the hall
Hz[..., :3] = grade(Hz[..., :3], .95, 0)
A = place(A, Hz, .52, 300, 520, 1 - ramp(1180, 1360) ** 1.2)
fog = np.exp(-((yy - 1560) / 90) ** 2) * (.55 + .45 * np.exp(-((xx - 540) / 600) ** 2)); A = A * (1 - .55 * fog[..., None]) + fog[..., None] * np.array([.05, .06, .09]) * .5
# bokeh: soft out-of-focus city lights drifting behind and between them
rb = np.random.default_rng(5); bk = np.zeros((H, W, 3), np.float32)
for _ in range(60):
    cx, cy, r = rb.uniform(0, W), rb.uniform(300, 1250), rb.uniform(10, 42)
    if (60 < cx < 1020 and 280 < cy < 1250): continue   # keep faces and the hero clean
    col = np.array([1, .72, .35]) if rb.random() < .6 else (np.array([1, .45, .25]) if rb.random() < .6 else np.array([.35, .55, 1]))
    x0, x1, y0, y1 = int(max(0, cx - r - 3)), int(min(W, cx + r + 3)), int(max(0, cy - r - 3)), int(min(H, cy + r + 3))
    d = np.hypot(xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy); disk = np.clip((r - d) / 2.5, 0, 1) * (.55 + .45 * (d / r) ** 3)
    bk[y0:y1, x0:x1] += disk[..., None] * col * rb.uniform(.06, .16)
A = 1 - (1 - A) * (1 - np.clip(bk, 0, 1))
# ---- atmosphere: light rays from above, anamorphic flare across the title, grade, vignette, grain
rays = np.zeros((H, W), np.float32)
ang = np.arctan2(xx - 540, yy + 300)
rays = (np.sin(ang * 23) * .5 + .5) ** 6 * np.exp(-((yy - 200) / 900) ** 2) * .12; A = 1 - (1 - A) * (1 - rays[..., None] * np.array([1, .85, .6]))
A = grade(A, 1.0)
A = A * (1 - .6 * np.exp(-((yy - 1340) / 170) ** 2) * (.6 + .4 * np.exp(-((xx - 540) / 380) ** 2)))[..., None]   # dark band behind the title block
v = 1 - .55 * np.clip((np.hypot((xx - W / 2) / (W * .62), (yy - H * .5) / (H * .62))) ** 2.4, 0, 1); A = A * v[..., None]
A = A * (1 - .55 * (1 - ramp(160, 330))[..., None]) * (1 - .7 * ramp(1440, 1760)[..., None])
A = np.clip(A + np.random.default_rng(32).normal(0, .013, A.shape[:2])[..., None], 0, 1)
img = Image.fromarray((A * 255).astype(np.uint8)).convert('RGBA')
# ---------------- typography ----------------
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; MD = '/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'
LT = '/usr/share/fonts/opentype/inter/InterDisplay-Light.otf'; SB = '/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'
SERB = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0): tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
# top tagline
ft = ImageFont.truetype(MD, 25)
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 262, 'MAK AKU PERCAYAKAN SATU ORANG JE…', ft, (225, 228, 235, 235), 4)))
# title: KONONNYA (serif, silver) / DRIVER GRAB (black, metallic gold with bevel and glow)
fk = ImageFont.truetype(SERB, 64); fg = ImageFont.truetype(BL, 134)
Y_K, Y_G = 1200, 1268; T2 = 'DRIVER GRAB'; x2 = (W - width(D, T2, fg, 0)) / 2
mask = layer(lambda d: run(d, x2, Y_G, T2, fg, (255, 255, 255, 255))).split()[3]
gy = ((yy - Y_G - 30) / 120).clip(0, 1)
gold = np.dstack([1 - .05 * gy, .86 - .38 * gy, .42 - .34 * gy]); band = np.exp(-((yy - Y_G - 78) / 7) ** 2)[..., None] * .5
gold = np.clip(gold + band, 0, 1); goldimg = Image.fromarray((gold * 255).astype(np.uint8)).convert('RGBA'); goldimg.putalpha(mask)
glow = Image.new('RGBA', (W, H), (255, 150, 40, 0)); glow.putalpha(mask.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .8)))
shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); shadow.putalpha(mask.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .9)))
img = Image.alpha_composite(img, glow); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(shadow), 8, 0)))
edge = Image.new('RGBA', (W, H), (60, 30, 5, 0)); edge.putalpha(mask.filter(ImageFilter.MaxFilter(5)))
img = Image.alpha_composite(img, edge); img = Image.alpha_composite(img, goldimg)
# anamorphic flare through the title
fl = np.exp(-((yy - Y_G - 70) / 5) ** 2) * np.exp(-((xx - 640) / 420) ** 2) + .5 * np.exp(-((yy - Y_G - 70) / 22) ** 2) * np.exp(-((xx - 640) / 160) ** 2)
fla = Image.fromarray((np.dstack([fl * .55, fl * .8, fl * 1.0]).clip(0, 1) * 255).astype(np.uint8)).convert('RGBA')
img = Image.fromarray((255 - (255 - np.asarray(img.convert('RGB')).astype(np.float32)) * (1 - np.asarray(fla.convert('RGB')).astype(np.float32) / 255)).astype(np.uint8)).convert('RGBA')
img = Image.alpha_composite(img, layer(lambda d: ctext(d, Y_K + 4, 'KONONNYA', fk, (0, 0, 0, 200), 26)).filter(ImageFilter.GaussianBlur(6)))
img = Image.alpha_composite(img, layer(lambda d: ctext(d, Y_K, 'KONONNYA', fk, (232, 234, 240, 255), 26)))
# episode line + release date
fe = ImageFont.truetype(SB, 30); fd = ImageFont.truetype(BL, 36)
def mid(d):
    x, tw = ctext(d, 1430, 'EPISOD 6 · PENAMAT', fe, (255, 206, 90, 255), 12)
    d.line([(x - 110, 1449), (x - 24, 1449)], fill=(255, 206, 90, 200), width=3); d.line([(x + tw + 24, 1449), (x + tw + 110, 1449)], fill=(255, 206, 90, 200), width=3)
    ctext(d, 1476, DATE, fd, (248, 248, 250, 255), 3)
img = Image.alpha_composite(img, layer(mid))
# billing block (condensed, light), like the credits strip on a film poster
fb = ImageFont.truetype(LT, 23); fb2 = ImageFont.truetype(MD, 23)
def bill(d):
    ctext(d, 1528, 'HAZIQ    FIRDAUS    AINA    TAN SRI    RINA', fb2, (210, 212, 220, 230), 9)
    ctext(d, 1556, 'SEBUAH SIRI DRAMA BALAS DENDAM  ·  ANIMASI 3D  ·  EPISOD BARU DI TIKTOK', fb, (165, 168, 178, 220), 2)
B = layer(bill); bw = B.width; B = B.resize((int(bw * .86), B.height), Image.LANCZOS); Bc = Image.new('RGBA', (W, H), (0, 0, 0, 0)); Bc.paste(B, ((W - B.width) // 2, 0), B)
img = Image.alpha_composite(img, Bc)
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
