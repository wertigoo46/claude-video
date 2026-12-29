"""A small sampler for writing original score cues on real recorded instruments: the VS Chamber Orchestra 2 Community Edition
library (Versilian Studios, CC0 1.0, github.com/sgossner/VSCO-2-CE; the upright piano by Simon Dalzell / Ivy Audio).
Original music has nothing for YouTube Content ID to match (CC0 dataset cues can be registered by others: see Menantu Ep1).
Get the library:  curl -L -o vsco.zip https://codeload.github.com/sgossner/VSCO-2-CE/zip/refs/heads/master && unzip vsco.zip
and pass its folder as VSCO=<dir> (default: the session scratchpad copy).

  from vsco import Score
  s = Score(dur=21.5, bpm=61.15)              # s.B = one bar, s.b = one beat, s.T(bar, beat) = seconds
  s.note(s.PIANO, 'D2', s.T(1), 4 * s.b, '3', g=1.)      # layers: piano '1' '2' '3' (soft..loud); strings '1' soft, '2'/'3' loud
  s.timp_hit(s.T(1), 'Timpani3_Hit_v4_rr1'); s.timp_roll(t0, t1, 'Timpani1_Roll_v5_rr1', semis=3)
  s.finish(out_wav, curve=[(t, dB), ...], cut=None)       # hall reverb, long-term level shaping, high-pass, peak -1 dB, 48 kHz
No synths, pads, tremolo or drones: sustain strings use natural vibrato (susvib), plus spiccato, pizzicato, piano, timpani."""
import os, re, glob, pathlib, warnings, numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt
warnings.simplefilter('ignore')
SR = 48000
NN = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s):
    if isinstance(s, (int, np.integer)): return int(s)
    m = re.match(r'([A-G])(#?)(-?\d)', s); return 12 * (int(m.group(3)) + 1) + NN[m.group(1)] + (1 if m.group(2) else 0)
