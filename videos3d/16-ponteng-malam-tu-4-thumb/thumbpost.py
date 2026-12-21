import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.3, .59, .11])
# grade: deep blue-teal night, keep skin lit by the torch
sh = (1 - lum)[..., None] ** 2
a = a * (1 - .28 * sh) + np.array([.0, .03, .08]) * sh
a = np.clip((a - .5) * 1.14 + .48, 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8))
# bloom on the phone, the lit faces and the eye glints
bright = np.clip((np.asarray(img).astype(np.float32) / 255 - .6) / .4, 0, 1)
bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(60))).astype(np.float32) / 255
a = np.asarray(img).astype(np.float32) / 255
a = 1 - (1 - a) * (1 - .45 * b1) * (1 - .4 * b2)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# darken the shop so the black thing and its eyes carry it; cold glow round the eyes
dk = np.clip((yy - 300) / 400, 0, 1) * (1 - np.exp(-((xx - 540) ** 2) / (2 * 520 ** 2)) * .3); a = a * (1 - .32 * dk[..., None])
for cx, cy, rr, col in [(632, 940, 46, (.55, .65, .85)), (786, 960, 46, (.55, .65, .85)), (710, 950, 170, (.04, .08, .18))]:
    g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rr ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array(col))
bot = np.clip((yy - 1380) / 450, 0, 1) ** 1.3; a = a * (1 - .5 * bot[..., None])
# darken the empty upper wall so the title pops, plus vignette and grain
top = np.clip(1 - (yy - 200) / 560, 0, 1) ** 1.1
a = a * (1 - .8 * top[..., None])
v = 1 - .62 * np.clip((np.hypot((xx - W * .5) / (W * .62), (yy - H * .55) / (H * .6))) ** 2.2, 0, 1)
a = a * v[..., None]
rng = np.random.default_rng(16); a = np.clip(a + rng.normal(0, .016, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
# typography (inside the TikTok 3:4 crop, y 240..1680)
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def run(d, x, y, s, font, fill, tracking=0):
    for ch in s: d.text((x, y), ch, font=font, fill=fill); x += d.textlength(ch, font=font) + tracking
    return x
def width(d, s, font, tracking=0): return sum(d.textlength(ch, font=font) for ch in s) + tracking * (len(s) - 1)
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
f_ep = ImageFont.truetype(BL, 34); f_t = ImageFont.truetype(BL, 118)
L1, L2 = 'PONTENG', 'MALAM TU'
x1 = (W - width(D, L1, f_t, 6)) / 2; x2 = (W - width(D, L2, f_t, 6)) / 2; Y1, Y2 = 290, 410
WHITE, RED = (242, 244, 250, 255), (232, 36, 30, 255)
glow = layer(lambda d: run(d, x2, Y2, L2, f_t, (255, 40, 30, 255), 6)).filter(ImageFilter.GaussianBlur(26))
img = Image.alpha_composite(img, glow); img = Image.alpha_composite(img, glow)
img = Image.alpha_composite(img, layer(lambda d: (run(d, x1, Y1 + 10, L1, f_t, (0, 0, 0, 220), 6), run(d, x2, Y2 + 10, L2, f_t, (0, 0, 0, 220), 6))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'EPISOD AKHIR'; tw = width(d, s, f_ep, 15); x = (W - tw) / 2; run(d, x, 250, s, f_ep, (235, 238, 245, 235), 15)
    d.line([(x - 140, 273), (x - 28, 273)], fill=(255, 60, 50, 230), width=4); d.line([(x + tw + 28, 273), (x + tw + 140, 273)], fill=(255, 60, 50, 230), width=4)
    run(d, x1, Y1, L1, f_t, WHITE, 6); run(d, x2, Y2, L2, f_t, RED, 6)
img = Image.alpha_composite(img, layer(top))
# tagline over the dark bottom
f_tag = ImageFont.truetype(SER, 66)
for i, (ln, col) in enumerate([('Yang duduk dengan kami…', (240, 236, 226, 255)), ('BUKAN FARIS.', (255, 72, 58, 255))]):
    tw = width(D, ln, f_tag); TX, TGY = (W - tw) / 2, 1460 + i * 88
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY + 6), ln, font=f_tag, fill=(0, 0, 0, 245))).filter(ImageFilter.GaussianBlur(8)))
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY), ln, font=f_tag, fill=col)))
img.convert('RGB').save(out, quality=94, subsampling=0)
