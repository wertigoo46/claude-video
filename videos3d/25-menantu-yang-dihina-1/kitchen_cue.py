"""Original kitchen cue for Menantu Yang Dihina Episod 1 (video 64.0-94.4 s), composed here note by note and played on real recorded
instruments: the VS Chamber Orchestra 2 Community Edition sample library (CC0, github.com/sgossner/VSCO-2-CE): upright piano, violin,
viola and cello sections (sustain with natural vibrato, spiccato), timpani. It replaces the CC0-dataset cue (shard 159 row 7), which
turned out to be Rafael Krux "Rulers of Our Lands" and got a YouTube Content ID claim. No synths, pads, tremolo or drones.
A minor, 67.3 bpm (a bar is 3.567 s, so bar 4 lands on "Pengurus dewan masuk" at 74.7 and bar 9 just before "Hentikan").
Bars 1-3: piano alone, sad (plastic plate, cold rice). Bar 4: the strings come in as the manager bows. Bars 5-8: a cello spiccato pulse
(eighths, then sixteenths), the violins climb, a timpani roll swells. Bar 9: the dominant (E) tutti, cut dead at 93.7 so the comeback
cue (A minor) resolves it.   usage: python3 kitchen_cue.py [VSCO-2-CE dir]  ->  sfx_src/score_kitchen_vsco.wav (file 0 s = video 64.0 s)"""
import sys, glob, re, pathlib, warnings, numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt
warnings.simplefilter('ignore')
here = pathlib.Path(__file__).parent
V = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/672272323233/scratchpad/vsco/VSCO-2-CE-master')
SR = 48000; DUR = 31.0; OUT = np.zeros((int(SR * DUR), 2))
NN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): m = re.match(r'([A-G])(#?)(-?\d)', s); return 12 * (int(m.group(3)) + 1) + NN[m.group(1)] + (1 if m.group(2) else 0)
_cache = {}
def wav(f):
    if f not in _cache:
        sr, x = wavfile.read(f); x = x.astype(np.float64) / {'int16': 32768., 'int32': 2. ** 31}.get(x.dtype.name, 1.)
        if x.ndim == 1: x = np.stack([x, x], 1)
        n = int(len(x) * SR / sr); t = np.arange(n) * sr / SR; _cache[f] = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    return _cache[f]
def bank(pattern, rx):   # {(midi, layer): [files]} from a glob and a regex with groups (note, layer)
    b = {}
    for f in sorted(glob.glob(str(V / pattern))):
        m = re.search(rx, f.split('/')[-1])
        if m: b.setdefault((midi(m.group(1)), m.group(2)), []).append(f)
    return b
PIANO = {}
for f in glob.glob(str(V / 'Keys/Upright Piano/Player_dyn*_rr1_*.wav')):   # MappingChart: file k = key 21 + 2k
    m = re.search(r'dyn(\d)_rr1_(\d+)', f); PIANO.setdefault((21 + 2 * int(m.group(2)), m.group(1)), []).append(f)
