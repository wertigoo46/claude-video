"""SFX + ambience for 17-kononnya-driver-grab-1 (Kononnya Driver Grab, Episod 1) (sfx.wav), with real recorded laughter (sfx_src/, CREDITS.txt), and a CC0 dramatic orchestral score (music.wav) that hushes before each reveal."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 139.0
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

# ---- Episod 2 extras
def knock(v=1.0): tt = t_(.35); return (lp(noise(.35), 900) * 1.6 + np.sin(2 * np.pi * 150 * tt) * .8 + bp(noise(.35), 1500, 4000) * .4 * np.exp(-tt * 80)) * np.exp(-tt * 28) * v
def vibrate(d=.45): tt = t_(d); x = np.sign(np.sin(2 * np.pi * 172 * tt)) * .5 + np.sin(2 * np.pi * 344 * tt) * .3; return lp(x, 900) * env(len(tt), .01, .03) * .16
def tap(): tt = t_(.06); return bp(noise(.06), 1200, 6000) * np.exp(-tt * 140) * .35
def vmbeep(): tt = t_(.25); return np.sin(2 * np.pi * 1000 * tt) * env(len(tt), .005, .04) * .12
def steamhiss(d): tt = t_(d); return hp(noise(d), 3500) * (.5 + .5 * np.sin(2 * np.pi * .35 * tt)) * env(len(tt), .5, .6) * .025
def knob(): return np.concatenate([rattle()[: int(.35 * SR)] * .9, np.zeros(int(.05 * SR)), click() * .6])
def scare(): tt = t_(2.4); return (screech(2.4) * 2.2 + np.sin(2 * np.pi * 38 * tt * (1 + .8 * np.exp(-tt * 6))) * np.exp(-tt * 1.6) * .9 + hp(noise(2.4), 1500) * np.exp(-tt * 6) * .25)
def drone(d, f=55): tt = t_(d); return (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.5 * tt + np.sin(2 * np.pi * .2 * tt))) * env(len(tt), 1.0, 1.0) * .05
def subdrop(): tt = t_(1.8); return np.sin(2 * np.pi * 60 * tt * (1 - .5 * tt / 1.8)) * np.exp(-tt * 1.8) * .6
def revwhoosh(): x = whoosh()[::-1].copy(); return x * 1.2

# ---- Episod 3 extras
def ringback(d): tt = t_(d); on = ((tt % 3.0) < .4) | (((tt % 3.0) > .6) & ((tt % 3.0) < 1.0)); return bp(np.sin(2 * np.pi * 425 * tt) * on, 300, 3000) * .05
def paperslide(d=1.6): tt = t_(d); return (bp(noise(d), 2500, 8000) * .09 + bp(noise(d), 600, 2000) * .04) * np.sin(np.pi * tt / d) ** 1.5
def lightclick(): return click() * .8

# ---- Episod 3 extras
def ringback(d): tt = t_(d); on = ((tt % 3.0) < .4) | (((tt % 3.0) > .6) & ((tt % 3.0) < 1.0)); return bp(np.sin(2 * np.pi * 425 * tt) * on, 300, 3000) * .05
def paperslide(d=1.6): tt = t_(d); return (bp(noise(d), 2500, 8000) * .09 + bp(noise(d), 600, 2000) * .04) * np.sin(np.pi * tt / d) ** 1.5
def lightclick(): return click() * .8

# ---- Episod akhir extras
def chirp(): tt = t_(.12); f = 3200 + 1800 * np.sin(np.pi * tt / .12); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .12) ** 2 * .05
def birds(a, b, g=1.):
    t = a + .2
    while t < b - .3:
        for j in range(rng.integers(2, 5)): put(chirp(), t + j * .14, g, rng.uniform(-.7, .7))
        t += rng.uniform(.7, 1.6)
def faraway(d):   # a distant, wordless call over the rooftops at first light (no voice): soft tone through a long tail
    tt = t_(d); f = 330 * (1 + .06 * np.sin(2 * np.pi * .35 * tt) + .01 * np.sin(2 * np.pi * 5.5 * tt)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return verb(lp(x * env(len(tt), 1.2, 1.2), 1800) * .03, .95)
def doorcreak(): return creak(1.3, 140) * .9
def flick(d=.7):
    tt = t_(d); return bp(noise(d), 2000, 7000) * (np.sin(2 * np.pi * 23 * tt) > .2) * .05 + np.sin(2 * np.pi * 100 * tt) * .02 * (np.sin(2 * np.pi * 13 * tt) > 0)

# ---- Kononnya Driver Grab extras
def hall(a, b, g=1.):   # ballroom: low crowd murmur + clinks of cutlery
    d = b - a; put(lp(murmur(d), 2200) * 1.2, a, g)
    t = a + .5
    while t < b - .5: put(clink(2200 + rng.random() * 1500) * .25, t, g * .5, rng.uniform(-.7, .7)); t += rng.uniform(.9, 2.4)
# ---- real recorded laughter (FSD50K clips, CC0 / CC-BY; see CREDITS.txt) ----
import subprocess
from functools import lru_cache
@lru_cache(None)
def _smp(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(here / 'sfx_src' / f'{name}.wav'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return hp(np.frombuffer(raw, np.float32).astype(np.float64), 90)
def smp(name, rms=.08):
    x = _smp(name); loud = x[np.abs(x) > np.abs(x).max() * .1]; return x * rms / np.sqrt((loud ** 2).mean() + 1e-12)
CROWD = ['60773', '60774', '60775', '60776', '60777', '60778', '60783', '60799', '60800', '150968', '262981', '124028', '124025']
GROUP = ['166046', '166047', '166050', '166051', '166052', '166053', '166049', '242231']
def chain(names, d, seed, xf=.35):
    r = np.random.default_rng(seed); out = np.zeros(int(d * SR)); i = 0; order = list(r.permutation(names))
    while i < len(out):
        x = smp(order.pop(0) if order else r.choice(names)); n = min(len(x), len(out) - i)
        e = env(len(x), .06, min(.5, len(x) / SR / 3))[:n]; out[i:i + n] += x[:n] * e; i += max(int(.25 * SR), n - int(xf * SR))
    return out
def crowdlaugh(a, b, g=1., n=0, fin=.15, fout=1.2):   # a hall full of people laughing: two theatre-crowd layers + a nearer table of friends
    d = b - a; e = env(int(d * SR), fin, fout)
    put(chain(CROWD, d, int(a * 10)) * e, a, g * .9, -.35); put(chain(CROWD, d, int(a * 10) + 7) * e, a + .12, g * .8, .35)
    put(chain(GROUP, d, int(a * 10) + 3) * e, a + .05, g * .7, .1)
def manlaugh(at, g=1., which='180297'): put(smp(which, .12), at, g, -.1)       # Firdaus: a mocking "ha ha ha"
def womanlaugh(at, g=1.):                                                       # Aina: the loudest laugh in the room
    x = np.concatenate([smp('92388', .12), np.zeros(int(.05 * SR)), smp('169806', .12), np.zeros(int(.05 * SR)), smp('242688', .11)]); put(x, at, g, .15)
def carpetstep(): tt = t_(.14); return lp(noise(.14), 500) * np.exp(-tt * 35) * .2
def shoestep(): tt = t_(.12); return (bp(noise(.12), 600, 4000) * .6 + lp(noise(.12), 300)) * np.exp(-tt * 45) * .3
def chirp2(): tt = t_(.11); b = np.sin(2 * np.pi * 2600 * tt) * env(len(tt), .005, .02) * .2; return np.concatenate([b, np.zeros(int(.07 * SR)), b])
def ringtone(d):
    out = np.zeros(int(d * SR)); notes = (1319, 1568, 1976, 1568); t = 0; k = 0
    while t < d - .2:
        tt = t_(.16); x = (np.sin(2 * np.pi * notes[k % 4] * tt) + .3 * np.sin(4 * np.pi * notes[k % 4] * tt)) * np.exp(-tt * 9) * .12
        i = int(t * SR); out[i:i + len(x)] += x[: len(out) - i]; t += .18 if k % 4 < 3 else .5; k += 1
    return out
def gasp(): tt = t_(.45); return bp(noise(.45), 700, 3500) * np.sin(np.pi * tt / .45) ** 2 * (1 - tt / .45) * .2
def chairturn(d=1.5): tt = t_(d); return creak(d, 140) * .9 + bp(noise(d), 200, 800) * np.sin(np.pi * tt / d) * .06
def aircon(a, b, g=1.): d = b - a; tt = t_(d); put((lp(noise(d), 350) * .03 + np.sin(2 * np.pi * 100 * tt) * .006) * env(len(tt), .3, .3), a, g)

# ---- 0–12.6 COLD OPEN: the ballroom laughs at him
hall(0, 12.6, .9); crowdlaugh(.2, 2.2, .55, fout=.9); crowdlaugh(4.85, 7.6, 1.0, fout=1.0); manlaugh(4.95, .9); put(hit(.5), .03, 1); put(whoosh(), 8.25, .6); put(hit(.35), 8.72, 1)
# ---- 12.6–20.6 title: the hotel at night
night_bed(12.6, 20.6, .6); put(whoosh(), 13.3, .8); put(boom(), 13.9, .8); put(hit(.4), 17.2, 1)
# ---- 20.6–29.3 the old Myvi pulls in under the canopy
night_bed(20.6, 29.3, .6); put(engine(7.0), 20.8, .9); put(carstop(), 27.2, 1); put(click(), 27.9, .5); put(cardoor(), 28.6, .9)
# ---- 29.3–35.6 Firdaus on the mic
hall(29.3, 40.2, .9); put(mic(), 29.5, 1.2); manlaugh(34.85, 1.1); crowdlaugh(35.0, 40.6, 1.15, fin=.1, fout=1.8)
# ---- 40.2–44.5 the hurt: crowd fades away
put(drone(4.6, 48), 40.3, .35)
# ---- 44.5–52.7 Aina
hall(44.5, 52.7, .6); put(swish(), 44.8, .7); put(chime(), 50.85, .7)
# ---- 52.7–60.3 the cheap watch / the smile
hall(52.7, 60.3, .5); clock_bed(53.0, 55.6, .8); put(verb(sting(), .8), 58.4, .35)
# ---- 60.3–71.2 the key toss
hall(60.3, 78.9, .7); put(swish(), 61.6, 1.0); put(jingle(), 62.25, .9); manlaugh(67.45, 1.1, '166138'); crowdlaugh(67.6, 69.6, .55, fout=1.0); put(jingle(), 69.6, .4)
# ---- 71.2–78.9 he walks out
steps(71.4, 78.6, .53, .6, 0., carpetstep); put(hit(.3), 76.8, 1)
# ---- 78.9–95.3 the car park: the phone
night_bed(78.9, 95.3, .7); steps(78.95, 80.4, .5, .6, 0., pavestep)
for t in (80.7, 81.5, 82.3): put(vibrate(), t, 1.2)
put(ringtone(1.9), 80.7, .9); put(click(), 82.65, .5); put(drone(4.0, 44), 85.0, .3)
put(subdrop(), 89.3, .8); put(click(), 93.9, .6); put(chirp2(), 94.0, 1.0); put(hit(.3), 94.0, 1)
# ---- 95.3–108.9 the water
hall(95.3, 108.9, .8); put(cardoor(), 95.35, .5); put(pour(1.2), 98.3, 1.6); put(splash(), 98.55, .7); put(gasp(), 99.0, .8)
manlaugh(101.15, 1.0); womanlaugh(103.3, 1.25); crowdlaugh(103.5, 108.6, .8, fout=2.0); put(hit(.3), 103.75, 1)
# ---- 108.9–114.9 the whisper: everything drops
put(drone(6.0, 40), 108.9, .35); heart(109.6, 114.9, 84, .5); put(verb(whisper(1.8), .7), 111.8, .35, .4)
# ---- 114.9–118.5 his face drains
put(subdrop(), 116.9, .9); put(verb(sting(), .9), 116.95, .4); 
# ---- 118.5–130.7 next morning: the boardroom
aircon(118.5, 132.4, 1.0); put(hit(.35), 118.55, 1); put(door(), 118.9, .6); steps(119.1, 122.5, .5, .7, 0., shoestep)
put(hit(.4), 124.2, 1); put(hit(.5), 129.2, 1); put(verb(clink(1700), .6), 129.25, .4)
# ---- 130.7–139 his face; the chair turns. Cut. BERSAMBUNG
heart(130.8, 134.0, 96, .55); put(chairturn(1.6), 134.1, 1.2)
put(hit(1.0), 135.9, 1); put(subdrop(), 135.9, .9); put(verb(sting(), .9), 135.95, .45); 
for t, v in ((45.0, .45), (89.3, .6), (116.9, .6)): put(hit(v), t, 1)
sfx = np.stack([L, R], 1); sfx /= max(1.0, np.abs(sfx).max() / .95)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ================= background score: one CC0 dramatic orchestral cue (not horror) =================
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(here / f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
# CC0 cue (cc0-music-captioned #159/7: emotional orchestral build, strings/brass/percussion, ends on a powerful note).
# It drops out for ~2.5 s at 80.5 and comes back big at 83.5 — offset 0.9 s so it comes back on "Tuan Haziq" (82.6).
# Its own big ending decays to near silence by ~136: that is the hush while the chair turns; the hit lands on the cut.
S1 = load('sfx_src/score_m159_7.wav'); OFF = .9
M = np.zeros((N, 2)); n = min(N, len(S1) - int(OFF * SR)); M[:n] = S1[int(OFF * SR): int(OFF * SR) + n]
M *= 10 ** (-22 / 20) / np.sqrt((M[int(20 * SR): int(80 * SR)] ** 2).mean())   # body of the cue at -22 dB RMS
tt = np.arange(N) / SR; g = np.ones(N)
g *= np.clip(tt / 1.5, 0, 1) ** 1.5                                              # fade in under the cold open
for t0, depth in ((45.0, .12), (89.3, .15), (116.9, .12)):                       # hush just before each reveal, back on the hit
    w = (tt > t0 - 1.6) & (tt < t0); g[w] *= 1 - (1 - depth) * np.clip((tt[w] - (t0 - 1.6)) / .5, 0, 1)
    w = (tt >= t0) & (tt < t0 + .8); g[w] *= depth + (1 - depth) * ((tt[w] - t0) / .8)
M *= g[:, None]
def seg(src, s0, s1, at, rms_db, fin=.4, fout=.6):
    x = src[int(s0 * SR): int(s1 * SR)].copy(); n = len(x)
    x *= 10 ** (rms_db / 20) / np.sqrt((x ** 2).mean())
    e = np.ones(n); a = int(fin * SR); b = int(fout * SR)
    if a: e[:a] = np.linspace(0, 1, a) ** 1.5
    if b: e[-b:] *= np.linspace(1, 0, b) ** 1.5
    i = int(at * SR); n = min(n, N - i); M[i:i + n] += x[:n] * e[:n, None]
# after the cut (135.9): the cue's triumphant last bars again under "BERSAMBUNG…", fading out by 139
seg(S1, 128.5, 132.6, 135.92, -21, fin=.05, fout=2.2)
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR)
