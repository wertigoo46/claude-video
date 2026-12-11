"""Synthesised SFX + ambience + emotional piano bed for 03-abah. Writes sfx.wav and music.wav (48 kHz stereo)."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 66.47
N = int(SR * DUR)
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(11)

def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e
def noise(d): return rng.standard_normal(int(d * SR))

L = np.zeros(N); R = np.zeros(N)
def put(x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g
    L[i:i + len(x)] += x * np.sqrt((1 - pan) / 2); R[i:i + len(x)] += x * np.sqrt((1 + pan) / 2)

# ---------- effects ----------
def clink(f=2600):
    tt = t_(.4); return sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (12 + 6 * k)) / k for k in (1, 2.76, 5.4)) * .4
def coin(): tt = t_(.5); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) for f in (3150, 4700, 6200)) * .25 + hp(noise(.5), 4000) * np.exp(-tt * 60) * .3
def tick(): tt = t_(.03); return hp(noise(.03), 2500) * np.exp(-tt * 300) * .45
def cricket(d=.45): tt = t_(d); return np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 30 * tt) > .2) * env(len(tt), .02, .05) * .1
def chirp(seed):
    r = np.random.default_rng(seed); out = []
    for _ in range(r.integers(2, 5)):
        tt = t_(.06 + r.random() * .05); f = 2800 + r.random() * 1800 + 900 * np.sin(np.pi * tt / tt[-1])
        out += [np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) * .22, np.zeros(int(.04 * SR))]
    return np.concatenate(out)
def chatter(d):   # crowd of kids: band noise + gliding voiced blips
    x = bp(noise(d), 400, 3000) * .05
    for _ in range(int(d * 6)):
        tt = t_(.12 + rng.random() * .2); f = (350 + rng.random() * 450) * (1 + .3 * np.sin(np.pi * tt / tt[-1]))
        v = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 2500) * np.sin(np.pi * tt / tt[-1]) * .05
        i = int(rng.random() * (d - .4) * SR); x[i:i + len(v)] += v
    return x * env(len(x), .3, .4)
def bell(): tt = t_(1.4); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((880, 2.5), (1760, 4), (2640, 6))) * .3 * (1 + np.sign(np.sin(2 * np.pi * 14 * tt))) / 2
def spray(d): x = bp(noise(d), 1500, 7000) * env(int(d * SR), .1, .3); return x * .12
def bubbles(d):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 9)):
        tt = t_(.05); f = 600 + rng.random() * 900; b = np.sin(2 * np.pi * f * tt * (1 + tt * 12)) * np.exp(-tt * 70) * .2
        i = int(rng.random() * (d - .1) * SR); x[i:i + len(b)] += b
    return x
def typing(d):
    x = np.zeros(int(d * SR)); t = 0
    while t < d - .05:
        k = hp(noise(.02), 1800) * np.exp(-t_(.02) * 250) * (.15 + rng.random() * .1); i = int(t * SR); x[i:i + len(k)] += k; t += .06 + rng.random() * .09
    return x
def ping(): tt = t_(.6); return (np.sin(2 * np.pi * 1318 * tt) * (tt < .12) + np.sin(2 * np.pi * 1760 * tt) * (tt >= .1)) * np.exp(-tt * 6) * .25
def crash():
    out = np.zeros(int(1.6 * SR))
    for i in range(9):
        tt = t_(.25); th = (lp(noise(.25), 500) * 1.5 + bp(noise(.25), 200, 1200)) * np.exp(-tt * 18) * .35
        j = int((.05 + i * .12 + rng.random() * .05) * SR); out[j:j + len(th)] += th
    return out
def boom(): tt = t_(1.6); return np.sin(2 * np.pi * 42 * tt * (1 + .6 * np.exp(-tt * 4))) * np.exp(-tt * 2.2) * .7
def rain(d): x = hp(noise(d), 1200) * .05 + bp(noise(d), 300, 1200) * .03; return x * env(len(x), .4, .4)
def thunder(): x = lp(noise(2.5), 180) * np.exp(-t_(2.5) * 1.3); x[: int(.12 * SR)] *= np.linspace(0, 1, int(.12 * SR)); return x * 1.6
def swell(d, f0=220):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f0 * h * tt + h) / h for h in (1, 1.5, 2, 3)) ; return x * np.sin(np.pi * tt / d) ** 2 * .12
def engine(d):
    tt = t_(d); f = 38 + 10 * np.clip(1 - tt / d, 0, 1)
    x = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300) * .25 + lp(noise(d), 200) * .15; return x * env(len(x), .4, .6)
def door(): tt = t_(.3); return (lp(noise(.3), 300) * 1.2 + np.sin(2 * np.pi * 90 * tt)) * np.exp(-tt * 25) * .6
def jingle():
    x = np.zeros(int(.8 * SR))
    for i in range(6): c = clink(3000 + rng.random() * 2200) * .6; j = int((i * .07 + rng.random() * .04) * SR); x[j:j + len(c)] += c[: len(x) - j]
    return x
def chime():
    out = np.zeros(int(2.5 * SR))
    for i, f in enumerate((1568, 1976, 2349, 3136)):
        tt = t_(2); x = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.5) * .18; j = int(i * .09 * SR); out[j:j + len(x)] += x
    return out
def footsteps(d, rate=.45):
    x = np.zeros(int(d * SR)); t = 0
    while t < d - .2: s = lp(noise(.12), 700) * np.exp(-t_(.12) * 40) * .25; i = int(t * SR); x[i:i + len(s)] += s; t += rate
    return x


def swish(): tt = t_(.45); x = bp(noise(.45), 900, 5000) * np.sin(np.pi * tt / .45) ** 2; return x * .22
def laughs(d, n=3):
    x = np.zeros(int(d * SR))
    for k in range(n):
        f0 = 380 + k * 90; t = rng.random() * .2
        while t < d - .2:
            tt = t_(.11); v = bp(np.sign(np.sin(2 * np.pi * np.cumsum(f0 * (1.2 - tt * 3)) / SR)), 300, 3000) * np.sin(np.pi * tt / .11) * .07
            v += bp(noise(.11), 800, 4000) * np.sin(np.pi * tt / .11) * .04; i = int(t * SR); x[i:i + len(v)] += v; t += .16 + rng.random() * .05
    return x * env(len(x), .05, .4)
def sizzle(d): x = hp(noise(d), 2500) * (.7 + .3 * np.abs(np.sin(2 * np.pi * 7 * t_(d)))) * .07 + bp(noise(d), 200, 700) * .03; return x * env(len(x), .2, .3)
def whoosh(): tt = t_(.7); return bp(noise(.7), 150, 1500) * np.sin(np.pi * tt / .7) ** 2 * .5
def hiss(): tt = t_(1.0); return hp(noise(1.0), 3000) * np.exp(-tt * 3) * .35
def sting(): tt = t_(1.4); return sum(np.sin(2 * np.pi * f * tt) for f in (233, 247, 466)) * np.exp(-tt * 2.5) * .18
def murmur(d): return chatter(d) * .5 + bp(noise(d), 200, 900) * .03 * env(int(d * SR), .5, .5)
def paper(): tt = t_(.35); return bp(noise(.35), 2000, 8000) * (np.abs(np.sin(2 * np.pi * 18 * tt)) ** 3) * .25
def mic(): tt = t_(1.2); return np.sin(2 * np.pi * 1950 * tt) * np.exp(-tt * 4) * .08 + lp(noise(1.2), 300) * np.exp(-tt * 9) * .2
def applause(d):   # ~40 clappers, soft warm claps + crowd wash, no fizzy clicks
    n = int(d * SR); x = np.zeros(n)
    for c in range(40):
        lo, hi = 500 + rng.random() * 500, 2000 + rng.random() * 1500; rate = 3.5 + rng.random() * 2.5; t = rng.random() * .3
        while t < d - .06:
            L_ = int((.03 + rng.random() * .02) * SR); tt = np.arange(L_) / SR
            cl = bp(rng.standard_normal(L_), lo, hi) * (1 - np.exp(-tt * 900)) * np.exp(-tt * 70) * (.03 + rng.random() * .02)
            i = int(t * SR); x[i:i + L_] += cl[: n - i]; t += 1 / rate * (.85 + rng.random() * .3)
    x = lp(x, 5000) + bp(noise(d), 600, 3000) * .01
    return x / np.sqrt((x ** 2).mean()) * .05

# ---------- ambience beds ----------
def wind_bed(a, b, g=.04):
    n = int((b - a) * SR); w = lp(noise(b - a), 450) * (.6 + .4 * np.sin(2 * np.pi * .13 * t_(b - a))); put(w * env(n, .4, .4) * g, a, 1, -.3); put(w[::-1] * env(n, .4, .4) * g * .8, a, 1, .4)
def birds_bed(a, b, g=.3):
    t = a + .3
    while t < b - .4: put(chirp(int(t * 97)), t, g, rng.uniform(-.7, .7)); t += rng.uniform(.8, 2)
def night_bed(a, b, g=1.0):
    t = a + .2
    while t < b - .5: put(cricket(), t, .8 * g, rng.uniform(-.6, .6)); t += rng.uniform(.35, .8)
def room_bed(a, b, g=.03): n = int((b - a) * SR); put(lp(noise(b - a), 220) * env(n, .2, .2) * g, a)

# 1 walk to school
birds_bed(0, 10.3, .25); wind_bed(0, 31.6, .03); put(footsteps(2.7, .42), .1, .8); put(chatter(2.6) * .4, .1, .6, .5)
# 2–3 Abah sweeping at dawn
t = 3.0
while t < 10.2: put(swish(), t, .9, rng.uniform(-.3, .3)); t += .9
put(swell(4.0, 147), 6.0, .6)
# 4–9 school gate
put(chatter(16.2), 10.3, .9); birds_bed(10.3, 26.4, .18); put(bell(), 10.5, .25, .5)
put(laughs(1.8, 3), 13.9, 1.0, .1); put(laughs(1.0, 2), 15.4, .6, .2)
put(swell(3.6, 110), 19.2, .9)                    # "Bukan… aku tak kenal"
for at in (22.2, 23.1, 25.4, 26.0): put(swish(), at, .8, .2)
# 10–11 night room
night_bed(26.4, 33.9, .7); room_bed(26.4, 33.9)
put(door(), 26.6, .4); put(footsteps(1.6, .5), 26.9, .6); put(paper(), 28.9, 1.0)
# 12–13 kedai makan
put(murmur(5.5), 33.9, .9, -.2); put(sizzle(5.4), 33.95, 1.0, .2)
for at in (34.6, 35.5, 36.6, 38.8): put(clink(2200 + rng.random() * 1200), at, .5, rng.uniform(-.5, .5))
put(whoosh(), 35.2, .7); put(whoosh(), 37.3, 1.0); put(hiss(), 37.45, 1.0); put(sting(), 37.4, .9)
# 14–20 convocation hall
put(murmur(7.2), 39.4, .7); room_bed(39.4, 63.6, .025)
put(mic(), 46.5, .9); put(swell(3.0, 196), 48.3, .7)
put(footsteps(5.0, .5), 50.0, .9)
put(mic(), 55.3, .6); put(swell(5.0, 220), 56.0, 1.0)
a = applause(6.4) * env(int(6.4 * SR), 2.0, 1.4); put(a, 57.2, 1.0)
put(chime(), 61.2, .5)

sfx = np.stack([L, R], 1); sfx /= max(1, np.abs(sfx).max() / .9)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- sad, dramatic score: D minor, 60 bpm; piano + strings + cello, builds to a climax ----------
M = np.zeros((N, 2)); tt_all = np.arange(N) / SR
def piano(f, d=4.0, v=.5):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * h * tt * (1 + .0004 * h)) * np.exp(-tt * (.9 + h * .8)) / h ** 1.3 for h in (1, 2, 3, 4, 5))
    return x * (1 - np.exp(-tt * 300)) * v
def strings(fs, d, v=.05, att=1.2, rel=1.5, bright=1800):
    tt = t_(d); x = np.zeros(len(tt))
    for f in fs:
        for det in (-.004, 0, .005):
            vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * tt + f)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR; x += 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = lp(x, bright, 2); e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / rel).clip(0); return x * e * v
def timp(f=73.4, v=.9):
    tt = t_(2.5); return (np.sin(2 * np.pi * f * tt * (1 + .08 * np.exp(-tt * 6))) * np.exp(-tt * 1.6) + lp(noise(2.5), 250) * np.exp(-tt * 12) * .6) * v
def roll(d, v=.5):
    x = np.zeros(int(d * SR)); t = 0
    while t < d - .05: h = timp(73.4, v * (.3 + .7 * t / d))[: int(.4 * SR)]; i = int(t * SR); x[i:i + len(h)] += h[: len(x) - i]; t += .07
    return x
def mput(x, at, g=1, pan=0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g; M[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2); M[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [(38, [62, 65, 69]), (34, [62, 65, 70]), (41, [60, 65, 69]), (36, [60, 64, 67])]   # Dm Bb F C
prog2 = [(38, [62, 65, 69]), (34, [62, 65, 70]), (31, [62, 67, 70]), (33, [61, 64, 69])]  # Dm Bb Gm A (tension)
mel = {0: [74, 72, 69], 1: [70, 69, 65], 2: [72, 69, 67], 3: [67, 69, 64]}
bar = 4.0
def level(t):   # intensity curve
    if t < 10: return .35
    if t < 26: return .55
    if t < 39.4: return .75
    if t < 46.5: return .5
    if t < 55: return .8
    return 1.0
t = 0.0; b = 0
while t < DUR:
    lv = level(t); P = prog2 if 26 <= t < 39.4 else prog
    root, ch = P[b % 4]
    mput(piano(hz(root), 4.5, .4) + piano(hz(root + 12), 4.5, .25), t, 1, -.2)
    for i, m in enumerate(ch + [ch[1] + 12, ch[2], ch[0] + 12, ch[1]]):   # slow broken chord, 8ths at 60 bpm
        mput(piano(hz(m), 3.0, .14 + .04 * (i == 0)), t + i * bar / 8, 1, (i % 3 - 1) * .4)
    if t >= 10: mput(strings([hz(m) for m in ch], bar + 1.2, .018 * lv, att=1.5, rel=1.4), t, 1)
    if t >= 26: mput(strings([hz(root)], bar + 1.0, .03 * lv, att=.6, rel=1.0, bright=900), t, 1, -.3)   # cello
    if t >= 46.5:   # violin melody
        for j, m in enumerate(mel[b % 4]): mput(strings([hz(m + 12)], 1.6 if j < 2 else 2.2, .02 * lv, att=.3, rel=.6, bright=3500), t + j * 1.33, 1, .3)
    t += bar; b += 1
# dramatic hits
for at, v in ((19.2, .7), (37.3, .9), (46.5, .8)): mput(timp(73.4, v), at, 1)
mput(roll(2.6, .5), 54.6); mput(timp(73.4, 1.0), 57.2); mput(strings([hz(50), hz(57), hz(62), hz(65)], 6.5, .03, att=.5, rel=3.0, bright=2500), 57.2, 1)
g = np.interp(tt_all, [0, 17.3, 18.0, 22.0, 23.0, 39.4, 40.5, 46.0, 46.5, DUR], [1, 1, .6, .6, 1, 1, .7, .7, 1, 1])
M *= (g * env(N, 1.0, 2.0))[:, None]; M /= np.abs(M).max() / .8
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('wrote sfx.wav, music.wav')
