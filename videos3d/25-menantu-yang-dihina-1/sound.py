"""Sound for 25-menantu-yang-dihina-1 (Menantu Yang Dihina, Episod 1): SFX + room tone (sfx.wav) and the score (music.wav).
Score: four CC0 cues, one per part, levelled well up (the music carries the energy): the hall (row 68, somber piano, strings and
drums), the kitchen (an original cue, kitchen_cue.py, played on the CC0 VSCO-2-CE orchestra samples: the dataset cue shard 159 row 7
was Rafael Krux "Rulers of Our Lands" and drew a YouTube Content ID claim), and from the tablet on to the end the epic "comeback" cue (shard 450
row 2, strings, brass and percussion). The ending: a riser into a cinematic braam on BERSAMBUNG. No pings in the kitchen. Crossfaded; the music dips before "kecuali aku" and the re-hooks and drops to near silence before "Hentikan kenduri ni", "Arif"
(the new owner) and "Izzah". No synthesised crowd voices, drones or heartbeat. Every cut and re-hook lands on a soft hit.
The hall's laughter is real recorded laughter (Freesound CC0, the Episod 2 clips; see CREDITS.txt). Helpers are reused from the Driver Grab Episod 2 sound.py."""
import ast, pathlib, subprocess, numpy as np
from scipy.io import wavfile

here = pathlib.Path(__file__).parent; ep2 = here.parent / '18-kononnya-driver-grab-2'
tree = ast.parse((ep2 / 'sound.py').read_text())
keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
        or (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in ('SR', 'rng', 'IR', 'CROWD', 'GROUP') for t in n.targets))]
DUR = 126.0; SR = 48000; N = int(SR * DUR)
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

# ---- room tone: the hall (a full house, low), the kitchen (burners, fluorescent hum), back to the hall
# steady beds only: no synthesised crowd voices (the old gliding-blip chatter read as "wo wo wo"), no wobbling noise
bed(0, 64.7, roomtone, 1.0); cutlery(0, 64.7, .5); bed(64.7, 115.7, kitchenbed, 1.0)
bed(115.7, DUR, roomtone, .8); cutlery(115.7, DUR, .4)
# ---- cold open; the title
put(hit(.5), 0.0, 1); put(softhit(.3), 2.6, 1); put(softhit(.35), 4.5, 1); put(whoosh(), 6.9, .45); put(hit(.5), 7.2, 1)
# ---- the hall: the pelamin, five hundred guests, "kecuali aku"
put(softhit(.3), 11.9, 1); put(softhit(.3), 14.2, 1); put(softhit(.3), 16.05, 1); put(hit(.55), 17.95, 1)
put(softhit(.35), 19.85, 1); put(cloth(.6), 20.3, .6); put(softhit(.3), 22.05, 1); put(softhit(.3), 25.15, 1); put(hit(.5), 27.9, 1)
[put(clink(2400 + 300 * i), 28.6 + i * .9, .3, .4) for i in range(3)]
put(softhit(.35), 31.4, 1); put(micthump(), 32.6, .7); put(softhit(.3), 35.25, 1); put(softhit(.3), 37.0, 1)
[put(clap1(), t, .8) for t in (38.3, 38.7)]; put(applause(2.4), 38.4, .35)
put(hit(.55), 40.55, 1); put(softhit(.3), 41.9, 1); put(softhit(.3), 43.55, 1); put(softhit(.3), 46.85, 1); put(softhit(.35), 50.5, 1)
put(softhit(.35), 53.25, 1);
# the hall laughs at me (real recordings): a few chuckles at "Din, kerja apa sekarang?", Arif's own smug laugh after "nasi lemak?",
# then the whole hall, swelling on "Satu dewan ketawa" and dying away under "Dan isteri aku…"
put(chain(['399089', '333403', '242231'], 1.6, 49) * env(int(1.6 * SR), .2, .8), 49.35, .32, .2)
manlaugh(52.75, .55, '166138')
crowdlaugh(53.15, 57.2, .62, fin=.35, fout=1.6)
put(softhit(.3), 55.6, 1); put(softhit(.3), 57.4, 1); put(hit(.55), 61.9, 1)
# ---- the kitchen
put(whoosh(), 64.4, .4); put(softhit(.35), 64.7, 1); put(softhit(.3), 68.6, 1)
put(softhit(.35), 72.5, 1); put(swing(), 73.6, .8); [put(shoestep(), 73.95 + i * .52, .55, .2) for i in range(4)]
put(softhit(.3), 75.95, 1); put(cloth(.8), 76.4, .5); put(hit(.55), 79.1, 1); put(softhit(.3), 84.9, 1); put(hit(.6), 88.3, 1)
put(softhit(.3), 91.9, 1); put(cloth(.9), 92.2, .6)
put(hit(.85), 94.15, 1); put(subdrop(), 94.15, .45)
put(softhit(.3), 95.95, 1); put(softhit(.35), 98.0, 1)
put(hit(.6), 101.05, 1); put(softhit(.3), 105.75, 1); put(hit(.85), 107.45, 1); put(subdrop(), 107.45, .4)
put(softhit(.3), 108.55, 1); put(paperslide(.8), 108.9, .4); put(softhit(.3), 112.25, 1)
# ---- "Izzah." and the cliffhanger
put(hit(1.0), 115.7, 1); put(subdrop(), 115.7, .6); put(softhit(.35), 117.2, 1); put(softhit(.35), 121.4, 1)
put(riser(2.05), 121.4, .9); put(braam(), 123.45, 1.0)   # the cinema ending on BERSAMBUNG…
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
A = (cue('score_hall_r68.wav', 0.0, 0, 65.4, fi=.05, fo=1.4, lv=-17) + cue('score_kitchen_vsco.wav', 0.0, 64.0, 94.4, fi=.3, fo=.3, lv=-17.5)
     + cue('score_comeback_c450_2.wav', 15.0, 93.9, DUR, fi=.25, fo=.3, lv=-15))   # the tablet cue carries on to the end
G = np.ones(N)
def ramp(a, b, g0, g1): w = (tt >= a) & (tt < b); G[w] *= g0 + (g1 - g0) * ((tt[w] - a) / (b - a)) ** 1.2
def hold(a, b, v): G[(tt >= a) & (tt < b)] *= v
def dip(t0, depth, pre=1.2, back=.9): ramp(t0 - pre, t0 - pre + .4, 1, depth); hold(t0 - pre + .4, t0, depth); ramp(t0, t0 + back, depth, 1)
for t0, d in ((7.2, .6), (17.95, .45), (27.9, .65), (40.55, .6), (61.9, .6), (79.1, .7), (88.3, .7)): dip(t0, d)
ramp(93.3, 93.7, 1, .05); hold(93.7, 94.15, .05); ramp(94.15, 95.4, .05, 1)                    # "Hentikan kenduri ni."
ramp(106.6, 107.0, 1, .06); hold(107.0, 107.45, .06); ramp(107.45, 108.6, .06, 1)              # "…Arif."
ramp(114.4, 114.9, 1, .03); hold(114.9, 115.7, .03); hold(115.7, 117.2, 1.25)                   # silence… "Izzah."
w = tt >= 123.45; G[w] *= np.clip(1 - (tt[w] - 123.45) / .35, 0, 1)   # the music cuts on the braam
ramp(121.4, 123.4, 1, 1.25)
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
