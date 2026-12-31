"""TikTok cover, Special Jumaat: Doa Nabi Musa (Jumaat pertama 2027). A premium sunset one-sheet: Amir from behind, hands raised before
the window, the masjid dome in the glow; warm golden grade, bloom, light rays, a little dust; engraved gold and champagne metal type.
The doa itself is NOT shown (the viewer has to watch to learn it). All type sits well inside TikTok's centre 3:4 crop (y 240..1680):
here y 400..1520 with wide side margins. Fonts (SIL OFL, fonts/): Cinzel Decorative, Cinzel, Bodoni Moda, Italiana, Great Vibes, Cormorant.
usage: python3 thumbpost.py <plate.jpg> <out.jpg>"""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
src, out = sys.argv[1], sys.argv[2]; W, H = 1080, 1920; F = __file__.rsplit('/', 1)[0] + '/fonts/' if '/' in __file__ else 'fonts/'
a = np.asarray(Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# ---- grade: amber highlights, deep warm-brown shadows with a hint of teal, a soft S-curve
lum = a @ np.array([.3, .59, .11]); hi = np.clip((lum - .3) / .7, 0, 1)[..., None]
a = a * (1 - .55 * hi) + a * np.array([1.2, .97, .7]) * .55 * hi
sh = (1 - lum)[..., None] ** 2.2; a = a * (1 - .2 * sh) + np.array([.02, .035, .05]) * sh
a = np.clip(a, 0, 1); a = a + (a - a ** 2) * (a - .5) * .9
# ---- the sun behind the dome: a warm core, a wide halo, rays fanning down through the window
SX, SY = 545, 760
d2 = (xx - SX) ** 2 + (yy - SY) ** 2
a = 1 - (1 - a) * (1 - np.exp(-d2 / (2 * 120 ** 2))[..., None] * np.array([.75, .6, .3]))
a = 1 - (1 - a) * (1 - np.exp(-d2 / (2 * 420 ** 2))[..., None] * np.array([.28, .17, .05]))
ang = np.arctan2(yy - SY, xx - SX); rays = (.5 + .5 * np.cos(ang * 22)) ** 6 * (.5 + .5 * np.cos(ang * 9 + 1.3)) ** 2
rays *= np.exp(-np.sqrt(d2) / 650) * (yy > SY - 200)
a = 1 - (1 - a) * (1 - (rays * .22)[..., None] * np.array([1, .8, .5]))
# ---- bloom
img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); b = np.clip((np.asarray(img).astype(np.float32) / 255 - .6) / .4, 0, 1)
bl = Image.fromarray((b * 255).astype(np.uint8)); b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255; b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(70))).astype(np.float32) / 255
a = 1 - (1 - np.asarray(img).astype(np.float32) / 255) * (1 - .3 * b1) * (1 - .45 * b2)
# ---- dust in the light
r = np.random.default_rng(5)
for _ in range(240):
    x, y = r.uniform(80, 1000), r.uniform(300, 1500); s = r.uniform(1.2, 4.5); k = r.uniform(.15, .6) * np.exp(-((x - SX) ** 2 + (y - SY) ** 2) / (2 * 500 ** 2))
    x0, x1, y0, y1 = int(max(0, x - 12)), int(min(W, x + 12)), int(max(0, y - 12)), int(min(H, y + 12))
    g = np.exp(-((xx[y0:y1, x0:x1] - x) ** 2 + (yy[y0:y1, x0:x1] - y) ** 2) / (2 * s ** 2))[..., None] * k
    a[y0:y1, x0:x1] = 1 - (1 - a[y0:y1, x0:x1]) * (1 - g * np.array([1, .85, .55]))
# ---- shading for the type: a soft dark band behind the title (top) and behind the hook (bottom), and a vignette
a *= (1 - .5 * np.exp(-((yy - 560) / 230) ** 2))[..., None]
a *= (1 - .55 * np.clip((yy - 1150) / 500, 0, 1) ** 1.2)[..., None]
v = ((xx - W / 2) / (W * .72)) ** 2 + ((yy - H * .47) / (H * .66)) ** 2; a *= (1 - .55 * np.clip(v, 0, 1) ** 1.4)[..., None]
img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert('RGBA')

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
    im = Image.fromarray((np.clip(col + bev * .55, 0, 1) * 255).astype(np.uint8)).convert('RGBA'); im.putalpha(mask); return im
def stamp(img, mask, metal_im, glow_col=(255, 160, 60), glow=24, ga=.6, edge=(50, 24, 6)):
    g = Image.new('RGBA', (W, H), glow_col + (0,)); g.putalpha(mask.filter(ImageFilter.GaussianBlur(glow)).point(lambda v: int(v * ga))); img = Image.alpha_composite(img, g)
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.putalpha(mask.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * .95))); img = Image.alpha_composite(img, Image.fromarray(np.roll(np.asarray(s), 7, 0)))
    e = Image.new('RGBA', (W, H), edge + (0,)); e.putalpha(mask.filter(ImageFilter.MaxFilter(5))); img = Image.alpha_composite(img, e)
    return Image.alpha_composite(img, metal_im)
