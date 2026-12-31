"""Sound for 28-doa-nabi-musa-jumaat (Special Jumaat: Doa Nabi Musa, Jumaat pertama 2027): SFX + quiet beds (sfx.wav) and the score (music.wav).
Score: one original cue (score28.py, real VSCO-2-CE CC0 orchestra samples), levelled, ducked under the voice, near silence under the doa.
SFX (synthesised here, helpers from the Driver Grab Episod 2 sound.py): distant New Year fireworks, the bills and the calendar page,
birds at the masjid, sand blown over the desert, a sheep bell and water at the well, the oil lamp at dusk, tasbih beads, soft hits on the cuts.
No pads, drones, tremolo beds or crowd voices."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR', 'CROWD', 'GROUP') for t in n.targets))]
DUR = 85.6; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N); g['here'] = ep2
G_ = lambda names: [g[k] for k in names.split()]
put, hit, noise, lp, hp, bp, t_, env, load = G_('put hit noise lp hp bp t_ env load')
paper, clink, chirp, rustle, thump, cloth, paperslide = G_('paper clink chirp rustle thump cloth paperslide')

def bed(a, b, x, gn=1.):
    d = b - a; n = int(d * SR); y = x(d)[:n] * env(n, .25, .25)
    if y.ndim == 1: put(y, a, gn)
    else: put(y[0], a, gn, -.6); put(y[1], a, gn, .6)
def roombed(d): return lp(noise(d), 260) * .012
def boom():        # a firework far over the city: a low thud through the window, then a short crackle
    tt = t_(2.0); x = lp(noise(2.0), 140) * np.exp(-tt * 4) * (1 - np.exp(-tt * 200)) * 1.2
    cr = (np.random.default_rng(int(tt.sum()) % 99).random(len(tt)) < .004 * np.exp(-(tt - .5) ** 2 * 6)) * noise(2.0); return x + bp(cr, 1500, 6000) * .35
def sandbed(d): r = np.random.default_rng(4); return np.stack([hp(r.standard_normal(int(d * SR)), 1800) * .006, hp(r.standard_normal(int(d * SR)), 1800) * .006])
def bell(f=1900):  # a small sheep bell: two inharmonic partials, a quick decay
    tt = t_(.9); return (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 6) * .05
def drip(): tt = t_(.15); f = 900 + 1400 * np.exp(-tt * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30) * .05
def fire(d): r = np.random.default_rng(6); n = int(d * SR); x = lp(r.standard_normal(n), 400) * .01; pops = (r.random(n) < .0006) * r.standard_normal(n); return x + bp(pops, 1500, 5000) * .4
def bead(): tt = t_(.04); return bp(noise(.04), 2500, 7000) * np.exp(-tt * 180) * .25
def softhit(v=.25): return hit(v) * .8
def birds(a, b, gn):
    t = a + .4; r = np.random.default_rng(int(a))
    while t < b - .5: put(chirp() * .5, t, gn, r.uniform(-.5, .5)); t += r.uniform(1.0, 2.6)

CUTS = [float(x) for x in open(here / 'cuts.txt').read().split(',')]
# ---- beds: the flat (quiet room), the desert (blown sand), dusk at the house (the lamp)
for a, b in [(0, 11.62), (14.48, 21.38), (46.44, 55.71), (59.0, 62.78), (74.79, 79.42)]: bed(a, b, roombed, 1.0)
for a, b in [(21.38, 33.39)]: bed(a, b, sandbed, 1.0)
bed(62.78, 68.9, fire, .8)
# ---- New Year's night: fireworks far over the city
for t0, gn, pan in [(.35, .5, -.4), (1.3, .35, .3), (2.4, .45, .5), (3.3, .3, -.2), (4.6, .4, -.5), (5.5, .3, .4), (6.6, .35, -.1)]: put(boom(), t0, gn, pan)
# ---- bills dropping on the table, the calendar page flipped
for k in range(5): put(paper(), 1.9 + k * .32, .45, -.2 + k * .1)
put(paperslide(.8), 8.7, .6, .2); put(paper(), 9.25, .4)
# ---- birds at the masjid (Asar, sunset)
birds(11.62, 14.48, .3); birds(68.9, 74.79, .3); birds(79.42, 85.4, .25)
# ---- the well at noon: the flock's bells, water in the troughs
r = np.random.default_rng(12)
for t0 in np.arange(28.6, 33.2, .7): put(bell(1700 + r.random() * 500), t0 + r.uniform(0, .3), .5, r.uniform(-.5, .5))
for t0 in np.arange(28.9, 33.2, 1.3): put(drip(), t0, .6, -.3)
for t0 in (63.0, 64.4, 66.9, 67.8): put(bell(1600 + r.random() * 400), t0, .35, .4)
# ---- tasbih beads, the mushaf
for k in range(9): put(bead(), 75.3 + k * .26, .7, .2)
put(paper(), 77.9, .35)
# ---- Amir lifts his hands (cloth), soft hits on the cuts and the re-hooks
put(cloth(.6), 47.6, .5); put(cloth(.5), 60.6, .4)
for c in CUTS[1:-1]: put(softhit(.22), c, 1)
for t0, v in ((7.54, .3), (16.97, .3), (21.38, .35), (55.71, .3), (62.78, .3)): put(hit(v), t0, .8)
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score =================
def dec(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
tt = np.arange(N) / SR
src = dec(here / 'sfx_src' / 'score28.wav')[:N]; M = np.zeros((N, 2)); M[:len(src)] = src
M *= 10 ** (-17 / 20) / (np.sqrt((M[: int(36 * SR)] ** 2).mean()) + 1e-9)
G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(36.8, 38.6, 1, .08); hold(38.6, 46.2, .08); ramp(46.2, 46.9, .08, 1)       # near silence under the doa
ramp(84.6, 85.6, 1, 0)
M *= G[:, None]
VO = load(str(here / 'voice.wav'))[:, 0][:N]; VO = np.pad(VO, (0, N - len(VO)))
fr = int(.02 * SR); act = np.repeat(np.sqrt(np.add.reduceat(VO ** 2, np.arange(0, N, fr)) / fr) > .008, fr)[:N].astype(float); act = np.pad(act, (0, N - len(act)))
gd = np.empty(N); y = 0.0; aa = 1 - np.exp(-1 / (.12 * SR)); rr = 1 - np.exp(-1 / (.45 * SR))
for k in range(0, N, 48):
    tg = act[k]; y += (tg - y) * (1 - (1 - (aa if tg > y else rr)) ** 48); gd[k:k + 48] = y
M *= (1 - .3 * gd)[:, None]
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR)
