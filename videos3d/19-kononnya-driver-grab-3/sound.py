"""Sound for 19-kononnya-driver-grab-3 (Kononnya Driver Grab, Episod 3): SFX + room tone (sfx.wav) and the series' CC0 orchestral
score (music.wav). Every line lands on a soft hit, the score drops to near silence before each big reveal (the fake clip, "aku yang
bayar", "Keputusan… tetap", "Ayah?") and its final chord lands on BERSAMBUNG. Voice-forward: the score sits low and ducks smoothly
under every word (no pumping). The helpers are reused from the Episod 2 sound.py."""
import ast, pathlib, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR') for t in n.targets))]
DUR = 131.0; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N); g['here'] = ep2
H = {k: g[k] for k in g if callable(g[k])}
put, hit, whoosh, swish, heart, subdrop, verb, load, noise, lp, hp, bp, t_, env = (g[k] for k in
    'put hit whoosh swish heart subdrop verb load noise lp hp bp t_ env'.split())
cloth, paperslide, rustle, tap, click, beep, stampthud, gulp, gasp, chairturn, creak, steps, shoestep, hum, revwhoosh, aircon, clock_bed = (g[k] for k in
    'cloth paperslide rustle tap click beep stampthud gulp gasp chairturn creak steps shoestep hum revwhoosh aircon clock_bed'.split())

def rollback(d=.9): tt = t_(d); return (lp(noise(d), 500) * .25 + bp(noise(d), 120, 400) * .3) * np.sin(np.pi * tt / d) ** 1.2 * .5     # office chair rolling back
def hiss_tv(): tt = t_(.25); return hp(noise(.25), 2500) * np.exp(-tt * 14) * .12 + np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 10) * .05      # screen switching on
def thump(): tt = t_(.25); return (lp(noise(.25), 250) * 1.4 + np.sin(2 * np.pi * 75 * tt)) * np.exp(-tt * 28) * .45                         # folder put down
def softhit(v=.3): return hit(v) * .9

B = [0, 6.55, 12.6, 16.6, 21.5, 23.85, 29.1, 31.7, 34.85, 36.6, 40.55, 45.35, 48.75, 52.35, 56.9, 59.15, 62.85, 66.75, 68.6, 72.85, 76.6,
     80.45, 82.55, 87.25, 91.9, 94.7, 97.75, 100.8, 105.1, 108.3, 110.75, 112.4, 114.85, 117.3, 120.4, 125.0, 131.0]