GOLD = (np.array([1., .96, .74]), np.array([.96, .74, .32]), np.array([.62, .36, .1]))
CHAMP = (np.array([1., 1., .97]), np.array([.95, .9, .8]), np.array([.7, .6, .46]))
CREAM, GOLDC = (248, 240, 224, 255), (242, 200, 116, 255)
def ornament(d, y, x, tw, gap=30, L=150):
    for p, q in ((x - gap - L, x - gap), (x + tw + gap, x + tw + gap + L)): d.line([(p, y), (q, y)], fill=(235, 186, 96, 235), width=2)
    for cx in (x - gap + 10, x + tw + gap - 10): d.polygon([(cx, y - 6), (cx + 6, y), (cx, y + 6), (cx - 6, y)], fill=GOLDC)
# 1. SPECIAL JUMAAT, wide Italiana between two rules
fe = font('Italiana-Regular.ttf', 42)
def head(d): x, tw = ctext(d, 400, 'SPECIAL JUMAAT', fe, GOLDC, 14); ornament(d, 426, x, tw)
img = Image.alpha_composite(img, layer(lambda d: ctext(d, 403, 'SPECIAL JUMAAT', fe, (0, 0, 0, 200), 14)).filter(ImageFilter.GaussianBlur(5))); img = Image.alpha_composite(img, layer(head))
# 2. JUMAAT PERTAMA (champagne metal) and 2027 (big gold metal)
f1 = font('CinzelDecorative-Black.ttf', 92); T1 = 'JUMAAT PERTAMA'; tr1 = 2
while width(D, T1, f1, tr1) > 860: f1 = font('CinzelDecorative-Black.ttf', f1.size - 2)
x1 = (W - width(D, T1, f1, tr1)) / 2; Y1 = 470
m1 = layer(lambda d: run(d, x1, Y1, T1, f1, (255, 255, 255, 255), tr1)).split()[3]; img = stamp(img, m1, metal(m1, Y1 + 18, f1.size * .95, *CHAMP, .45), (255, 170, 70), 22, .45)
f2 = font('CinzelDecorative-Black.ttf', 230); T2 = '2027'; x2 = (W - width(D, T2, f2, 10)) / 2; Y2 = 548
m2 = layer(lambda d: run(d, x2, Y2, T2, f2, (255, 255, 255, 255), 10)).split()[3]; img = stamp(img, m2, metal(m2, Y2 + 50, 220, *GOLD, .55), (255, 150, 50), 34, .6)
# 3. the hook (bottom): a question, then the promise, the doa kept hidden
fq = font('BodoniModa-Italic.ttf', 104, [900, 11]); T3 = 'Doa apa ni?'; x3 = (W - width(D, T3, fq, 3)) / 2; Y3 = 1218
m3 = layer(lambda d: run(d, x3, Y3, T3, fq, (255, 255, 255, 255), 3)).split()[3]; img = stamp(img, m3, metal(m3, Y3 + 24, 110, *CHAMP, .4), (255, 170, 80), 26, .5)
fs = font('GreatVibes-Regular.ttf', 84)
def script(d, sh=False): o = 4 if sh else 0; ctext(d, 1345 + o, 'baca sebelum Maghrib', fs, (0, 0, 0, 230) if sh else GOLDC, 1)
img = Image.alpha_composite(img, layer(lambda d: script(d, True)).filter(ImageFilter.GaussianBlur(5))); img = Image.alpha_composite(img, layer(script))
ft = font('BodoniModa-Italic.ttf', 40, [600, 11])
def tag(d, sh=False):
    o = 3 if sh else 0; k = (0, 0, 0, 235) if sh else None
    ctext(d, 1458 + o, 'Lepas doa ni, Allah terus bagi dia', ft, k or CREAM, 1)
    ctext(d, 1508 + o, 'tempat berlindung, kerja… dan isteri.', ft, k or GOLDC, 1)
img = Image.alpha_composite(img, layer(lambda d: tag(d, True)).filter(ImageFilter.GaussianBlur(5))); img = Image.alpha_composite(img, layer(tag))
img = Image.alpha_composite(img, layer(lambda d: [d.line([(W / 2 - 60, 1440), (W / 2 + 60, 1440)], fill=(235, 186, 96, 200), width=2), d.polygon([(W / 2, 1434), (W / 2 + 6, 1440), (W / 2, 1446), (W / 2 - 6, 1440)], fill=GOLDC)]))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img.convert('RGB').save(out, quality=95, subsampling=0, icc_profile=icc)
