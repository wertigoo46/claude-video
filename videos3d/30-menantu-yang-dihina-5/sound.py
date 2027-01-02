"""Sound for 30-menantu-yang-dihina-5 (Menantu Yang Dihina, Episod 5): SFX + beds (sfx.wav) and the score (music.wav).
Score: six original cues (score5.py, real VSCO-2-CE CC0 orchestra samples), levelled, ducked under the voice, near silence before the
big reveals ("Pendrive.", the last line). Beds: Mak's house by day (fan, birds), the kitchen at midnight (fridge, clock), subuh at
the surau car park (crickets, then the first birds), the lawyer's office air-con, the street outside the balai. Arif's and Mak's laughs are real recordings (Freesound CC0, see
CREDITS.txt). Everything else is synthesised here. Helpers from the Driver Grab Episod 2 sound.py, beds from Episod 3."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR', 'CROWD', 'GROUP') for t in n.targets))]
DUR = 194.4; SR = 48000; N = int(SR * DUR)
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


def slap(): x = bp(noise(.35), 300, 5000) * np.exp(-t_(.35) * 38) * 1.4 + lp(noise(.35), 160) * np.exp(-t_(.35) * 14) * 1.2; return x
def simsnap(): x = hp(noise(.08), 2500) * np.exp(-t_(.08) * 90) * .9; y = np.zeros(int(.2 * SR)); y[:len(x)] += x; y[int(.03 * SR):int(.03 * SR) + len(x)] += x * .5; return y
def fridge(d): tt = t_(d); return (np.sin(2 * np.pi * 100 * tt) * .004 + lp(noise(d), 180) * .01)
def dawn(d): return lp(noise(d), 400) * .012 + bp(noise(d), 800, 2400) * .002
def office(d): return lp(noise(d), 240) * .018
CUTS = [float(x) for x in open(here / 'cuts.txt').read().split(',')]
# ---- beds
bed(0, 14.6, housebed, 1.0); birds(0.5, 14.0, .3)
bed(14.5, 17.95, dawn, .9)
bed(17.9, 26.15, nightbed, 1.0); bed(17.9, 26.15, fridge, 1.0)
for k in range(8): put(g['tick']() * .5, 18.1 + k * 1.0, .35, -.4)
bed(26.1, 76.1, dawn, 1.0); t0 = 26.5
while t0 < 75.5: put(g['cricket']() * .5, t0, .25, -.5 + (t0 % 3) / 3); t0 += 1.7
birds(50.0, 75.5, .2)
aircon(76.0, 90.5, .8)
bed(90.4, 152.3, housebed, 1.0); birds(91.0, 152.0, .25)
bed(152.2, 169.95, street, 1.0); put(g['motorpass'](4.0) * .5, 152.6, .45, .3)
bed(169.9, 174.05, dawn, .9)
bed(174.0, DUR, street, 1.0)
# ---- soft hits on the cuts, harder on the re-hooks and reveals
for c in CUTS[1:-1]: put(softhit(.24), c, 1)
for t0, v in ((6.95, .6), (8.3, .4), (14.82, .75), (66.94, .5), (86.44, .55), (101.3, .6), (113.7, .5), (141.36, .55), (162.58, .55), (168.48, .8), (185.68, .45), (193.0, .9)): put(hit(v), t0, 1)
put(subdrop(), 14.82, .45); put(subdrop(), 168.48, .55); put(subdrop(), 193.0, .6); put(whoosh(), 14.5, .35)
# ---- the cold open: Arif lifts the phone, the slap
put(cloth(.5), 0.2, .45); put(slap(), 6.95, 1.0); put(g['clink'](2600) * .4, 6.98, .6, .3)
# ---- midnight: the messages
put(notif(), 18.4, .6); put(notif(), 22.85, .6); put(notif(), 24.5, .6)
# ---- subuh: Kak Ira's steps, the handshake, her steps away, a car door
for k in range(6): put(shoestep() * 1.1, 28.6 + k * .42, .6, .2 - k * .06)
put(cloth(.4), 72.95, .4); put(cloth(.4), 74.2, .35)
for k in range(4): put(shoestep() * 1.0, 74.7 + k * .36, .5, .1 + k * .08)
put(g['cardoor'](), 76.0, .25, .6)
# ---- the lawyer: the desk taps, the unanswered call
for k in range(4): put(tap() * .5, 79.9 + k * .45, .5)
put(ringback(1.9), 87.5, .45, .2); put(g['beep'](), 89.4, .5)
# ---- Mak's: the slap, the screen taps, the delete, the SIM, the door
put(slap(), 101.3, 1.0); put(g['clink'](2400) * .4, 101.33, .6, .3)
put(tap(), 107.45, .6); put(tap(), 109.7, .5); put(g['swish']() * .5, 110.5, .4)
put(simsnap(), 113.7, .9); put(tap() * .6, 115.5, .5); put(tap() * .6, 115.62, .5)
put(g['doorcreak'](), 135.4, .45, -.4)
for k in range(3): put(shoestep() * .8, 136.0 + k * .4, .4, -.4)
for k in range(3): put(shoestep() * .8, 150.5 + k * .4, .4, -.4)
put(door(), 151.5, .6, -.4)
# ---- the balai: the buzz, the messages, the pocket, the pendrive, Arif's message, the door of the balai
put(vibrate(.45), 155.6, .8); put(vibrate(.45), 156.1, .7); put(notif(), 159.0, .6); put(notif(), 161.3, .6)
put(cloth(.6), 164.3, .5); put(g['rustle'](.5), 165.0, .5)
put(vibrate(.45), 174.5, .8); put(vibrate(.45), 175.0, .7)
put(notif(), 179.2, .6); put(notif(), 181.6, .6); put(notif(), 185.7, .6)
put(g['glassdoor'](), 190.4, .45, -.2)
for k in range(4): put(shoestep() * .9, 190.8 + k * .45, .45, -.2)
# ---- the laughs: real recordings laid softly under the voice's own laughs, each ending before the next word and the cut
laughcut('242688', 123.95, 124.9, .35)
laughcut('166138', 178.05, 179.12, .4)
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
A = (cue('score5_A.wav', 0.0, 0.0, 14.8, fi=.01, fo=.05, lv=-17) + cue('score5_B.wav', 14.6, 14.78, 26.2, fi=.02, fo=.3, lv=-18)
     + cue('score5_C.wav', 26.0, 26.0, 76.2, fi=.3, fo=.3, lv=-18) + cue('score5_D.wav', 75.9, 75.9, 90.6, fi=.3, fo=.3, lv=-18)
     + cue('score5_E.wav', 90.4, 90.4, 152.3, fi=.3, fo=.3, lv=-17) + cue('score5_F.wav', 152.1, 152.1, DUR, fi=.3, fo=.6, lv=-17))
G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(166.9, 167.4, 1, .06); hold(167.4, 168.45, .06)                 # near silence… "Pendrive."
ramp(13.8, 14.3, 1, .45); hold(14.3, 14.8, .45)                       # a breath before the title
ramp(192.2, 192.6, 1, .3); hold(192.6, 192.98, .3)                    # a breath before the last blow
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
