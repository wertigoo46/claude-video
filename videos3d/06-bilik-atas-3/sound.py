"""Synthesised SFX + ambience + suspense score for 06-bilik-atas-3. Writes sfx.wav and music.wav (48 kHz stereo)."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 107.4
N = int(SR * DUR)
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(13)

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


def creak(d=.6, f0=180):
    tt = t_(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * 1.3 * tt / d)) * (1 + .02 * rng.standard_normal(len(tt)).cumsum() / np.sqrt(len(tt)))
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(np.pi * tt / d) ** 2)
    return bp(x * (rng.random(len(tt)) > .4), 300, 2500) * .12
def stepw(): tt = t_(.25); return (lp(noise(.25), 400) * 1.3 + np.sin(2 * np.pi * 85 * tt)) * np.exp(-tt * 22) * .35
def tickc(): tt = t_(.04); return bp(noise(.04), 2000, 6000) * np.exp(-tt * 200) * .5
def rattle():
    x = np.zeros(int(.9 * SR))
    for i in range(7): c = clink(1800 + rng.random() * 1400) * .7; j = int((i * .1 + rng.random() * .04) * SR); x[j:j + len(c)] += c[: len(x) - j]
    return x
def sob(d):
    x = np.zeros(int(d * SR)); t = .1
    while t < d - .5:
        tt = t_(.35); f = 260 * (1 - .3 * tt / .35); v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / .35) ** 2
        v = lp(bp(v, 200, 1500) + bp(rng.standard_normal(len(tt)), 400, 2000) * .5, 900) * .12; i = int(t * SR); x[i:i + len(v)] += v[: len(x) - i]; t += .55 + rng.random() * .4
    return x
def beat(v=1):
    tt = t_(.5); b = lambda: np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 14)
    x = b() * .9; y = np.zeros(len(tt)); k = int(.18 * SR); y[k:] = b()[: len(tt) - k] * .6; return (x + y) * v
def heart(a, b, bpm, v=1):
    t = a
    while t < b: put(beat(v), t, 1); t += 60 / bpm
def click(): tt = t_(.08); return (bp(noise(.08), 1500, 5000) * np.exp(-tt * 120) + np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 80) * .3) * .7
def unlock(): return np.concatenate([click(), np.zeros(int(.12 * SR)), click() * .8])
def hum(d): tt = t_(d); return (np.sin(2 * np.pi * 100 * tt) + .4 * np.sin(2 * np.pi * 200 * tt)) * .025 * env(len(tt), .05, .3)
def owl(): out = []; [out.extend([np.sin(2 * np.pi * 420 * t_(.35)) * np.sin(np.pi * t_(.35) / .35) * .12, np.zeros(int(.15 * SR))]) for _ in range(2)]; return lp(np.concatenate(out), 1200)
def hit(v=1): tt = t_(3.0); return (np.sin(2 * np.pi * 45 * tt * (1 + .5 * np.exp(-tt * 5))) * np.exp(-tt * 1.4) + lp(noise(3.0), 300) * np.exp(-tt * 5) * .8) * v
def screech(d=1.6): tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt * (1 + .03 * tt)) for f in (1480, 1568, 2217)) * env(len(tt), .02, .8) * .05; return x + bp(noise(d), 2000, 6000) * env(len(tt), .02, .8) * .04
def riser(d): tt = t_(d); return bp(noise(d), 300, 4000) * (tt / d) ** 2 * .35 + np.sin(2 * np.pi * np.cumsum(200 + 600 * (tt / d) ** 2) / SR) * (tt / d) ** 2 * .08
def beep(): tt = t_(.12); return np.sin(2 * np.pi * 2000 * tt) * env(len(tt), .005, .02) * .12
def room_bed(a, b, g=.03): n = int((b - a) * SR); put(lp(noise(b - a), 220) * env(n, .2, .2) * g, a)
def night_bed(a, b, g=1.0):
    t = a + .2
    while t < b - .5: put(cricket(), t, .8 * g, rng.uniform(-.6, .6)); t += rng.uniform(.35, .8)
def wind_bed(a, b, g=.04):
    n = int((b - a) * SR); w = lp(noise(b - a), 450) * (.6 + .4 * np.sin(2 * np.pi * .13 * t_(b - a))); put(w * env(n, .4, .4) * g, a, 1, -.3); put(w[::-1] * env(n, .4, .4) * g * .8, a, 1, .4)

def thump(v=.5): tt = t_(.2); return lp(noise(.2), 250) * np.exp(-tt * 30) * v
def sigh(d=1.8): tt = t_(d); return bp(noise(d), 300, 2500) * np.sin(np.pi * tt / d) ** 2 * (1 - .5 * tt / d) * .12
def scrape(d=.6): tt = t_(d); return bp(noise(d), 200, 1800) * (.6 + .4 * np.sin(2 * np.pi * 30 * tt)) * np.sin(np.pi * tt / d) * .25
def rustle(d=.5): tt = t_(d); return bp(noise(d), 2500, 8000) * (np.abs(np.sin(2 * np.pi * 14 * tt)) ** 3) * np.sin(np.pi * tt / d) * .3
def plip(): tt = t_(.25); return np.sin(2 * np.pi * (1400 - 2400 * tt) * tt) * np.exp(-tt * 25) * .35
def tinnitus(d): tt = t_(d); return np.sin(2 * np.pi * 4200 * tt) * env(len(tt), .6, .5) * .02
def monitor(): tt = t_(.15); return np.sin(2 * np.pi * 1000 * tt) * env(len(tt), .005, .05) * .08
def cry(d):
    tt = t_(d); f = 420 + 120 * np.sin(2 * np.pi * 1.6 * tt) ** 2; x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.abs(np.sin(2 * np.pi * .8 * tt)))
    return lp(bp(x, 400, 2500), 1500) * env(len(tt), .2, .4) * .05
def buzz(d):
    tt = t_(d); on = (np.sin(2 * np.pi * 1.25 * tt) > -.2).astype(float); return lp(np.sign(np.sin(2 * np.pi * 150 * tt)), 600) * on * .12 + np.sin(2 * np.pi * 75 * tt) * on * .15
def ding(): tt = t_(1.2); return (np.sin(2 * np.pi * 1318 * tt) * (tt < .15) + np.sin(2 * np.pi * 1975 * tt) * (tt >= .12)) * np.exp(-tt * 4) * .25
def revwhoosh(): x = whoosh(); return x[::-1] * 1.2

def flip(): tt = t_(.12); return bp(noise(.12), 1500, 7000) * np.sin(np.pi * tt / .12) * .22
def carstop(): tt = t_(.5); return lp(noise(.5), 300) * np.exp(-tt * 6) * .25
def cardoor(): tt = t_(.35); return (lp(noise(.35), 400) * 1.4 + np.sin(2 * np.pi * 70 * tt)) * np.exp(-tt * 18) * .55 + clink(1900)[:len(tt)] * .15
def swingcreak(): return creak(.5, 520) * .7
def pavestep(): tt = t_(.1); return bp(noise(.1), 300, 2500) * np.exp(-tt * 50) * .2

B = [0, 4.4, 7.6, 13.9, 18.5, 22.3, 27.0, 30.8, 33.6, 37.9, 42.8, 47.95, 52.5, 57.7, 60.5, 66.4, 70.9, 73.9, 78.0, 84.8, 90.0, 92.3, 99.9, 107.4]
# ---- night (0 – 66.4)
night_bed(0, 66.4, .3); wind_bed(0, 4.4, .05); put(owl(), 1.4, .6, -.5); put(hit(.6), .2, 1)
room_bed(4.4, 66.4, .03)
t = 4.7
while t < 18.4: put(tickc(), t, .22, .5); t += 1.0
put(ding(), 4.55, 1)                                            # notification
put(typing(4.4), 8.1, .5, .1)                                    # message appears
put(creak(.7, 140), 14.3, .7); put(sigh(1.8), 14.9, .9); heart(15.2, 18.4, 88, .6)
t = 18.7
while t < 22.2: put(tickc(), t, .3, .6); t += 1.0               # bedroom clock
put(rustle(.6), 19.9, .6)
for i in range(7): put(stepw(), 22.45 + i * .63, .9 - i * .06, -.2); put(creak(.25, 210), 22.5 + i * .63, .25, -.2)
for i in range(4): put(stepw(), 27.4 + i * .78, .35, .2)         # Adik tiptoes
put(creak(1.4, 160), 31.1, .9); put(hum(2.8), 30.9, .6)           # door ajar, warm room tone
for a, b in ((33.8, 37.8), (38.3, 42.7), (47.9, 52.4), (52.7, 57.6), (58.0, 60.4)): put(sob(b - a), a, .55, -.1)
put(swell(3.0, 110), 38.1, .5); put(swell(4.0, 147), 43.0, .5)
for at in (45.2, 46.6, 49.8): put(plip(), at, .5)
for i in range(15): put(flip(), 60.95 + i * .215, .9, .3)
put(revwhoosh(), 65.6, .7)
# ---- morning (66.4 – end): calm, no crowd noise
birds_bed(66.4, 107.2, .18); wind_bed(66.4, 107.2, .015)
put(engine(3.3), 66.4, .45, -.6); put(carstop(), 69.3, 1, -.4); put(cardoor(), 69.9, 1, -.4); put(cardoor(), 70.25, .8, -.3)
for i in range(5): put(pavestep(), 71.0 + i * .52, 1, -.1); put(pavestep(), 71.25 + i * .48, .8, .15)
heart(74.0, 77.8, 70, .7)
put(chime(), 79.0, .3); put(chime(), 83.6, .4); heart(84.9, 89.8, 92, .6)
put(swell(5.0, 175), 92.4, .5); heart(101.2, 104.6, 64, .5); put(hit(.9), 105.45, 1); put(chime(), 105.7, .35)

sfx = np.stack([L, R], 1); sfx /= max(1, np.abs(sfx).max() / .9)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- score ----------
M = np.zeros((N, 2)); tt_all = np.arange(N) / SR
def mput(x, at, g=1, pan=0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g; M[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2); M[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def strings(fs, d, v=.05, att=1.2, rel=1.5, bright=1800):
    tt = t_(d); x = np.zeros(len(tt))
    for f in fs:
        for det in (-.004, 0, .005):
            vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * tt + f)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR; x += 2 * ((ph / (2 * np.pi)) % 1) - 1
    x = lp(x, bright, 2); e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / rel).clip(0); return x * e * v
def mbox(f, v=.2): tt = t_(2.2); return (np.sin(2 * np.pi * f * tt) + .35 * np.sin(2 * np.pi * f * 3.9 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.2) * v
def pulse(f, d, v=.15): tt = t_(d); return np.sin(2 * np.pi * f * tt) * (np.sin(2 * np.pi * 1.0 * tt) * .5 + .5) ** 3 * v
def piano(f, d=4.0, v=.5):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * h * tt * (1 + .0004 * h)) * np.exp(-tt * (.9 + h * .8)) / h ** 1.3 for h in (1, 2, 3, 4, 5))
    return x * (1 - np.exp(-tt * 300)) * v
def arp(t, root, ch, lv, step=.5, pan=.4):
    mput(piano(hz(root), 4.5, .33 * lv) + piano(hz(root + 12), 4.5, .18 * lv), t, 1, -.2)
    for i, m in enumerate(ch + [ch[1] + 12, ch[2], ch[0] + 12, ch[1]]): mput(piano(hz(m), 3.0, .12 * lv), t + i * step, 1, (i % 3 - 1) * pan)
# A: suspense 0–18.5 (D minor drone + pulse)
mput(strings([hz(38), hz(45)], 19.1, .05, att=2, rel=1.5, bright=600), 0); mput(pulse(hz(26), 18.5, .22), 0)
mput(strings([hz(62), hz(63)], 5.5, .014, att=3, rel=1, bright=2400), 8.0)
# B: night, sparse 18.5–33.6
mput(strings([hz(41), hz(48)], 15.6, .035, att=2, rel=2, bright=700), 18.5)
for i, m in enumerate([72, 69, 67, 65, 64, 65, 67, 64, 65]): mput(mbox(hz(m + 12), .12), 19.1 + i * 1.6, 1, .25)
# C: tahajjud — warm, aching (F C Dm Bb), 29.4–58.2
prog = [(41, [65, 69, 72]), (36, [64, 67, 72]), (38, [65, 69, 74]), (34, [65, 70, 74])]
t = 33.6; b = 0
while t < 66.0:
    root, ch = prog[b % 4]; lv = .55 if t < 42.8 else (.85 if t < 57.7 else 1.0)
    arp(t, root, ch, lv)
    if t >= 37.9: mput(strings([hz(m) for m in ch], 5.2, .016 * lv, att=1.5, rel=1.4), t, 1)
    if t >= 42.8: mput(strings([hz(root)], 5.0, .026 * lv, att=.6, rel=1.0, bright=900), t, 1, -.3)
    if t >= 52.5: mput(strings([hz(ch[2] + 12)], 4.6, .012, att=1.2, rel=1.2, bright=3000), t, 1, .3)
    t += 3.6; b += 1
# D: morning, hopeful (C G Am F), 58.2–73.5
prog2 = [(36, [64, 67, 72]), (43, [62, 67, 71]), (45, [64, 69, 72]), (41, [65, 69, 72])]
t = 66.4; b = 0
while t < 84.6:
    root, ch = prog2[b % 4]; arp(t, root, ch, .7, step=.375, pan=.5)
    mput(strings([hz(m) for m in ch], 4.0, .012, att=1.0, rel=1.0, bright=2200), t, 1); t += 3.0; b += 1
mput(strings([hz(45), hz(52)], 5.4, .03, att=2.5, rel=.6, bright=1400), 84.8)
# E: "Abah…?" — a held high note only
mput(strings([hz(76)], 2.5, .012, att=.8, rel=.6, bright=3000), 89.9)
# F: climax 79.9–86.7 (F C Dm Bb, full)
t = 92.3; b = 0
for root, ch in prog + prog:
    if t > 99.0: break
    arp(t, root, ch, 1.15, step=.42); mput(strings([hz(m) for m in ch] + [hz(ch[0] + 12)], 2.1, .02, att=.4, rel=.8), t, 1)
    mput(strings([hz(root - 12 + 24)], 2.1, .03, att=.3, rel=.8, bright=900), t, 1, -.3); t += 1.7; b += 1
# G: the open question 99.9–105.4 — unresolved, then the sting
mput(strings([hz(38), hz(45), hz(52)], 5.8, .03, att=1.5, rel=1.0, bright=900), 99.9)
for j, m in enumerate([69, 72, 74, 76, 75]): mput(piano(hz(m), 3.0, .14), 100.3 + j * 1.0, 1, .3)
mput(strings([hz(38), hz(45), hz(50), hz(51)], 2.0, .05, att=.05, rel=1.6, bright=1500), 105.45)
for j, m in enumerate([74, 77, 75]): mput(mbox(hz(m + 12), .2), 105.8 + j * .45, 1, .2)
g = np.interp(tt_all, [0, 89.8, 90.1, 92.0, 92.3, DUR], [1, 1, .35, .35, 1, 1])
M *= (g * env(N, .5, 1.5))[:, None]; M /= np.abs(M).max() / .8
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('wrote sfx.wav, music.wav')
