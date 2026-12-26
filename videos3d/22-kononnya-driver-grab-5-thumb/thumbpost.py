import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.3, .59, .11])
# grade: warm tungsten kitchen at night, teal-ish shadows, a touch of contrast
sh = (1 - lum)[..., None] ** 2
a = a * (1 - .22 * sh) + np.array([.0, .02, .045]) * sh * .5
a = np.clip((a - .5) * 1.12 + .5, 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# warm glow on Rina in the doorway, soft light on the handwriting
for cx, cy, rr, col in [(930, 660, 200, (.10, .06, .02)), (470, 1390, 230, (.07, .06, .04))]:
    g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rr ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array(col))
# dark band across the middle for the title, dark bottom for the tagline, vignette, grain
band = np.exp(-((yy - 930) / 165) ** 2); a = a * (1 - .7 * band[..., None])
bot = np.clip((yy - 1640) / 220, 0, 1) ** 1.2; a = a * (1 - .78 * bot[..., None])
v = 1 - .5 * np.clip((np.hypot((xx - W * .5) / (W * .68), (yy - H * .5) / (H * .62))) ** 2.2, 0, 1); a = a * v[..., None]
rng = np.random.default_rng(22); a = np.clip(a + rng.normal(0, .012, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
# typography: title block in the middle of the frame (y 800..1050), over my chest; the handwriting stays clear below it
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
x1 = (W - width(D, L1, f_k, 10)) / 2; x2 = (W - width(D, L2, f_t, 2)) / 2; Y1, Y2 = 850, 942
WHITE, GOLD = (242, 244, 250, 255), (255, 200, 60, 255)
glow = layer(lambda d: run(d, x2, Y2, L2, f_t, (255, 170, 40, 255), 2)).filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(img, glow)
img = Image.alpha_composite(img, layer(lambda d: (run(d, x1, Y1 + 8, L1, f_k, (0, 0, 0, 230), 10), run(d, x2, Y2 + 10, L2, f_t, (0, 0, 0, 230), 2))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'EPISOD 5'; tw = width(d, s, f_ep, 15); x = (W - tw) / 2; run(d, x, 796, s, f_ep, (235, 238, 245, 235), 15)
    d.line([(x - 140, 819), (x - 28, 819)], fill=GOLD, width=4); d.line([(x + tw + 28, 819), (x + tw + 140, 819)], fill=GOLD, width=4)
    run(d, x1, Y1, L1, f_k, WHITE, 10); run(d, x2, Y2, L2, f_t, GOLD, 2)
img = Image.alpha_composite(img, layer(top))
# tagline over the dark bottom, under the photo
f_tag = ImageFont.truetype(SER, 64)
for i, (ln, col) in enumerate([('Belakang gambar lama tu…', (240, 236, 226, 255)), ('ADA NAMA FIRDAUS.', (255, 90, 74, 255))]):
    f = f_tag if i == 0 else ImageFont.truetype(SER, 76)
    tw = width(D, ln, f); TX, TGY = (W - tw) / 2, 1700 + i * 88
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY + 6), ln, font=f, fill=(0, 0, 0, 245))).filter(ImageFilter.GaussianBlur(8)))
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY), ln, font=f, fill=col)))
img.convert('RGB').save(out, quality=94, subsampling=0)
