"""Teaser sound (15 s): the Episod 2 voice lines cut to the teaser beats (voice_tz.wav), trailer hits / whooshes / riser /
heartbeat (sfx.wav), and the climax of the Ep2 CC0 score (music.wav): it builds, drops to near silence before Rina's smile,
and its final chord lands on the title card."""
import ast, pathlib, numpy as np, subprocess
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
# reuse the Ep2 sound helpers (functions only, none of its timeline)
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR') for t in n.targets))]
DUR = 15.0; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N)
put, hit, whoosh, swish, riser, heart, subdrop, drone, verb, sting, tinnitus, load, noise, lp, t_ = (g[k] for k in
    'put hit whoosh swish riser heart subdrop drone verb sting tinnitus load noise lp t_'.split())

FPS = 30
TZ = [(21.98, 53, 23.75), (65.32, 62, 67.45), (72.45, 102, 75.85), (76.30, 18, None), (86.65, 72, 89.05), (99.20, 27, None), (105.70, 72, 108.9)]
TS = np.cumsum([0] + [f for _, f, _ in TZ]) / FPS            # beat starts in the teaser; TS[-1] = title card

# ---------- voice: each line from the Ep2 voice at the teaser time of its beat ----------
V = load('voice.wav')[:, 0]; VO = np.zeros(N)
for (a, _, b), t0 in zip(TZ, TS):
    if b is None: continue
    x = V[int(a * SR): int(b * SR)].copy(); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); n = min(len(x), N - i); VO[i:i + n] += x[:n]
wavfile.write(here / 'voice_tz.wav', SR, (np.clip(VO, -1, 1) * 32767).astype(np.int16))

# ---------- trailer SFX ----------
c = list(TS)                                                   # cut times
put(hit(.9), 0.0, 1); put(verb(swish(), .6), 0.0, .5)
put(hit(.55), c[1], 1); put(whoosh(), c[1] - .35, .7)
put(whoosh(), c[2] - .35, .6); put(drone(3.6, 41), c[2], .5); put(tinnitus(3.2), c[2] + .1, .7)
put(riser(1.5), c[3] - 1.5, .9)                                # builds into Haziq's face
put(hit(1.2), c[3], 1); put(verb(sting(), .8), c[3], .5)
put(hit(.6), c[4], 1); put(whoosh(), c[4] - .35, .6)
heart(c[5] + .05, c[7] - .1, 96, .75)                          # silence, a heartbeat: Rina smiles
put(drone(3.4, 44), c[5], .45)
put(hit(1.3), c[7], 1); put(subdrop(), c[7], 1); put(verb(sting(), .9), c[7] + .02, .55)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- music: the score's climax, its last chord on the title card ----------
S1 = load('sfx_src/score_m159_7.wav'); CH = 130.4                 # the final chord in the cue
st = CH - c[7]; M = S1[int(st * SR): int(st * SR) + N].copy(); M = np.pad(M, ((0, N - len(M)), (0, 0)))
M *= 10 ** (-20 / 20) / np.sqrt((M[: int(10 * SR)] ** 2).mean())
tt = np.arange(N) / SR; e = np.clip(tt / .25, 0, 1)
w = (tt > c[5] - .5) & (tt < c[5]); e[w] *= 1 - .94 * (tt[w] - (c[5] - .5)) / .5     # drop to near silence before her smile
w = (tt >= c[5]) & (tt < c[7] - .02); e[w] *= .06 + .14 * ((tt[w] - c[5]) / (c[7] - c[5])) ** 2
w = tt >= c[7] - .02; e[w] *= 1.25                                                # the chord, full
e[tt > DUR - .5] *= np.linspace(1, 0, int((tt > DUR - .5).sum()))
M *= e[:, None]
M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', DUR, 'cuts', [round(x, 3) for x in c])
