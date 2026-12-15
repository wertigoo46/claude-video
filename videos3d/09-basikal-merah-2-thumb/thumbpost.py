import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
# moon centre (brightest blob)
lum = a @ np.array([.3, .59, .11]); top = lum.copy(); top[:, int(W * .4):] = 0; top[int(H * .5):] = 0; ys, xs = np.where(top > .85); cx, cy = (xs.mean(), ys.mean()) if len(xs) else (W / 2, H * .45)
# colour grade: teal shadows, warm-red kept, lifted blacks slightly
r, g, b = a[..., 0], a[..., 1], a[..., 2]
sh = (1 - lum)[..., None] ** 2
a = a * (1 - .18 * sh) + np.array([.02, .06, .11]) * sh
redmask = np.clip((r - np.maximum(g, b)) * 3, 0, 1)[..., None]
a = a * (1 - .25 * redmask) + a * np.array([1.25, .9, .9]) * .25 * redmask
a = np.clip((a - .5) * 1.08 + .5, 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8))
# bloom
bright = np.clip((np.asarray(img).astype(np.float32) / 255 - .55) / .45, 0, 1)
bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255
b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(60))).astype(np.float32) / 255
a = np.asarray(img).astype(np.float32) / 255
a = 1 - (1 - a) * (1 - .55 * b1) * (1 - .45 * b2)
# god rays: radial streaks from the moon
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ang = np.arctan2(yy - cy, xx - cx); dist = np.hypot(xx - cx, yy - cy)
streak = (np.sin(ang * 23) * .5 + .5) ** 6 * .6 + (np.sin(ang * 9 + 1.3) * .5 + .5) ** 8 * .5
rays = streak * np.exp(-dist / 520) * np.clip((dist - 170) / 120, 0, 1)
a = 1 - (1 - a) * (1 - rays[..., None] * np.array([.28, .34, .45]))
# red glow from bike side, cold glow around ghost
rg = np.exp(-((xx - W * .62) ** 2 + (yy - H * .78) ** 2) / (2 * 260 ** 2))
a = 1 - (1 - a) * (1 - rg[..., None] * np.array([.22, .02, .02]))
# vignette + grain
v = 1 - .62 * np.clip((np.hypot((xx - W / 2) / (W * .62), (yy - H * .47) / (H * .58))) ** 2.2, 0, 1)
a = a * v[..., None]
rng = np.random.default_rng(3); a = np.clip(a + rng.normal(0, .018, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
# typography
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def text_layer(draw_fn):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); draw_fn(ImageDraw.Draw(L)); return L
def centered(d, y, s, font, fill, tracking=0, stroke=0, sfill=None):
    widths = [d.textlength(ch, font=font) for ch in s]; tw = sum(widths) + tracking * (len(s) - 1); x = (W - tw) / 2
    for ch, w in zip(s, widths): d.text((x, y), ch, font=font, fill=fill, stroke_width=stroke, stroke_fill=sfill); x += w + tracking
    return (W - tw) / 2, tw
f_ep = ImageFont.truetype(BL, 36); f_b = ImageFont.truetype(BL, 124); f_m = ImageFont.truetype(BL, 184); f_t = ImageFont.truetype(SER, 54)
# glow for MERAH
glow = text_layer(lambda d: centered(d, 455, 'MERAH', f_m, (255, 40, 30, 255), tracking=4))
glow = glow.filter(ImageFilter.GaussianBlur(26))
img = Image.alpha_composite(img, glow); img = Image.alpha_composite(img, glow)
shadow = text_layer(lambda d: (centered(d, 330 + 10, 'BASIKAL', f_b, (0, 0, 0, 200), tracking=8), centered(d, 455 + 12, 'MERAH', f_m, (0, 0, 0, 200), tracking=4)))
img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(10)))
def title(d):
    x, tw = centered(d, 272, 'EPISOD 2', f_ep, (235, 235, 240, 235), tracking=15)
    d.line([(x - 140, 296), (x - 28, 296)], fill=(255, 60, 50, 230), width=4); d.line([(x + tw + 28, 296), (x + tw + 140, 296)], fill=(255, 60, 50, 230), width=4)
    centered(d, 330, 'BASIKAL', f_b, (242, 240, 232, 255), tracking=8)
    centered(d, 455, 'MERAH', f_m, (228, 30, 24, 255), tracking=4)
img = Image.alpha_composite(img, text_layer(title))
# subtle highlight on MERAH (top half lighter)
hl = text_layer(lambda d: centered(d, 455, 'MERAH', f_m, (255, 120, 100, 120), tracking=4)); hm = Image.new('L', (W, H), 0); ImageDraw.Draw(hm).rectangle([0, 455, W, 542], fill=255)
hl.putalpha(Image.fromarray(np.minimum(np.asarray(hl.getchannel('A')), np.asarray(hm)))); img = Image.alpha_composite(img, hl)
tg = text_layer(lambda d: centered(d, 1588, '“Tanya Abah kau…”', f_t, (236, 232, 222, 255)))
img = Image.alpha_composite(img, text_layer(lambda d: centered(d, 1594, '“Tanya Abah kau…”', f_t, (0, 0, 0, 220))).filter(ImageFilter.GaussianBlur(6)))
img = Image.alpha_composite(img, tg)
img.convert('RGB').save(out, quality=94, subsampling=0)
print('moon at', int(cx), int(cy))
