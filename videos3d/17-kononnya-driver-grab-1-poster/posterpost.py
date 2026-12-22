"""IG story poster Kononnya Driver Grab Episod 1 post-process: grade, bloom, vignette, grain, typography; PNG + JPEG with sRGB ICC.
IG safe zones: nothing important above y 250 or below y 1580."""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
src, outbase, BOX = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS); W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lum = a @ np.array([.3, .59, .11]); sh = (1 - lum)[..., None] ** 2
a = a * (1 - .18 * sh) + np.array([.01, .03, .08]) * sh          # night blue in the shadows
a = np.clip((a - .5) * 1.1 + .5, 0, 1)
bright = np.clip((a - .55) / .45, 0, 1); bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(14))) / 255.; b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(60))) / 255.
a = 1 - (1 - a) * (1 - .45 * b1) * (1 - .4 * b2)
# amber glow on the BMW's indicators and the key; warm light on his face
for cx, cy, rr, col in [(40, 1150, 90, (.35, .2, .02)), (380, 1150, 90, (.35, .2, .02)), (820, 830, 70, (.12, .12, .14)), (900, 800, 220, (.08, .05, .01))]:
    g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rr ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array(col))
# the lit hotel windows go dark so the title carries; dark bottom for the tagline and the date
top = np.clip(1 - (yy - 260) / 420, 0, 1) ** 1.1; a = a * (1 - .86 * top[..., None])
bot = np.clip((yy - 1340) / 380, 0, 1) ** 1.2; a = a * (1 - .6 * bot[..., None])
v = 1 - .6 * np.clip((np.hypot((xx - W / 2) / (W * .65), (yy - H * .52) / (H * .6))) ** 2.2, 0, 1); a = a * v[..., None]
a = np.clip(a + np.random.default_rng(23).normal(0, .014, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def width(d, s, f, tr=0): return sum(d.textlength(c, font=f) for c in s) + tr * (len(s) - 1)
def run(d, x, y, s, f, fill, tr=0):
    for c in s: d.text((x, y), c, font=f, fill=fill); x += d.textlength(c, font=f) + tr
def ctext(d, y, s, f, fill, tr=0):
    tw = width(d, s, f, tr); run(d, (W - tw) / 2, y, s, f, fill, tr); return (W - tw) / 2, tw
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
fe = ImageFont.truetype(BL, 34); fk = ImageFont.truetype(BL, 80); ft_ = ImageFont.truetype(BL, 112)
fbox = ImageFont.truetype(BL, 31); ftag = ImageFont.truetype(SER, 54)
GOLD = (255, 200, 60, 255)
Y_E, Y_T, Y_T2 = 262, 310, 396
L1, L2 = 'KONONNYA', '“DRIVER GRAB”'; X1 = (W - width(D, L1, fk, 10)) / 2; X2 = (W - width(D, L2, ft_, 2)) / 2
glow = layer(lambda d: run(d, X2, Y_T2, L2, ft_, (255, 170, 40, 255), 2)).filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(img, glow)
img = Image.alpha_composite(img, layer(lambda d: (run(d, X1, Y_T + 8, L1, fk, (0, 0, 0, 220), 10), run(d, X2, Y_T2 + 10, L2, ft_, (0, 0, 0, 220), 2))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    x, tw = ctext(d, Y_E, 'EPISOD 1', fe, (236, 236, 240, 240), 15)
    d.line([(x - 120, Y_E + 21), (x - 26, Y_E + 21)], fill=GOLD, width=4); d.line([(x + tw + 26, Y_E + 21), (x + tw + 120, Y_E + 21)], fill=GOLD, width=4)
    run(d, X1, Y_T, L1, fk, (242, 244, 250, 255), 10); run(d, X2, Y_T2, L2, ft_, GOLD, 2)
img = Image.alpha_composite(img, layer(top))
TAG = '“Nah. Tolong parkingkan.”'
Y_G, Y_X = 1400, 1502
img = Image.alpha_composite(img, layer(lambda d: ctext(d, Y_G + 5, TAG, ftag, (0, 0, 0, 235))).filter(ImageFilter.GaussianBlur(6)))
def bottom(d):
    ctext(d, Y_G, TAG, ftag, (238, 234, 224, 255))
    ws = width(d, BOX, fbox, 2); px = (W - ws) / 2
    d.rounded_rectangle([px - 34, Y_X - 16, px + ws + 34, Y_X + 56], radius=14, fill=(10, 12, 22, 210), outline=GOLD, width=4)
    ctext(d, Y_X, BOX, fbox, (255, 255, 255, 255), 2)
img = Image.alpha_composite(img, layer(bottom))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
