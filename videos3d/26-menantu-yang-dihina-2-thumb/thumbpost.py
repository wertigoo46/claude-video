import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.3, .59, .11])
# grade: the wedding hall, warm light, teal-ish shadows, a touch of contrast
sh = (1 - lum)[..., None] ** 2
a = a * (1 - .22 * sh) + np.array([.0, .02, .045]) * sh * .5
a = np.clip((a - .5) * 1.12 + .5, 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# warm glow on Mak's, Arif's and Izzah's faces
for cx, cy, rr, col in [(110, 600, 220, (.05, .03, .02)), (870, 560, 240, (.06, .04, .02)), (540, 720, 180, (.04, .03, .02))]:
    g = np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * rr ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array(col))
# dark band across the middle for the title, dark bottom for the tagline, vignette, grain
band = np.exp(-((yy - 1420) / 260) ** 2); a = a * (1 - .72 * band[..., None])
bot = np.clip((yy - 1680) / 200, 0, 1) ** 1.2 * .5; a = a * (1 - bot[..., None])
v = 1 - .5 * np.clip((np.hypot((xx - W * .5) / (W * .68), (yy - H * .5) / (H * .62))) ** 2.2, 0, 1); a = a * v[..., None]
rng = np.random.default_rng(23); a = np.clip(a + rng.normal(0, .012, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
# typography: title block low (y 1190..1660, inside TikTok's 3:4 grid crop) under the surat kuasa; the faces above
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def run(d, x, y, s, font, fill, tracking=0):
    for ch in s: d.text((x, y), ch, font=font, fill=fill); x += d.textlength(ch, font=font) + tracking
    return x
def width(d, s, font, tracking=0): return sum(d.textlength(ch, font=font) for ch in s) + tracking * (len(s) - 1)
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
f_ep = ImageFont.truetype(BL, 34); f_k = ImageFont.truetype(BL, 84); f_t = ImageFont.truetype(BL, 122)
L1, L2 = 'MENANTU', 'YANG DIHINA'
x1 = (W - width(D, L1, f_k, 10)) / 2; x2 = (W - width(D, L2, f_t, 2)) / 2; Y1, Y2 = 1244, 1336
WHITE, GOLD = (242, 244, 250, 255), (255, 200, 60, 255)
glow = layer(lambda d: run(d, x2, Y2, L2, f_t, (255, 170, 40, 255), 2)).filter(ImageFilter.GaussianBlur(24))
img = Image.alpha_composite(img, glow)
img = Image.alpha_composite(img, layer(lambda d: (run(d, x1, Y1 + 8, L1, f_k, (0, 0, 0, 230), 10), run(d, x2, Y2 + 10, L2, f_t, (0, 0, 0, 230), 2))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'EPISOD 2'; tw = width(d, s, f_ep, 15); x = (W - tw) / 2; run(d, x, 1190, s, f_ep, (235, 238, 245, 235), 15)
    d.line([(x - 110, 1213), (x - 24, 1213)], fill=GOLD, width=4); d.line([(x + tw + 24, 1213), (x + tw + 110, 1213)], fill=GOLD, width=4)
    run(d, x1, Y1, L1, f_k, WHITE, 10); run(d, x2, Y2, L2, f_t, GOLD, 2)
img = Image.alpha_composite(img, layer(top))
# tagline right under the title, inside TikTok's 3:4 grid crop: y 1484..1640
f_tag = ImageFont.truetype(SER, 64)
for i, (ln, col) in enumerate([('“Memang patut jadi milik Arif.”', (240, 236, 226, 255)), ('TAPI RM2 JUTA DAH LESAP.', (255, 200, 60, 255))]):
    f = f_tag if i == 0 else ImageFont.truetype(SER, 70)
    tw = width(D, ln, f); TX, TGY = (W - tw) / 2, 1484 + i * 88
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY + 6), ln, font=f, fill=(0, 0, 0, 245))).filter(ImageFilter.GaussianBlur(8)))
    img = Image.alpha_composite(img, layer(lambda d: d.text((TX, TGY), ln, font=f, fill=col)))
img.convert('RGB').save(out, quality=94, subsampling=0)
