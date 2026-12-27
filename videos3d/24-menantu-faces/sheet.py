# Labelled comparison sheet: one row per character, three looks: current / detailed cartoon / realistic
import sys
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
names = ['DIN (Izzuddin)', 'IZZAH', 'ARIF', 'MAK MERTUA']
labels = ['BULAT (sekarang)', 'A: KECIL KEMAS', 'B: MANCUNG']
cw, ch, top, gap = 420, 500, 170, 64
W, H = cw * 3 + 40, top + (ch + gap) * 4
S = Image.new('RGB', (W, H), (18, 15, 13)); d = ImageDraw.Draw(S)
d.text((W // 2, 55), 'MENANTU YANG DIHINA', font=ImageFont.truetype(F, 54), fill=(255, 210, 74), anchor='mm')
d.text((W // 2, 115), 'gaya DETAIL  ·  3 pilihan hidung', font=ImageFont.truetype(F, 34), fill=(220, 220, 220), anchor='mm')
for i in range(4):
    y = top + i * (ch + gap)
    d.text((W // 2, y + 22), names[i], font=ImageFont.truetype(F, 34), fill=(255, 255, 255), anchor='mm')
    for k in range(3):
        im = Image.open(f'stills/shot{i * 3 + k:03d}.jpg').crop((180, 380, 900, 1160)).resize((cw, ch - 44), Image.LANCZOS)
        x = 10 + k * (cw + 10); S.paste(im, (x, y + 44))
        d.rectangle((x, y + ch - 40, x + cw, y + ch), fill=(0, 0, 0))
        d.text((x + cw // 2, y + ch - 20), labels[k], font=ImageFont.truetype(F, 26), fill=(255, 210, 74) if k else (200, 200, 200), anchor='mm')
S.save(sys.argv[1], quality=92)
