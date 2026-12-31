"""Thumbnail post: warm golden grade on the sunset, a sun glow behind the masjid dome, soft bloom and a vignette."""
import numpy as np, sys
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255; H, W = a.shape[:2]
lum = a @ np.array([.3, .59, .11]); hi = np.clip((lum - .35) / .65, 0, 1)[..., None]
a = a * (1 - .45 * hi) + a * np.array([1.16, .98, .74]) * .45 * hi            # golden highlights (the pink sky turns amber)
sh = (1 - lum)[..., None] ** 2; a = a * (1 - .12 * sh) + np.array([.0, .02, .06]) * sh * .5
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
g = np.exp(-((xx - 520) ** 2 + (yy - 700) ** 2) / (2 * 260 ** 2)); a = 1 - (1 - a) * (1 - g[..., None] * np.array([.5, .36, .14]))
img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); b = np.clip((np.asarray(img).astype(np.float32) / 255 - .62) / .38, 0, 1)
bl = Image.fromarray((b * 255).astype(np.uint8)); b1 = np.asarray(bl.filter(ImageFilter.GaussianBlur(40))).astype(np.float32) / 255
a = 1 - (1 - np.asarray(img).astype(np.float32) / 255) * (1 - .35 * b1)
v = ((xx - W / 2) / (W * .75)) ** 2 + ((yy - H / 2) / (H * .7)) ** 2; a *= (1 - .45 * np.clip(v, 0, 1) ** 1.3)[..., None]
Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(out, quality=94)
