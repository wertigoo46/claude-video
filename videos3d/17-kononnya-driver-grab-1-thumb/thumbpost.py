import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.3, .59, .11])
# grade: warm ballroom, rich shadows, a touch of contrast
sh = (1 - lum)[..., None] ** 2
a = a * (1 - .2 * sh) + np.array([.05, .02, .0]) * sh * .5
a = np.clip((a - .5) * 1.12 + .5, 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# warm key glow on Haziq's face and the key, the laughing pair a little darker
for cx, cy, rr, col in [(760, 720, 260, (.10, .07, .02)), (910, 770, 70, (.10, .10, .12))]:
    g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rr ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array(col))
left = np.clip(1 - xx / 520, 0, 1) * np.clip((yy - 600) / 300, 0, 1); a = a * (1 - .18 * left[..., None])
# dark top for the title, dark bottom for the tagline, vignette, grain
top = np.clip(1 - (yy - 230) / 330, 0, 1) ** 1.2; a = a * (1 - .75 * top[..., None])
bot = np.clip((yy - 1330) / 420, 0, 1) ** 1.2; a = a * (1 - .62 * bot[..., None])
v = 1 - .55 * np.clip((np.hypot((xx - W * .55) / (W * .65), (yy - H * .5) / (H * .62))) ** 2.2, 0, 1); a = a * v[..., None]
rng = np.random.default_rng(17); a = np.clip(a + rng.normal(0, .012, a.shape[:2])[..., None], 0, 1)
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
f_ep = ImageFont.truetype(BL, 34); f_k = ImageFont.truetype(BL, 84); f_t = ImageFont.truetype(BL, 114)
L1, L2 = 'KONONNYA', '“DRIVER GRAB”'
x1 = (W - width(D, L1, f_k, 10)) / 2; x2 = (W - width(D, L2, f_t, 2)) / 2; Y1, Y2 = 300, 392
WHITE, GOLD = (242, 244, 250, 255), (255, 200, 60, 255)
glow = layer(lambda d: run(d, x2, Y2, L2, f_t, (255, 170, 40, 255), 2)).filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(img, glow)
img = Image.alpha_composite(img, layer(lambda d: (run(d, x1, Y1 + 8, L1, f_k, (0, 0, 0, 230), 10), run(d, x2, Y2 + 10, L2, f_t, (0, 0, 0, 230), 2))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'EPISOD 1'; tw = width(d, s, f_ep, 15); x = (W - tw) / 2; run(d, x, 250, s, f_ep, (235, 238, 245, 235), 15)
    d.line([(x - 140, 273), (x - 28, 273)], fill=GOLD, width=4); d.line([(x + tw + 28, 273), (x + tw + 140, 273)], fill=GOLD, width=4)
    run(d, x1, Y1, L1, f_k, WHITE, 10); run(d, x2, Y2, L2, f_t, GOLD, 2)
img = Image.alpha_composite(img, layer(top))
# tagline over the dark bottom
f_tag = ImageFont.truetype(SER, 64)
for i, (ln, col) in enumerate([('Diorang gelakkan aku…', (240, 236, 226, 255)), ('GAJI DIORANG, AKU YANG BAYAR.', (255, 200, 60, 255))]):
    f = f_tag if i == 0 else ImageFont.truetype(SER, 58)
    tw = width(D, ln, f); TX, TGY = (W - tw) / 2, 1480 + i * 88
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY + 6), ln, font=f, fill=(0, 0, 0, 245))).filter(ImageFilter.GaussianBlur(8)))
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY), ln, font=f, fill=col)))
img.convert('RGB').save(out, quality=94, subsampling=0)
