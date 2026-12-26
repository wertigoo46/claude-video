"""Sound for 23-kononnya-driver-grab-6 (Kononnya Driver Grab, Episod 6, the finale): SFX + room tone (sfx.wav) and the score (music.wav).
Score: the series' CC0 cue (slowed, as in Episod 5) for the kitchen and the flashbacks; from the AGM to Aina's ring a CC0 "comeback"
cue (driving strings, brass, choir, percussion) whose big entry is placed on "Pintu terbuka" (the police); it drops to near silence
before each reveal ("palsu", "40 juta", the doors, "Kau… mak aku?"). Back to the series cue, tender, for the ride and the grave; its
final chord lands on TAMAT. Every cut and re-hook lands on a soft hit. No laugh SFX. Helpers are reused from the Episod 2 sound.py."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR') for t in n.targets))]
DUR = 153.0; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N); g['here'] = ep2
G_ = lambda names: [g[k] for k in names.split()]
put, hit, whoosh, swish, heart, subdrop, verb, load, noise, lp, hp, bp, t_, env = G_('put hit whoosh swish heart subdrop verb load noise lp hp bp t_ env')
cloth, paperslide, tap, click, creak, shoestep, hum, revwhoosh, aircon, clock_bed, gasp, clap1, applause, hall = G_('cloth paperslide tap click creak shoestep hum revwhoosh aircon clock_bed gasp clap1 applause hall')
pen, typing, monitor, clink, ding, cardoor, engine, birds, wind_bed, fanhum, chairturn, carpetstep, door, motorpass = G_('pen typing monitor clink ding cardoor engine birds wind_bed fanhum chairturn carpetstep door motorpass')

def softhit(v=.3): return hit(v) * .9
def jingle(d=.5): tt = t_(d); return sum(np.sin(2 * np.pi * f * tt + k) * np.exp(-tt * (9 + k)) for k, f in enumerate([2350, 3120, 4280, 5190])) * .05 * (1 + .5 * np.sin(tt * 70))
def ring(): tt = t_(1.2); return (np.sin(2 * np.pi * 3520 * tt) + .5 * np.sin(2 * np.pi * 5280 * tt)) * np.exp(-tt * 4) * .05
def walk(t0, n, gap=.5, v=.5, pan=0, f=shoestep): [put(f(), t0 + i * gap, v, pan) for i in range(n)]
def bed(a, b, x, g=1.): d = b - a; n = int(d * SR); put(x(d)[:n] * env(n, .4, .4), a, g)
def road(d): tt = t_(d); return lp(noise(d), 240) * .05 + bp(noise(d), 300, 900) * .012 * (1 + .3 * np.sin(2 * np.pi * .23 * tt))         # tyres on tarmac inside the car
def murmur(d): tt = t_(d); return (bp(noise(d), 250, 1100) * .02 * (1 + .35 * np.sin(2 * np.pi * .17 * tt) + .2 * np.sin(2 * np.pi * .61 * tt)))  # a full hall, low
def crowdgasp(): tt = t_(1.1); return bp(noise(1.1), 500, 3000) * np.sin(np.pi * np.clip(tt / .35, 0, 1) / 2) * np.exp(-np.clip(tt - .3, 0, None) * 3) * .22
def doors(): tt = t_(1.6); return (lp(noise(1.6), 200) * np.exp(-tt * 3) * 1.4 + np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 2.5) * .8 + np.pad(creak(1.4, 110), (0, int(1.6 * SR)))[:len(tt)] * .5) * .6
def boots(): tt = t_(.14); return (lp(noise(.14), 350) * 1.2 + bp(noise(.14), 1200, 4000) * .3) * np.exp(-tt * 38) * .42
def gravel(): tt = t_(.22); return bp(noise(.22), 700, 5000) * (np.abs(np.sin(2 * np.pi * 20 * tt)) ** 2) * np.exp(-tt * 14) * .22
def chirp(seed):
    r = np.random.default_rng(seed); d = .08 + r.random() * .1; tt = t_(d); f0 = 2600 + r.random() * 2200; f = f0 + 900 * np.sin(np.pi * tt / d) * (1 if r.random() > .5 else -1)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2 * .06
def birdsong(a, b, g=1.):
    r = np.random.default_rng(int(a * 10)); t = a
    while t < b: [put(chirp(int(t * 1000) + k), t + k * .13, g * (.5 + .5 * r.random()), (r.random() - .5) * 1.2) for k in range(1 + int(r.random() * 4))]; t += .5 + r.random() * 1.6

# ---- room tone: the kitchen at night (a clock), 1993 (a ceiling fan), her room, the hospital (the monitor), Firdaus' room, the AGM hall,
#      the empty hall, the car, the cemetery (birds, wind), the road
clock_bed(0, 11.0, .45); aircon(0, 11.0, .5); bed(11.0, 16.4, fanhum, 1.0); aircon(16.4, 20.0, .5); clock_bed(20.0, 26.2, .45); aircon(20.0, 26.2, .5)
aircon(26.2, 39.0, .6); [put(monitor(), t, .7) for t in np.arange(26.5, 35.3, 1.05)]; clock_bed(35.3, 39.0, .8); aircon(39.0, 41.5, .5); aircon(41.5, 44.35, .8)
aircon(44.35, 48.5, .5); clock_bed(48.5, 52.85, .45); aircon(48.5, 52.85, .5)
bed(52.85, 99.2, murmur, 1.0); hall(52.85, 59.0, .5); aircon(99.2, 106.55, .9)
bed(106.55, 110.55, road, 1.0); bed(111.7, 114.2, road, 1.0); wind_bed(114.2, 133.2, .035); birdsong(114.4, 132.8, .9); bed(133.2, 141.5, road, .6); wind_bed(133.2, 141.5, .03)
# ---- cold open: Rina's line; Haziq; the title
put(hit(.55), 0.0, 1); put(softhit(.35), 2.9, 1); put(whoosh(), 5.2, .5); put(hit(.5), 5.6, 1)
# ---- 1993: the certificate, the pen; Puan Sri finds it; Rina; "kenapa"
put(revwhoosh(), 10.4, .45); put(softhit(.3), 11.0, 1); put(pen(1.2), 11.4, .9); put(softhit(.3), 13.3, 1); put(cloth(.5), 13.8, .4)
put(softhit(.35), 16.4, 1); put(paperslide(.8), 16.9, .5); put(hit(.55), 18.3, 1); put(softhit(.3), 20.0, 1); put(softhit(.35), 24.3, 1)
# ---- the hospital at night: the envelope; "selamatkan anak kau"; the calendar and the clock
put(softhit(.3), 26.2, 1); put(paperslide(.7), 27.0, .5); put(softhit(.3), 29.7, 1); put(cloth(.5), 30.2, .4); put(softhit(.3), 32.2, 1)
put(hit(.6), 35.3, 1); [put(g['tock'](), t, .55) for t in np.arange(36.6, 39.0, 1.0)]
# ---- the will is signed; Firdaus changes the date; the witnesses; two cups; "Ayah kau baru keluar… pintu belakang"
put(softhit(.3), 39.0, 1); put(pen(1.5), 39.4, 1.0); put(hit(.65), 41.5, 1); put(typing(1.4), 42.2, .7); put(tap(), 43.75, .9); put(tap(), 44.0, .8)
put(softhit(.3), 44.35, 1); put(softhit(.35), 48.5, 1); put(clink(2700), 48.9, .5); put(clink(2300), 49.15, .4); put(hit(.6), 49.95, 1)
put(softhit(.35), 51.6, 1); put(creak(1.2, 150), 51.8, .7); put(engine(2.0), 51.5, .3, .4)
# ================= the AGM =================
put(hit(.6), 52.85, 1); put(whoosh(), 52.5, .4); put(softhit(.3), 55.6, 1); put(softhit(.3), 57.6, 1)
put(hit(.8), 59.12, 1); put(crowdgasp(), 59.2, .8); put(subdrop(), 59.12, .4); put(softhit(.35), 59.75, 1); put(cloth(.6), 60.0, .5); put(cloth(.6), 60.3, .4, .3)
put(hit(.6), 61.55, 1); put(softhit(.3), 63.6, 1); put(pen(1.4), 64.4, .9)
put(softhit(.3), 67.5, 1); [put(clap1(), t, 1.0) for t in (67.8, 68.9, 70.0)]; put(applause(3.4), 70.2, .45)
put(softhit(.35), 69.0, 1); put(hit(.7), 73.1, 1); put(click(), 73.4, .8)
put(hit(.85), 74.8, 1); put(subdrop(), 74.8, .5); put(softhit(.35), 75.75, 1)
# the doors: near silence… then they open and the police walk in
put(doors(), 77.9, 1.1); put(hit(1.0), 77.96, 1); put(subdrop(), 77.96, .7); put(crowdgasp(), 78.3, .9)
walk(78.35, 10, .42, .55, -.1, boots); walk(78.55, 10, .42, .45, .2, boots); walk(78.7, 9, .45, .35, 0, carpetstep)
put(softhit(.35), 78.9, 1); put(softhit(.35), 79.95, 1)
put(softhit(.35), 81.2, 1); put(paperslide(.6), 82.6, .7); g['put'](g['stampthud'](), 82.95, .45)
put(softhit(.3), 83.55, 1); put(hit(.95), 85.82, 1); put(subdrop(), 85.82, .6); put(crowdgasp(), 86.0, .6); heart(86.0, 87.5, 80, .4)
put(softhit(.35), 87.5, 1); put(softhit(.3), 89.65, 1); put(jingle(), 90.9, 1.0); put(softhit(.3), 91.7, 1); put(softhit(.35), 93.75, 1)
put(softhit(.3), 95.2, 1); put(ring(), 96.2, 1.0); put(softhit(.35), 96.9, 1); put(hit(.5), 97.2, 1)
# ================= after =================
put(hit(.55), 99.2, 1); [put(carpetstep(), t, .35) for t in (99.5, 100.0)]; put(softhit(.3), 101.9, 1); put(chairturn(1.4), 104.6, .9)
put(whoosh(), 106.2, .4); put(softhit(.35), 106.55, 1); put(ding(), 107.6, .9); put(softhit(.3), 109.3, 1); put(tap(), 109.7, .7)
put(softhit(.35), 110.55, 1); put(engine(1.3), 110.4, .5, -.3); put(g['carstop'](), 111.4, .6); put(cardoor(), 111.9, .4)
put(softhit(.3), 111.7, 1)
put(hit(.5), 114.2, 1); [put(gravel(), 114.3 + i * .44, .6, .2) for i in range(6)]; [put(gravel(), 114.6 + i * .44, .45, .3) for i in range(6)]
put(softhit(.3), 117.2, 1); put(softhit(.3), 120.3, 1); put(softhit(.3), 122.8, 1); put(cloth(.9), 122.95, .6); put(gravel(), 123.6, .4)
put(softhit(.35), 124.6, 1); put(softhit(.35), 126.4, 1); put(softhit(.35), 128.1, 1); put(softhit(.3), 129.95, 1); put(cloth(.8), 130.1, .5)
put(whoosh(), 132.9, .35); put(softhit(.3), 133.2, 1); put(motorpass(5.0), 133.2, .25); put(softhit(.3), 136.15, 1)
put(hit(.8), 138.2, 1); put(subdrop(), 138.2, .45)
# ---- the stinger after TAMAT: the lockup, the same night (VO from 142.5) ----
def clang():   # the steel cell door slammed shut: a thud, ringing bar partials, the long echo of a concrete corridor
    d = 3.2; tt = t_(d); x = lp(noise(d), 260) * np.exp(-tt * 18) * 1.3 + sum(a * np.sin(2 * np.pi * f * tt + k) * np.exp(-tt * dk) for k, (f, a, dk) in enumerate([(173, .5, 3.2), (431, .32, 4.5), (742, .22, 5.5), (1187, .14, 7), (1630, .08, 9)]))
    y = x.copy(); [y.__setitem__(slice(int(dl * SR), None), y[int(dl * SR):] + x[:len(x) - int(dl * SR)] * g0) for dl, g0 in ((.11, .45), (.23, .3), (.41, .2), (.67, .12))]
    return lp(y, 5000) * .55
def tubehum(d): tt = t_(d); return (np.sin(2 * np.pi * 100 * tt) + .5 * np.sin(2 * np.pi * 200 * tt) + .2 * np.sin(2 * np.pi * 300 * tt)) * .012 + bp(noise(d), 3000, 7000) * .004
def drip(): tt = t_(.25); return np.sin(2 * np.pi * (1400 + 900 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 28) * .12
put(clang(), 141.62, 1.0); put(subdrop(), 141.62, .3)
bed(142.0, DUR, tubehum, 1.0); bed(142.0, DUR, lambda d: lp(noise(d), 180) * .02, 1.0)
for t0 in (144.3, 146.9, 149.8): put(drip(), t0, .6, .3)
put(softhit(.22), 147.95, 1)
put(lp(doors(), 900), 151.0, .35, -.4)                                                                 # far down the corridor the duty-room door shuts
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score =================
def dec(path, tempo=1.0):
    af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), *af, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def place(src, off, a, b):   # src time = t + off, on [a, b)
    out = np.zeros((N, 2)); i0, i1 = int(a * SR), min(N, int(b * SR)); s0 = int((a + off) * SR); n = max(0, min(i1 - i0, len(src) - s0)); out[i0:i0 + n] = src[s0:s0 + n]; return out
def rms(x, a, b): return np.sqrt((x[int(a * SR): int(b * SR)] ** 2).mean()) + 1e-9
tt = np.arange(N) / SR
def fadein(a, b): return np.clip((tt - a) / (b - a), 0, 1) ** 1.5
def fadeout(a, b): return 1 - np.clip((tt - a) / (b - a), 0, 1) ** 1.2

TEMPO = .877; S1 = dec(ep2 / 'sfx_src/score_m159_7.wav', TEMPO); CH = 130.0 / TEMPO; TAMAT = 138.2
A = place(S1, 0.0, 0, 54.0); A *= 10 ** (-25 / 20) / rms(A, 5, 50)                               # the series cue from its start: kitchen + flashbacks
B = place(S1, CH - TAMAT, 98.0, DUR); B *= 10 ** (-26 / 20) / rms(B, 106, 130)                    # its last part: the ride, the grave, TAMAT on the chord
C0 = dec(here / 'sfx_src/comeback_c450_2.wav'); OFF = 119.0 - 77.96                                  # the comeback entry lands on "Pintu terbuka"
C = place(C0, OFF, 51.5, 101.5); k1 = 10 ** (-25.5 / 20) / rms(C, 55, 76); k2 = 10 ** (-20.0 / 20) / rms(C, 79, 96)
gc = np.where(tt < 77.9, k1 * (1 + .3 * np.clip((tt - 58) / 19, 0, 1)), k2); C *= gc[:, None]          # it climbs through the AGM, then the full entry
A *= (fadein(0, 1.0) * fadeout(52.4, 53.6))[:, None]; C *= (fadein(52.2, 53.6) * fadeout(98.4, 100.8))[:, None]; B *= fadein(99.0, 101.6)[:, None]

G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
def dip(t0, depth, pre=1.4, back=.9): ramp(t0 - pre, t0 - pre + .5, 1, depth); hold(t0 - pre + .5, t0, depth); ramp(t0, t0 + back, depth, 1)
for t0, d in ((2.9, .5), (18.3, .45), (35.3, .5), (41.5, .45), (49.95, .45), (61.55, .55), (73.1, .5), (99.2, .45), (114.2, .5)): dip(t0, d)
ramp(58.4, 58.8, 1, .1); hold(58.8, 59.12, .1); ramp(59.12, 60.2, .1, 1)          # "palsu"
ramp(74.0, 74.4, 1, .08); hold(74.4, 74.8, .08); ramp(74.8, 75.8, .08, .9)         # "40 juta"
ramp(76.9, 77.3, .9, .04); hold(77.3, 77.96, .04); hold(77.96, 81.2, 1.3)           # silence… then the doors and the police at full
ramp(81.2, 82.0, 1.3, 1.0)
ramp(85.0, 85.4, 1, .07); hold(85.4, 85.82, .07); ramp(85.82, 87.0, .07, .85)      # "Kau… mak aku?"
ramp(124.0, 124.6, 1, .25); hold(124.6, 126.2, .25); ramp(126.2, 127.4, .25, .8)  # "Maafkan abang…"
ramp(127.6, 128.2, .8, .2); hold(128.2, 129.7, .2); ramp(129.7, 131.2, .2, 1.0)    # "Maafkan ayah, Haziq."
ramp(136.6, 137.6, 1.0, .35); hold(137.6, TAMAT, .35); hold(TAMAT, DUR, 1.35)        # a breath… the chord on TAMAT
w = tt >= TAMAT; G[w] *= np.clip(1 - (tt[w] - 140.4) / 1.1, 0, 1)
# the stinger: no score, only a low drone under the lockup; the series chord comes back once, quietly, on "Kali ini…", and dies in the dark
D = place(S1, CH - 148.1, 148.1, DUR); D *= 10 ** (-30 / 20) / rms(D, 148.3, 150.5); D *= (fadein(148.05, 148.5) * fadeout(151.2, 152.9))[:, None]
dr = (np.sin(2 * np.pi * 55 * tt) + .6 * np.sin(2 * np.pi * 82.4 * tt + 1)) * .01 * (fadein(142.2, 144.5) * fadeout(151.4, 152.9)); dr[tt < 142.2] = 0
M = (A + B + C) * G[:, None] + D + np.stack([dr, dr], 1)
VO = load(str(here / 'voice.wav'))[:, 0][:N]; VO = np.pad(VO, (0, N - len(VO)))
V7 = load(str(here / 'voice_lokap.wav'))[:, 0]; i7 = int(142.5 * SR); V7 = V7[:N - i7]; VO[i7:i7 + len(V7)] += V7 * .85
fr = int(.02 * SR); act = np.repeat(np.sqrt(np.add.reduceat(VO ** 2, np.arange(0, N, fr)) / fr) > .008, fr)[:N].astype(float); act = np.pad(act, (0, N - len(act)))
gd = np.empty(N); y = 0.0; aa = 1 - np.exp(-1 / (.12 * SR)); rr = 1 - np.exp(-1 / (.45 * SR))
for k in range(0, N, 48):
    tg = act[k]; y += (tg - y) * (1 - (1 - (aa if tg > y else rr)) ** 48); gd[k:k + 48] = y
duck = np.where((tt >= 52.85) & (tt < 99.2), .42, .55)                                      # the comeback cue ducks a little less: it carries the scene
M *= (1 - duck * gd)[:, None]
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR, 'comeback offset', round(OFF, 2))
