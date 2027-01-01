"""Sound for 29-menantu-yang-dihina-4 (Menantu Yang Dihina, Episod 4): SFX + beds (sfx.wav) and the score (music.wav).
Score: five original cues (score4.py, real VSCO-2-CE CC0 orchestra samples), levelled, ducked under the voice, near silence before the
big reveals ("Izzah.", BERSAMBUNG). Beds: the board room's air-con, the rain at midnight, Mak's house in the morning (fan, birds),
the lawyer's office, the street at sunset, the quiet house at night. Arif's and Mak's laughs are real recordings (Freesound CC0, see
CREDITS.txt). Everything else is synthesised here. Helpers from the Driver Grab Episod 2 sound.py, beds from Episod 3."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR', 'CROWD', 'GROUP') for t in n.targets))]
DUR = 181.0; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N); g['here'] = ep2
G_ = lambda names: [g[k] for k in names.split()]
put, hit, whoosh, subdrop, noise, lp, hp, bp, t_, env, load = G_('put hit whoosh subdrop noise lp hp bp t_ env load')
cloth, paper, door, shoestep, clink, smp, thump, rustle, buzz, chirp, footsteps = G_('cloth paper door shoestep clink smp thump rustle buzz chirp footsteps')
manlaugh, womanlaugh = G_('manlaugh womanlaugh')

def softhit(v=.3): return hit(v) * .9
def bed(a, b, x, gn=1.):
    d = b - a; n = int(d * SR); y = x(d)[:n] * env(n, .25, .25)
    if y.ndim == 1: put(y, a, gn)
    else: put(y[0], a, gn, -.6); put(y[1], a, gn, .6)
def rainbed(d):   # heavy tropical rain: a wide hiss, drops on the zinc and the road, a gutter run-off; two decorrelated channels
    def ch(seed):
        r = np.random.default_rng(seed); x = hp(r.standard_normal(int(d * SR)), 900) * .05 + bp(r.standard_normal(int(d * SR)), 250, 1100) * .035
        drops = (r.random(int(d * SR)) < .0016) * r.standard_normal(int(d * SR)); x += bp(drops, 1800, 6000) * .5
        x += lp(r.standard_normal(int(d * SR)), 140) * .03; return x
    return np.stack([ch(1), ch(2)])
def thunder(): x = lp(noise(3.5), 160) * np.exp(-t_(3.5) * 1.1); x[: int(.3 * SR)] *= np.linspace(0, 1, int(.3 * SR)); return x * 1.2
def nightbed(d): return lp(noise(d), 300) * .014 + bp(noise(d), 600, 1200) * .002
def bankbed(d): return lp(noise(d), 260) * .02 + bp(noise(d), 400, 1500) * .004
def housebed(d):  # afternoon: the ceiling fan, a far motorbike, birds now and then
    x = lp(noise(d), 240) * .016; tt = t_(d); x += bp(noise(d), 120, 500) * .006 * (1 + .5 * np.sin(2 * np.pi * .9 * tt)); return x
def birds(a, b, gn):
    t = a + .6; r = np.random.default_rng(3)
    while t < b - .8: put(chirp() * .5, t, gn, .5); t += r.uniform(2.2, 4.5)
def cutlery(a, b, gn):
    t = a + .4; r = np.random.default_rng(int(a))
    while t < b - .3: put(clink(2300 + r.random() * 1400) * .22, t, gn * .5, r.uniform(-.4, .4)); t += r.uniform(.9, 2.2)
def softhit(v=.3): return hit(v) * .9
def laughcut(which, a, b, gn):   # a real laugh, trimmed to end at b with a short fade (never over the next line or cut)
    x = g['smp'](which, .12)[: int((b - a) * SR)].copy(); f = min(len(x), int(.18 * SR)); x[-f:] *= np.linspace(1, 0, f); put(x, a, gn, -.1)
G2 = lambda names: [g[k] for k in names.split()]
chairturn, ringback, paperslide, knock, vibrate, pen, slide, aircon, chainroll, revwhoosh, tap, flip, stepw = G2('chairturn ringback paperslide knock vibrate pen slide aircon chainroll revwhoosh tap flip stepw')
def street(d): tt = t_(d); return lp(noise(d), 300) * .03 * (1 + .3 * np.sin(2 * np.pi * .13 * tt)) + bp(noise(d), 500, 2000) * .004
def notif(): tt = t_(.5); return (np.sin(2 * np.pi * 1568 * tt) * (tt < .09) + np.sin(2 * np.pi * 2093 * tt) * (tt >= .1)) * np.exp(-tt * 9) * .05
def pickup(): return g['click']() * .7

CUTS = [float(x) for x in open(here / 'cuts.txt').read().split(',')]
# ---- beds
aircon(0, 23.3, 1.0); aircon(126.3, 163.9, 1.0); aircon(110.0, 126.4, .7)
bed(23.2, 36.7, rainbed, .8); put(thunder(), 24.0, .4, -.3); put(thunder(), 33.9, .35, .3)
bed(36.6, 110.1, housebed, 1.0); birds(37.0, 109.5, .35)
bed(163.9, 167.7, street, 1.0); put(g['motorpass'](4.0) * .5, 164.0, .5, .3)
bed(167.6, DUR, nightbed, 1.0)
for k in range(8): put(g['tick']() * .5, 168.0 + k * 1.0, .4, -.4)
# ---- hits on the cuts, harder on the re-hooks
for c in CUTS[1:-1]: put(softhit(.26), c, 1)
for t0, v in ((11.8, .55), (19.78, .7), (31.2, .5), (120.68, .45), (126.46, .7), (138.38, .55), (142.86, .5), (150.32, .9), (178.8, .9)): put(hit(v), t0, 1)
put(subdrop(), 150.32, .6); put(subdrop(), 126.46, .45); put(subdrop(), 178.8, .55); put(whoosh(), 19.5, .4)
# ---- the board room, cold open: the chair swivels, the file under my hand
put(chairturn(1.6), 5.3, .6); put(cloth(.5), 9.0, .4); put(paperslide(1.2), 14.8, .6); put(thump(.4), 15.9, .6)
# ---- midnight: the call, the second call, Mak picks up
put(ringback(2.9), 23.4, .45, .2); put(g['beep'](), 26.4, .5); put(ringback(1.8), 27.7, .45, .2); put(pickup(), 29.9, .6)
# ---- Mak's house: the locked gate, the room, the pen, the papers
put(chainroll(1.4), 38.6, .7, -.2); put(g['rattle'](), 39.4, .5, -.2)
put(paper(), 42.6, .5); put(g['clink'](2400) * .3, 51.8, .5, .4)                              # Kak Ira in the kitchen
put(slide(.7), 55.3, .9); put(tap(), 55.95, .6)                                               # Mak pushes the pen
put(paper(), 62.6, .6); put(flip(), 63.4, .6); put(flip(), 66.0, .5)
laughcut('166138', 78.65, 80.55, .7)                                                                            # Arif laughs
for k in range(6): put(tap() * .5, 88.7 + k * .17, .5)                                         # the trembling pen
put(cloth(.5), 90.3, .45)
for t0 in (101.84, 103.1, 104.4): put(pen(.9), t0, .9); put(flip(), t0 + 1.0, .6)
# ---- my lawyer
put(ringback(1.6), 110.4, .45, .2); put(pickup(), 112.1, .6); put(g['sigh'](1.4), 117.3, .5)
# ---- Monday: the knocks, the file, the report, the flashback, the guards, the door
put(knock(.8), 136.26, .9); put(knock(.7), 136.6, .9)
put(paperslide(1.4), 140.8, .9); put(thump(.5), 141.9, .8); put(flip(), 142.6, .6)
put(revwhoosh(), 150.9, .5); put(paper(), 151.6, .5)
for k in range(9): put(shoestep() * 1.2, 155.2 + k * .42, .7, (-.2 if k % 2 else .2))
put(cloth(.6), 155.3, .5); put(cloth(.6), 156.2, .5); put(door(), 157.5, .6)
laughcut('242688', 158.55, 159.92, .75)                                                       # Mak at the door, in time with her mouth
# ---- night: the phone, Kak Ira's message
put(vibrate(.45), 167.8, .7); put(vibrate(.45), 168.4, .7); put(notif(), 170.6, .8); put(notif(), 173.5, .7)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score =================
def dec(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
tt = np.arange(N) / SR
def cue(name, v0, a, b, fi=.3, fo=.6, lv=-17):   # file 0 s = video v0; plays video a..b; levelled to lv dBFS RMS
    src = dec(here / 'sfx_src' / name); out = np.zeros((N, 2)); i0, i1 = int(a * SR), min(N, int(b * SR)); s0 = int((a - v0) * SR); n = max(0, min(i1 - i0, len(src) - s0))
    out[i0:i0 + n] = src[s0:s0 + n]; r = np.sqrt((out[i0:i1] ** 2).mean()) + 1e-9; out *= 10 ** (lv / 20) / r
    w = np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1); return out * w[:, None]
A = (cue('score4_A.wav', 0.0, 0.0, 23.5, fi=.01, fo=.5) + cue('score4_B.wav', 23.2, 23.2, 36.9, fi=.3, fo=.4, lv=-18)
     + cue('score4_C.wav', 36.6, 36.6, 110.2, fi=.3, fo=.4, lv=-18) + cue('score4_D.wav', 110.0, 110.0, 126.7, fi=.3, fo=.2, lv=-18)
     + cue('score4_E.wav', 126.3, 126.3, DUR, fi=.15, fo=.05, lv=-17))
G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(88.0, 88.5, 1, .35); hold(88.5, 90.3, .35)                       # the trembling pen
ramp(149.0, 149.5, 1, .05); hold(149.5, 150.32, .05)                  # near silence… "Izzah."
ramp(177.9, 178.4, 1, .3); hold(178.4, 178.8, .3)                     # a breath before BERSAMBUNG
M = A * G[:, None]
VO = load(str(here / 'voice.wav'))[:, 0][:N]; VO = np.pad(VO, (0, N - len(VO)))
fr = int(.02 * SR); act = np.repeat(np.sqrt(np.add.reduceat(VO ** 2, np.arange(0, N, fr)) / fr) > .008, fr)[:N].astype(float); act = np.pad(act, (0, N - len(act)))
gd = np.empty(N); y = 0.0; aa = 1 - np.exp(-1 / (.12 * SR)); rr = 1 - np.exp(-1 / (.45 * SR))
for k in range(0, N, 48):
    tg = act[k]; y += (tg - y) * (1 - (1 - (aa if tg > y else rr)) ** 48); gd[k:k + 48] = y
M *= (1 - .3 * gd)[:, None]
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR)
