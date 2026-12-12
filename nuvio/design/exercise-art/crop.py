"""Cut the exercise sheets in sheets/ into one start and one end picture per exercise.

The sheets were made by the app owner with an AI image tool (prompts in README.md): a 4 x 3
grid, two exercises per row, START on the left and END on the right, a white label on top.
This removes the labels and writes assets/exercises/<slug>-start.jpg / -end.jpg.
Run from this folder:  python3 crop.py
"""
import numpy as np, re, json
from PIL import Image
SHEETS = {
 '1-chest.jpg': ['Barbell Bench Press','Dumbbell Bench Press','Incline Dumbbell Press','Push-up','Cable Fly','Chest Press Machine'],
 '2-back.jpg': ['Deadlift','Barbell Row','Pull-up','Lat Pulldown','Seated Cable Row','One-Arm Dumbbell Row'],
 '3-back-shoulders.webp': ['Inverted Row','Overhead Press','Dumbbell Shoulder Press','Lateral Raise','Face Pull','Rear Delt Fly'],
 '4-arms.jpg': ['Barbell Curl','Dumbbell Curl','Hammer Curl','Triceps Pushdown','Overhead Triceps Extension','Dips'],
 '5-legs-1.jpg': ['Back Squat','Goblet Squat','Bodyweight Squat','Leg Press','Leg Extension','Walking Lunge'],
 '6-legs-2.jpg': ['Reverse Lunge','Bulgarian Split Squat','Romanian Deadlift','Dumbbell Romanian Deadlift','Leg Curl','Hip Thrust'],
 '7-glutes-core.jpg': ['Glute Bridge','Kettlebell Swing','Standing Calf Raise','Hanging Leg Raise','Cable Crunch','Ab Wheel Rollout'],
}
slug = lambda n: re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')

def erase_label(a, cx, y0, band, half):
    """Paint the white label centred on x=cx in rows y0..y0+band with the background colour.
    The label is found from its pure-white core, then only light grey pixels inside its box
    (plus a small margin) are painted, so nearby bars and heads stay."""
    reg = a[y0:y0+band].astype(int)
    mn, mx = reg.min(2), reg.max(2)
    core = (mn > 185) & (mx - mn < 30)
    cols = core.any(0)
    L = R = None
    gap = 0; x = cx
    while x > max(cx-half, 0):
        x -= 1
        if cols[x]: L, gap = x, 0
        elif L is not None or cx - x > 60:
            gap += 1
            if gap > 22: break
    gap = 0; x = cx
    while x < min(cx+half, a.shape[1]-1):
        x += 1
        if cols[x]: R, gap = x, 0
        elif R is not None or x - cx > 60:
            gap += 1
            if gap > 22: break
    L = L if L is not None else R
    R = R if R is not None else L
    if L is None: return None
    # rows of the label: the first contiguous run of rows holding white text
    rr = np.where(core[:, L:R+1].sum(1) >= 1)[0]
    run = [rr[0]]
    for y in rr[1:]:
        if y - run[-1] <= 3: run.append(y)
        else: break
    t, b = max(run[0]-6, 0), min(run[-1]+7, band)
    l, r = max(L-8, 0), min(R+9, a.shape[1])
    # every pixel that is not background, in a window a bit larger than the label box
    T, B, Lw, Rw = max(t-6,0), min(b+6, band), max(l-8,0), min(r+8, a.shape[1])
    win = reg[T:B, Lw:Rw]
    bg = np.median(reg.reshape(-1,3)[(mx<40).reshape(-1)], axis=0)
    fg = np.abs(win - bg).max(2) > 9
    # connected components; keep those that leave the label box (figure, bars), paint the rest
    h, w = fg.shape
    seen = np.zeros_like(fg)
    paint = np.zeros_like(fg)
    for y0_ in range(h):
        for x0_ in range(w):
            if not fg[y0_, x0_] or seen[y0_, x0_]: continue
            stack = [(y0_, x0_)]; seen[y0_, x0_] = True; comp = []
            while stack:
                y, x = stack.pop(); comp.append((y, x))
                for dy in (-1,0,1):
                    for dx in (-1,0,1):
                        ny, nx = y+dy, x+dx
                        if 0 <= ny < h and 0 <= nx < w and fg[ny,nx] and not seen[ny,nx]:
                            seen[ny,nx] = True; stack.append((ny,nx))
            ys = [p[0] for p in comp]; xs = [p[1] for p in comp]
            inside = min(ys)+T >= t and max(ys)+T < b and min(xs)+Lw >= l and max(xs)+Lw < r
            if inside:
                for y, x in comp: paint[y, x] = True
    # letters that touch equipment join its component: still paint their white strokes
    inbox = np.zeros_like(fg); inbox[t-T:b-T, l-Lw:r-Lw] = True
    wmn, wmx = win.min(2), win.max(2)
    white = inbox & (wmn > 150) & (wmx - wmn < 40)
    halo = white.copy()
    for dy in (-2,-1,0,1,2):
        for dx in (-2,-1,0,1,2):
            halo |= np.roll(np.roll(white,dy,0),dx,1)
    paint |= white | (halo & inbox & (wmx - wmn < 40) & ((wmn > 60) | (wmx < bg.max()-4)))
    # grow the painted area by 1 px to catch the faint halo
    p2 = paint.copy()
    for dy in (-1,0,1):
        for dx in (-1,0,1):
            p2 |= np.roll(np.roll(paint,dy,0),dx,1)
    p2 &= ~(fg & ~paint)  # never paint over kept components
    blk = a[y0+T:y0+B, Lw:Rw]
    blk[p2] = bg.astype(np.uint8)
    return (l, r, t, b)

out = {}
for f, names in SHEETS.items():
    a = np.array(Image.open('sheets/'+f).convert('RGB'))
    H, W = a.shape[:2]
    cw, ch = W//4, H//3
    band = 44 if W == 1248 else 54
    for i, n in enumerate(names):
        r, c = divmod(i, 2)
        x0, y0 = c*2*cw, r*ch
        lr = erase_label(a, x0+cw, y0+3, band, 2*cw//2 - 10)
        out[n] = lr
        for k, part in enumerate(['start','end']):
            px = x0 + k*cw
            crop = a[y0+3:y0+ch-2, px+3:px+cw-2]
            Image.fromarray(crop).save(f'../../assets/exercises/{slug(n)}-{part}.jpg', quality=88)
# Dead Bug: two tall panels, crop around the figure to the same aspect as the grid cells
a = np.array(Image.open('sheets/8-dead-bug.jpg').convert('RGB'))
erase_label(a, 624, 0, 110, 300)
asp = 308/273
for k, part in enumerate(['start','end']):
    p = a[:, k*624+3:(k+1)*624-2]
    w = p.shape[1]; h = int(round(w/asp))
    cy = 440
    crop = p[cy-h//2: cy-h//2+h]
    Image.fromarray(crop).save(f'../../assets/exercises/dead-bug-{part}.jpg', quality=88)
if __name__ == '__main__': print({k:(tuple(int(x) for x in v) if v else None) for k,v in out.items()})
