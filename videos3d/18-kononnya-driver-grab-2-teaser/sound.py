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
# [Ep2 start, frames, Ep2 end of the line (None = no voice)]; the cuts sit on the score's grid: 120 bpm, phrases every 4 s
TZ = [(21.98, 53, 23.75), (65.32, 67, 67.45), (72.45, 105, 75.85), (76.30, 15, None), (86.65, 67, 89.05), (99.20, 27, None), (105.70, 72, 108.9)]
TS = np.cumsum([0] + [f for _, f, _ in TZ]) / FPS            # beat starts in the teaser; TS[-1] = title card
from scipy.signal import fftconvolve

# ---------- voice: each line from the Ep2 voice at the teaser time of its beat ----------
V = load('voice.wav')[:, 0]; VO = np.zeros(N)
for (a, _, b), t0 in zip(TZ, TS):
    if b is None: continue
    x = V[int(a * SR): int(b * SR)].copy(); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    i = int(t0 * SR); n = min(len(x), N - i); VO[i:i + n] += x[:n]
wavfile.write(here / 'voice_tz.wav', SR, (np.clip(VO, -1, 1) * 32767).astype(np.int16))

# ---------- trailer SFX: only untuned hits, whooshes, a riser and the heartbeat (nothing that fights the score's key) ----------
c = list(TS)                                                   # cuts: 0, 1.767, 4.0, 7.5, 8.0, 10.233, 11.133, 13.533
put(hit(.8), 0.0, 1); put(verb(swish(), .6), 0.0, .4)
put(whoosh(), c[1] - .35, .55); put(hit(.3), c[1], 1)
put(whoosh(), c[2] - .35, .6); put(hit(.65), c[2], 1)
put(riser(1.5), c[3] - 1.5, .7)                                # builds into Haziq's face
put(hit(1.0), c[3], 1)
put(whoosh(), c[4] - .35, .5); put(hit(.55), c[4], 1)
heart(c[5] + .08, c[7] - .15, 100, .8)                         # silence, a heartbeat: Rina smiles
put(hit(1.2), c[7], 1); put(subdrop(), c[7], .9)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- music: the score's climax in whole phrases (G minor, 120 bpm) ----------
S1 = load('sfx_src/score_m159_7.wav'); M = np.zeros((N, 2)); tt = np.arange(N) / SR
def take(a, b): return S1[int(a * SR): int(b * SR)].copy()
def curve(n, up=True): x = np.linspace(0, 1, n) ** 2 if up else np.linspace(1, 0, n) ** 2; return x[:, None]
ref = 10 ** (-20 / 20) / np.sqrt((take(116.0, 126.0) ** 2).mean())
# A: from the phrase downbeat at 116.0 (on the first frame), its next phrases land on the cuts at 4.0 and 8.0;
#    it fades out on a reverb tail just before Rina's smile
A = take(116.0, 116.0 + c[5]) * ref; fo = int(.4 * SR); A[-fo:] *= curve(fo, False)
M[:len(A)] += A
tail_src = take(116.0 + c[5] - .6, 116.0 + c[5]) * ref * curve(int(.6 * SR), True)
IRn = g['IR'] / np.abs(g['IR']).max()
for ch in range(2):
    y = fftconvolve(tail_src[:, ch], IRn)[len(tail_src):]; y = y[: int(2.0 * SR)] * np.linspace(1, 0, min(len(y), int(2.0 * SR))) ** 2
    i = int(c[5] * SR); M[i:i + len(y), ch] += y * .5 * np.sqrt((tail_src ** 2).mean()) / max(1e-9, np.sqrt((y[:SR // 4] ** 2).mean()))
# B: the silence: a low G pedal, barely there, and the final chord reversed, swelling into the title
d = c[7] - c[5]; tb = t_(d); ped = (np.sin(2 * np.pi * 49 * tb) + .35 * np.sin(2 * np.pi * 98 * tb)) * np.clip(tb / 1.0, 0, 1) * (.5 + .5 * tb / d) * .03
M[int(c[5] * SR): int(c[5] * SR) + len(ped)] += ped[:, None]
RV = take(130.0, 131.5)[::-1] * ref * 1.1; RV *= curve(len(RV), True) ** 1.5; i = int(c[7] * SR) - len(RV) - int(.02 * SR); M[i:i + len(RV)] += RV
# C: the final chord exactly on the title cut
C = take(130.0, 130.0 + (DUR - c[7])) * ref * 1.8; fo = int(.55 * SR); C[-fo:] *= curve(fo, False); C[:int(.004 * SR)] *= curve(int(.004 * SR))
M[int(c[7] * SR): int(c[7] * SR) + len(C)] += C
# smooth duck under the voice (no pumping): -6 dB, 120 ms down, 400 ms back up
fr = int(.02 * SR); act = np.repeat(np.sqrt(np.add.reduceat(VO ** 2, np.arange(0, N, fr)) / fr) > .01, fr)[:N].astype(float)
gd = np.empty(N); y = 0.0; aa = 1 - np.exp(-1 / (.12 * SR)); rr = 1 - np.exp(-1 / (.4 * SR))
for k in range(0, N, 48):
    tgt = act[k]; y += (tgt - y) * (1 - (1 - (aa if tgt > y else rr)) ** 48); gd[k:k + 48] = y
M *= (1 - .5 * gd)[:, None]
M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', DUR, 'cuts', [round(float(x), 3) for x in c])
