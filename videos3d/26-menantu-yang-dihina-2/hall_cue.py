"""Original cue for Menantu Yang Dihina Episod 2, video 61.3-82.4 s (Mak's "Izzah, kau ceraikan je dia" to the end of the hall). It
replaces the CC0-dataset cue (shard 159 row 7), which is Rafael Krux "Rulers of Our Lands" and drew a YouTube Content ID claim on
Episod 1. Composed note by note, played on real recorded instruments (VSCO-2-CE, CC0) with tools/vsco.py. No synths, pads or tremolo.
D minor, 61.15 bpm: a bar is 3.925 s, so bar 1 lands on "Izzah, kau ceraikan" (61.3), bar 4 on "Kuat-kuat? Itu je." and bar 5 on
"Aku tanya, surat kuasa tu mana?" (77.0); it ends on the dominant (A) so the night cue (D minor, from 81.85) resolves it.
  bar 1  the blow: a low piano and timpani hit on D, the cellos and bass sustain, a high violin A held thin and soft.
  bars 2-3  the hurt: the piano melody over soft strings (Bb | Gm A), waiting for Izzah to defend him.
  bar 4  "Itu je.": hollow, the piano alone over a quiet cello D.
  bars 5-6  the surat kuasa: a cello spiccato pulse (eighths, then sixteenths), the violins climb, a timpani roll on A swells.
usage: python3 hall_cue.py  ->  sfx_src/score_hall2_vsco.wav (file 0 s = video 61.3 s)"""
import sys, pathlib
here = pathlib.Path(__file__).parent; sys.path.insert(0, str(here.parent.parent / 'tools'))
from vsco import Score, midi
s = Score(dur=21.4, bpm=61.15); T, b = s.T, s.b
# bar 1: the blow
s.chord(s.PIANO, ['D1', 'D2', 'A2'], T(1), 4 * b, '3', 1.3, spread=.01, rel=1.6)
s.timp_hit(T(1), 'Timpani3_Hit_v4_rr1', 1.0, semis=.5)
s.note(s.CELLO, 'D2', T(1), 4 * b + .2, '3', .7, atk=.05, rel=.6); s.note(s.BASS, 'D1', T(1), 4 * b + .2, '3', .6, atk=.05, rel=.6)
s.note(s.VIOLA, 'F3', T(1, .5), 3.5 * b + .2, '1', 1.0, atk=.8, rel=.6, pan=.25)
s.note(s.VIOLIN, 'A5', T(1, .5), 3.5 * b + .2, '1', .9, atk=1.0, rel=.6, pan=-.3)
s.note(s.VIOLIN, 'A4', T(1, .5), 3.5 * b + .2, '1', .8, atk=1.0, rel=.6, pan=-.2)
# bars 2-4: the piano melody and the soft strings
LH = [(2, 0, ['Bb1', 'F2', 'Bb2'], 4), (3, 0, ['G1', 'D2', 'G2'], 2), (3, 2, ['A1', 'E2', 'A2'], 2), (4, 0, ['D2', 'A2'], 4)]
RH = [(2, 0, 'F5', 1.5), (2, 1.5, 'E5', .5), (2, 2, 'D5', 1), (2, 3, 'C5', 1),
      (3, 0, 'Bb4', 1.5), (3, 1.5, 'A4', .5), (3, 2, 'C#5', 2),
      (4, 0, 'D5', 1), (4, 1, 'A4', 1), (4, 2, 'F4', 1.5), (4, 3.5, 'E4', .5)]
