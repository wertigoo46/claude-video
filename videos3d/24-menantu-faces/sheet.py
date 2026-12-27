# Labelled comparison sheet: each character, current look (left) vs realistic (right), head-and-shoulders crops
import sys
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
names = ['DIN (Izzuddin)', 'IZZAH', 'ARIF', 'MAK MERTUA']
cw, ch = 520, 640; top = 150
W, H = cw * 4 + 50, top + (ch + 70) * 2 + 20
S = Image.new('RGB', (W, H), (18, 15, 13)); d = ImageDraw.Draw(S)
d.text((W // 2, 50), 'MENANTU YANG DIHINA  ·  muka watak', font=ImageFont.truetype(F, 50), fill=(255, 210, 74), anchor='mm')
d.text((W // 2, 105), 'kiri: gaya sekarang     kanan: lebih realistik', font=ImageFont.truetype(F, 32), fill=(220, 220, 220), anchor='mm')
for i in range(4):
    col, row = (i % 2) * 2, i // 2
    for k in range(2):
        im = Image.open(f'stills/shot{i * 2 + k:03d}.jpg').crop((70, 260, 1010, 1417)).resize((cw, ch), Image.LANCZOS)
        x = 10 + (col + k) * (cw + 10); y = top + row * (ch + 70)
        S.paste(im, (x, y))
        d.rectangle((x, y + ch - 44, x + cw, y + ch), fill=(0, 0, 0))
        d.text((x + cw // 2, y + ch - 22), ('SEKARANG' if k == 0 else 'REALISTIK'), font=ImageFont.truetype(F, 26), fill=(255, 210, 74) if k else (200, 200, 200), anchor='mm')
    x = 10 + col * (cw + 10); y = top + row * (ch + 70) + ch + 34
    d.text((x + cw + 5, y), names[i], font=ImageFont.truetype(F, 38), fill=(255, 255, 255), anchor='mm')
S.save(sys.argv[1], quality=92)
