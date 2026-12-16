"""IG story poster Ep3 post-process: grade, bloom, window moonlight, vignette, grain, typography; PNG + JPEG with sRGB ICC.
IG safe zones: nothing important above y 250 or below y 1580."""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
src, outbase = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS); W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lum = a @ np.array([.3, .59, .11]); sh = (1 - lum)[..., None] ** 2
a = a * (1 - .15 * sh) + np.array([.015, .05, .1]) * sh
rm = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) * 3, 0, 1)[..., None]
a = a * (1 - .2 * rm) + a * np.array([1.3, .85, .85]) * .2 * rm
a = np.clip((a - .5) * 1.08 + .5, 0, 1)
bright = np.clip((a - .5) / .5, 0, 1); bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(14))) / 255.; b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(60))) / 255.
a = 1 - (1 - a) * (1 - .55 * b1) * (1 - .5 * b2)
# faint cold haze in the window opening (moonlit night outside), stronger toward the top
win = np.clip((yy - 300) / 40, 0, 1) * np.clip((1330 - yy) / 40, 0, 1) * np.clip((xx - 10) / 40, 0, 1) * np.clip((985 - xx) / 40, 0, 1)
a = 1 - (1 - a) * (1 - (win * np.clip(1 - (yy - 300) / 900, 0, 1) * .12)[..., None] * np.array([.6, .75, 1]))
# cold glow on the bell, red glow on the bike
for cx, cy, rr, col in [(470, 1290, 120, (.05, .12, .25)), (720, 920, 200, (.18, .02, .02)), (450, 700, 170, (.04, .1, .2))]:
    g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rr ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array(col))
v = 1 - .6 * np.clip((np.hypot((xx - W / 2) / (W * .65), (yy - H * .5) / (H * .6))) ** 2.2, 0, 1); a = a * v[..., None]
a = np.clip(a + np.random.default_rng(5).normal(0, .016, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; BO = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0):
    tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
fp = ImageFont.truetype(BO, 30); fe = ImageFont.truetype(BL, 34); ft_ = ImageFont.truetype(BL, 112)
fbox = ImageFont.truetype(BL, 34); ftag = ImageFont.truetype(SER, 50)
Y_P, Y_E, Y_T = 262, 338, 384
wb, wm, sp = width(D, 'BASIKAL', ft_, 4), width(D, 'MERAH', ft_, 4), 30; X0 = (W - (wb + sp + wm)) / 2
glow = layer(lambda d: run(d, X0 + wb + sp, Y_T, 'MERAH', ft_, (255, 40, 30, 255), 4)).filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(Image.alpha_composite(img, glow), glow)
img = Image.alpha_composite(img, layer(lambda d: (run(d, X0, Y_T + 10, 'BASIKAL', ft_, (0, 0, 0, 210), 4), run(d, X0 + wb + sp, Y_T + 10, 'MERAH', ft_, (0, 0, 0, 210), 4))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'JANGAN TERLEPAS'; ws = width(d, s, fp, 6); px = (W - ws) / 2
    d.rounded_rectangle([px - 34, Y_P - 12, px + ws + 34, Y_P + 46], radius=29, fill=(200, 24, 20, 235)); ctext(d, Y_P, s, fp, (255, 255, 255, 255), 6)
    x, tw = ctext(d, Y_E, 'EPISOD 3', fe, (236, 236, 240, 240), 15)
    d.line([(x - 120, Y_E + 21), (x - 26, Y_E + 21)], fill=(255, 60, 50, 230), width=4); d.line([(x + tw + 26, Y_E + 21), (x + tw + 120, Y_E + 21)], fill=(255, 60, 50, 230), width=4)
    run(d, X0, Y_T, 'BASIKAL', ft_, (242, 240, 232, 255), 4); run(d, X0 + wb + sp, Y_T, 'MERAH', ft_, (228, 30, 24, 255), 4)
img = Image.alpha_composite(img, layer(top))
TAG, BOX = 'Siapa yang bunyikan loceng tu…?', 'ESOK · KHAMIS 17 DIS · 6 PETANG'
Y_G, Y_X = 1408, 1486
img = Image.alpha_composite(img, layer(lambda d: ctext(d, Y_G + 5, TAG, ftag, (0, 0, 0, 235))).filter(ImageFilter.GaussianBlur(6)))
def bottom(d):
    ctext(d, Y_G, TAG, ftag, (238, 234, 224, 255))
    ws = width(d, BOX, fbox, 2); px = (W - ws) / 2
    d.rounded_rectangle([px - 34, Y_X - 16, px + ws + 34, Y_X + 56], radius=14, fill=(10, 12, 22, 210), outline=(228, 40, 30, 255), width=4)
    ctext(d, Y_X, BOX, fbox, (255, 255, 255, 255), 2)
img = Image.alpha_composite(img, layer(bottom))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
