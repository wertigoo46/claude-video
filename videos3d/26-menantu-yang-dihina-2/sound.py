"""Sound for 26-menantu-yang-dihina-2 (Menantu Yang Dihina, Episod 2): SFX + room tone (sfx.wav) and the score (music.wav).
Score: three CC0 cues, levelled well up: the hall confrontation (row 68, somber piano, strings and drums: the series' hall theme),
Mak's "ceraikan je dia" to the end of the hall (an original cue, hall_cue.py, on the CC0 VSCO-2-CE orchestra samples; the
dataset cue shard 159 row 7 is Rafael Krux "Rulers of Our Lands" and drew a Content ID claim on Episod 1), and the night (row 266, a dramatic cinematic
orchestral piece: real strings, no synth pad) into a riser and a cinematic braam on BERSAMBUNG. The music dips before "Hutang?" and the re-hooks and drops to near
silence before "Izzah, kau ceraikan je dia" and the bank's number. No synthesised crowd voices, drones or heartbeat. Every cut lands on a
soft hit. Arif's laugh and the guests' chuckles are real recordings (Freesound CC0, see CREDITS.txt). Helpers from the Driver Grab Episod 2 sound.py."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR', 'CROWD', 'GROUP') for t in n.targets))]
DUR = 99.5; SR = 48000; N = int(SR * DUR)
g = {'__name__': 'ep2sound', 'here': ep2, 'N': N, 'DUR': DUR, 'SR': SR}
exec(compile(ast.Module(keep, []), 'ep2sound', 'exec'), g)
g['N'] = N; g['L'] = np.zeros(N); g['R'] = np.zeros(N); g['here'] = ep2
G_ = lambda names: [g[k] for k in names.split()]
put, hit, whoosh, heart, subdrop, load, noise, lp, hp, bp, t_, env = G_('put hit whoosh heart subdrop load noise lp hp bp t_ env')
cloth, paperslide, tap, door, shoestep, aircon, clap1, applause, hall, fanhum, clink = G_('cloth paperslide tap door shoestep aircon clap1 applause hall fanhum clink')
crowdlaugh, manlaugh, chain, smp = G_('crowdlaugh manlaugh chain smp')   # real recorded laughter (Freesound CC0, Episod 2's clips)

def softhit(v=.3): return hit(v) * .9
def bed(a, b, x, gn=1.): d = b - a; n = int(d * SR); put(x(d)[:n] * env(n, .4, .4), a, gn)
def murmur(d): tt = t_(d); return bp(noise(d), 250, 1100) * .02 * (1 + .35 * np.sin(2 * np.pi * .17 * tt) + .2 * np.sin(2 * np.pi * .61 * tt))
def kitchenbed(d): return lp(noise(d), 260) * .028 + bp(noise(d), 1800, 5000) * .003   # burners, extractor: steady
def roomtone(d): return lp(noise(d), 380) * .022 + bp(noise(d), 500, 1400) * .004       # a big full hall, steady, no voices
def cutlery(a, b, gn):
    t = a + .7
    while t < b - .5: put(clink(2300 + np.random.default_rng(int(t * 10)).random() * 1400) * .22, t, gn * .5, np.random.default_rng(int(t * 7)).uniform(-.7, .7)); t += 1.1 + (t * 7.3 % 1.6)
def braam(d=2.55):   # a big cinematic hit: a low brassy power chord (no detune, so no beating), a sub drop and a noise burst, saturated
    tt = t_(d); saw = lambda f: 2 * ((f * tt) % 1) - 1; x = saw(55) + .8 * saw(82.5) + .6 * saw(110) + .35 * saw(165)
    body = lp(x, 650) * .55 + lp(x, 180) * .6; ea = (1 - np.exp(-tt * 45)) * np.exp(-tt * 1.0)
    sub = np.sin(2 * np.pi * 38 * tt * (1 + .5 * np.exp(-tt * 7))) * np.exp(-tt * 1.3); burst = lp(noise(d), 2200) * np.exp(-tt * 7) * .7
    return np.tanh((body * ea + sub * .95 + burst) * 1.7) * .75
def riser(d):         # noise and a tone sweeping up into the hit, cut dead on it
    tt = t_(d); u = tt / d; f = 180 * (14 ** u); tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * .1 * u ** 2
    return (tone + hp(noise(d), 1200) * .16 * u ** 3 + lp(noise(d), 500) * .12 * u ** 2) * np.clip((d - tt) / .02, 0, 1)
def pot(): tt = t_(.5); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, d in ((620, 9), (1460, 12), (2310, 16))) * .04
def micthump(): tt = t_(.35); return (lp(noise(.35), 160) * 1.2 + np.sin(2 * np.pi * 70 * tt)) * np.exp(-tt * 14) * .5
def swing(): tt = t_(.9); return (lp(noise(.9), 500) * .5 * np.exp(-tt * 4) + np.sin(2 * np.pi * (120 - 40 * tt) * tt) * .15 * np.exp(-tt * 5))


def nightbed(d): return lp(noise(d), 300) * .014 + bp(noise(d), 600, 1200) * .002            # a quiet house at night: the fan, the aircond
def crickets(a, b, gn):                                                                     # a few soft crickets outside the sliding door
    t = a + .4; r = np.random.default_rng(7)
    while t < b - .3:
        tt = t_(.12); ch = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 30 * tt) > 0) * env(len(tt), .01, .04) * .012
        for j in range(3): put(ch, t + j * .14, gn, .6); t += r.uniform(.9, 1.6)
def buzz(d):                                                                                # a phone vibrating on a wooden table: two pulses a second
    tt = t_(d); on = ((tt % 1.0) < .38) | (((tt % 1.0) > .5) & ((tt % 1.0) < .88)); x = (np.sin(2 * np.pi * 165 * tt) + .5 * np.sign(np.sin(2 * np.pi * 330 * tt))) * on
    return lp(x, 900) * .12 + bp(noise(d), 1500, 3500) * on * .02
def alertping(): tt = t_(.7); return (np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 9) + .5 * np.sin(2 * np.pi * 1980 * tt) * np.exp(-tt * 12)) * .05

CUT = [3.0, 6.6, 12.0, 14.15, 16.05, 17.6, 21.9, 24.2, 27.75, 36.45, 38.25, 43.3, 47.3, 50.75, 66.65, 69.0, 77.0, 79.7, 87.8, 91.8]
# ---- room tone: the hall (a full house, low), then the house at night
bed(0, 81.85, roomtone, 1.0); cutlery(8.5, 12.0, .35); bed(81.85, DUR, nightbed, 1.0)
# ---- cold open ("Tanah tu memang patut jadi milik Arif."), the title
put(hit(.55), 0.0, 1); put(whoosh(), 8.2, .45); put(hit(.5), 8.5, 1)
for c in CUT: put(softhit(.3), c, 1)
# ---- re-hooks: "Hutang?", "Arif senyum", the laugh, Mak's finger, the parking, Mak's one sentence, "Kuat-kuat?"
put(hit(.6), 20.55, 1); put(hit(.5), 25.95, 1); put(hit(.55), 32.35, 1); put(cloth(.6), 36.6, .5)
manlaugh(32.45, .7, '166138')                                   # Arif's cocky laugh
put(hit(.5), 52.65, 1); put(cloth(.5), 51.0, .45); put(cloth(.5), 51.45, .45)   # the shoulder pats
put(chain(['399089', '333403', '242231'], 1.8, 50) * env(int(1.8 * SR), .2, .9), 49.4, .3, .25)   # the aunties chuckle at "takut kantoi"
put(chain(['242231', '333403'], 1.4, 56) * env(int(1.4 * SR), .2, .8), 56.4, .25, -.3)            # someone laughs at "kereta aku banyak"
put(hit(.6), 57.35, 1)
put(hit(1.0), 61.3, 1); put(subdrop(), 61.3, .55)             # "Izzah, kau ceraikan je dia."
put(hit(.6), 73.95, 1)
# ---- the night: the phone, the number, the photo, Arif
put(whoosh(), 81.6, .4); put(softhit(.35), 81.85, 1); put(buzz(1.3), 82.9, .9)
put(hit(.9), 84.2, 1); put(subdrop(), 84.2, .5); put(alertping(), 85.2, .8)
put(riser(2.05), 94.85, .9); put(braam(), 96.9, 1.0)           # the cinema ending on BERSAMBUNG…
sfx = np.stack([g['L'], g['R']], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= the score =================
def dec(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def place(src, off, a, b):
    out = np.zeros((N, 2)); i0, i1 = int(a * SR), min(N, int(b * SR)); s0 = int((a + off) * SR); n = max(0, min(i1 - i0, len(src) - s0)); out[i0:i0 + n] = src[s0:s0 + n]; return out
def rms(x, a, b): return np.sqrt((x[int(a * SR): int(b * SR)] ** 2).mean()) + 1e-9
tt = np.arange(N) / SR
# three cues, one per part, each levelled to the same loudness and crossfaded: the hall (melancholic piano and violin), the kitchen
# (contemplative piano and strings), the reveal and the cliffhanger (mysterious, slow strings and synth). All three were picked for a steady
# sound with the least tremolo (no "wo wo wo" wobble).
def cue(name, off, a, b, fi=1.2, fo=1.2, lv=-24):
    x = place(dec(here / 'sfx_src' / name), off - a, a, b); x *= 10 ** (lv / 20) / rms(x, a + 1, b - 1)
    w = np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1); return x * w[:, None]
A = (cue('score_hall_r68.wav', 0.0, 0, 61.0, fi=.05, fo=.6, lv=-17) + cue('score_hall2_vsco.wav', 0.0, 61.3, 82.4, fi=.02, fo=.6, lv=-17)
     + cue('score_night_r266.wav', 8.0, 81.85, DUR, fi=.6, fo=.3, lv=-16.5))
G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
def dip(t0, depth, pre=1.2, back=.9): ramp(t0 - pre, t0 - pre + .4, 1, depth); hold(t0 - pre + .4, t0, depth); ramp(t0, t0 + back, depth, 1)
for t0, d in ((8.5, .6), (20.55, .45), (25.95, .6), (32.35, .6), (52.65, .65), (73.95, .5)): dip(t0, d)
ramp(59.6, 60.2, 1, .04); hold(60.2, 61.3, .04)                                                   # silence… "Izzah, kau ceraikan je dia."
ramp(83.5, 83.9, 1, .05); hold(83.9, 84.2, .05); ramp(84.2, 85.4, .05, 1)                          # the number
w = tt >= 96.9; G[w] *= np.clip(1 - (tt[w] - 96.9) / .35, 0, 1)    # the music cuts on the braam
ramp(94.85, 96.85, 1, 1.25)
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