CELLO = bank('Strings/Cello Section/susvib/*.wav', r'susvib_([A-G]#?\d)_v(\d)')
VIOLA = bank('Strings/Viola Section/susvib/*.wav', r'susvib_([A-G]#?\d)_v(\d)')
VIOLIN = bank('Strings/Violin Section/susVib/*.wav', r'susVib_([A-G]#?\d)_v(\d)')
SPIC = bank('Strings/Cello Section/spic/*.wav', r'spic_([A-G]#?\d)_v(\d)_RR(\d)')
BASS = bank('Strings/Solo Contrabass/SusNV/*.wav', r'SusNV_([A-G]#?\d)_v(\d)')
rr = [0]
def note(b, n, t, d, layer, g=1., atk=.01, rel=.5, pan=0.):
    keys = [k for k in b if k[1] == layer] or list(b)
    m = min(keys, key=lambda k: (abs(k[0] - n), k[0] < n)); fs = b[m]; rr[0] += 1; x = wav(fs[rr[0] % len(fs)])
    r = 2 ** ((n - m[0]) / 12); L = int((d + rel) * SR); src = np.arange(L) * r; src = src[src < len(x) - 1]; y = np.stack([np.interp(src, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    k = len(y); e = np.ones(k); a = int(atk * SR); e[:a] = np.linspace(0, 1, a) if a else 1; i = int(d * SR)
    if i < k: e[i:] *= np.clip(1 - (np.arange(k - i)) / (rel * SR), 0, 1)
    y *= (e * g)[:, None] * np.array([1 - max(0, pan), 1 + min(0, pan)]); s = int(t * SR); s1 = min(len(OUT), s + k); OUT[s:s1] += y[:s1 - s]
B = 4 * 60 / 67.29; b = B / 4                # bar and beat in seconds
T = lambda bar, beat=0.: (bar - 1) * B + beat * b
P = lambda s: midi(s)
# ---- bars 1-4: the piano alone, soft and slow (A minor: Am | F | Dm E | Am)
LH = [(1, 0, ['A2', 'E3'], 4), (2, 0, ['F2', 'C3'], 4), (3, 0, ['D2', 'A2'], 2), (3, 2, ['E2', 'B2'], 2), (4, 0, ['A1', 'A2'], 4)]
for bar, bt, ns, ln in LH:
    for k, s in enumerate(ns): note(PIANO, P(s), T(bar, bt) + k * .03, ln * b + .2, '2', 2.2, rel=1.4)
RH = [(1, 0, 'E5', 1.5), (1, 1.5, 'D5', .5), (1, 2, 'C5', 1), (1, 3, 'B4', 1),
      (2, 0, 'A4', 2), (2, 2, 'C5', 1), (2, 3, 'B4', .5), (2, 3.5, 'A4', .5),
      (3, 0, 'F4', 1), (3, 1, 'A4', 1), (3, 2, 'G#4', 2),
      (4, 0, 'E5', 1.5), (4, 1.5, 'C5', .5), (4, 2, 'B4', 1), (4, 3, 'A4', 1)]
for bar, bt, s, ln in RH: note(PIANO, P(s), T(bar, bt), ln * b + .1, '2', 2.4, rel=1.0)
# ---- the strings: soft pad from bar 4 (the manager bows), growing; layer 1 soft, 2/3 loud
CH = {4: ['A2', 'E3', 'C4'], 5: ['F2', 'C3', 'A3'], 6: ['D2', 'A2', 'F3'], 7: ['F2', 'C3', 'A3'], 7.5: ['G2', 'D3', 'B3'], 8: ['D2', 'A2', 'F3'], 8.5: ['E2', 'B2', 'G#3'], 9: ['E2', 'B2', 'G#3']}
ks = sorted(CH)
for i, c in enumerate(ks):
    t0 = T(int(c), (c % 1) * 4); n1 = ks[i + 1] if i + 1 < len(ks) else None; t1 = T(int(n1), (n1 % 1) * 4) if n1 else T(9, 1.31)
    loud = c >= 8; g = (1.0 + .25 * (c - 4)) * (.55 if loud else 1.)
    note(CELLO, P(CH[c][0]), t0, t1 - t0 + .15, '3' if loud else '1', g * 1.1, atk=1.2 if c == 4 else .12, rel=.35)
    note(VIOLA, P(CH[c][1]) + 12, t0, t1 - t0 + .15, '2' if loud else '1', g * .8, atk=1.2 if c == 4 else .12, rel=.35, pan=.25)
    note(VIOLA, P(CH[c][2]), t0, t1 - t0 + .15, '2' if loud else '1', g * .7, atk=1.2 if c == 4 else .12, rel=.35, pan=.25)
    if c >= 6: note(BASS, P(CH[c][0]) - 12, t0, t1 - t0 + .15, '3' if loud else '1', g * .7, atk=.15, rel=.35)
# the violins climb from bar 6: A4 . | C5 D5 | F5 E5 | G#5 (held, tutti)
VL = [(6, 0, 'A4', 2, '1'), (6, 2, 'B4', 2, '1'), (7, 0, 'C5', 2, '2'), (7, 2, 'D5', 2, '2'), (8, 0, 'F5', 2, '2'), (8, 2, 'E5', 2, '2'), (9, 0, 'G#5', 1.31, '2')]
for bar, bt, s, ln, ly in VL:
    note(VIOLIN, P(s), T(bar, bt), ln * b + .12, ly, (1.2 if ly == '1' else .6) + .06 * (bar - 6), atk=.25 if bar == 6 and bt == 0 else .08, rel=.3, pan=-.3)
    if bar >= 8: note(VIOLIN, P(s) - 12, T(bar, bt), ln * b + .12, ly, .4, atk=.08, rel=.3, pan=-.15)
# the cello spiccato pulse: eighths in bars 5-6, sixteenths in 7-9, root and octave
ROOT = {5: 'F2', 6: 'D2', 7: 'F2', 7.5: 'G2', 8: 'D2', 8.5: 'E2', 9: 'E2'}
t = T(5); end = T(9, 1.31)
while t < end - .05:
    bar = 1 + t / B; sub = 2 if bar < 7 else 4; key = max(k for k in ROOT if k <= bar + 1e-6)
    i = int(round((t - T(int(bar))) / (b / sub))); n = P(ROOT[key]) + (12 if i % 4 == 2 else 0)
    acc = 1.0 if i % sub == 0 else .7
    note(SPIC, n, t, b / sub * .9, '2' if bar >= 8 else '1', (1.0 + .15 * (bar - 5)) * (.6 if bar >= 8 else 1.) * acc, atk=.003, rel=.12, pan=.1)
    t += b / sub
# timpani: a roll on E swelling from bar 7.5 into the cut, a soft hit where the strings enter, a big hit on bar 9
roll = sorted(glob.glob(str(V / 'Percussion/Timpani/Rolls/Timpani4_Roll_v5*')))[0]
x = wav(roll); a, c = int(T(7, 2) * SR), int(T(9, 1.31) * SR); n = c - a; y = x[int(.4 * SR): int(.4 * SR) + n]
OUT[a:a + len(y)] += y * (np.linspace(0, 1, len(y)) ** 2.4 * .7)[:, None]
for tt_, f, g in ((T(4), 'Timpani4_Hit_v1_rr1', .6), (T(9), 'Timpani4_Hit_v4_rr1', .9)):
    x = wav(str(V / f'Percussion/Timpani/{f}_Sum.wav'))[: int(3 * SR)]; s = int(tt_ * SR); x = x[:len(OUT) - s]; OUT[s:s + len(x)] += x * g
note(PIANO, P('E1'), T(9), 1.4, '3', 1.1, rel=.2); note(PIANO, P('E2'), T(9), 1.4, '3', 1.0, rel=.2)
# ---- a hall: a stereo exponential-decay noise IR (about 2.1 s), lowpassed, 22 ms predelay; cut dead at 93.7 (bar 9 + 1.31 beats)
rng = np.random.default_rng(3); L = int(2.6 * SR); tt = np.arange(L) / SR
ir = rng.normal(size=(L, 2)) * np.exp(-tt / .3)[:, None]; ir = sosfilt(butter(2, 5000, fs=SR, output='sos'), ir, axis=0)
ir = np.vstack([np.zeros((int(.022 * SR), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(OUT[:, c], ir[:, c])[:len(OUT)] for c in (0, 1)], 1)
mix = OUT * .8 + wet * .55
cut = int((93.7 - 64.0) * SR); mix[cut:] *= 0; mix[cut - int(.03 * SR):cut] *= np.linspace(1, 0, int(.03 * SR))[:, None]
# shape the long-term level: steady piano part, then one even climb from the strings' entry to the cut (no jumps when layers switch)
fr = int(.05 * SR); lvl = np.sqrt(np.add.reduceat((mix ** 2).mean(1), np.arange(0, len(mix), fr)) / fr) + 1e-9
k = np.ones(int(1.6 / .05)) / int(1.6 / .05); lv = 20 * np.log10(np.sqrt(np.convolve(lvl ** 2, k, 'same')) + 1e-9)
tc = np.arange(len(lv)) * .05; tgt = np.interp(tc, [0, T(4), T(7), T(8), T(9), DUR], [-25, -25, -22.5, -20.5, -17, -17])
gdb = np.clip(tgt - lv, -12, 12); gdb = np.convolve(np.pad(gdb, 15, mode='edge'), np.ones(31) / 31, 'valid')
mix *= (10 ** (np.interp(np.arange(len(mix)) / SR, tc, gdb) / 20))[:, None]
cut = int((93.7 - 64.0) * SR); mix[cut:] *= 0
mix = sosfilt(butter(2, 40, 'hp', fs=SR, output='sos'), mix, axis=0); mix /= np.abs(mix).max() / .9
wavfile.write(here / 'sfx_src' / 'score_kitchen_vsco.wav', SR, (mix * 32767).astype(np.int16))
print('ok', round(B, 3), 'bar 4 at', round(64 + T(4), 2), 'bar 9 at', round(64 + T(9), 2))
