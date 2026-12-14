"""IG story poster post-process: water ripple on the reflection, grade, bloom, vignette, grain, typography; PNG + JPEG with sRGB ICC."""
import numpy as np, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageCms
src, outbase = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS); W, H = im.size
a = np.asarray(im).astype(np.float32) / 255
WL = 1068                                              # waterline (px)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# ripple distortion below the waterline
k = np.clip((yy - WL) / 40, 0, 1)
dx = (np.sin(yy * .09 + np.sin(xx * .01) * 1.5) * 1.3 + np.sin(yy * .031) * .9) * k
sx = np.clip(xx + dx, 0, W - 1).astype(int); sy = yy.astype(int)
a = a[sy, sx]
lum = a @ np.array([.3, .59, .11]); sh = (1 - lum)[..., None] ** 2
a = a * (1 - .15 * sh) + np.array([.015, .05, .1]) * sh
rm = np.clip((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) * 3, 0, 1)[..., None]
a = a * (1 - .2 * rm) + a * np.array([1.3, .85, .85]) * .2 * rm
a = np.clip((a - .5) * 1.08 + .5, 0, 1)
bright = np.clip((a - .55) / .45, 0, 1); bl = Image.fromarray((bright * 255).astype(np.uint8))
b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(16))) / 255.; b2 = np.asarray(bl.filter(ImageFilter.GaussianBlur(55))) / 255.
a = 1 - (1 - a) * (1 - .5 * b1) * (1 - .45 * b2)
# glint line on the water surface
gl = np.exp(-((yy - WL - 6) / 5) ** 2) * (np.sin(xx * .05) * .5 + .5) ** 3 * .18
a = 1 - (1 - a) * (1 - gl[..., None] * np.array([.7, .8, 1]))
v = 1 - .6 * np.clip((np.hypot((xx - W / 2) / (W * .65), (yy - H * .5) / (H * .6))) ** 2.2, 0, 1); a = a * v[..., None]
a = np.clip(a + np.random.default_rng(5).normal(0, .016, a.shape[:2])[..., None], 0, 1)
img = Image.fromarray((a * 255).astype(np.uint8)).convert('RGBA')
BL = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'; BO = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; SER = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
def layer(fn): L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); fn(ImageDraw.Draw(L)); return L
def ctext(d, y, s, f, fill, tr=0):
    ws = [d.textlength(c, font=f) for c in s]; tw = sum(ws) + tr * (len(s) - 1); x = (W - tw) / 2
    for c, w in zip(s, ws): d.text((x, y), c, font=f, fill=fill); x += w + tr
    return (W - tw) / 2, tw
fp = ImageFont.truetype(BO, 30); fe = ImageFont.truetype(BL, 34); fb = ImageFont.truetype(BL, 124); fm = ImageFont.truetype(BL, 184)
fbox = ImageFont.truetype(BL, 36); ft = ImageFont.truetype(SER, 46)
Y_P, Y_E, Y_B, Y_M = 262, 336, 382, 500
glow = layer(lambda d: ctext(d, Y_M, 'MERAH', fm, (255, 40, 30, 255), 4)).filter(ImageFilter.GaussianBlur(26))
img = Image.alpha_composite(Image.alpha_composite(img, glow), glow)
img = Image.alpha_composite(img, layer(lambda d: (ctext(d, Y_B + 10, 'BASIKAL', fb, (0, 0, 0, 210), 8), ctext(d, Y_M + 12, 'MERAH', fm, (0, 0, 0, 210), 4))).filter(ImageFilter.GaussianBlur(10)))
def top(d):
    s = 'JANGAN TERLEPAS'; ws = sum(d.textlength(c, font=fp) for c in s) + 6 * (len(s) - 1); px = (W - ws) / 2
    d.rounded_rectangle([px - 34, Y_P - 12, px + ws + 34, Y_P + 46], radius=29, fill=(200, 24, 20, 235))
    ctext(d, Y_P, s, fp, (255, 255, 255, 255), 6)
    x, tw = ctext(d, Y_E, 'EPISOD 1', fe, (236, 236, 240, 240), 15)
    d.line([(x - 120, Y_E + 21), (x - 26, Y_E + 21)], fill=(255, 60, 50, 230), width=4); d.line([(x + tw + 26, Y_E + 21), (x + tw + 120, Y_E + 21)], fill=(255, 60, 50, 230), width=4)
    ctext(d, Y_B, 'BASIKAL', fb, (242, 240, 232, 255), 8); ctext(d, Y_M, 'MERAH', fm, (228, 30, 24, 255), 4)
img = Image.alpha_composite(img, layer(top))
hm = np.zeros((H, W), np.uint8); hm[Y_M:Y_M + 88] = 255
hl = layer(lambda d: ctext(d, Y_M, 'MERAH', fm, (255, 130, 110, 110), 4)); hl.putalpha(Image.fromarray(np.minimum(np.asarray(hl.getchannel('A')), hm))); img = Image.alpha_composite(img, hl)
Y_T, Y_X = 1500, 1572
def bottom(d):
    ctext(d, Y_T, 'Di tebing… tiada sesiapa.', ft, (236, 232, 222, 255))
    s = 'TAYANGAN MALAM INI · 9:00'; ws = sum(d.textlength(c, font=fbox) for c in s) + 3 * (len(s) - 1); px = (W - ws) / 2
    d.rounded_rectangle([px - 36, Y_X - 16, px + ws + 36, Y_X + 58], radius=14, fill=(10, 12, 22, 200), outline=(228, 40, 30, 255), width=4)
    ctext(d, Y_X, s, fbox, (255, 255, 255, 255), 3)
img = Image.alpha_composite(img, layer(lambda d: ctext(d, Y_T + 5, 'Di tebing… tiada sesiapa.', ft, (0, 0, 0, 230))).filter(ImageFilter.GaussianBlur(6)))
img = Image.alpha_composite(img, layer(bottom))
icc = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
img = img.convert('RGB'); img.save(outbase + '.png', icc_profile=icc); img.save(outbase + '.jpg', quality=93, subsampling=0, icc_profile=icc)
