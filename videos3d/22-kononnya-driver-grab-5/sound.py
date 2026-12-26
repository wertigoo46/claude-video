"""Sound for 22-kononnya-driver-grab-5 (Kononnya Driver Grab, Episod 5): SFX + room tone (sfx.wav) and the series' CC0 orchestral
score (music.wav), slowed 12 % (calm, still tense; its final chord lands on BERSAMBUNG). Every cut and re-hook lands on a soft hit; the
score drops to near silence before the big reveals ("sehari selepas dia meninggal", "24 Disember", "palsu", "Firdaus. Dua tahun.",
"Belakang aku") and ducks smoothly under every word. No laugh SFX. The helpers are reused from the Episod 2 sound.py."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR') for t in n.targets))]
DUR = 143.8; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N); g['here'] = ep2
put, hit, whoosh, swish, heart, subdrop, verb, load, noise, lp, hp, bp, t_, env = (g[k] for k in
    'put hit whoosh swish heart subdrop verb load noise lp hp bp t_ env'.split())
cloth, paperslide, rustle, tap, click, beep, stampthud, gulp, gasp, chairturn, creak, steps, shoestep, hum, revwhoosh, aircon, clock_bed = (g[k] for k in
    'cloth paperslide rustle tap click beep stampthud gulp gasp chairturn creak steps shoestep hum revwhoosh aircon clock_bed'.split())

def thump(): tt = t_(.25); return (lp(noise(.25), 250) * 1.4 + np.sin(2 * np.pi * 75 * tt)) * np.exp(-tt * 28) * .45          # something lands in the box / on the table
def softhit(v=.3): return hit(v) * .9
def jingle(d=.5): tt = t_(d); return sum(np.sin(2 * np.pi * f * tt + k) * np.exp(-tt * (9 + k)) for k, f in enumerate([2350, 3120, 4280, 5190])) * .05 * (1 + .5 * np.sin(tt * 70))
def ding(): tt = t_(1.6); return (np.sin(2 * np.pi * 1318 * tt) * .6 + np.sin(2 * np.pi * 2637 * tt) * .2) * np.exp(-tt * 3.2) * .16           # the lift arrives
def ring(): tt = t_(1.2); return (np.sin(2 * np.pi * 3520 * tt) + .5 * np.sin(2 * np.pi * 5280 * tt)) * np.exp(-tt * 4) * .05                   # a glint on the ring
def slide(d=1.2): tt = t_(d); return (lp(noise(d), 900) * .3 + hp(noise(d), 3000) * .05) * np.sin(np.pi * tt / d) ** 1.5 * .35                 # lift doors / glass door
def clunk(): tt = t_(.3); return (lp(noise(.3), 400) + np.sin(2 * np.pi * 95 * tt) * .8) * np.exp(-tt * 20) * .35
def walk(t0, n, gap=.5, v=.5, pan=0): [put(shoestep(), t0 + i * gap, v, pan) for i in range(n)]

def buzz(d=.42): tt = t_(d); return (lp(noise(d), 260) * .6 + np.sin(2 * np.pi * 165 * tt) * .5) * (np.sin(2 * np.pi * 165 * tt) > 0) * np.sin(np.pi * tt / d) ** .6 * .22   # phone vibrating on the duvet
def pop(v=1): tt = t_(.09); return np.sin(2 * np.pi * (1500 - 5000 * tt) * tt) * np.exp(-tt * 55) * .08 * v                                 # a message bubble
def nightbed(a, b, g=1.): d = b - a; tt = t_(d); put((lp(noise(d), 220) * .022 + bp(noise(d), 300, 900) * .004) * env(len(tt), .5, .5), a, g)  # far city at night
def turn(): tt = t_(.12); return (bp(noise(.12), 1500, 5000) * np.exp(-tt * 60) + np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 90) * .3) * .3  # the thumb-lock

# room tone: the board room (golden hour), my room at night, Aina's room, the lift memory, Rina's street and kitchen (a clock)
aircon(9.1, 35.2, 1.0); nightbed(35.2, 102.4, 1.0); nightbed(103.6, 108.35, 1.3); clock_bed(108.35, 143.8, .45); aircon(108.35, 143.8, .5)
put(hum(1.2), 102.4, .7)
# ---- cold open: the will; "sehari selepas dia meninggal"; title
put(hit(.55), 0.0, 1); put(paperslide(1.0), .3, .5); put(hit(.75), 2.48, 1); put(subdrop(), 2.48, .6); put(whoosh(), 5.0, .6); put(hit(.45), 5.3, 1)
# ---- the board room: Firdaus goes; the door shuts; the lock; he comes back to me
put(softhit(.3), 9.1, 1); put(slide(1.0), 9.9, .6); put(clunk(), 10.85, .5); put(softhit(.3), 10.9, 1); put(turn(), 11.5, 1.0)
put(softhit(.3), 12.55, 1); walk(12.5, 3, .5, .45, .2); put(cloth(.5), 13.7, .5)
# ---- "empat puluh juta"; "sampai dia sign sendiri"; "perangkap… umpannya"
put(softhit(.35), 14.55, 1); put(hit(.6), 15.9, 1); put(subdrop(), 15.9, .4); put(softhit(.3), 18.2, 1); put(cloth(.5), 18.4, .4)
put(softhit(.3), 21.95, 1); put(hit(.65), 23.8, 1); put(softhit(.35), 24.95, 1); put(hit(.45), 25.9, 1)
# ---- hand on my shoulder; "kau kena nampak kalah"; I smile
put(softhit(.3), 26.95, 1); put(cloth(.6), 27.3, .6); put(hit(.5), 31.4, 1); put(softhit(.3), 32.35, 1)
# ---- night; the phone buzzes; the clip; sejuta
put(hit(.5), 35.2, 1); put(softhit(.3), 36.85, 1); [put(buzz(), t, .9) for t in (37.0, 37.9, 38.6)]
put(softhit(.3), 39.25, 1); put(cloth(.4), 39.3, .4); put(hit(.5), 41.4, 1); put(softhit(.35), 43.2, 1); put(hit(.45), 44.45, 1)
# ---- the comments; Firdaus; the picture; the date
put(softhit(.3), 49.0, 1); put(swish(), 49.3, .35); put(softhit(.3), 50.6, 1); put(hit(.55), 52.1, 1); put(softhit(.3), 53.7, 1); put(tap(), 54.0, .8)
put(hit(.6), 55.4, 1); put(softhit(.3), 57.65, 1); put(hit(.8), 58.13, 1); put(subdrop(), 58.13, .6); put(softhit(.35), 59.75, 1)
# ---- the will; "25 Disember"; Firdaus' comment; my chest
put(softhit(.3), 61.7, 1); put(paperslide(1.0), 62.0, .7); put(hit(.7), 63.6, 1); put(softhit(.35), 65.4, 1); put(tap(), 66.0, .6); put(tap(), 66.25, .5)
put(softhit(.3), 68.6, 1); heart(68.8, 71.4, 84, .45); put(softhit(.3), 71.35, 1); put(hit(.85), 73.7, 1); put(subdrop(), 73.7, .6)
put(softhit(.3), 75.15, 1); put(hit(.6), 77.1, 1); [put(pop(.8), 76.5 + i * .23, .9, (-1) ** i * .2) for i in range(9)]
# ---- 2 a.m.: Aina
put(softhit(.3), 78.7, 1); put(buzz(), 80.6, 1.0); put(hit(.45), 82.0, 1); put(softhit(.3), 83.1, 1); put(pop(), 83.5, 1)
put(hit(.6), 87.65, 1); put(softhit(.3), 89.2, 1); put(pop(), 90.9, 1); put(softhit(.35), 90.9, 1); put(softhit(.3), 94.3, 1)
# ---- the envelope; "Rina."
put(softhit(.3), 97.45, 1); put(paperslide(.8), 98.6, .6); put(softhit(.3), 100.35, 1); put(hit(.65), 102.4, 1); put(whoosh(), 102.1, .4)
# ---- her house: the gate, the door, the kitchen; the cups; the photo
put(softhit(.3), 103.6, 1); walk(103.9, 5, .52, .45, .2); put(softhit(.35), 106.45, 1); put(creak(1.2, 140), 107.0, .7)
put(softhit(.3), 108.35, 1); walk(108.5, 4, .55, .4, -.2); put(hit(.5), 110.35, 1); put(softhit(.35), 112.3, 1)
put(softhit(.3), 113.9, 1); walk(114.6, 4, .55, .4, .2); put(hit(.5), 117.0, 1); put(softhit(.3), 121.35, 1); put(cloth(.5), 122.0, .6); put(cloth(.5), 123.5, .5)
put(hit(.9), 124.7, 1); put(subdrop(), 125.0, .7)
# ---- behind me, her voice; "Jadi sampul tu…"; BERSAMBUNG
put(hit(.6), 127.9, 1); heart(128.2, 131.2, 80, .4); put(softhit(.35), 131.3, 1); walk(131.7, 2, .6, .25, -.3)
put(softhit(.3), 134.4, 1); put(paperslide(.6), 134.6, .4); put(softhit(.35), 136.35, 1); put(hit(.55), 138.5, 1)
put(hit(1.0), 141.6, 1); put(subdrop(), 141.6, .85)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score: the series cue, slowed (atempo .877), offset so its final chord lands on BERSAMBUNG (141.6) =================
TEMPO = .877; CHORD = 141.6
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ep2 / 'sfx_src/score_m159_7.wav'), '-af', f'atempo={TEMPO}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
S1 = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
CH = 130.0 / TEMPO; OFF = CH - CHORD                                  # score time = t + OFF
M = np.zeros((N, 2)); src = S1[max(0, int(OFF * SR)):]; d0 = max(0, int(-OFF * SR)); n = min(N - d0, len(src)); M[d0:d0 + n] = src[:n]
M *= 10 ** (-24 / 20) / np.sqrt((M[int(25 * SR): int(95 * SR)] ** 2).mean())
tt = np.arange(N) / SR; G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(0, 1.2, 0, 1)
def dip(t0, depth, pre=1.4, back=.9): ramp(t0 - pre, t0 - pre + .5, 1, depth); hold(t0 - pre + .5, t0, depth); ramp(t0, t0 + back, depth, 1)
for t0, d in ((15.9, .5), (23.8, .4), (35.2, .5), (52.1, .45), (63.6, .4), (77.1, .45), (88.1, .45), (102.4, .4), (117.0, .45)): dip(t0, d)
ramp(1.4, 1.9, 1, .1); hold(1.9, 2.48, .1); ramp(2.48, 3.6, .1, .9)                            # "sehari selepas dia meninggal"
ramp(56.9, 57.5, 1, .08); hold(57.5, 58.13, .08); ramp(58.13, 59.4, .08, .85)                  # "24 Disember"
ramp(72.4, 73.0, 1, .06); hold(73.0, 73.7, .06); ramp(73.7, 75.0, .06, .85)                    # "wasiat ni palsu"
ramp(123.6, 124.2, 1, .05); hold(124.2, 125.0, .05); ramp(125.0, 126.4, .05, .7)               # "Firdaus. Dua tahun."
ramp(127.0, 127.6, .7, .1); hold(127.6, 128.9, .1); ramp(128.9, 130.2, .1, .6)                 # "Belakang aku…"
ramp(130.2, 139.9, .6, 1.0); ramp(139.9, 140.9, 1.0, .25); hold(140.9, CHORD, .25); hold(CHORD, DUR, 1.4)   # build… a breath… the chord
w = tt >= CHORD; G[w] *= np.clip(1 - (tt[w] - 143.0) / .7, 0, 1)
M *= G[:, None]
VO = load(str(here / 'voice.wav'))[:, 0][:N]; VO = np.pad(VO, (0, N - len(VO)))
fr = int(.02 * SR); act = np.repeat(np.sqrt(np.add.reduceat(VO ** 2, np.arange(0, N, fr)) / fr) > .008, fr)[:N].astype(float)
act = np.pad(act, (0, N - len(act)))
gd = np.empty(N); y = 0.0; aa = 1 - np.exp(-1 / (.12 * SR)); rr = 1 - np.exp(-1 / (.45 * SR))
for k in range(0, N, 48):
    tg = act[k]; y += (tg - y) * (1 - (1 - (aa if tg > y else rr)) ** 48); gd[k:k + 48] = y
M *= (1 - .55 * gd)[:, None]
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR, 'score offset', round(OFF, 2))
