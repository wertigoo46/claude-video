"""IG story poster: thank-you to everyone supporting Kononnya Driver Grab, and only 2 episodes left (Firdaus, the one everybody
loves to hate, centre; Haziq in front; board room at sunset behind). IG safe zones: important text in y 250..1580."""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase = sys.argv[1], sys.argv[2]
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
# ---- plate: the board room at sunset, sun flaring over the city; graded deep and dark at the top
plate = load(2); plate = grade(plate, .8) * np.array([.75, .62, .58]); plate *= (.12 + .88 * ramp(500, 1200) ** 1.2)[..., None]
glowc = np.exp(-(((xx - 760) / 420) ** 2 + ((yy - 900) / 260) ** 2)); plate = 1 - (1 - plate) * (1 - .45 * glowc[..., None] * np.array([1, .45, .18]))
A = plate
F, Hz = key(load(0)), key(load(1))
# ---- Firdaus, the one everybody loves to hate: big, centre-right, red rim, his legs fading into the dark
F[..., :3] = grade(F[..., :3], .85) * np.array([.92, .84, .82])
A = place(A, F, .75, 215, 300, 1 - ramp(1180, 1380), 1.0)
# ---- Haziq in front, left: calm, quietly sure
Hz[..., :3] = grade(Hz[..., :3], .95)
A = place(A, Hz, .62, -120, 640, 1 - ramp(1170, 1330) ** 1.2)
rb = np.random.default_rng(6); bk = np.zeros((H, W, 3), np.float32)
for _ in range(55):
    cx, cy, r = rb.uniform(0, W), rb.uniform(450, 1250), rb.uniform(10, 40)
    if 60 < cx < 1000 and 450 < cy < 1250: continue
    col = np.array([1, .66, .3]) if rb.random() < .6 else np.array([1, .35, .25])
    x0, x1, y0, y1 = int(max(0, cx - r - 3)), int(min(W, cx + r + 3)), int(max(0, cy - r - 3)), int(min(H, cy + r + 3))
    d = np.hypot(xx[y0:y1, x0:x1] - cx, yy[y0:y1, x0:x1] - cy); disk = np.clip((r - d) / 2.5, 0, 1) * (.55 + .45 * (d / r) ** 3)
    bk[y0:y1, x0:x1] += disk[..., None] * col * rb.uniform(.06, .16)
A = 1 - (1 - A) * (1 - np.clip(bk, 0, 1))
ang = np.arctan2(xx - 540, yy + 300)
rays = (np.sin(ang * 23) * .5 + .5) ** 6 * np.exp(-((yy - 200) / 900) ** 2) * .12; A = 1 - (1 - A) * (1 - rays[..., None] * np.array([1, .8, .55]))
A = grade(A, 1.0)
A = A * (1 - .62 * np.exp(-((yy - 1330) / 190) ** 2) * (.6 + .4 * np.exp(-((xx - 540) / 380) ** 2)))[..., None]   # dark band behind the message
v = 1 - .55 * np.clip((np.hypot((xx - W / 2) / (W * .62), (yy - H * .5) / (H * .62))) ** 2.4, 0, 1); A = A * v[..., None]
A = A * (1 - .7 * ramp(1460, 1720)[..., None])
A = np.clip(A + np.random.default_rng(33).normal(0, .013, A.shape[:2])[..., None], 0, 1)
img = Image.fromarray((A * 255).astype(np.uint8)).convert('RGBA')
# ---------------- typography ----------------
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; MD = '/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf'
SB = '/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf'
SERB = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'; SERI = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0): tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
def shadowed(img, fn, blur=8, off=6):
    img = Image.alpha_composite(img, layer(lambda d: fn(d, (0, 0, 0, 235), off)).filter(ImageFilter.GaussianBlur(blur)))
    return Image.alpha_composite(img, layer(lambda d: fn(d, None, 0)))
def metal(img, s, f, y, tr, c0, c1, glowcol):   # gradient-filled headline with bevel edge, glow and drop shadow
    D = ImageDraw.Draw(Image.new('RGBA', (1, 1))); x = (W - width(D, s, f, tr)) / 2
    mask = layer(lambda d: run(d, x, y, s, f, (255, 255, 255, 255), tr)).split()[3]
    gy = ((yy - y - 20) / (f.size * .9)).clip(0, 1)[..., None]; g = np.array(c0) * (1 - gy) + np.array(c1) * gy
    g = np.clip(g + np.exp(-((yy - y - f.size * .6) / 6) ** 2)[..., None] * .45, 0, 1)
    gi = Image.fromarray((g * 255).astype(np.uint8)).convert('RGBA'); gi.putalpha(mask)
    gl = Image.new('RGBA', (W, H), glowcol + (0,)); gl.putalpha(mask.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .75)))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(mask.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .9)))
    ed = Image.new('RGBA', (W, H), (60, 30, 5, 0)); ed.putalpha(mask.filter(ImageFilter.MaxFilter(5)))
    for L in (gl, Image.fromarray(np.roll(np.asarray(sh), 8, 0)), ed, gi): img = Image.alpha_composite(img, L)
    return img
GOLD = (255, 206, 90, 255)
# top: series name, then the big thank-you
fs = ImageFont.truetype(SB, 28)
def series(d):
    x, tw = ctext(d, 258, 'KONONNYA DRIVER GRAB', fs, GOLD, 12)
    d.line([(x - 100, 276), (x - 24, 276)], fill=GOLD, width=3); d.line([(x + tw + 24, 276), (x + tw + 100, 276)], fill=GOLD, width=3)
img = Image.alpha_composite(img, layer(series))
img = metal(img, 'TERIMA KASIH', ImageFont.truetype(BL, 118), 300, 2, (1, 1, 1), (.86, .88, .95), (255, 170, 60))
fsub = ImageFont.truetype(SERI, 44)
img = shadowed(img, lambda d, c, o: ctext(d, 440 + o, 'sebab sokong siri ni sampai sini.', fsub, c or (240, 234, 222, 255)))
# the message over the dark band
fq = ImageFont.truetype(SERI, 62); fbig = ImageFont.truetype(BL, 70)
img = shadowed(img, lambda d, c, o: ctext(d, 1170 + o, 'Geram dengan Firdaus?', fq, c or (246, 240, 228, 255)))
img = metal(img, 'SABAR…', ImageFont.truetype(BL, 96), 1238, 4, (1, .55, .45), (.85, .18, .14), (255, 60, 40))
img = shadowed(img, lambda d, c, o: ctext(d, 1352 + o, 'TINGGAL 2 EPISOD JE LAGI.', fbig, c or (255, 255, 255, 255), 1))
# the two remaining episodes, as two ticket-like tags
fe = ImageFont.truetype(BL, 30); fd = ImageFont.truetype(MD, 25)
def tags(d):
    for i, (a, b, col) in enumerate([('EPISOD 5', 'ESOK · 12 TENGAH HARI', GOLD), ('EPISOD 6', 'PENAMAT', (255, 96, 78, 255))]):
        cx = 300 + i * 480; x0, x1, y0, y1 = cx - 205, cx + 205, 1462, 1560
        d.rounded_rectangle([x0, y0, x1, y1], 16, fill=(10, 10, 14, 170), outline=col, width=3)
        tw = width(d, a, fe, 8); run(d, cx - tw / 2, y0 + 14, a, fe, col, 8)
        tw = width(d, b, fd, 2); run(d, cx - tw / 2, y0 + 58, b, fd, (236, 238, 244, 255), 2)
img = Image.alpha_composite(img, layer(tags))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
