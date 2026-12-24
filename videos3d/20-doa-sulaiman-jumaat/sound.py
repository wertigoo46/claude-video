"""Ambience + soft SFX (sfx.wav) and a calm score (music.wav) for 20-doa-sulaiman-jumaat (Special Jumaat).
Score: CC0 ambient piano (cc0-music-captioned shard 92 row 15) with a warm synth pad; near silence under the recitation."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 93.6
N = int(SR * DUR)
here = pathlib.Path(__file__).parent
rng = np.random.default_rng(20)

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

def pen(d): tt = t_(d); return bp(noise(d), 2500, 7500) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 6 * tt)) ** 2) * env(len(tt), .05, .1) * .07
def cloth(d=.6): tt = t_(d); return bp(noise(d), 400, 3000) * np.sin(np.pi * tt / d) ** 2 * .12

from scipy.signal import fftconvolve
IR = np.exp(-t_(2.2) * 3.2) * rng.standard_normal(int(2.2 * SR)) * .05
def verb(x, wet=.6): y = fftconvolve(x, IR)[: len(x) + len(IR) // 2]; y[: len(x)] += x * (1 - wet) / max(wet, .01); return y * wet
def river(d): tt = t_(d); x = bp(noise(d), 180, 1400) * (.75 + .25 * np.sin(2 * np.pi * .3 * tt)) * .05 + bp(noise(d), 1800, 5000) * (np.abs(np.sin(2 * np.pi * 3.1 * tt)) ** 6) * .02; return x * env(len(tt), .6, .6)
def bikebell(): tt = t_(1.6); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((2093, 3), (2637, 4), (3520, 6), (4186, 8))) * .18 * (1 - np.exp(-tt * 400))
def ring2(): b = bikebell(); x = np.zeros(int(2.0 * SR)); x[: len(b)] += b; i = int(.2 * SR); x[i: i + len(b)] += b[: len(x) - i] * .9; return x
def whisper(d): tt = t_(d); syl = (np.abs(np.sin(2 * np.pi * 3.6 * tt + np.sin(2 * np.pi * .7 * tt))) ** 2); return bp(noise(d), 1200, 5500) * syl * env(len(tt), .2, .3) * .05
def chainroll(d):
    tt = t_(d); out = np.zeros(len(tt)); k = 0.0
    while k < d - .05:
        i = int(k * SR); c = tickc()[: len(tt) - i] * .25; out[i: i + len(c)] += c; k += .07
    return out + bp(noise(d), 80, 400) * .05 * env(len(tt), .3, .4)
def squeak(): tt = t_(.45); return np.sin(2 * np.pi * np.cumsum(1700 + 500 * np.sin(np.pi * tt / .45)) / SR) * env(len(tt), .03, .2) * .05
def ripple(): tt = t_(.9); return bp(noise(.9), 300, 1500) * np.sin(np.pi * tt / .9) ** 2 * .1 + np.sin(2 * np.pi * (500 - 200 * tt) * tt) * np.exp(-tt * 6) * .05
def grass(): tt = t_(.18); return bp(noise(.18), 800, 4000) * np.exp(-tt * 20) * .14
def fanhum(d): tt = t_(d); return (np.sin(2 * np.pi * 120 * tt) * .015 + lp(noise(d), 300) * .02 * (1 + .3 * np.sin(2 * np.pi * 6 * tt))) * env(len(tt), .3, .3)
def drip(): tt = t_(.2); return np.sin(2 * np.pi * (1800 - 3000 * tt) * tt) * np.exp(-tt * 30) * .2
def floorcreak(): return creak(.5, 120) * .6


# ================= Episod 2 =================
import subprocess
def cluck():
    out = []
    for k in range(rng.integers(3, 6)):
        tt = t_(.07 + rng.random() * .04); f = 520 + rng.random() * 160
        out += [bp(np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 30), 400, 2500) * .08, np.zeros(int((.08 + rng.random() * .1) * SR))]
    return np.concatenate(out)
def frog(): tt = t_(.32); return bp(np.sign(np.sin(2 * np.pi * 180 * tt)) * (np.sin(2 * np.pi * 28 * tt) > 0), 150, 1200) * np.sin(np.pi * tt / .32) * .05
def crackle(d, rate=14):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)): i = int(rng.random() * (d - .01) * SR); c = hp(noise(.004), 2500) * .25 * rng.random(); x[i:i + len(c)] += c
    return x + hp(noise(d), 3000) * .006
def slide(d=1.2): tt = t_(d); return bp(noise(d), 1800, 6500) * np.sin(np.pi * tt / d) ** 2 * .07
def tock(): tt = t_(.05); return (bp(noise(.05), 1500, 4500) * np.exp(-tt * 160) + np.sin(2 * np.pi * 1200 * tt) * np.exp(-tt * 120) * .4) * .35
def clock_bed(a, b, g=.5):
    t = a + .1
    while t < b: put(tock(), t, g, -.35); t += 1.0
def frogs_bed(a, b, g=1.):
    t = a + .4
    while t < b - .4: put(frog(), t, g, rng.uniform(-.8, .8)); t += rng.uniform(.6, 1.6)
def steps(a, b, every, g=.7, pan=0., f=grass):
    t = a
    while t < b: put(f(), t, g * (.85 + .3 * rng.random()), pan); t += every
def motorpass(d=5.):
    tt = t_(d); f = 95 * (1 + .12 * np.tanh((tt - d / 2) * 1.5)); x = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 900) * .05 + bp(noise(d), 200, 1200) * .02
    return x * np.exp(-((tt - d / 2) / (d / 3.2)) ** 2)


def dig(): tt = t_(.35); return (lp(noise(.35), 900) * 1.1 + bp(noise(.35), 1500, 4000) * .3) * np.exp(-tt * 14) * .5
def dirt(d=.6): tt = t_(d); return bp(noise(d), 600, 5000) * (np.abs(np.sin(2 * np.pi * 9 * tt)) ** 4) * np.sin(np.pi * tt / d) * .25
def snap(): tt = t_(.9); return (bp(noise(.9), 500, 4000) * np.exp(-tt * 9) * .9 + lp(noise(.9), 250) * np.exp(-tt * 4) * 1.2) * .6
def splash(): tt = t_(1.6); return (bp(noise(1.6), 300, 6000) * np.exp(-tt * 3) * .7 + lp(noise(1.6), 300) * np.exp(-tt * 6)) * .55
def bolt(): tt = t_(.25); return (bp(noise(.25), 2500, 7000) * np.exp(-tt * 15) * .5 + np.sin(2 * np.pi * 1700 * tt) * np.exp(-tt * 40) * .2) * .8
def shutter(): tt = t_(.4); return (lp(noise(.4), 500) * 1.3 + np.sin(2 * np.pi * 110 * tt)) * np.exp(-tt * 20) * .55
def rustybell(): tt = t_(1.2); return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in ((1870, 6), (2410, 8), (3330, 11))) * .2 * (1 - np.exp(-tt * 400)) + bp(noise(1.2), 2000, 6000) * np.exp(-tt * 18) * .06
def flame(d): tt = t_(d); return (lp(noise(d), 500) * .02 + hp(noise(d), 3000) * (np.abs(np.sin(2 * np.pi * 5 * tt)) ** 8) * .02) * env(len(tt), .3, .3)
def pant(d): tt = t_(d); return bp(noise(d), 500, 2500) * (np.abs(np.sin(2 * np.pi * 1.6 * tt)) ** 3) * env(len(tt), .1, .4) * .12
def freewheel(d): tt = t_(d); return hp(noise(d), 3000) * (np.sin(2 * np.pi * 9 * tt) > .6) * env(len(tt), .2, .3) * .05

def shimmer(d=2.5, f0=880):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f0 * k * tt + k) * np.exp(-tt * (1.2 + k * .6)) for k in (1, 1.5, 2, 3, 4)) * .06
    return verb(x * env(len(tt), .3, .8), .7)
def softhit(v=.5): return lp(hit(v), 700) * .7
def chimeS(f=1318): tt = t_(2.5); return verb(sum(np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * (2 + m)) for m in (1, 2.01, 3.02)) * .12, .6)
def stepS(): tt = t_(.22); return bp(noise(.22), 300, 2500) * np.exp(-tt * 25) * .3
def bead(): tt = t_(.06); return (bp(noise(.06), 2500, 7000) * np.exp(-tt * 140) * .35 + np.sin(2 * np.pi * 3300 * tt) * np.exp(-tt * 90) * .08)
def tasbih_bed(a, b, every=.9, g=.5):
    t = a
    while t < b: put(bead(), t, g, .15); put(bead(), t + .05, g * .6, .15); t += every * rng.uniform(.9, 1.1)
def fountain(d): tt = t_(d); return (bp(noise(d), 900, 6000) * (.8 + .2 * np.sin(2 * np.pi * .4 * tt)) * .035 + lp(noise(d), 400) * .02) * env(len(tt), .4, .4)
def hall_bed(a, b, g=.03): n = int((b - a) * SR); put(verb(lp(noise(b - a), 300) * env(n, .5, .5), .5) * g * 3, a)
def gustS(d=2.4): tt = t_(d); return bp(noise(d), 200, 2200) * np.sin(np.pi * tt / d) ** 2 * .22
def sandS(d): tt = t_(d); return hp(noise(d), 3500) * (.5 + .5 * np.sin(np.pi * tt / d)) * .03

# ================= SFX placement (cuts in voice pauses; every hit is soft) =================
C = [0, 2.35, 3.95, 6.01, 11.02, 14.05, 18.09, 22.07, 25.76, 30.6, 38.83, 42.11, 43.91, 49.25, 52.59, 54.45, 57.13, 61.47, 64.19, 67.31, 69.54, 71.67, 74.89, 80.59, 84.67, 86.57, 93.6]
# hook: night flat, coins on the table, wall clock, a fridge hum
room_bed(0, 6.0, .03); night_bed(0, 6.0, .35); put(lp(hum(6.0), 500), 0, .6)
put(coin(), .45, .22, .2); put(coin(), 1.25, .16, .15); put(paper(), 1.7, .35)
t = 2.45
while t < 3.9: put(tickc(), t, .3); t += .25                                # clock races through the day
put(softhit(.35), 3.95); put(sigh(1.6), 4.4, .3)
# masjid at Asar: birds, fountain, breeze
put(chimeS(1175), 6.05, .7); birds_bed(6.0, 11.0, .25); put(fountain(5.0), 6.0, 1.0); wind_bed(6.0, 11.0, .03)
room_bed(11.0, 14.05, .025); put(cloth(.6), 11.3, .5)
put(paper(), 14.2, .55); put(rustle(.5), 14.5, .4)                         # mushaf page
# the hall of kings: big room, braziers
hall_bed(18.0, 25.8, .03); put(flame(7.6) * .7, 18.1, 1.0); put(shimmer(3.0, 659), 18.2, .55)
put(shimmer(3.5, 784), 22.2, .5)
# desert night, "Ini doanya": crickets, a soft chime on the title
put(softhit(.3), 25.78); wind_bed(25.7, 30.6, .03); night_bed(25.7, 30.6, .2); put(chimeS(988), 26.0, .8)
# recitation 30.6–38.8: almost nothing, a faint night air only
wind_bed(30.6, 38.8, .012); put(chimeS(1318), 30.65, .45)
# du'a in the flat: room tone, cloth as the hands rise, the asar light
room_bed(38.8, 52.6, .025); put(cloth(.8), 38.95, .55); put(shimmer(3.0, 880), 39.2, .35)
birds_bed(43.9, 49.2, .12)
put(shimmer(4.0, 1046), 52.7, .7); hall_bed(52.6, 54.45, .025)            # the beam on the throne
put(gustS(2.6), 54.4, 1.0); put(sandS(2.7), 54.45, 1.0); wind_bed(54.4, 57.1, .05)
put(chimeS(1175), 57.2, .6); wind_bed(57.1, 61.5, .02); night_bed(57.1, 61.5, .15)
# the door closes on rezeki… and opens with istighfar
room_bed(61.4, 67.3, .03); put(creak(.6, 160) * .6, 61.75, .5); put(door() * .6, 62.5, .8)
put(unlock(), 64.9, .35); put(creak(1.0, 190) * .7, 65.3, .5); put(shimmer(4.5, 784), 65.4, .8); put(riser(1.6) * .25, 63.8, .5)
room_bed(67.3, 74.9, .025); birds_bed(67.3, 74.9, .1)
tasbih_bed(69.7, 71.6, .75, .45); put(cloth(.7), 71.8, .5)
# masjid at sunset: birds, fountain, a warm chime
put(chimeS(1046), 74.95, .7); birds_bed(74.9, 80.6, .22); put(fountain(5.7), 74.9, .9); wind_bed(74.9, 80.6, .03)
room_bed(80.6, 86.6, .025); tasbih_bed(80.8, 82.6, .8, .4); put(paper(), 82.9, .45)
put(cloth(.8), 84.8, .45)
# ending: Amin
put(chimeS(1318), 86.65, .9); put(shimmer(5.0, 659), 86.9, .6); birds_bed(86.6, 93.2, .2); put(fountain(7.0), 86.6, .7); wind_bed(86.6, 93.6, .03)

sfx = np.stack([L, R], 1); sfx /= max(1.0, np.abs(sfx).max() / .95); sfx *= .8
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= score: CC0 ambient piano + warm pad =================
from scipy.signal import resample_poly
sr0, P = wavfile.read(here / 'music_src' / 'm92_15.wav'); P = P.astype(float) / 32768
if P.ndim == 1: P = np.stack([P, P], 1)
P = resample_poly(P, SR, sr0, axis=0)
def seg(src0, a, b, fi=1.5, fo=1.5):
    n = int((b - a) * SR); s = P[int(src0 * SR): int(src0 * SR) + n]; e = env(len(s), fi, fo)[:, None]; return s * e
M = np.zeros((N, 2))
def place(x, at): i = int(at * SR); n = min(len(x), N - i); M[i:i + n] += x[:n]
place(seg(0.0, 0.0, 31.6, .8, 1.6), 0.0)                 # opening, fades out into the recitation
place(seg(60.0, 38.4, 93.6, 2.2, 4.0), 38.4)             # returns after "Maksudnya…", warmer second half
g = np.ones(N); tt = np.arange(N) / SR
g *= np.interp(tt, [0, 29.6, 31.0, 38.6, 40.6, 93.6], [1, 1, .06, .06, 1, 1])   # near silence under the doa
M *= g[:, None]
def note_f(m): return 440 * 2 ** ((m - 69) / 12)
def pad(chord, a, b, gg, bright=.6):
    d = b - a; t2 = t_(d); x = np.zeros(len(t2)); y = np.zeros(len(t2))
    for m in chord:
        f = note_f(m)
        for det, pan in ((-.0025, -.6), (.0025, .6), (0, 0)):
            ph = rng.random() * 6.28; w = np.sin(2 * np.pi * f * (1 + det) * t2 + ph) + .2 * bright * np.sin(4 * np.pi * f * (1 + det) * t2 + ph)
            x += w * (1 - pan) / 2; y += w * (1 + pan) / 2
    e = env(len(t2), min(2.5, d / 3), min(2.5, d / 3)) * (1 + .06 * np.sin(2 * np.pi * .15 * t2))
    s = np.stack([x * e, y * e], 1) / (len(chord) * 3); s = lp(s.T, 1200 + 1400 * bright).T
    i = int(a * SR); n = min(len(s), N - i); M[i:i + n] += s[:n] * gg
Am, F, Cc, G = [57, 64, 69], [53, 60, 65], [48, 55, 64], [55, 62, 67]
pad(Am, 0, 8, .05); pad(F, 7, 16, .05); pad(Cc, 15, 24, .05); pad(G, 23, 31, .05)
pad([45, 52, 57], 30.2, 39.6, .045, .3)                 # a faint low drone holds the space under the doa
for i, c in enumerate([F, Cc, G, Am, F, Cc, G, Am]): pad(c, 39 + i * 6.8, 39 + i * 6.8 + 8, .045)
pad([57, 64, 69, 76], 86.0, 93.6, .05, .8)
M[-int(2.5 * SR):] *= np.linspace(1, 0, int(2.5 * SR))[:, None]
M = hp(M.T, 50).T; M /= max(1.0, np.abs(M).max() / .95); M *= 10 ** (-6 / 20)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
