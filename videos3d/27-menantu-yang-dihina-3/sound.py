"""Sound for 27-menantu-yang-dihina-3 (Menantu Yang Dihina, Episod 3): SFX + beds (sfx.wav) and the score (music.wav).
Score: four original cues (score3.py, real VSCO-2-CE CC0 orchestra samples), levelled, ducked under the voice, near silence before the
big reveals ("Lambat, Din.", the splash, BERSAMBUNG). Beds: heavy rain with gutter run-off and distant thunder (the rain scenes),
the quiet living room at night, the bank's air-con hall, Mak's house in the afternoon (a fan, cutlery, birds outside). Arif's and Mak's
laughs are real recordings (Freesound CC0, see CREDITS.txt). Everything else is synthesised here. Helpers from the Driver Grab Episod 2 sound.py."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR', 'CROWD', 'GROUP') for t in n.targets))]
DUR = 201.6; SR = 48000; N = int(SR * DUR)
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
def splash():     # a wide sheet of water off a tyre: a whoosh burst, a heavy wash, and the patter of it landing
    tt = t_(2.2); x = bp(noise(2.2), 300, 6000) * np.exp(-tt * 2.2) * (1 - np.exp(-tt * 60)) * .9 + lp(noise(2.2), 400) * np.exp(-tt * 3) * .5
    pat = (np.random.default_rng(9).random(len(tt)) < .01 * np.exp(-tt * 1.5)) * noise(2.2); return x + bp(pat, 2000, 7000) * .6
def carpass(d, tc):  # the BMW: an engine rising to the pass at tc (s into the clip), tyres hissing on wet asphalt, a doppler drop
    tt = t_(d); dist = np.abs(tt - tc) * 18 + 1.2; a = 1 / dist; f = np.where(tt < tc, 95, 72) + 30 * np.clip((tt - (tc - 1.5)) / 1.5, 0, 1) * (tt < tc)
    eng = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 420) * .5; hiss = bp(noise(d), 800, 5000) * .9
    return (eng * .6 + hiss) * a * 1.6
def enginestart(): tt = t_(2.4); f = 30 + 25 * np.clip(tt / .5, 0, 1) - 10 * np.clip((tt - .8) / .8, 0, 1); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300) * .25 * env(len(tt), .05, .6) + lp(noise(2.4), 200) * .1 * env(len(tt), .05, .6)
def cardoor(): tt = t_(.4); return (lp(noise(.4), 350) * 1.3 + np.sin(2 * np.pi * 70 * tt)) * np.exp(-tt * 18) * .55
def bagdrop(): tt = t_(.6); return (lp(noise(.6), 300) * 1.4 * np.exp(-tt * 14) + bp(noise(.6), 600, 4000) * .5 * np.exp(-tt * 6))
def notif(): tt = t_(.5); return (np.sin(2 * np.pi * 1568 * tt) * (tt < .09) + np.sin(2 * np.pi * 2093 * tt) * (tt >= .1)) * np.exp(-tt * 9) * .05
def shutter(d=2.2): tt = t_(d); return (bp(noise(d), 300, 2500) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 11 * tt))) * .09 + lp(noise(d), 120) * .04) * env(len(tt), .2, .4)
def keyboard(a, b, gn):
    t = a; r = np.random.default_rng(int(a))
    while t < b: tt = t_(.05); put(bp(noise(.05), 2000, 6000) * np.exp(-tt * 140) * .25, t, gn, .2); t += r.uniform(.08, .22)

CUTS = [float(x) for x in open(here / 'cuts.txt').read().split(',')]
RAIN = [(0, 25.70), (129.0, DUR)]
# ---- beds
for a, b in RAIN: bed(a, b, rainbed, 1.0)
bed(25.70, 41.74, nightbed, 1.0); bed(41.74, 44.0, lambda d: lp(noise(d), 500) * .02, .8); bed(44.0, 60.02, bankbed, 1.0); keyboard(47.3, 50.6, .5)
bed(60.02, 129.0, housebed, 1.0); birds(60.5, 128.5, .35); cutlery(63.3, 91.0, .5)
put(thunder(), 1.5, .6, -.3); put(thunder(), 20.0, .45, .3); put(thunder(), 131.0, .5, .2); put(thunder(), 178.0, .4, -.3)
# ---- hits on the cuts, harder on the re-hooks
for c in CUTS[1:-1]: put(softhit(.28), c, 1)
for t0, v in ((7.42, .55), (10.92, .6), (18.54, .6), (22.7, .7), (57.06, .5), (59.1, .55), (109.65, .55), (125.87, .8), (153.33, .5), (157.21, .6), (161.33, .5), (199.85, .9)): put(hit(v), t0, 1)
put(subdrop(), 125.87, .5); put(subdrop(), 199.85, .6); put(whoosh(), 22.4, .4)
# ---- the cold open: the bag over the gate into the puddle, Mak's slippers, the gate
put(cloth(.6), 3.6, .5); put(whoosh(), 4.3, .35); put(bagdrop(), 5.1, .9, -.1); put(splash()[: int(.8 * SR)] * .35, 5.1, .7)
put(cloth(.5), 15.4, .5)                                                             # Arif leans in
# ---- the night: the phone in my hand, the clock
for k in range(5): put(g['tick']() * .5, 39.8 + k * 1.0, .5, -.4)
# ---- the bank: the shutter rolls up, the queue chime, my palm on the counter
put(shutter(2.2), 45.0, .8); put(g['ding']() * .4, 46.8, .4); put(thump(.5), 58.95, .7)
# ---- Mak's house: Arif's laughs, the spoon, the letter, Mak's grab, her chair
manlaugh(65.8, .75); manlaugh(70.3, .5); manlaugh(86.7, .6)
put(paper(), 98.3, .6); put(rustle(.5), 99.6, .5); put(paper(), 107.2, .7); put(rustle(.5), 110.5, .5)
put(g['scrape'](.5), 109.4, .4)                                                       # Mak's chair back
# ---- the rain again: the front door, Izzah's door, Arif's steps and the car
put(door(), 137.9, .6); put(cloth(.5), 143.9, .45); put(cloth(.4), 162.4, .4); put(cloth(.4), 162.75, .4)
put(cardoor(), 164.9, .7, -.4); put(enginestart(), 165.25, .8, -.5)
cp = carpass(4.0, 167.75 - 166.4); put(cp, 166.4, .9, 0); put(splash(), 167.75, 1.2, .1); put(hit(.5), 167.75, 1)
womanlaugh(171.9, .85)                                                                # Mak at the door
put(buzz(1.4), 178.7, .5); put(notif(), 182.2, .8); put(notif(), 184.0, .8); put(notif(), 188.4, .8)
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
A = (cue('score3_A.wav', 0.0, 0.0, 26.3, fi=.01, fo=.8) + cue('score3_B.wav', 25.8, 25.8, 60.3, fi=.4, fo=.4, lv=-18)
     + cue('score3_C.wav', 60.1, 60.1, 129.2, fi=.3, fo=.4, lv=-18) + cue('score3_D.wav', 129.0, 129.0, DUR, fi=.4, fo=.05, lv=-17))
G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
ramp(124.4, 124.9, 1, .05); hold(124.9, 125.87, .05)                  # near silence… "Lambat, Din."
ramp(166.9, 167.3, 1, .15); hold(167.3, 167.75, .15)                  # the car comes… the splash
ramp(198.9, 199.4, 1, .3); hold(199.4, 199.85, .3)                    # a breath before BERSAMBUNG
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