fix = lambda n: n.replace('Bb', 'A#')
for bar, bt, ns, ln in LH: s.chord(s.PIANO, [fix(n) for n in ns], T(bar, bt), ln * b + .2, '2', 2.0, spread=.03, rel=1.4)
for bar, bt, n, ln in RH: s.note(s.PIANO, fix(n), T(bar, bt), ln * b + .1, '2', 2.3, rel=1.0)
PAD = [(2, 0, ['Bb2', 'F3', 'D4'], 4), (3, 0, ['G2', 'D3', 'Bb3'], 2), (3, 2, ['A2', 'E3', 'C#4'], 2)]
for bar, bt, ns, ln in PAD:
    c, v1, v2 = (fix(n) for n in ns); t0, d = T(bar, bt), ln * b + .15
    s.note(s.CELLO, c, t0, d, '1', 1.1, atk=.3, rel=.4); s.note(s.VIOLA, v1, t0, d, '1', .8, atk=.3, rel=.4, pan=.25)
    s.note(s.VIOLIN, v2, t0, d, '1', .7, atk=.3, rel=.4, pan=-.3)
s.note(s.CELLO, 'D2', T(4), 4 * b + .15, '1', .7, atk=.6, rel=.4)                       # "Itu je.": hollow
# bars 5-6: the surat kuasa, building into the dominant
CH = {5: ['A#1', 'F2', 'D3'], 5.5: ['G1', 'D2', 'A#2'], 6: ['A1', 'E2', 'C#3']}
ks = sorted(CH)
for i, c in enumerate(ks):
    t0 = T(int(c), (c % 1) * 4); t1 = T(int(ks[i + 1]), (ks[i + 1] % 1) * 4) if i + 1 < len(ks) else s.dur; d = t1 - t0 + .15
    lo, mid, hi = CH[c]; loud = c >= 6; g = 1.0 + .2 * (c - 5)
    s.note(s.CELLO, midi(lo) + 12, t0, d, '3' if loud else '1', g * (.5 if loud else 1.), atk=.12, rel=.4)
    s.note(s.BASS, lo, t0, d, '3' if loud else '1', g * .6, atk=.12, rel=.4)
    s.note(s.VIOLA, midi(mid) + 12, t0, d, '2' if loud else '1', g * (.45 if loud else .85), atk=.12, rel=.4, pan=.25)
    s.note(s.VIOLA, midi(hi) + 12, t0, d, '2' if loud else '1', g * (.4 if loud else .75), atk=.12, rel=.4, pan=.25)
VL = [(5, 0, 'D5', 2, '1'), (5, 2, 'D5', 1, '1'), (5, 3, 'E5', 1, '1'), (6, 0, 'E5', 1, '2'), (6, 1, 'G5', 2, '2')]
for bar, bt, n, ln, ly in VL:
    s.note(s.VIOLIN, n, T(bar, bt), ln * b + .12, ly, (1.2 if ly == '1' else .55) + .1 * (bar - 5), atk=.2 if bt == 0 and bar == 5 else .08, rel=.3, pan=-.3)
    if bar == 6: s.note(s.VIOLIN, midi(n) - 12, T(bar, bt), ln * b + .12, ly, .4, atk=.08, rel=.3, pan=-.15)
ROOT = {5: 'D2', 5.5: 'G1', 6: 'A1'}
t = T(5)
while t < s.dur - .1:
    bar = 1 + t / s.B; sub = 2 if bar < 5.5 else 4; key = max(k for k in ROOT if k <= bar + 1e-6)
    i = int(round((t - T(int(bar))) / (b / sub))); n = midi(ROOT[key]) + (12 if i % 4 == 2 else 0) + 12
    s.note(s.SPIC, n, t, b / sub * .9, '2' if bar >= 6 else '1', (1.0 + .2 * (bar - 5)) * (.6 if bar >= 6 else 1.) * (1. if i % sub == 0 else .7), atk=.003, rel=.12, pan=.1)
    t += b / sub
s.timp_roll(T(5, 2), s.dur, 'Timpani1_Roll_v5_rr1', .7, semis=3)     # F#2 roll tuned up to A2
s.finish(here / 'sfx_src' / 'score_hall2_vsco.wav', curve=[(0, -19), (T(1, 3), -23), (T(2), -24), (T(4), -26), (T(5), -24), (T(6), -20), (s.dur, -18)])
print('ok bar', round(s.B, 3), 'bar 4 at', round(61.3 + T(4), 2), 'bar 5 at', round(61.3 + T(5), 2), 'bar 6 at', round(61.3 + T(6), 2))