class Score:
    def __init__(self, dur, bpm, root=None):
        self.V = pathlib.Path(root or os.environ.get('VSCO', '/tmp/claude-0/s/672272323233/scratchpad/vsco/VSCO-2-CE-master'))
        assert self.V.is_dir(), f'VSCO-2-CE not found at {self.V} (see the docstring)'
        self.dur = dur; self.out = np.zeros((int(SR * dur), 2)); self.B = 4 * 60 / bpm; self.b = self.B / 4; self._c = {}; self._rr = 0
        bk = self.bank
        self.PIANO = {}
        for f in glob.glob(str(self.V / 'Keys/Upright Piano/Player_dyn*_rr1_*.wav')):   # MappingChart: file k = key 21 + 2k
            m = re.search(r'dyn(\d)_rr1_(\d+)', f); self.PIANO.setdefault((21 + 2 * int(m.group(2)), m.group(1)), []).append(f)
        self.CELLO = bk('Strings/Cello Section/susvib/*.wav', r'susvib_([A-G]#?\d)_v(\d)')
        self.VIOLA = bk('Strings/Viola Section/susvib/*.wav', r'susvib_([A-G]#?\d)_v(\d)')
        self.VIOLIN = bk('Strings/Violin Section/susVib/*.wav', r'susVib_([A-G]#?\d)_v(\d)')
        self.SPIC = bk('Strings/Cello Section/spic/*.wav', r'spic_([A-G]#?\d)_v(\d)')
        self.BASS = bk('Strings/Solo Contrabass/SusNV/*.wav', r'SusNV_([A-G]#?\d)_v(\d)')
        self.PIZZ = bk('Strings/Cello Section/pizzT/*.wav', r'_([A-G]#?\d)_v(\d)')
    def T(self, bar, beat=0.): return (bar - 1) * self.B + beat * self.b
    def wav(self, f):
        if f not in self._c:
            sr, x = wavfile.read(f); x = x.astype(np.float64) / {'int16': 32768., 'int32': 2. ** 31}.get(x.dtype.name, 1.)
            if x.ndim == 1: x = np.stack([x, x], 1)
            n = int(len(x) * SR / sr); t = np.arange(n) * sr / SR; self._c[f] = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
        return self._c[f]
    def bank(self, pattern, rx):
        b = {}
        for f in sorted(glob.glob(str(self.V / pattern))):
            m = re.search(rx, f.split('/')[-1])
            if m: b.setdefault((midi(m.group(1)), m.group(2)), []).append(f)
        return b
    @staticmethod
    def shift(x, semis, n=None):
        r = 2 ** (semis / 12); src = np.arange(n if n else int(len(x) / r)) * r; src = src[src < len(x) - 1]
        return np.stack([np.interp(src, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    def add(self, y, t):
        s = int(t * SR)
        if s < 0: y = y[-s:]; s = 0
        s1 = min(len(self.out), s + len(y)); self.out[s:s1] += y[:s1 - s]
    def note(self, b, n, t, d, layer, g=1., atk=.01, rel=.5, pan=0.):
        n = midi(n); keys = [k for k in b if k[1] == layer] or list(b)
        m = min(keys, key=lambda k: (abs(k[0] - n), k[0] < n)); fs = b[m]; self._rr += 1; x = self.wav(fs[self._rr % len(fs)])
        y = self.shift(x, n - m[0], int((d + rel) * SR)); k = len(y); e = np.ones(k); a = min(k, int(atk * SR))
        if a: e[:a] = np.linspace(0, 1, a)
        i = int(d * SR)
        if i < k: e[i:] *= np.clip(1 - np.arange(k - i) / (rel * SR), 0, 1)
        self.add(y * (e * g)[:, None] * np.array([1 - max(0, pan), 1 + min(0, pan)]), t)
    def chord(self, b, ns, t, d, layer, g=1., spread=0., **kw):
        for i, n in enumerate(ns): self.note(b, n, t + i * spread, d, layer, g, **kw)
    def timp_hit(self, t, name, g=1., semis=0., d=3.):
        x = self.wav(str(self.V / f'Percussion/Timpani/{name}_Sum.wav'))[: int(d * SR)]; self.add(self.shift(x, semis) * g if semis else x * g, t)
    def timp_roll(self, t0, t1, name, g=1., semis=0., power=2.4):
        x = self.wav(str(self.V / f'Percussion/Timpani/Rolls/{name}_Sum.wav')); x = self.shift(x, semis) if semis else x
        n = int((t1 - t0) * SR); y = x[int(.4 * SR): int(.4 * SR) + n]; self.add(y * (np.linspace(0, 1, len(y)) ** power * g)[:, None], t0)
    def finish(self, path, curve=None, cut=None, wet=.55, rt=.3):
        rng = np.random.default_rng(3); L = int(2.6 * SR); tt = np.arange(L) / SR
        ir = rng.normal(size=(L, 2)) * np.exp(-tt / rt)[:, None]; ir = sosfilt(butter(2, 5000, fs=SR, output='sos'), ir, axis=0)
        ir = np.vstack([np.zeros((int(.022 * SR), 2)), ir]); ir /= np.sqrt((ir ** 2).sum(0))
        o = self.out; mix = o * .8 + wet * np.stack([fftconvolve(o[:, c], ir[:, c])[:len(o)] for c in (0, 1)], 1)
        if curve:   # long-term level shaping toward a (time, dB) curve, so layer switches never jump
            fr = int(.05 * SR); lvl = np.sqrt(np.add.reduceat((mix ** 2).mean(1), np.arange(0, len(mix), fr)) / fr) + 1e-9
            k = np.ones(32) / 32; lv = 20 * np.log10(np.sqrt(np.convolve(lvl ** 2, k, 'same')) + 1e-9); tc = np.arange(len(lv)) * .05
            gdb = np.clip(np.interp(tc, *zip(*curve)) - lv, -12, 12); gdb = np.convolve(np.pad(gdb, 15, mode='edge'), np.ones(31) / 31, 'valid')
            mix *= (10 ** (np.interp(np.arange(len(mix)) / SR, tc, gdb) / 20))[:, None]
        if cut is not None:
            c = int(cut * SR); f = int(.03 * SR); mix[c:] = 0; mix[c - f:c] *= np.linspace(1, 0, f)[:, None]
        mix = sosfilt(butter(2, 40, 'hp', fs=SR, output='sos'), mix, axis=0); mix /= np.abs(mix).max() / .9
        wavfile.write(path, SR, (mix * 32767).astype(np.int16)); return mix
