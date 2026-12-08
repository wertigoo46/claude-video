"""Synthesised SFX + ambience + emotional piano bed for 02-kaya. Writes sfx.wav and music.wav (48 kHz stereo)."""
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

# 1–6 kitchen at night: crickets, clock, cutlery
night_bed(0, 22.9, .7); room_bed(0, 22.9)
t = .5
while t < 22.9: put(tick(), t, .5, -.5); t += 1.0
for at in (.9, 1.8, 2.6, 5.2, 9.6, 14.3, 15.9): put(clink(2400 + rng.random() * 900), at, .55, rng.uniform(-.4, .4))
put(chime(), 6.55, .5)                     # "kaya" sparkle
put(swell(3.8, 110), 18.6, .9)             # Abah's silence: low sad swell
# 7 school: chatter + bell
put(chatter(4.5), 22.9, 1.0); put(bell(), 23.0, .35, .5); birds_bed(22.9, 27.4, .2)
# 8 coins in the tin
night_bed(27.4, 31.4, .5)
for i in range(4): put(coin(), 27.4 + .6 + i * .35 + .38, .7, -.2)
put(chime(), 28.5, .35)
# 9 car wash
put(spray(3.0), 31.45, 1, .3); put(bubbles(3.0), 31.5, 1, -.2); birds_bed(31.4, 34.4, .25); wind_bed(31.4, 34.4, .025)
# 10 night online: typing + pings
night_bed(34.4, 38.4, .6); put(typing(3.9), 34.45, 1)
for i in range(3): put(ping(), 34.4 + .5 + i * 1.0, .8, .3)
# 11 collapse
put(crash(), 38.6, 1.0); put(boom(), 38.7, .8)
put(swell(3.2, 98), 38.6, .8)
# 12 rain, mocking crowd
put(rain(2.6), 41.6, 1); put(thunder(), 41.75, .5); put(chatter(2.4) * .6, 41.8, .8)
# 13 dawn, getting up: birds + rising swell
birds_bed(44.6, 47.6, .3); put(swell(3.4, 196), 44.3, 1.3)
# 14 ten years later: car arrives
wind_bed(47.6, 66.47, .03); birds_bed(47.8, 66.2, .22)
put(engine(2.6), 47.65, 1); put(door(), 50.4, .7)
# 15 key
put(jingle(), 51.5, .8, .2); put(chime(), 51.9, .55)
# 16 Abah cries: soft swell
put(swell(4.4, 165), 54.0, 1.0)
# 17–18 finale: footsteps of family joining + final chime
put(footsteps(1.6, .35), 62.0, .7)
put(chime(), 65.6, .45)

sfx = np.stack([L, R], 1); sfx /= max(1, np.abs(sfx).max() / .9)
wavfile.write(here / 'sfx.wav', SR, (sfx * 32767).astype(np.int16))

# ---------- emotional piano bed: sad Am in part 1, lifts to C major from 44 s ----------
M = np.zeros((N, 2))
def piano(f, d=3.0, v=.5):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * h * tt * (1 + .0004 * h)) * np.exp(-tt * (1.2 + h * .9)) / h ** 1.3 for h in (1, 2, 3, 4, 5))
    return x * (1 - np.exp(-tt * 300)) * v
def pad(fs, d, v=.05):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.003 * tt) for f in fs); return x * env(len(tt), d * .3, d * .3) * v
def mput(x, at, g=1, pan=0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i] * g; M[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2); M[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
sad = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]    # Am F C G
hope = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]   # C G Am F
bar = 60 / 72 * 4      # 72 bpm
t = 0.0; b = 0
while t < DUR:
    lifted = t >= 44.0
    root, ch = (hope if lifted else sad)[b % 4]
    mput(piano(hz(root), 3.2, .45), t, 1, -.2); mput(pad([hz(m) for m in ch], bar, .035 if not lifted else .05), t, 1)
    arp = ch + [ch[1] + 12] if lifted else ch + [ch[0] + 12]
    for i, m in enumerate(arp * 2):
        if lifted or i % 2 == 0: mput(piano(hz(m + 12), 2.2, .16), t + i * bar / 8, 1, (i % 3 - 1) * .4)
    t += bar; b += 1
# quiet drop under the collapse (38.4–44), then lift
g = np.ones(N); tt = np.arange(N) / SR
g *= np.where((tt > 38.4) & (tt < 44), .45, 1); g = np.convolve(g, np.ones(SR // 2) / (SR // 2), 'same')
M *= (g * env(N, .8, 2.0))[:, None]; M /= np.abs(M).max() / .8
wavfile.write(here / 'music.wav', SR, (M * 32767).astype(np.int16))
print('wrote sfx.wav, music.wav')
