import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.3, .59, .11])
r, g, b = a[..., 0], a[..., 1], a[..., 2]
# grade: teal shadows, keep the warm pelita, red bike and Abah's baju
sh = (1 - lum)[..., None] ** 2
a = a * (1 - .2 * sh) + np.array([.015, .05, .1]) * sh
redmask = np.clip((r - np.maximum(g, b)) * 3, 0, 1)[..., None]
a = a * (1 - .25 * redmask) + a * np.array([1.25, .88, .88]) * .25 * redmask
a = np.clip((a - .5) * 1.1 + .5, 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8))
# bloom (window, pelita, ghost eyes)
bright = np.clip((np.asarray(img).astype(np.float32) / 255 - .55) / .45, 0, 1)
bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(16))).astype(np.float32) / 255
b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(70))).astype(np.float32) / 255
a = np.asarray(img).astype(np.float32) / 255
a = 1 - (1 - a) * (1 - .5 * b1) * (1 - .5 * b2)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# cold glow around Hafiz's ghost, warm pool from the pelita, faint red bloom on the bike
cg = np.exp(-((xx - 740) ** 2 + (yy - 900) ** 2) / (2 * 260 ** 2))
a = 1 - (1 - a) * (1 - cg[..., None] * np.array([.04, .12, .24]))
wg = np.exp(-((xx - 490) ** 2 + (yy - 1370) ** 2) / (2 * 200 ** 2))
a = 1 - (1 - a) * (1 - wg[..., None] * np.array([.22, .12, .03]))
rg = np.exp(-((xx - 760) ** 2 + (yy - 1120) ** 2) / (2 * 220 ** 2))
a = 1 - (1 - a) * (1 - rg[..., None] * np.array([.12, .01, .01]))
# vignette + grain
v = 1 - .6 * np.clip((np.hypot((xx - W / 2) / (W * .62), (yy - H * .5) / (H * .58))) ** 2.2, 0, 1)
a = a * v[..., None]
rng = np.random.default_rng(5); a = np.clip(a + rng.normal(0, .018, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
# typography (all inside the TikTok 3:4 crop, y 240..1680)
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def run(d, x, y, s, font, fill, tracking=0):
    for ch in s: d.text((x, y), ch, font=font, fill=fill); x += d.textlength(ch, font=font) + tracking
    return x
def width(d, s, font, tracking=0): return sum(d.textlength(ch, font=font) for ch in s) + tracking * (len(s) - 1)
f_ep = ImageFont.truetype(BL, 34); f_t = ImageFont.truetype(BL, 104); f_tag = ImageFont.truetype(SER, 56)
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
TY = 288; sp = 30
wb, wm = width(D, 'BASIKAL', f_t, 4), width(D, 'MERAH', f_t, 4); X0 = (W - (wb + sp + wm)) / 2
def title(d, dy=0, cb=(242, 240, 232, 255), cm=(228, 30, 24, 255)):
    run(d, X0, TY + dy, 'BASIKAL', f_t, cb, 4); run(d, X0 + wb + sp, TY + dy, 'MERAH', f_t, cm, 4)
glow = layer(lambda d: run(d, X0 + wb + sp, TY, 'MERAH', f_t, (255, 40, 30, 255), 4)).filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(img, glow); img = Image.alpha_composite(img, glow)
img = Image.alpha_composite(img, layer(lambda d: title(d, 10, (0, 0, 0, 210), (0, 0, 0, 210))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'EPISOD AKHIR'; tw = width(d, s, f_ep, 15); x = (W - tw) / 2; run(d, x, 246, s, f_ep, (235, 235, 240, 235), 15)
    d.line([(x - 140, 269), (x - 28, 269)], fill=(255, 60, 50, 230), width=4); d.line([(x + tw + 28, 269), (x + tw + 140, 269)], fill=(255, 60, 50, 230), width=4)
    title(d)
img = Image.alpha_composite(img, layer(top))
L1, L2 = '“Rahsia 28 tahun…', 'akhirnya terbongkar.”'
f_tag2 = ImageFont.truetype(SER, 60)
for i, (ln, col) in enumerate([(L1, (240, 234, 222, 255)), (L2, (255, 70, 56, 255))]):
    tw = width(D, ln, f_tag2); TX, TGY = (W - tw) / 2, 1450 + i * 78
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY + 6), ln, font=f_tag2, fill=(0, 0, 0, 240))).filter(ImageFilter.GaussianBlur(7)))
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY), ln, font=f_tag2, fill=col)))
img.convert('RGB').save(out, quality=94, subsampling=0)
