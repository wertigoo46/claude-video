"""Synthesised SFX, ambience and a fallback music bed for 01-terbang (no downloads needed).
Writes sfx.wav (ambience + effects) and music_fallback.wav, 48 kHz stereo, 29.7 s."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 29.7
N = int(SR * DUR)
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(7)

def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, order=2): return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)
def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def t_(d): return np.arange(int(d * SR)) / SR

L = np.zeros(N); R = np.zeros(N)
def put(x, at, gain=1.0, pan=0.0):
    i = int(at * SR); x = x[: max(0, N - i)] * gain
    L[i:i + len(x)] += x * np.sqrt((1 - pan) / 2); R[i:i + len(x)] += x * np.sqrt((1 + pan) / 2)

# ---------- effects ----------
def whoosh(d=.7, lo=300, hi=3000, peak=.55):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); seg = 1024
    for s in range(0, n, seg):
        f = lo + (hi - lo) * np.sin(np.pi * min(1, s / n))
        out[s:s + seg] = bp(x[max(0, s - 512):s + seg], f * .6, min(f * 1.6, 20000))[-len(out[s:s + seg]):]
    tt = np.linspace(0, 1, n); e = np.where(tt < peak, (tt / peak) ** 2, ((1 - tt) / (1 - peak)) ** 1.5)
    return out * e / (np.abs(out).max() + 1e-9)
def rise(d=1.0, f0=200, f1=900):
    tt = t_(d); f = np.geomspace(f0, f1, len(tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .3 * np.sin(2 * ph)) * env(len(tt), .02, .25) * .5
def slide_down(d=.9, f0=900, f1=180):
    tt = t_(d); f = np.geomspace(f0, f1, len(tt)) * (1 + .03 * np.sin(2 * np.pi * 6 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(len(tt), .02, .2) * .5
def horn(f=330, d=.28):
    tt = t_(d); x = sum(np.sign(np.sin(2 * np.pi * f * k * tt)) / k for k in (1, 1.26)); return lp(x, 2500) * env(len(tt), .01, .05) * .35
def pop(f=900):
    tt = t_(.12); return np.sin(2 * np.pi * f * tt * (1 + 2 * np.exp(-tt * 40))) * np.exp(-tt * 35) * .6
def beep(f=1000, d=.55): tt = t_(d); return np.sin(2 * np.pi * f * tt) * env(len(tt), .005, .01) * .35
def ding():
    tt = t_(1.2); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) * a for f, k, a in ((1318, 3, .5), (1976, 4, .25), (2637, 6, .12)))
def thud():
    tt = t_(.5); return (np.sin(2 * np.pi * 60 * tt * (1 + np.exp(-tt * 20))) * np.exp(-tt * 8) + lp(rng.standard_normal(len(tt)), 400) * np.exp(-tt * 20) * .3) * .9
def stinger():   # "dun dun DUNN"
    out = np.zeros(int(1.7 * SR))
    for at, f, d in ((0, 110, .25), (.3, 104, .25), (.6, 98, 1.0)):
        tt = t_(d); x = sum(np.sin(2 * np.pi * f * h * tt) / h for h in (1, 2, 3, 4)) * np.exp(-tt * 2.2)
        i = int(at * SR); out[i:i + len(x)] += x * .45
    return out
def tick():
    tt = t_(.03); return hp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 300) * .5
def gulp():
    tt = t_(.25); f = 300 + 500 * np.exp(-((tt - .1) / .04) ** 2); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), .02, .08) * .4
def chirp_bird(seed):
    r = np.random.default_rng(seed); out = []
    for _ in range(r.integers(2, 5)):
        tt = t_(.06 + r.random() * .05); f0 = 2800 + r.random() * 1800
        f = f0 + 900 * np.sin(np.pi * tt / tt[-1]); out += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) * .25, np.zeros(int(.04 * SR))]
    return np.concatenate(out)
def cricket():
    tt = t_(.5); return np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 30 * tt) > .2) * env(len(tt), .02, .05) * .12
def cheer(d=1.6):
    x = bp(rng.standard_normal(int(d * SR)), 500, 3500); m = 1 + .5 * np.sin(2 * np.pi * 7 * t_(d)) * rng.standard_normal(1)
    vox = np.zeros(int(d * SR))
    for k in range(8):   # "yeay" voices: gliding tones
        tt = t_(.5 + rng.random() * .4); f = (300 + rng.random() * 400) * np.linspace(1, 1.5, len(tt))
        v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(tt), .05, .2); v = bp(v, 400, 2500) * .15
        i = int(rng.random() * .5 * SR); vox[i:i + len(v)] += v[: len(vox) - i]
    return (x * m * .12 + vox) * env(int(d * SR), .1, .6)
def cloth(d=.5): x = bp(rng.standard_normal(int(d * SR)), 200, 1800) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 14 * t_(d)))); return x * env(len(x), .02, .2) * .5

# ---------- ambience ----------
def amb_out(a, b, gain=1.0):
    n = int((b - a) * SR); wind = lp(rng.standard_normal(n), 500) * (.6 + .4 * np.sin(2 * np.pi * .15 * t_(b - a)))
    put(wind * env(n, .3, .3) * .05 * gain, a); put(wind[::-1] * env(n, .3, .3) * .04 * gain, a, pan=.6)
    tt = a + .4
    while tt < b - .4:
        put(chirp_bird(int(tt * 100)), tt, .35 * gain, pan=rng.uniform(-.7, .7)); tt += rng.uniform(.9, 2.2)
def amb_room(a, b):
    n = int((b - a) * SR); put(lp(rng.standard_normal(n), 250) * env(n, .2, .2) * .04, a)
    put(bp(rng.standard_normal(n), 100, 130) * env(n, .2, .2) * .05, a)   # aircon hum
    tt = a
    while tt < b: put(tick(), tt, .5, pan=-.4); tt += 1.0

amb_out(0, 9.40); amb_out(10.95, 12.57, .5); amb_out(12.57, 18.10, .8); amb_out(18.10, 19.88); amb_out(25.05, 29.7, .6)
amb_room(19.88, 25.05)

# shot 1-2
put(whoosh(.8), .25, .5, -.6); put(whoosh(.7, 400, 3500), 1.1, .45, .6); put(pop(700), 1.0, .3)
put(rise(1.2, 220, 880), 2.35, .45)
# shot 3: lift-off
put(cheer(1.8), 3.8, .9)
for i, at in enumerate((4.0, 4.3, 4.55, 4.8, 5.1)): put(whoosh(.6, 300 + i * 80, 2600), at, .35, (-1) ** i * .5)
# shot 4: pakcik
put(whoosh(.9, 200, 2200), 5.95, .6); put(cloth(.8), 6.2, .4); put(pop(1100), 6.35, .35); put(pop(800), 7.8, .45)
# shot 5: wind + sarong flies off + censor
nW = int(1.6 * SR); gust = bp(rng.standard_normal(nW), 250, 1800) * (.5 + .5 * np.sin(np.pi * t_(1.6) / 1.6)); put(gust * .35, 9.38)
put(cloth(.6), 9.45, .9, .4); put(whoosh(.6, 600, 4000), 9.5, .6, -.5); put(beep(1000, .5), 9.72, .55)
put(gulp(), 10.3, .5)
# shot 6: empty road
for at in (11.0, 11.55, 12.1): put(cricket(), at, .9, .3)
put(lp(rng.standard_normal(int(1.5 * SR)), 900) * env(int(1.5 * SR), .2, .4) * .12, 11.0, 1, -.4)   # tumbleweed rustle
# shot 7: sky jam horns
put(horn(330), 13.45, .7, -.4); put(horn(330), 13.78, .7, -.4); put(horn(392, .35), 13.85, .6, .5); put(horn(294, .6), 14.2, .6, 0)
n7 = int(2 * SR); put(bp(rng.standard_normal(n7), 300, 1500) * env(n7, .4, .4) * .08, 12.6)
# shot 8: makcik slow
put(horn(370), 15.72, .55, -.6); put(horn(370), 16.0, .5, -.6); put(slide_down(1.0, 900, 200), 16.65, .45); put(pop(600), 16.68, .3)
# shot 9: dramatic stinger
put(stinger(), 18.12, .7)
# shot 10: office, sweat gulp
put(gulp(), 20.3, .6); put(gulp(), 22.95, .35)
# shot 11: boss shout
put(thud(), 23.68, .9); put(whoosh(.4, 800, 5000), 23.55, .4)
# shot 12-13: finale
put(whoosh(1.3, 200, 2500, .8), 25.0, .7); put(ding(), 26.48, .5); put(pop(1200), 26.5, .4)
put(rise(.9, 300, 1400), 28.4, .35); put(whoosh(.9, 300, 6000, .85), 28.75, .9)

sfx = np.stack([L, R], 1); sfx /= max(1, np.abs(sfx).max() / .9)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- fallback music bed (upbeat, comedic, 126 BPM, C major) ----------
bpm = 126; beat = 60 / bpm; M = np.zeros((N, 2))
def note(f, d, kind='pluck'):
    tt = t_(d)
    if kind == 'pluck': x = (np.sin(2 * np.pi * f * tt) + .4 * np.sin(4 * np.pi * f * tt) + .2 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 7)
    elif kind == 'bass': x = lp(np.sign(np.sin(2 * np.pi * f * tt)), 600) * np.exp(-tt * 5) * .8
    else: x = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3)
    return x * env(len(tt), .004, .03)
def mput(x, at, g, pan=0):
    i = int(at * SR); x = x[: max(0, N - i)] * g
    M[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2); M[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (53, [57, 60, 65]), (55, [59, 62, 67])]   # C Am F G
mel = [76, 79, 76, 74, 72, 74, 76, None, 72, 76, 74, 72, 69, 71, 72, None]
b = 0
while b * beat < DUR:
    bar = int(b // 4) % 4; root, ch = prog[bar]; at = b * beat
    mput(note(hz(root), beat * .5, 'bass'), at, .35); mput(note(hz(root + 12), beat * .4, 'bass'), at + beat * .5, .2)
    for j, m in enumerate(ch): mput(note(hz(m), beat * .45), at + beat * .5 + j * .012, .09, (j - 1) * .5)   # off-beat chords
    k = hp(rng.standard_normal(int(.05 * SR)), 7000) * np.exp(-t_(.05) * 90); mput(k, at + beat * .5, .12, .3); mput(k, at, .07, -.3)
    if b % 2 == 0: mput(np.sin(2 * np.pi * 55 * t_(.18) * (1 + 2 * np.exp(-t_(.18) * 30))) * np.exp(-t_(.18) * 18), at, .35)   # kick
    m = mel[int(b * 2) % 16] if (b // 16) % 2 else None
    for h in (0, .5):
        mm = mel[int((b + h) * 2) % 16]
        if mm and (b // 8) % 2: mput(note(hz(mm), beat * .45, 'bell'), at + h * beat, .1, .2)
    b += 1
M = M * env(N, .5, 1.2)[:, None]; M /= np.abs(M).max() / .8
wavfile.write(here / 'music_fallback.wav', SR, (M * 32767).astype(np.int16))
print('wrote sfx.wav and music_fallback.wav')
