"""SFX + ambience for 13-ponteng-malam-tu (Ponteng Malam Tu, Episod 1) (sfx.wav) and the score cut from the user tracks bgm1.mp3 + bgm2.mp3 (music.wav): near-silence before each reveal, a hit on it. 48 kHz stereo."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 109.5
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

def pour(d=1.2): tt = t_(d); return bp(noise(d), 700, 4000) * (.6 + .4 * np.sin(2 * np.pi * 11 * tt)) * np.sin(np.pi * tt / d) ** 2 * .1
def tray(): return np.concatenate([clink(2300)[: int(.5 * SR)] * .5, np.zeros(int(.04 * SR)), clink(2900)[: int(.5 * SR)] * .4])
def tv(d): tt = t_(d); return (bp(noise(d), 500, 3000) * .025 * (1 + .6 * np.sin(2 * np.pi * .4 * tt)) + chatter(d) * .25) * env(len(tt), .3, .3)
def dog(): tt = t_(.28); return bp(np.sign(np.sin(2 * np.pi * (380 - 200 * tt) * tt)) * np.exp(-tt * 9), 250, 1800) * .12
def runstep(): tt = t_(.12); return bp(noise(.12), 250, 2200) * np.exp(-tt * 35) * .3
def breath(d=2.6): tt = t_(d); return bp(noise(d), 300, 1800) * np.sin(np.pi * (tt % 1.3) / 1.3) ** 4 * env(len(tt), .2, .3) * .06
def pop(): tt = t_(.12); return np.sin(2 * np.pi * (900 + 1500 * tt) * tt) * np.exp(-tt * 40) * .12

# ---- 0–6.5 COLD OPEN: the room at night, the torch on the sleeping face (his own)
put(hit(.35), 0.03, 1); put(click(), 0.15, .5, .2); room_bed(0, 6.5, .03); night_bed(0.2, 6.4, .35); put(tinnitus(4.0), 1.0, .45)
put(breath(5.2), 0.6, .9, -.2); put(verb(whisper(1.6), .8), 3.1, .08, .3)
# ---- 6.5–11.6 title over the asrama
put(hit(.5), 6.52, 1); night_bed(6.5, 11.6, .8); wind_bed(6.5, 11.6, .03); put(dog(), 8.4, .4, -.6); put(dog(), 8.75, .3, -.6)
# ---- 11.6–18.5 the four, named
night_bed(11.6, 18.5, .7); wind_bed(11.6, 18.5, .02)
for t0 in (12.88, 14.88, 16.0, 17.54): put(pop(), t0, .7, .1)
# ---- 18.5–23.4 1 a.m., over the back wall
night_bed(18.5, 23.4, .7); put(scrape(.6), 19.6, .6, -.2); put(cloth(.6), 20.4, .6); put(scrape(.5), 21.5, .5, .2); put(cloth(.5), 22.4, .5)
# ---- 23.4–28.5 feet hit the ground… the room light comes on
night_bed(23.4, 28.5, .5); put(thump(.5), 24.2, 1, -.1); put(thump(.45), 24.45, 1, .1); put(grass(), 24.25, .8)
put(click(), 25.75, .6, .3); put(buzz(2.6), 25.85, .35, .3); put(hit(.45), 25.8, 1)
# ---- 28.5–31.0 the empty room, lights on
put(hum(2.5), 28.5, .8); put(buzz(2.5), 28.5, .25); clock_bed(28.5, 31.0, .5)
# ---- 31.0–35.0 the dark road, walking
night_bed(31.0, 35.0, .8); steps(31.1, 34.9, .48, .6, 0, pavestep); put(motorpass(4.0), 31.0, .35, .5); put(dog(), 33.2, .25, .7)
# ---- 35.0–47.5 the mamak: fan, TV football, clinks, the tray of five
put(fanhum(12.5), 35.0, 1.0); put(tv(12.5), 35.0, .8, .4); put(pour(1.3), 35.4, .5, -.4); put(clink(2600), 36.2, .25, -.5)
put(tray(), 37.4, .6); put(thump(.3), 38.45, 1); put(tray(), 38.5, .8)
put(pop(), 40.3, .6); put(pop(), 41.2, .6); put(hit(.35), 41.9, 1)
put(clink(3100), 44.0, .2, .3)
# ---- 47.5–52.2 he points behind me: the shop noise drains away
put(fanhum(4.7), 47.5, .5); put(tinnitus(3.0), 48.0, .5); put(verb(whisper(2.0), .8), 50.0, .1, -.5); put(hit(.55), 49.9, 1)
# ---- 52.2–55.9 behind me… only the dark road; a lamp dies
wind_bed(52.2, 55.9, .04); night_bed(52.3, 55.8, .4); put(buzz(2.2), 53.0, .3, .3); put(click(), 55.2, .5, .3); put(hit(.4), 54.8, 1)
# ---- 55.9–59.5 pay, run
put(coin(), 56.3, .5); put(coin(), 56.55, .35)
t = 57.95
while t < 59.5: put(runstep(), t, .8, -.1 if int(t * 8) % 2 else .1); t += .27
put(pant(1.6), 57.9, .6); night_bed(56.0, 59.5, .5)
# ---- 59.5–66.4 3 a.m.: in through the window; dark, silent
room_bed(59.5, 72.1, .035); clock_bed(59.5, 66.4, .45); night_bed(59.6, 66.3, .3)
put(thump(.45), 60.6, 1, .1); put(slide(1.0), 61.5, .5); put(cloth(.5), 62.2, .5)
# ---- 66.4–72.1 to my bed… the blanket moves
for i in range(5): put(stepw(), 66.6 + i * .5, .45)
put(tinnitus(2.4), 68.3, .4); put(cloth(.8), 70.55, .9); put(rustle(.6), 70.65, .7); put(hit(.45), 70.7, 1)
# ---- 72.1–77.7 the phone torch: his face… mine
room_bed(72.1, 77.7, .03); put(click(), 72.55, .6, .2); put(tinnitus(3.0), 73.4, .45); put(hit(.6), 76.3, 1); put(verb(sting(), .6), 76.35, .2)
# ---- 77.7–83.2 Hakim pulls my shirt, points
room_bed(77.7, 83.2, .03); put(cloth(.5), 78.0, .7); put(swish(), 80.0, .5); put(swish(), 81.75, .5)
# ---- 83.2–88.1 all of them… occupied; our own faces
room_bed(83.2, 88.1, .03); put(hit(.35), 83.42, 1); put(breath(3.0), 84.0, .5, .3); put(hit(.5), 86.4, 1)
# ---- 88.1–93.3 except one: Faris's bed, empty
room_bed(88.1, 93.3, .03); put(tinnitus(2.6), 88.6, .45); put(hit(.55), 91.4, 1); put(verb(chime(), .6), 91.5, .08)
# ---- 93.3–99.6 I turn to call Faris… only three of us
room_bed(93.3, 99.6, .03); put(swish(), 93.9, .5); put(tinnitus(2.4), 95.0, .4); put(hit(.5), 97.8, 1)
# ---- 99.6–105.2 if the ones asleep are us… who are we?
room_bed(99.6, 105.2, .03); heart(99.8, 104.9, 72, .5); put(riser(1.6), 102.2, .2); put(hit(.55), 103.85, 1)
# ---- 105.2–109.5 the late mamak: Faris alone, a flickering tube
put(fanhum(4.3), 105.2, .7); put(buzz(4.0), 105.3, .35, -.2); night_bed(105.3, 109.3, .3); put(hit(.6), 106.98, 1); put(verb(sting(), .7), 107.05, .2)
sfx = np.stack([L, R], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= background score: sections cut from the two user tracks =================
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(here / f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
T1, T2 = load('bgm1.mp3'), load('bgm2.mp3')
M = np.zeros((N, 2))
def seg(src, s0, s1, at, rms_db, fin=.4, fout=.6, ref=None):
    x = src[int(s0 * SR): int(s1 * SR)].copy(); n = len(x)
    r0, r1 = ref if ref else (0, n / SR); core = x[int(r0 * SR): int(r1 * SR)]
    x *= 10 ** (rms_db / 20) / np.sqrt((core ** 2).mean())
    e = np.ones(n); a = int(fin * SR); b = int(fout * SR)
    if a: e[:a] = np.linspace(0, 1, a) ** 1.5
    if b: e[-b:] *= np.linspace(1, 0, b) ** 1.5
    i = int(at * SR); n = min(n, N - i); M[i:i + n] += x[:n] * e[:n, None]
seg(T1, 11.6, 22.5, 0.0, -23, fin=.05, fout=1.2, ref=(0, 6.4))          # cold-open bed → hit on the title (6.5)
seg(T2, 12.0, 19.4, 10.6, -26, fin=1.0, fout=1.4)                       # uneasy bed under the names and the wall
seg(T1, 60.0, 66.0, 17.2, -27, fin=1.0, fout=1.6)                       # calm, low, then near silence
seg(T1, 50.66, 60.0, 22.35, -23, fin=.6, fout=1.6, ref=(3.5, 7.0))      # hush → hit as the room light comes on (25.8)
seg(T1, 60.0, 68.0, 31.0, -28, fin=1.0, fout=1.4)                       # the road
seg(T1, 149.9, 156.0, 38.1, -25, fin=.2, fout=1.6, ref=(.3, 4.0))       # hit on "lima gelas" (38.4)
seg(T2, 0.0, 12.0, 43.28, -23, fin=.8, fout=1.6, ref=(6.6, 9.0))        # hush under the question → hit on "Untuk kawan kau" (49.85)
seg(T1, 110.1, 118.0, 55.5, -24.5, fin=.6, fout=1.6, ref=(0, 4.0))      # running back → hit on "Pukul tiga" (59.5)
seg(T2, 12.0, 19.4, 61.4, -29, fin=1.2, fout=1.6)                       # the dark room, barely there
seg(T1, 89.2, 93.5, 69.77, -25, fin=.3, fout=1.6, ref=(.9, 3.0))        # hit on "bergerak" (70.7), then out → silence before the face
seg(T2, 87.54, 96.0, 75.75, -23, fin=.3, fout=1.6, ref=(.5, 4.0))       # silence → hit on "muka aku" (76.3)
seg(T1, 16.0, 22.5, 84.3, -24, fin=.3, fout=1.4, ref=(2.1, 4.5))        # hit on "Muka kami sendiri" (86.4)
seg(T1, 50.66, 57.0, 87.95, -23.5, fin=.4, fout=1.0, ref=(3.5, 6.0))    # hush → hit on "kosong" (91.4)
seg(T1, 149.9, 155.0, 97.5, -24, fin=.2, fout=1.4, ref=(.3, 4.0))       # hit on "tinggal kami bertiga" (97.8)
seg(T2, 90.0, 94.0, 99.4, -27, fin=.8, fout=1.2)                        # low under the question
seg(T2, 3.0, 12.0, 103.4, -23, fin=.4, fout=1.0, ref=(3.6, 6.0))        # hush → last hit on "sekarang kat mana" (106.97)
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR)
