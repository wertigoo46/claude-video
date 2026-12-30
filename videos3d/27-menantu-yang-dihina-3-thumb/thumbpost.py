"""TikTok cover, Menantu Yang Dihina Episod 3: a rain-night one-sheet. Arif (dry under his umbrella, smirking, the phone with the 51%
share transfer up), Din (soaked, eyes down) and Mak (arms folded, behind) keyed over the rain street toward her house; the solid 3D
gold 51% under them; DIRAMPAS. in crimson; rain streaks and a cold-blue / warm-porch grade. Fonts (SIL OFL, fonts/): Cinzel Decorative, Bodoni Moda, Italiana.
TikTok's grid shows the centre 3:4 (y 240..1680): every line of text sits inside it.  usage: python3 thumbpost.py <stills> <out base>"""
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
def bbox(L): ys, xs = np.where(L[..., 3] > .5); return xs.min(), ys.min(), xs.max(), ys.max()
def place(dst, lay, sc, cx, top, fade=None, gain=1.):   # scale a layer, put its bbox centre-x at cx and its bbox top at top
    x0, y0, x1, y1 = bbox(lay); dx, dy = cx - (x0 + x1) / 2 * sc, top - y0 * sc
    im = Image.fromarray((np.clip(lay, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((int(W * sc), int(H * sc)), Image.LANCZOS)
    C = Image.new('RGBA', (W, H), (0, 0, 0, 0)); C.paste(im, (int(dx), int(dy)), im); c = np.asarray(C).astype(np.float32) / 255
    al = c[..., 3:] * (fade[..., None] if fade is not None else 1); return dst * (1 - al) + c[..., :3] * gain * al, al[..., 0]
def grade(a, sat=1.):
    l = (a @ np.array([.3, .59, .11]))[..., None]; a = l + (a - l) * sat; sh = (1 - l) ** 2; hi = l ** 2
    return np.clip(a + sh * np.array([.025, -.01, -.005]) + hi * np.array([.05, .03, -.03]), 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ramp = lambda y0, y1: np.clip((yy - y0) / (y1 - y0), 0, 1)
G = lambda cx, cy, rx, ry: np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
screen = lambda a, b: 1 - (1 - a) * (1 - np.clip(b, 0, 1))
blur = lambda m, r: np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
# ---- plate: the rain street, the porch light warm, everything else cold blue; dark at the top for the title
pl = load(3); pl = np.asarray(Image.fromarray((pl * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
lp_ = (pl @ np.array([.3, .59, .11]))[..., None]
w_ = lp_ ** 1.6; A = (lp_ * np.array([.42, .62, 1.0]) * 1.15 * (1 - w_) + pl * np.array([1.0, .8, .58]) * w_) * .72
A = screen(A, (G(540, 860, 620, 560) * .2)[..., None] * np.array([1, .3, .25]))           # a crimson haze behind the cast
A = screen(A, (G(800, 380, 420, 300) * .22)[..., None] * np.array([1, .7, .4]))           # the porch lamp, top right
# ---- the cast: Mak small at her door at the back, Din at the left with his head down, Arif big at the right with the phone
AR, MK, DN = (key(load(i)) for i in range(3))
for L, g in ((MK, .92), (DN, .92), (AR, 1.04)): L[..., :3] = grade(L[..., :3], 1.0) * g
A, _ = place(A, MK, .34, 470, 600, 1 - ramp(980, 1120))
A, _ = place(A, DN, .52, 230, 700, 1 - ramp(1150, 1290))
A, UMB = place(A, AR, .60, 760, 560, 1 - ramp(1050, 1150)); UMB = UMB * (1 - ramp(770, 850))   # Arif's umbrella: the rain stops at its canopy
# ---- a dark stage for the bottom block, then the 3D gold RM2 JUTA
A = A * (1 - .78 * G(540, 1420, 950, 260))[..., None]
GL = key(load(4)); l4 = (GL[..., :3] @ np.array([.3, .59, .11]))[..., None]; GL[..., :3] = np.clip((l4 + (GL[..., :3] - l4) * 1.35) * .92, 0, 1); gx0, gy0, gx1, gy1 = bbox(GL); gsc = min(260 / (gy1 - gy0), 760 / (gx1 - gx0))
A, gal = place(A, GL, gsc, 540, 1150)
glow = blur(gal, 36); A = screen(A, (glow * .5)[..., None] * np.array([1, .62, .2]) * (1 - gal[..., None]))
rb = np.random.default_rng(11); bright = (np.asarray(Image.fromarray((np.clip(GL[..., :3], 0, 1) * 255).astype(np.uint8))).astype(np.float32) / 255 @ np.array([.3, .59, .11]))
star = np.zeros((H, W), np.float32)
cand = np.argwhere((gal > .6) & (yy > 1150) & (yy < 1410))
lum = A @ np.array([.3, .59, .11]); cand = cand[lum[cand[:, 0], cand[:, 1]] > np.quantile(lum[cand[:, 0], cand[:, 1]], .997)] if len(cand) else cand
for i in rb.choice(len(cand), size=min(6, len(cand)), replace=False):
    cy, cx = cand[i]; s = rb.uniform(.6, 1.1)
    star += s * (np.exp(-((yy - cy) / 1.5) ** 2) * np.exp(-np.abs(xx - cx) / 60) + np.exp(-((xx - cx) / 1.5) ** 2) * np.exp(-np.abs(yy - cy) / 26) + .8 * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / 50))
A = screen(A, np.clip(star, 0, 1)[..., None] * np.array([1, .93, .78]))
# ---- the rain: thin bright streaks over everything, longer and softer in front, a few splashes along the bottom
rain = np.zeros((H, W), np.float32)
for _ in range(900):
    cx, cy, ln, a = rb.uniform(-80, W + 80), rb.uniform(-100, H), rb.uniform(30, 120), rb.uniform(.08, .35)
    n = int(ln); ts = np.linspace(0, 1, n); px = (cx + ts * ln * .12).astype(int); py = (cy + ts * ln).astype(int); ok = (px >= 0) & (px < W) & (py >= 0) & (py < H)
    rain[py[ok], px[ok]] += a * np.sin(np.pi * ts[ok])
rain = blur(np.clip(rain, 0, 1), .8) * 1.6
A = screen(A, (rain * (1 - .9 * UMB) * (1 - .55 * G(540, 820, 500, 300)))[..., None] * np.array([.8, .88, 1.0]))
# ---- gold dust and a few embers drifting through the light (kept off the faces)
dust = np.zeros((H, W, 3), np.float32)
for _ in range(220):
    cx, cy, r = rb.uniform(0, W), rb.uniform(150, 1800), rb.choice([1.0, 1.5, 2.2, 3.4, 6.0], p=[.42, .3, .17, .08, .03])
    if 300 < cx < 980 and 560 < cy < 1000 and r > 2: continue
    x0, x1, y0, y1 = int(max(0, cx - r * 3)), int(min(W, cx + r * 3)), int(max(0, cy - r * 3)), int(min(H, cy + r * 3))
    col = np.array([1, .82, .5]) if rb.random() < .85 else np.array([1, .45, .3])
    dust[y0:y1, x0:x1] += (np.exp(-((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2) / r ** 2) * rb.uniform(.2, .8) * (.5 if r > 5 else 1))[..., None] * col
A = screen(A, dust)
# ---- grade, top dark for the title, vignette, grain
A = grade(A, 1.05)
A = A * (1 - .7 * (1 - ramp(150, 640)) ** 1.4)[..., None]
v = 1 - .6 * np.clip(np.hypot((xx - W / 2) / (W * .62), (yy - H * .48) / (H * .58)) ** 2.4, 0, 1); A = A * v[..., None]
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
def metal(mask, y0, h, top, mid, bot, glint=.5):
    t = ((yy - y0) / h).clip(0, 1)[..., None]; col = np.where(t < .5, top + (mid - top) * (t / .5), mid + (bot - mid) * ((t - .5) / .5))
    col = col + glint * np.exp(-((yy - y0 - h * .44) / (h * .03)) ** 2)[..., None]
    m = np.asarray(mask).astype(np.float32) / 255; bev = np.clip(m - np.roll(m, 3, 0), 0, 1)[..., None]
    im = Image.fromarray((np.clip(col + bev * .5, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(mask); return im
def stamp(img, mask, metal_im, glow_col=(255, 160, 60), glow=24, ga=.6, edge=(50, 24, 6)):
    g = Image.new('RGBA', (W, H), glow_col + (0,)); g.putalpha(mask.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: int(v * ga))); img = Image.alpha_composite(img, g)
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.putalpha(mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * .95))); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(s), 6, 0)))
    e = Image.new('RGBA', (W, H), edge + (0,)); e.putalpha(mask.filter(ImageFilter.MaxFilter(5))); img = Image.alpha_composite(img, e)
    return Image.alpha_composite(img, metal_im)
GOLD = (np.array([1., .95, .7]), np.array([.95, .72, .3]), np.array([.6, .34, .1]))
CHAMP = (np.array([1., 1., .97]), np.array([.93, .88, .78]), np.array([.66, .58, .46]))
RED = (np.array([1., .55, .5]), np.array([.86, .12, .14]), np.array([.45, .02, .05]))
CREAM, GOLDC = (246, 238, 222, 255), (240, 196, 110, 255)
# EPISOD 2 in Italiana, wide, between two ornament rules with diamonds
fe = font('Italiana-Regular.ttf', 44)
def episode(d):
    x, tw = ctext(d, 262, 'EPISOD 3', fe, GOLDC, 16); y = 289
    for a, b in ((x - 170, x - 34), (x + tw + 34, x + tw + 170)): d.line([(a, y), (b, y)], fill=(230, 180, 90, 230), width=2)
    for cx in (x - 24, x + tw + 24): d.polygon([(cx, y - 7), (cx + 7, y), (cx, y + 7), (cx - 7, y)], fill=GOLDC)
img = Image.alpha_composite(img, layer(episode))
# MENANTU in Cinzel Decorative Black, champagne metal; YANG DIHINA under it, gold metal, tracked
fM = font('CinzelDecorative-Black.ttf', 150); T1 = 'MENANTU'; x1 = (W - width(D, T1, fM, 4)) / 2; Y1 = 318
m1 = layer(lambda d: run(d, x1, Y1, T1, fM, (255, 255, 255, 255), 4)).split()[3]
img = stamp(img, m1, metal(m1, Y1 + 30, 145, *CHAMP, .45), (255, 170, 70), 26, .5)
fY = font('CinzelDecorative-Black.ttf', 76); T2 = 'YANG DIHINA'; x2 = (W - width(D, T2, fY, 10)) / 2; Y2 = 488
m2 = layer(lambda d: run(d, x2, Y2, T2, fY, (255, 255, 255, 255), 10)).split()[3]
img = stamp(img, m2, metal(m2, Y2 + 16, 76, *GOLD, .5), (255, 150, 50), 20, .55)
# DIRAMPAS. under the gold: Bodoni Moda Black italic, crimson metal with a red glow
fL = font('BodoniModa-Italic.ttf', 112, [900, 11]); T3 = 'DIRAMPAS.'; x3 = (W - width(D, T3, fL, 6)) / 2; Y3 = 1400
m3 = layer(lambda d: run(d, x3, Y3, T3, fL, (255, 255, 255, 255), 6)).split()[3]
img = stamp(img, m3, metal(m3, Y3 + 22, 118, *RED, .35), (255, 40, 40), 30, .7, (30, 0, 2))
# the tagline: Bodoni Moda italic, cream, with a soft shadow
ft = font('BodoniModa-Italic.ttf', 50, [700, 11])
def tag(d, shadow=False):
    o = 4 if shadow else 0; k = (0, 0, 0, 235) if shadow else None
    ctext(d, 1560 + o, 'Dihalau dalam hujan…', ft, k or CREAM, 1)
    ctext(d, 1624 + o, 'Isnin ni dia duduk kerusi aku.', ft, k or GOLDC, 1)
img = Image.alpha_composite(img, layer(lambda d: tag(d, True)).filter(ImageFilter.GaussianBlur(6))); img = Image.alpha_composite(img, layer(tag))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.jpg', quality=94, subsampling=0, icc_profile=icc)
