# Hair sheet: Din (two-block) and Arif (middle part), front and three-quarter
import sys
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
labels = [('DIN  A', 'rambut Haziq (Driver Grab)'), ('DIN  B', 'two block, gaya Driver Grab'), ('ARIF  A', 'rambut Firdaus (Driver Grab)'), ('ARIF  B', 'middle part, gaya Driver Grab')]
cw, ch, top = 520, 750, 150
W, H = cw * 2 + 30, top + (ch + 20) * 2
S = Image.new('RGB', (W, H), (18, 15, 13)); d = ImageDraw.Draw(S)
d.text((W // 2, 55), 'MENANTU YANG DIHINA', font=ImageFont.truetype(F, 54), fill=(255, 210, 74), anchor='mm')
d.text((W // 2, 110), 'rambut watak lelaki', font=ImageFont.truetype(F, 32), fill=(220, 220, 220), anchor='mm')
for i in range(4):
    x, y = 10 + (i % 2) * (cw + 10), top + (i // 2) * (ch + 20)
    S.paste(Image.open(f'stills/shot{i:03d}.jpg').crop((40, 60, 1040, 1502)).resize((cw, ch), Image.LANCZOS), (x, y))
    d.rectangle((x, y + ch - 80, x + cw, y + ch), fill=(0, 0, 0))
    d.text((x + cw // 2, y + ch - 54), labels[i][0], font=ImageFont.truetype(F, 32), fill=(255, 255, 255), anchor='mm')
    d.text((x + cw // 2, y + ch - 20), labels[i][1], font=ImageFont.truetype(F, 24), fill=(255, 210, 74), anchor='mm')
S.save(sys.argv[1], quality=92)
