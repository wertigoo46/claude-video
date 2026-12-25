import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
lum = a @ np.array([.3, .59, .11])
# grade: deep blue shadows, golden highlights (dawn + heaven light)
sh = (1 - lum)[..., None] ** 2; hi = np.clip((lum - .45) / .55, 0, 1)[..., None]
a = a * (1 - .18 * sh) + np.array([.0, .03, .09]) * sh
a = a * (1 - .35 * hi) + a * np.array([1.12, 1.0, .78]) * .35 * hi
a = np.clip((a - .5) * 1.12 + .5, 0, 1)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# darken the sky top for the type
top = np.exp(-((yy - 560) / 330) ** 2)[..., None]
a = a * (1 - .5 * top)
img = Image.fromarray((a * 255).astype(np.uint8))
# bloom
bright = np.clip((np.asarray(img).astype(np.float32) / 255 - .6) / .4, 0, 1)
bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255
b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(80))).astype(np.float32) / 255
a = np.asarray(img).astype(np.float32) / 255
a = 1 - (1 - a) * (1 - .45 * b1) * (1 - .55 * b2)
# sunset glow through the window and a warm halo behind Amir
PX, PY = 640, 560
g1 = np.exp(-((xx - PX) ** 2 + (yy - PY) ** 2) / (2 * 230 ** 2))
a = 1 - (1 - a) * (1 - g1[..., None] * np.array([.55, .42, .2]))
g2 = np.exp(-((xx - 500) ** 2 + (yy - 1150) ** 2) / (2 * 300 ** 2))
a = 1 - (1 - a) * (1 - g2[..., None] * np.array([.2, .13, .04]))
# light rays from the peak
ang = np.arctan2(yy - PY, xx - PX); rays = (.5 + .5 * np.sin(ang * 22)) ** 6 * np.exp(-np.hypot(xx - PX, yy - PY) / 650)
a = 1 - (1 - a) * (1 - rays[..., None] * np.array([.22, .18, .09]))
v = 1 - .55 * np.clip((np.hypot((xx - W / 2) / (W * .62), (yy - H * .52) / (H * .58))) ** 2.2, 0, 1)
a = a * v[..., None]
rng = np.random.default_rng(7); a = np.clip(a + rng.normal(0, .014, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
# typography (inside the TikTok 3:4 crop, y 240..1680)
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
AR = '/usr/share/fonts/opentype/fonts-hosny-amiri/Amiri-Bold.ttf'
def layer(fn):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def run(d, x, y, s, font, fill, tr=0):
    for ch in s: d.text((x, y), ch, font=font, fill=fill); x += d.textlength(ch, font=font) + tr
    return x
def width(d, s, font, tr=0): return sum(d.textlength(ch, font=font) for ch in s) + tr * (len(s) - 1)
D = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
f_ep, f_a, f_b = ImageFont.truetype(BL, 34), ImageFont.truetype(BL, 62), ImageFont.truetype(BL, 150)
GOLD = (255, 206, 92, 255)
def centered(s, font, tr): return (W - width(D, s, font, tr)) / 2
A, B = 'NAK REZEKI LUAR BIASA?', 'BACA DOA NI'
XA, XB = centered(A, f_a, 2), centered(B, f_b, 3)
YA, YB = 408, 480
shadow = layer(lambda d: (run(d, XA, YA + 8, A, f_a, (0, 0, 0, 230), 2), run(d, XB, YB + 12, B, f_b, (0, 0, 0, 230), 3))).filter(ImageFilter.GaussianBlur(12))
img = Image.alpha_composite(img, shadow); img = Image.alpha_composite(img, shadow)
glow = layer(lambda d: run(d, XB, YB, B, f_b, (255, 170, 40, 255), 3)).filter(ImageFilter.GaussianBlur(26))
img = Image.alpha_composite(img, glow)
def top(d):
    s = 'SPECIAL JUMAAT'; tw = width(d, s, f_ep, 15); x = (W - tw) / 2; run(d, x, 352, s, f_ep, (250, 240, 220, 240), 15)
    d.line([(x - 130, 375), (x - 26, 375)], fill=GOLD, width=4); d.line([(x + tw + 26, 375), (x + tw + 130, 375)], fill=GOLD, width=4)
    run(d, XA, YA, A, f_a, (248, 246, 240, 255), 2)
img = Image.alpha_composite(img, layer(top))
# gold gradient fill for BACA DOA NI
mask = layer(lambda d: run(d, XB, YB, B, f_b, (255, 255, 255, 255), 3)).split()[3]
grad = np.zeros((H, W, 4), np.uint8); t = np.clip((yy - YB - 30) / 150, 0, 1)
grad[..., 0] = (255 - 10 * t).astype(np.uint8); grad[..., 1] = (232 - 70 * t).astype(np.uint8); grad[..., 2] = (140 - 100 * t).astype(np.uint8); grad[..., 3] = 255
gl = Image.fromarray(grad, 'RGBA'); gl.putalpha(mask); img = Image.alpha_composite(img, gl)
# the doa in Arabic, small, under the title
f_ar = ImageFont.truetype(AR, 54)
ARS = 'رَبِّ اغْفِرْ لِي وَهَبْ لِي مُلْكًا'
bb = D.textbbox((0, 0), ARS, font=f_ar, direction='rtl', language='ar'); XR = (W - (bb[2] - bb[0])) / 2 - bb[0]; YR = 700
PW = bb[2] - bb[0] + 90; img = Image.alpha_composite(img, layer(lambda d: d.rounded_rectangle([((W - PW) / 2, YR + bb[1] - 22), ((W + PW) / 2, YR + bb[3] + 22)], radius=40, fill=(12, 14, 30, 165), outline=(255, 206, 92, 200), width=3)))
img = Image.alpha_composite(img, layer(lambda d: d.text((XR, YR + 5), ARS, font=f_ar, fill=(0, 0, 0, 240), direction='rtl', language='ar')).filter(ImageFilter.GaussianBlur(8)))
img = Image.alpha_composite(img, layer(lambda d: d.text((XR, YR), ARS, font=f_ar, fill=(255, 238, 200, 255), direction='rtl', language='ar')))
f_s = ImageFont.truetype(BL, 30); s2 = 'DOA NABI SULAIMAN  ·  SURAH SAD : 35'
img = Image.alpha_composite(img, layer(lambda d: run(d, (W - width(D, s2, f_s, 6)) / 2, YR + bb[3] + 46, s2, f_s, (250, 236, 205, 235), 6)))
img.convert('RGB').save(out, quality=94, subsampling=0)
