"""IG story poster, Menantu Yang Dihina: thank you to the viewers. Many are angrier with Izzah than with Arif, so Izzah stands in the
middle, sheepish, ringed by the viewers' reactions in speech bubbles, Arif smug and soft behind her; a warm rose-and-amber daylight
grade over the signing room in bokeh (unlike the noir episode posters). Then TERIMA KASIH and the creator's note to the supporters.
Fonts (SIL OFL, fonts/): Cinzel, Bodoni Moda, Cormorant Garamond, Oswald. IG safe zone: text sits in y 250..1600.
usage: python3 thankspost.py <stills dir> <out base>"""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
S, outbase = sys.argv[1], sys.argv[2]
W, H = 1080, 1920
def load(i): return np.asarray(Image.open(f'{S}/shot{i:03d}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
def key(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; d = g - np.maximum(r, b); al = 1 - np.clip((d - .12) / .3, 0, 1)
    a = a.copy(); a[..., 1] = np.minimum(g, np.maximum(r, b) * 1.04)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    return np.dstack([a, al])
def bbox(L): ys, xs = np.where(L[..., 3] > .5); return xs.min(), ys.min(), xs.max(), ys.max()
def place(dst, lay, sc, cx, top, fade=None, gain=1.):
    x0, y0, x1, y1 = bbox(lay); dx, dy = cx - (x0 + x1) / 2 * sc, top - y0 * sc
    im = Image.fromarray((np.clip(lay, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((int(W * sc), int(H * sc)), Image.LANCZOS)
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(im, (int(dx), int(dy)), im); c = np.asarray(C).astype(np.float32) / 255
    al = c[..., 3:] * (fade[..., None] if fade is not None else 1); return dst * (1 - al) + c[..., :3] * gain * al
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ramp = lambda y0, y1: np.clip((yy - y0) / (y1 - y0), 0, 1)
G = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
screen = lambda a, b: 1 - (1 - a) * (1 - np.clip(b, 0, 1))
blur = lambda m, r: np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
lum = lambda a: (a @ np.array([.3, .59, .11]))[..., None]
# ---- plate: the signing room in warm bokeh, pulled to rose and amber, darker round the edges for the type
pl = blur(load(2), 6); l = lum(pl)
A = l * np.array([.62, .42, .4]) + pl * .25
A = screen(A, (G(540, 820, 520, 420) * .35)[..., None] * np.array([1, .62, .5]))           # a warm glow behind the cast
A = screen(A, (G(880, 300, 360, 260) * .25)[..., None] * np.array([1, .85, .6]))           # window light, top right
A = A * (1 - .55 * (1 - ramp(120, 620)) ** 1.4)[..., None] * (1 - .7 * ramp(1120, 1380) ** 1.2)[..., None]
# ---- the cast: Arif soft and small behind, Izzah big in front
IZ, AR = key(load(0)), key(load(1))
AR[..., :3] = blur(AR[..., :3], 2.5) * .62 + np.array([.08, .02, .03]); AR[..., 3] = blur(AR[..., 3], 2.5)
A = place(A, AR, .42, 820, 720, 1 - ramp(1040, 1150))
IZ[..., :3] = np.clip(IZ[..., :3] * np.array([1.04, 1.0, .98]), 0, 1)
A = place(A, IZ, .6, 470, 610, 1 - ramp(1060, 1190))
# ---- bokeh discs and a little dust, warm
rb = np.random.default_rng(7); glow = np.zeros((H, W), np.float32)
for _ in range(26):
    cx, cy, r = rb.uniform(0, W), rb.uniform(520, 1250), rb.uniform(18, 55)
    if 250 < cx < 720 and 600 < cy < 1100: continue
    glow += (np.hypot(xx - cx, yy - cy) < r) * rb.uniform(.05, .14)
A = screen(A, blur(glow, 3)[..., None] * np.array([1, .8, .6]))
dust = np.zeros((H, W), np.float32)
for _ in range(120):
    cx, cy, r = rb.uniform(0, W), rb.uniform(250, 1650), rb.choice([1.1, 1.6, 2.4, 3.6], p=[.45, .3, .17, .08])
    x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(W, cx + r * 3)), int(max(0, cy - r * 3)), int(min(H, cy + r * 3))
    dust[y0:y1, x0:x1] += np.exp(-((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2) / r ** 2) * rb.uniform(.2, .7)
A = screen(A, dust[..., None] * np.array([1, .85, .6]))
v = 1 - .5 * np.clip(np.hypot((xx - W / 2) / (W * .62), (yy - H * .47) / (H * .6)) ** 2.4, 0, 1); A = A * v[..., None]
A = np.clip(A + np.random.default_rng(9).normal(0, .011, A.shape[:2])[..., None], 0, 1)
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
def metal(mask, y0, h, top, mid, bot, glint=.4):
    t = ((yy - y0) / h).clip(0, 1)[..., None]; col = np.where(t < .5, top + (mid - top) * (t / .5), mid + (bot - mid) * ((t - .5) / .5))
    col = col + glint * np.exp(-((yy - y0 - h * .45) / (h * .03)) ** 2)[..., None]
    m = np.asarray(mask).astype(np.float32) / 255; bev = np.clip(m - np.roll(m, 3, 0), 0, 1)[..., None]
    im = Image.fromarray((np.clip(col + bev * .5, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(mask); return im
def stamp(img, mask, metal_im, glow_col, glow=22, ga=.5, edge=(40, 10, 10)):
    g = Image.new('RGBA', (W, H), glow_col + (0,)); g.putalpha(mask.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: int(v * ga))); img = Image.alpha_composite(img, g)
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.putalpha(mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * .9))); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(s), 6, 0)))
    e = Image.new('RGBA', (W, H), edge + (0,)); e.putalpha(mask.filter(ImageFilter.MaxFilter(5))); img = Image.alpha_composite(img, e)
    return Image.alpha_composite(img, metal_im)
ROSE = (np.array([1., .9, .86]), np.array([.93, .56, .56]), np.array([.55, .2, .24]))
GOLD = (np.array([1., .95, .75]), np.array([.95, .74, .36]), np.array([.6, .36, .12]))
CREAM, GOLDC = (250, 240, 228, 255), (246, 204, 128, 255)
def shadowed(img, fn, r=6, o=4):
    img = Image.alpha_composite(img, layer(lambda d: fn(d, (0, 0, 0, 220), o)).filter(ImageFilter.GaussianBlur(r))); return Image.alpha_composite(img, layer(lambda d: fn(d, None, 0)))
# the series name, small
fs = font('Cinzel.ttf', 30, [700])
img = shadowed(img, lambda d, k, o: ctext(d, 256 + o, 'MENANTU YANG DIHINA', fs, k or GOLDC, 10))
# headline: Ramai lagi geram dengan / IZZAH… / daripada Arif.
fh = font('CormorantGaramond-Italic.ttf', 58, [600])
img = shadowed(img, lambda d, k, o: ctext(d, 306 + o, 'Ramai lagi geram dengan', fh, k or CREAM))
fI = font('BodoniModa.ttf', 150, [900, 11]); T1 = 'IZZAH…'; x1 = (W - width(D, T1, fI, 4)) / 2; Y1 = 352
m1 = layer(lambda d: run(d, x1, Y1, T1, fI, (255, 255, 255, 255), 4)).split()[3]
img = stamp(img, m1, metal(m1, Y1 + 40, 150, *ROSE), (255, 110, 110), 26, .5)
img = shadowed(img, lambda d, k, o: ctext(d, 540 + o, 'daripada Arif.', fh, k or GOLDC))
# the viewers' reactions, in speech bubbles round Izzah
fb = font('Oswald.ttf', 30, [500])
def bubble(img, cx, cy, text, tail, rot=0):
    tw = width(D, text, fb, 1); w, h = tw + 44, 62
    L = Image.new('RGBA', (int(w) + 60, h + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.rounded_rectangle([30, 30, 30 + w, 30 + h], 24, fill=(255, 250, 244, 238))
    tx = 30 + w * (.25 if tail < 0 else .75); d.polygon([(tx - 12, 30 + h - 2), (tx + 12, 30 + h - 2), (tx + tail * 18, 30 + h + 20)], fill=(255, 250, 244, 238))
    run(d, 52, 30 + 10, text, fb, (70, 28, 34, 255), 1)
    L = L.rotate(rot, resample=Image.BICUBIC, expand=True)
    sh = Image.new('RGBA', L.size, (0, 0, 0, 0)); sh.putalpha(L.split()[3].point(lambda v: int(v * .45)).filter(ImageFilter.GaussianBlur(8)))
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(sh, (int(cx - L.width / 2) + 4, int(cy - L.height / 2) + 8), sh); img = Image.alpha_composite(img, C)
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(L, (int(cx - L.width / 2), int(cy - L.height / 2)), L); return Image.alpha_composite(img, C)
img = bubble(img, 250, 650, 'Geram betul dengan Izzah ni!', 1, 4)
img = bubble(img, 850, 655, 'Baca dulu, baru sign!', -1, -4)
img = bubble(img, 205, 900, 'Izzah, bangunlah!', 1, -3)
img = bubble(img, 830, 1075, 'Lagi geram Izzah dari Arif', -1, 3)
# the soft tease (Izzah is never really evil)
ftq = font('CormorantGaramond-Italic.ttf', 44, [600])
img = shadowed(img, lambda d, k, o: ctext(d, 1150 + o, 'Tapi… betul ke Izzah yang salah?', ftq, k or GOLDC))
# TERIMA KASIH: Cinzel Black, gold metal
fT = font('Cinzel.ttf', 108, [900]); T2 = 'TERIMA KASIH'; x2 = (W - width(D, T2, fT, 4)) / 2; Y2 = 1218
m2 = layer(lambda d: run(d, x2, Y2, T2, fT, (255, 255, 255, 255), 4)).split()[3]
img = stamp(img, m2, metal(m2, Y2 + 20, 100, *GOLD), (255, 170, 80), 28, .55)
# the note to the supporters, with a small heart
fn_ = font('CormorantGaramond-Italic.ttf', 46, [600])
def note(d, k, o):
    ctext(d, 1352 + o, 'kepada semua yang tonton, komen dan kongsi.', font('CormorantGaramond-Italic.ttf', 38, [500]), k or (236, 222, 206, 255))
    ctext(d, 1418 + o, 'Saya akan ingat semua supporter saya…', fn_, k or CREAM)
    ctext(d, 1476 + o, 'dan saya doakan kalian semua.', fn_, k or GOLDC)
img = shadowed(img, note)
def heart(d, cx, cy, s, col):
    d.ellipse([cx - s, cy - s * .6, cx, cy + s * .4], fill=col); d.ellipse([cx, cy - s * .6, cx + s, cy + s * .4], fill=col); d.polygon([(cx - s * .97, cy - s * .02), (cx + s * .97, cy - s * .02), (cx, cy + s * 1.05)], fill=col)
img = Image.alpha_composite(img, layer(lambda d: heart(d, 540, 1568, 15, (255, 190, 190, 255))))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
