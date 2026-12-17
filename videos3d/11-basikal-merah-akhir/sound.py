"""SFX + ambience for 11-basikal-merah-akhir (Episod Akhir) (sfx.wav) and the score cut from the user tracks bgm1.mp3 + bgm2.mp3 (music.wav): the silence-then-hit jump-scare passages land on the scare beats. 48 kHz stereo."""
import numpy as np, pathlib
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 124.5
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

# ---- 0–8.9 HOOK: the cut-away yard, the bike buried in the soil (low drone, a muffled bell under the ground)
put(verb(swell(4.8, 55), .5), 0.0, 1.6); put(tinnitus(3.0), 0.3, .5); wind_bed(0, 9.0, .03); night_bed(0.5, 8.9, .5)
put(lp(verb(bikebell(), .9), 1500), 1.05, .35, .1); put(dirt(.8), 1.2, .5)
put(cloth(.5), 5.2, .6); put(scrape(.5), 6.0, .5, -.2); put(click(), 5.0, .5, .2)
# ---- 8.9–13.1 title over the river: one ring of the bell in the dark
put(river(4.4), 8.9, 1.0, -.2); frogs_bed(9.0, 13.0, .7); put(verb(bikebell(), .8), 11.95, .3, .3)
# ---- 13.1–20.4 walking to the coop with the torch, the beam sweeps
night_bed(13.1, 20.4, .8); frogs_bed(13.2, 20.3, .5); wind_bed(13.1, 20.4, .025)
steps(13.3, 16.8, .43, .6, 0); put(cloth(.4), 16.9, .5)
# ---- 20.4–35.5 the open pit, pelita, Abah in the mud with the bike
put(hit(.45), 20.42, 1); night_bed(20.4, 35.4, .55); put(flame(13.0), 22.7, 1.0, .2); wind_bed(20.4, 35.5, .02)
put(hit(.3), 22.72, 1); put(verb(sob(3.0), .4), 27.4, .35, -.1); put(scrape(.6), 30.5, .35); put(sob(2.4), 30.8, .3)
put(hit(.5), 33.42, 1); put(verb(chime(), .5), 33.7, .1)
# ---- 35.5–46.9 flashbacks (sepia): dawn river + roots, then burying at night
put(revwhoosh(), 35.0, .6); put(crackle(11.4), 35.5, 1.0); put(river(5.5), 35.5, 1.0, -.2); birds_bed(35.6, 41.0, .03)
for i in range(4): put(ripple(), 36.0 + i * 1.2, .4)
night_bed(41.0, 46.9, .5)
for n_ in range(5): put(dig(), 41.0 + .6 + n_ * 1.3333 - .05, .55, .3); put(dirt(.6), 41.0 + .75 + n_ * 1.3333, .7, .2)
# ---- 46.9–57.9 back at the pit: Abah's words, and the hit on "hidup"
put(hit(.4), 46.92, 1); night_bed(46.9, 57.9, .45); put(flame(11.0), 46.9, .8, .2)
put(sob(2.0), 53.4, .25, -.1); put(tinnitus(1.6), 55.2, .5); put(hit(.65), 57.58, 1)
# ---- 57.9–61.45 dawn road: birds, steps, the muddy bike's freewheel
birds_bed(57.9, 61.4, .05); put(chainroll(3.4), 58.0, .7, .1); steps(58.0, 61.4, .5, .5, -.1, pavestep); put(motorpass(3.0), 58.3, .6, .4)
# ---- 61.45–78.35 the kedai runcit: fan, the confession, the tube light, "Makcik tahu"
put(fanhum(16.9), 61.45, 1.0); put(ding(), 61.5, .4, .3); put(hum(14.0), 61.45, .7)
put(verb(whisper(2.4), .8), 63.6, .12, -.4); put(tinnitus(2.6), 63.4, .4)
put(cloth(.6), 66.4, .6); put(thump(.35), 66.9, 1); put(sob(2.6), 67.6, .22)
put(buzz(2.5), 73.6, .45); put(hit(.45), 77.47, 1)
# ---- 78.35–82.4 vision: ghost Hafiz in the shop at night
put(verb(whisper(3.4), .8), 78.6, .14, .4)
for i in range(6): put(drip(), 78.6 + i * .6, .35, .3)
put(lp(noise(4.0), 400) * env(int(4.0 * SR), .5, .5) * .05, 78.35)
# ---- 82.4–90.5 the river in August: empty spot, then a flower
put(hit(.3), 82.43, 1); put(river(8.1), 82.4, 1.0, -.2); birds_bed(82.5, 90.4, .05); wind_bed(82.4, 90.5, .02)
# ---- 90.5–100.8 last night: the photo on the table
room_bed(90.5, 100.8, .03); clock_bed(90.5, 100.8, .4); put(flame(10.3), 90.5, 1.0); night_bed(90.6, 100.6, .2)
put(hit(.4), 90.53, 1); put(hit(.35), 95.23, 1); put(verb(slide(1.2), .6), 95.5, .6)
put(riser(1.6), 97.6, .25); put(verb(sting(), .6), 99.25, .25)
# ---- 100.8–104.3 the photo comes alive (sepia): crackle, kids laughing far off
put(crackle(3.5), 100.8, .9); put(river(3.5), 100.8, .7, -.2); birds_bed(100.9, 104.2, .04); put(verb(laughs(2.0, 2), .7), 101.6, .22, .2)
# ---- 104.3–113.75 the back of the photo: flip, silence, the ink appears
room_bed(104.3, 113.75, .03); clock_bed(104.3, 113.75, .3); put(flame(9.4), 104.3, .9)
put(paper(), 104.45, .8); put(flip(), 104.85, .7); put(pen(.95), 112.05, .9)
put(verb(chime(), .7), 113.2, .22)
# ---- 113.75–124.5 the yard at night, the question; the bell rings once by itself
night_bed(113.75, 124.0, .6); frogs_bed(113.9, 123.5, .5); wind_bed(113.75, 124.5, .03)
put(verb(rustybell(), .6), 121.52, .4, .1)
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
seg(T1, 9.2, 22.5, 0.0, -23, fin=.05, fout=1.0, ref=(0, 8.9))         # hook bed → hit on the title (8.9) → fades under the walk
seg(T2, 12.0, 19.4, 12.6, -25, fin=.8, fout=1.2)                         # uneasy bed to the pit; drops out before "terbuka"
seg(T1, 149.9, 160.0, 20.15, -24, fin=.2, fout=1.5, ref=(.3, 4.0))      # hit on "terbuka" (20.45), bed under the pelita / Abah
seg(T1, 50.66, 60.0, 30.0, -23, fin=.5, fout=2.0, ref=(3.5, 7.0))       # near-silence under the hug → hit on "Yang sebenar" (33.45)
seg(T1, 102.45, 118.0, 35.3, -24.5, fin=.8, fout=1.6, ref=(0, 11.0))    # flashbacks bed → hit on "Tapi tu bukan…" (46.95)
seg(T2, 0.0, 12.0, 50.98, -23, fin=.6, fout=1.5, ref=(6.6, 9.0))        # hush under Abah's words → hit on "hidup" (57.55)
seg(T1, 60.0, 74.0, 62.0, -27, fin=1.0, fout=1.6)                       # kedai runcit bed, gone before "Makcik tahu"
seg(T2, 87.54, 96.0, 76.9, -23, fin=.5, fout=1.5, ref=(.5, 4.0))        # silence → hit after "Makcik tahu" (77.45), the vision, August
seg(T2, 64.0, 70.5, 84.2, -29, fin=1.0, fout=1.0)                       # calm, uneasy bed by the river
seg(T1, 89.2, 100.0, 89.62, -25, fin=.4, fout=1.5, ref=(.9, 6.0))      # hit on "Tapi malam tadi" (90.55), the photo
seg(T2, 12.0, 19.4, 100.4, -28, fin=.8, fout=1.6)                       # photo alive / flip, eerie low; out before the last words
seg(T2, 90.0, 106.0, 112.4, -25, fin=1.5, fout=.5, ref=(0, 6.0))        # ending: the question, decays to silence for the bell
M = hp(M.T, 45).T; M /= max(1.0, np.abs(M).max() / .95)
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('ok', N / SR)