# room tone under the whole board room (not the ballroom insert)
aircon(0, 59.15, 1.0); aircon(62.85, 129.0, 1.0)
# ---- 0 COLD OPEN: the name plate; the stamp on "digantung"
put(hit(.55), 0.0, 1); put(stampthud(), 2.54, 1.3); put(hit(.6), 2.56, 1); put(verb(swish(), .6), 2.4, .3)
# ---- title
put(whoosh(), 6.25, .6); put(hit(.45), 6.55, 1); put(softhit(.3), 10.8, 1)
# ---- Rina; Firdaus is only a messenger
put(softhit(.3), 12.6, 1); put(softhit(.35), 15.5, 1); put(softhit(.3), 16.6, 1); put(cloth(.6), 17.3, .5); put(softhit(.35), 19.8, 1)
# ---- the board room; the screen; the fake clip
put(softhit(.3), 21.5, 1); put(hiss_tv(), 24.3, 1.0); put(softhit(.35), 23.85, 1); put(subdrop(), 25.85, .55); put(hit(.55), 25.88, 1)
# ---- every eye on me; "Undi"
put(softhit(.3), 29.1, 1); for_ = [put(cloth(.4), 29.4 + .12 * i, .25, (-1) ** i * .4) for i in range(5)]
put(hit(.45), 31.9, 1); put(tap(), 32.05, 1.2)
# ---- seven hands
put(softhit(.3), 34.85, 1); [put(cloth(.35), 35.0 + o, .35, (-1) ** i * .5) for i, o in enumerate([0, .35, .15, .5, .25, .6, .42])]
put(softhit(.3), 36.6, 1); put(softhit(.35), 39.3, 1)
# ---- Firdaus laughs (his own laugh is in the voice); "Ketawalah"
put(softhit(.3), 40.55, 1); put(softhit(.3), 45.35, 1); put(softhit(.3), 48.75, 1)
# ---- I stand up; "boleh aku tunjuk satu video juga"
put(softhit(.35), 52.35, 1); put(rollback(1.0), 52.7, 1.2); put(cloth(.7), 52.6, .6); put(softhit(.3), 56.9, 1)
# ---- the hotel; "aku yang punya"; every corner a camera
put(softhit(.3), 59.15, 1); put(hit(.6), 62.2, 1); put(revwhoosh(), 62.2, .45)
put(hit(.4), 62.85, 1); put(hum(3.8), 62.9, .8); [put(beep(), 63.3 + .62 * i, .35) for i in range(6)]
# ---- play; the CCTV; my calm voice
put(softhit(.35), 66.75, 1); put(click(), 67.55, 1.1); put(hiss_tv(), 67.62, .9); put(softhit(.3), 68.6, 1); put(softhit(.3), 70.05, 1)
# ---- Firdaus goes pale
put(hit(.45), 72.85, 1); heart(73.2, 76.4, 84, .5); put(gulp(), 75.3, .9)
# ---- the ring; "aku yang bayar"; she lets go
put(softhit(.3), 76.6, 1); put(softhit(.35), 79.6, 1); put(hit(.6), 80.6, 1); put(subdrop(), 80.6, .5)
put(softhit(.3), 82.55, 1); put(cloth(1.4), 84.0, .45)
# ---- "siapa driver?"
put(softhit(.35), 87.25, 1); put(hit(.55), 89.9, 1)
# ---- but the chairman doesn't look at the screen; he turns to Rina; she nods
put(softhit(.3), 91.9, 1); put(chairturn(1.8), 92.4, 1.2); put(softhit(.3), 94.7, 1); heart(95.0, 97.6, 92, .45)
# ---- "Keputusan… tetap." (the score is gone; one heavy hit on "tetap")
put(softhit(.25), 97.75, 1); put(hit(.9), 99.4, 1); put(subdrop(), 99.4, .7)
# ---- the folder; "Semua dah siap, Tan Sri"
put(softhit(.3), 100.8, 1); put(paperslide(1.2), 101.1, .9); put(thump(), 102.4, .8); put(softhit(.3), 105.1, 1)
put(rustle(.5), 105.3, .6); put(hit(.55), 106.95, 1); put(softhit(.3), 108.3, 1); put(hit(.5), 108.55, 1)
# ---- "Ayah?" — the chair turns back; my father
put(hit(.7), 110.75, 1); put(chairturn(1.6), 111.05, 1.3); put(hit(.65), 112.4, 1); put(subdrop(), 112.4, .6); put(rustle(.4), 112.9, .4)
put(softhit(.3), 114.85, 1); put(softhit(.35), 117.3, 1); put(softhit(.3), 118.9, 1)
# ---- "Ayah aku sendiri… pilih orang yang hina aku."
put(softhit(.4), 120.4, 1); heart(120.8, 124.8, 76, .45)
# ---- the last question; black; BERSAMBUNG
put(softhit(.35), 125.0, 1); put(hit(.4), 126.3, 1); put(hit(1.0), 129.0, 1); put(subdrop(), 129.0, .85)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score: the series' CC0 orchestral cue, offset so its final chord lands on BERSAMBUNG =================
S1 = load('sfx_src/score_m159_7.wav'); OFF = 130.0 - 129.35        # score time = t + OFF; its drop-out (80.5–83.5) falls on "aku yang bayar"
M = np.zeros((N, 2)); src = S1[int(OFF * SR):]; n = min(N, len(src)); M[:n] = src[:n]
M *= 10 ** (-24 / 20) / np.sqrt((M[int(20 * SR): int(80 * SR)] ** 2).mean())   # lower than Episod 2 (-22): the voice comes first
tt = np.arange(N) / SR; G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(0, 1.0, 0, 1)
def dip(t0, depth, pre=1.4, back=.9): ramp(t0 - pre, t0 - pre + .5, 1, depth); hold(t0 - pre + .5, t0, depth); ramp(t0, t0 + back, depth, 1)
for t0, d in ((2.56, .35), (31.9, .5), (62.2, .3), (89.9, .4), (106.95, .4)): dip(t0, d)
ramp(24.6, 25.4, 1, .12); hold(25.4, 28.9, .12); ramp(28.9, 29.8, .12, 1)                     # near silence under the fake line
ramp(66.3, 66.9, 1, .3); hold(66.9, 67.6, .3); ramp(67.6, 69.0, .3, 1)                        # a breath before play
ramp(72.6, 73.2, 1, .55); hold(73.2, 79.0, .55)                                               # quiet while he pales; the cue drops out itself on "bayar"
ramp(79.0, 83.6, .55, 1)
ramp(96.6, 97.4, 1, .06); hold(97.4, 99.4, .06); ramp(99.4, 100.4, .06, .7)                   # "Keputusan…" — silence — "tetap."
ramp(109.6, 110.5, .7, .04); hold(110.5, 112.4, .04); ramp(112.4, 113.6, .04, .45)            # "Ayah?" — nothing while the chair turns
hold(113.6, 121.0, .45); ramp(121.0, 128.6, .45, 1.0)                                          # low under my father; it builds to the last question
ramp(128.6, 129.35, 1.0, .3); hold(129.35, DUR, 1.4)                                           # a breath… the final chord on BERSAMBUNG
w = tt >= 129.35; G[w] *= np.clip(1 - (tt[w] - 130.6) / .4, 0, 1)                              # and fade to nothing by the end
M *= G[:, None]
# smooth duck under every word: -7 dB, 120 ms down, 450 ms back up (no pumping)
VO = load(str(here / 'voice.wav'))[:, 0][:N]; VO = np.pad(VO, (0, N - len(VO)))
fr = int(.02 * SR); act = np.repeat(np.sqrt(np.add.reduceat(VO ** 2, np.arange(0, N, fr)) / fr) > .008, fr)[:N].astype(float)
gd = np.empty(N); y = 0.0; aa = 1 - np.exp(-1 / (.12 * SR)); rr = 1 - np.exp(-1 / (.45 * SR))
for k in range(0, N, 48):
    tg = act[k]; y += (tg - y) * (1 - (1 - (aa if tg > y else rr)) ** 48); gd[k:k + 48] = y
M *= (1 - .55 * gd)[:, None]
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR)
