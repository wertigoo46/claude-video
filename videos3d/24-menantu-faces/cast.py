# Final cast card: the approved look (DETAIL face, nose A) for the four main characters
import sys
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
names = [('DIN', 'Izzuddin, menantu'), ('IZZAH', 'isteri Din'), ('ARIF', 'biras, menantu kesayangan'), ('MAK MERTUA', '')]
cw, ch, top = 520, 700, 170
W, H = cw * 2 + 30, top + (ch + 20) * 2
S = Image.new('RGB', (W, H), (18, 15, 13)); d = ImageDraw.Draw(S)
d.text((W // 2, 60), 'MENANTU YANG DIHINA', font=ImageFont.truetype(F, 56), fill=(255, 210, 74), anchor='mm')
d.text((W // 2, 120), 'watak utama', font=ImageFont.truetype(F, 34), fill=(220, 220, 220), anchor='mm')
for i in range(4):
    x, y = 10 + (i % 2) * (cw + 10), top + (i // 2) * (ch + 20)
    S.paste(Image.open(f'stills/shot{i:03d}.jpg').crop((40, 200, 1040, 1546)).resize((cw, ch), Image.LANCZOS), (x, y))
    d.rectangle((x, y + ch - 86, x + cw, y + ch), fill=(0, 0, 0))
    d.text((x + cw // 2, y + ch - 58), names[i][0], font=ImageFont.truetype(F, 36), fill=(255, 255, 255), anchor='mm')
    if names[i][1]: d.text((x + cw // 2, y + ch - 22), names[i][1], font=ImageFont.truetype(F, 24), fill=(255, 210, 74), anchor='mm')
S.save(sys.argv[1], quality=92)
