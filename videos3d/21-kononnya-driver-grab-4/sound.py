"""Sound for 21-kononnya-driver-grab-4 (Kononnya Driver Grab, Episod 4): SFX + room tone (sfx.wav) and the series' CC0 orchestral
score (music.wav), slowed 12 % (calmer, still tense; its final chord lands on BERSAMBUNG). Every re-hook lands on a soft hit, the
score drops to near silence before the big reveals ("abang aku sendiri", "Mak aku", "tiga puluh", "pemilik", "dia senyum",
"dari awal") and ducks smoothly under every word. No laugh SFX. The helpers are reused from the Episod 2 sound.py."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR') for t in n.targets))]
DUR = 150.3; SR = 48000; N = int(SR * DUR)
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

# room tone: the board room, then the quiet lift / lobby, then the board room again
aircon(0, 73.2, 1.0); aircon(105.3, 148.4, 1.0); put(hum(31.0), 73.2, .5); put(hum(1.2), 104.2, .9)
# ---- cold open; "abang aku sendiri"; title
put(hit(.55), 0.0, 1); put(hit(.7), 2.92, 1); put(subdrop(), 2.92, .6); put(whoosh(), 5.0, .6); put(hit(.45), 5.3, 1)
# ---- "apa ayah janji dengan dia?"; ayah diam; Firdaus jawab
put(softhit(.3), 9.4, 1); put(rustle(.4), 10.5, .4); put(softhit(.3), 13.2, 1); put(softhit(.35), 14.47, 1); put(softhit(.3), 16.1, 1)
# ---- he steps to my father; hand on his shoulder; "tiga puluh tahun lepas"
put(softhit(.3), 18.55, 1); walk(18.7, 3, .45, .45, .3); put(cloth(.6), 20.4, .5); put(softhit(.3), 23.9, 1); put(hit(.5), 26.6, 1)
put(softhit(.35), 27.15, 1); put(softhit(.3), 29.3, 1)
# ---- he walks to my chair; sits; turns slowly
put(softhit(.3), 31.55, 1); walk(31.6, 6, .5, .45, -.3); put(softhit(.3), 34.45, 1); put(creak(), 35.2, .6); put(cloth(.5), 35.0, .45)
put(softhit(.3), 35.66, 1); put(softhit(.3), 37.9, 1); put(chairturn(2.0), 38.0, 1.1); put(softhit(.3), 40.25, 1); put(cloth(.5), 40.5, .5)
# ---- the ring; Aina bows her head
put(softhit(.3), 42.95, 1); put(ring(), 44.45, 1); put(softhit(.35), 45.45, 1); put(softhit(.3), 47.2, 1)
# ---- the glass door; two guards; the box
put(hit(.45), 49.25, 1); put(click(), 49.5, .9); put(slide(1.1), 49.55, .8); put(softhit(.3), 51.0, 1); walk(50.7, 5, .5, .5, .4)
put(softhit(.3), 52.47, 1); put(swish(), 53.75, .5); put(thump(), 54.25, 1.0); put(hit(.5), 54.27, 1)
put(softhit(.3), 55.5, 1); put(jingle(.6), 56.0, 1.0); put(swish(), 56.55, .35); put(jingle(.35), 57.05, .9); put(thump(), 57.05, .6)
# ---- "Kerja last kau, driver."; the whole room laughs (no laugh SFX); someone films it
put(hit(.5), 58.04, 1); put(softhit(.35), 60.0, 1); put(hit(.45), 61.58, 1); put(softhit(.3), 63.51, 1); put(beep(), 63.7, .5)
# ---- I lift the box; I smile; "Simpan sikit ketawa tu"
put(softhit(.3), 65.21, 1); put(cloth(.5), 66.1, .6); put(rustle(.4), 66.3, .5); put(softhit(.3), 67.24, 1); put(hit(.5), 69.27, 1); put(softhit(.35), 71.7, 1)
# ---- the lift; a hand; Rina; the envelope
put(softhit(.3), 73.25, 1); put(slide(2.0), 73.45, .7); put(hit(.55), 75.61, 1); put(clunk(), 75.8, .9); put(slide(.9), 76.05, .6)
put(softhit(.3), 77.05, 1); put(softhit(.3), 78.4, 1); put(paperslide(1.2), 78.8, .8); put(softhit(.3), 81.04, 1); put(softhit(.35), 83.0, 1)
put(softhit(.3), 85.04, 1); put(slide(.9), 86.45, .7); put(clunk(), 87.3, .6)
# ---- "Mak aku."; the wasiat; the lines
put(hit(.6), 87.47, 1); put(paperslide(1.1), 89.75, .8); put(hit(.5), 90.0, 1); put(softhit(.3), 91.31, 1); put(hit(.5), 92.9, 1)
put(softhit(.3), 94.56, 1); put(hit(.55), 96.1, 1); put(hit(.65), 97.43, 1); put(subdrop(), 97.6, .5)
# ---- my birthday; the button; up again
put(softhit(.3), 99.11, 1); heart(99.5, 101.9, 80, .4); put(hit(.6), 100.5, 1); put(softhit(.3), 102.0, 1); put(click(), 102.8, 1.0)
put(softhit(.3), 104.1, 1); put(ding(), 105.3, 1.0)
# ---- feet on the table; "Turunkan kaki kau. Itu meja aku."
put(softhit(.3), 105.42, 1); put(hit(.55), 108.34, 1); put(hit(.5), 110.47, 1)
# ---- the wasiat on the table; "…tak boleh pilih pemilik."
put(softhit(.3), 111.7, 1); put(paperslide(1.0), 112.3, .9); put(thump(), 113.25, .35); put(softhit(.3), 113.91, 1); put(softhit(.35), 116.05, 1)
put(hit(.9), 117.13, 1); put(subdrop(), 117.13, .7)
# ---- Firdaus goes pale; feet down; Aina lets go
put(softhit(.3), 118.13, 1); put(cloth(.8), 118.6, .6); put(thump(), 119.35, .4); heart(118.6, 121.0, 88, .45); put(gulp(), 120.5, .8)
put(softhit(.3), 121.0, 1); put(cloth(.6), 121.7, .6); put(hit(.45), 123.33, 1)
# ---- I wait for him to explode… he smiles
put(softhit(.3), 124.35, 1); put(rustle(.5), 124.6, .6); put(softhit(.3), 126.97, 1); put(hit(.5), 128.63, 1)
# ---- "Selamat hari jadi, Haziq…"; he knew; a test… or a trap
put(softhit(.3), 130.37, 1); put(softhit(.3), 133.26, 1); put(softhit(.3), 134.52, 1); put(hit(.65), 136.45, 1); put(subdrop(), 136.5, .5)
put(softhit(.35), 138.84, 1); put(softhit(.3), 139.9, 1); put(hit(.5), 141.96, 1); put(softhit(.3), 143.25, 1); put(hit(.5), 146.91, 1)
put(hit(1.0), 148.3, 1); put(subdrop(), 148.3, .85)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score: the series cue, slowed (atempo .877), offset so its final chord lands on BERSAMBUNG (148.3) =================
TEMPO = .877
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ep2 / 'sfx_src/score_m159_7.wav'), '-af', f'atempo={TEMPO}', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
S1 = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
CH = 130.0 / TEMPO; OFF = CH - 148.3                                  # score time = t + OFF
M = np.zeros((N, 2)); src = S1[max(0, int(OFF * SR)):]; d0 = max(0, int(-OFF * SR)); n = min(N - d0, len(src)); M[d0:d0 + n] = src[:n]
M *= 10 ** (-24 / 20) / np.sqrt((M[int(25 * SR): int(95 * SR)] ** 2).mean())
tt = np.arange(N) / SR; G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(0, 1.5, 0, 1)
def dip(t0, depth, pre=1.4, back=.9): ramp(t0 - pre, t0 - pre + .5, 1, depth); hold(t0 - pre + .5, t0, depth); ramp(t0, t0 + back, depth, 1)
for t0, d in ((2.92, .3), (27.15, .5), (54.25, .5), (58.04, .45), (69.27, .45), (75.61, .4), (92.9, .45), (108.34, .4)): dip(t0, d)
ramp(86.4, 87.0, 1, .1); hold(87.0, 88.8, .1); ramp(88.8, 90.0, .1, .8)                         # "Mak aku."
ramp(96.4, 97.0, .8, .1); hold(97.0, 98.0, .1); ramp(98.0, 99.2, .1, .8)                        # "tiga puluh"
ramp(99.3, 100.0, .8, .15); hold(100.0, 101.3, .15); ramp(101.3, 102.5, .15, 1)               # "hari jadi aku"
ramp(115.6, 116.2, 1, .06); hold(116.2, 117.13, .06); ramp(117.13, 118.3, .06, .8)            # "…pemilik."
ramp(126.6, 127.3, .8, .05); hold(127.3, 128.63, .05); ramp(128.63, 129.8, .05, .5)          # "Tapi… dia senyum."
hold(129.8, 136.0, .5); ramp(136.0, 136.45, .5, .08); hold(136.45, 137.0, .08); ramp(137.0, 138.5, .08, .7)   # "Ayah dah tahu…"
ramp(138.5, 146.6, .7, 1.0); ramp(146.6, 147.6, 1.0, .25); hold(147.6, 148.3, .25); hold(148.3, DUR, 1.4)     # build… a breath… the chord
w = tt >= 148.3; G[w] *= np.clip(1 - (tt[w] - 149.6) / .6, 0, 1)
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
