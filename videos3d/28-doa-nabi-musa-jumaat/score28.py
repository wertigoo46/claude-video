"""Original score for Special Jumaat: Doa Nabi Musa (Jumaat pertama 2027), composed note by note and played on real recorded instruments
(VSCO-2-CE, CC0: upright piano, cello/viola/violin sections, contrabass, cello pizzicato, timpani) with tools/vsco.py.
No synths, pads, tremolo or drones, and nothing from the CC0 dataset (so nothing for Content ID to match). Times are VIDEO seconds.
  0-7.5    the empty wallet (D minor): slow piano over a low cello, a sigh on "poket kosong"
  7.5-17   the calendar flips: the music lifts to F major; strings for the masjid; an open question on "doa apa"
  17-33.4  Al-Qasas, the flight from Egypt (D minor): a slow walking pizzicato, sparse piano, a soft roll into "minta"
  33.4-46.4 "Ini doanya": one high violin thinning out, then near silence under the doa (one low piano note)
  46.4-63  the meaning: warm piano chords, strings from "kebaikan"; a light pizzicato under "Perasan tak?"
  63-69    the answer (perlindungan, kerja, isteri): a full swell, a soft timpani on each word
  69-85.6  sunset, istighfar, Amin: strings and piano resolve in F
usage: python3 score28.py  ->  sfx_src/score28.wav"""
import sys, pathlib
here = pathlib.Path(__file__).parent; sys.path.insert(0, str(here.parent.parent / 'tools'))
from vsco import Score, midi
(here / 'sfx_src').mkdir(exist_ok=True)
fx = lambda n: n.replace('Bb', 'A#').replace('Eb', 'D#').replace('Ab', 'G#').replace('Db', 'C#').replace('Gb', 'F#')
s = Score(dur=88.0, bpm=66)
def pn(n, v, d, ly='2', g=1.6, rel=1.2): s.note(s.PIANO, fx(n), v, d, ly, g, rel=rel)
def pc(ns, v, d, ly='2', g=1.5, rel=1.5, spread=.03): s.chord(s.PIANO, [fx(n) for n in ns], v, d, ly, g, spread=spread, rel=rel)
def pad(ns, v, d, ly='1', g=.9, atk=.8):
    c, a, b = (fx(n) for n in ns); s.note(s.CELLO, c, v, d, ly, g, atk=atk, rel=.8); s.note(s.VIOLA, a, v, d, ly, g * .8, atk=atk, rel=.8, pan=.25); s.note(s.VIOLIN, b, v, d, ly, g * .7, atk=atk, rel=.8, pan=-.3)
def vln(n, v, d, ly='1', g=.8, atk=.8): s.note(s.VIOLIN, fx(n), v, d, ly, g, atk=atk, rel=.8, pan=-.3)
def bass(n, v, d, g=.5): s.note(s.BASS, fx(n), v, d, '1', g, atk=.3, rel=.8)
def arp(ch, v0, v1, step=.455, g=1.3, ly='1'):
    pat = [0, 1, 2, 1]; v = v0; i = 0
    while v < v1 - .05: pn(ch[pat[i % 4]], v, step * 2.4, ly, g * (1.1 if i % 4 == 0 else .8)); v += step; i += 1
def pizz(seq, v0, v1, step=.7, g=1.0):
    v = v0; i = 0
    while v < v1 - .05: s.note(s.PIZZ, fx(seq[i % len(seq)]), v, step, '2', g * (1. if i % 4 == 0 else .75), atk=.002, rel=.3, pan=-.1); v += step; i += 1
hit = lambda v, g=.5, semis=0: s.timp_hit(v, 'Timpani3_Hit_v4_rr1', g, semis=semis)
roll = lambda a, b, g=.5, semis=0: s.timp_roll(a, b, 'Timpani1_Roll_v5_rr1', g, semis=semis)

# ---- 0-7.5 the empty wallet (D minor)
pc(['D2', 'A2', 'D3'], 0.0, 1.8, '2', 1.3); s.note(s.CELLO, 'D2', 0.0, 7.4, '2', .5, atk=.6, rel=1.0); bass('D1', 0.0, 7.4, .4)
for n, v, d in [('A4', .25, .7), ('F4', .95, .5), ('E4', 1.35, .4), ('D4', 1.7, 1.0)]: pn(n, v, d, '2', 1.7)
pc(['Bb1', 'F2', 'D3'], 1.82, 2.3, '2', 1.2)
for n, v, d in [('D5', 2.1, .6), ('C5', 2.7, .5), ('A4', 3.2, .9)]: pn(n, v, d, '2', 1.6)
pc(['G1', 'D2', 'Bb2'], 4.2, 1.6, '2', 1.2); vln('A4', 4.3, 3.1, '1', .55, atk=1.0)
for n, v, d in [('Bb4', 4.6, .5), ('A4', 5.0, .5), ('G4', 5.4, .4)]: pn(n, v, d, '2', 1.5)
pc(['A1', 'E2', 'C#3', 'G3'], 5.82, 1.7, '2', 1.2); pn('E4', 6.3, 1.2, '2', 1.4)
# ---- 7.5-17 the calendar flips, the masjid, the question
pad(['F2', 'A3', 'C5'], 7.54, 4.1, '1', .8, atk=1.2); bass('F1', 7.54, 4.0, .4)
arp(['F3', 'A3', 'C4'], 7.6, 8.7, .455, 1.1); pc(['F3', 'A3', 'C4', 'F4'], 8.75, 1.4, '2', 1.4, spread=.06)
for n, v, d in [('C5', 9.42, .5), ('F5', 9.9, .5), ('A5', 10.4, 1.2)]: pn(n, v, d, '2', 1.5)
pad(['Bb2', 'D4', 'F5'], 11.62, 1.8, '1', .95, atk=.6); pc(['Bb2', 'F3', 'D4'], 11.62, 1.6, '2', 1.2)
pad(['C3', 'E4', 'G5'], 13.3, 1.3, '2', .9, atk=.4); pc(['C3', 'G3', 'E4'], 13.3, 1.3, '2', 1.3); hit(13.3, .35, -5)
pc(['D2', 'A2', 'F3'], 14.48, 2.4, '1', 1.0); s.note(s.CELLO, 'D3', 14.48, 2.4, '1', .5, atk=.8, rel=.8)
for n, v, d in [('A4', 14.9, .4), ('Bb4', 15.35, .4), ('A4', 15.8, .4), ('E4', 16.25, 1.0)]: pn(n, v, d, '2', 1.4)
# ---- 17-33.4 Al-Qasas, the flight (D minor)
pad(['F2', 'C4', 'A4'], 16.97, 2.2, '1', .8, atk=.8); arp(['F3', 'C4', 'A4'], 17.1, 19.1, .455, 1.0)
pad(['A2', 'E4', 'C5'], 19.18, 2.2, '1', .8, atk=.6); pc(['A2', 'E3', 'C4'], 19.18, 2.0, '2', 1.1)
s.note(s.CELLO, 'D2', 21.38, 6.9, '2', .55, atk=.9, rel=1.0); bass('D1', 21.38, 6.9, .45)
pizz(['D3', 'A2', 'F3', 'A2'], 21.5, 28.2, .66, .9)
for n, v, d in [('D5', 22.0, 1.2), ('A4', 23.0, 1.0), ('Bb4', 24.68, 1.4), ('G4', 26.14, 1.2), ('A4', 27.48, 1.0), ('C#5', 27.98, .6)]: pn(n, v, d, '1', 1.3)
pc(['Bb1', 'F2', 'D3'], 24.68, 1.4, '1', 1.0); pc(['G1', 'D2', 'Bb2'], 26.14, 1.3, '1', 1.0); pc(['A1', 'E2', 'C#3'], 27.48, 1.0, '1', 1.0)
arp(['D3', 'A3', 'F4'], 28.36, 30.2, .455, 1.0); arp(['Bb2', 'F3', 'D4'], 30.26, 31.9, .455, 1.0); pad(['Bb2', 'F3', 'D5'], 30.26, 2.3, '1', .7, atk=1.0)
roll(31.0, 32.62, .4, -7); pc(['A1', 'E2', 'C#3', 'A3'], 32.62, 1.6, '2', 1.3); hit(32.62, .4, -7)
# ---- 33.4-46.4 "Ini doanya", then near silence under the doa
pc(['D3', 'A3', 'E4', 'F4'], 33.88, 3.0, '1', 1.0, spread=.08); vln('D5', 33.9, 4.2, '1', .6, atk=1.4)
pn('D3', 39.38, 3.5, '1', .7, rel=2.0)
# ---- 46.4-63 the meaning (F major), "Perasan tak?"
for ch, v, d in [(['F2', 'C3', 'A3'], 46.92, 1.4), (['E2', 'C3', 'G3'], 48.34, 1.4), (['D2', 'A2', 'F3'], 49.82, 1.8), (['Bb1', 'F2', 'D3'], 51.72, 1.6), (['C2', 'F2', 'A3'], 53.3, 1.3), (['C2', 'G2', 'E3'], 54.6, 1.1)]: pc(ch, v, d, '1', 1.2)
for n, v, d in [('C5', 47.2, .8), ('G4', 48.6, .8), ('A4', 50.1, 1.2), ('F5', 52.0, .8), ('D5', 52.6, .6), ('C5', 53.4, .8), ('E5', 54.7, .8)]: pn(n, v, d, '1', 1.2)
pad(['Bb2', 'F3', 'D5'], 51.72, 1.6, '1', .6, atk=1.0); pad(['C3', 'G3', 'E5'], 53.3, 2.4, '1', .6, atk=.8)
pizz(['F3', 'C3', 'A3', 'C3'], 56.08, 60.7, .455, .9); pn('A5', 56.1, .4, '1', 1.1); pn('F5', 56.6, .6, '1', 1.0); pn('D5', 57.9, .8, '1', 1.0)
pc(['D2', 'A2', 'F3'], 59.34, 1.4, '1', 1.0); pad(['Bb2', 'F3', 'D5'], 60.8, 2.0, '1', .75, atk=.8); pc(['Bb1', 'F2', 'D3'], 60.8, 2.0, '2', 1.1)
# ---- 63-69 the answer: perlindungan, kerja, isteri
pad(['Bb2', 'F4', 'D5'], 63.28, 2.4, '1', .8, atk=.9); arp(['Bb2', 'F3', 'D4'], 63.3, 65.7, .455, 1.1); roll(64.4, 65.74, .35, -5)
pad(['F2', 'C4', 'A5'], 65.74, 1.2, '2', .95, atk=.3); pc(['F2', 'C3', 'A3', 'F4'], 65.74, 1.2, '2', 1.4); hit(65.74, .4, -5); bass('F1', 65.74, 1.2, .5)
pad(['C3', 'G4', 'E5'], 66.96, 1.1, '2', .95, atk=.25); pc(['C2', 'G2', 'E3', 'C4'], 66.96, 1.1, '2', 1.4); hit(66.96, .35, 0)
pad(['F2', 'A4', 'F5'], 68.06, 1.6, '2', 1.0, atk=.25); pc(['F2', 'C3', 'A3', 'F4'], 68.06, 1.6, '2', 1.5); hit(68.06, .45, -5); bass('F1', 68.06, 1.6, .55)
# ---- 69-85.6 sunset, istighfar, Amin
pad(['Bb2', 'F3', 'D5'], 69.4, 2.5, '1', .7, atk=.8); arp(['Bb2', 'F3', 'D4'], 69.4, 71.9, .455, 1.0)
pad(['F2', 'C4', 'A4'], 71.88, 2.9, '1', .75, atk=.6); arp(['F3', 'A3', 'C4'], 71.9, 74.7, .455, 1.0); pn('C5', 72.92, .8, '1', 1.1); pn('F5', 74.12, 1.0, '1', 1.1)
for ch, v, d in [(['F2', 'C3', 'A3'], 75.2, 1.2), (['A1', 'E2', 'C3'], 76.4, 1.2), (['Bb1', 'F2', 'D3'], 77.62, 1.0), (['C2', 'G2', 'E3'], 78.54, 1.0)]: pc(ch, v, d, '1', 1.0)
pn('A4', 75.6, .9, '1', 1.0); pn('G4', 76.8, .9, '1', 1.0); pn('F4', 77.9, .6, '1', 1.0); pn('E4', 78.8, .7, '1', 1.0)
pad(['F2', 'C4', 'A4'], 79.88, 3.0, '1', .8, atk=1.0); bass('F1', 79.88, 5.8, .45)
for n, v, d in [('F5', 80.14, .6), ('E5', 80.54, .6), ('C5', 81.18, .8), ('A4', 81.74, .8), ('Bb4', 82.08, .5), ('A4', 82.56, .4)]: pn(n, v, d, '1', 1.2)
pad(['Bb2', 'F3', 'D5'], 81.18, 1.6, '1', .6, atk=.8)
pc(['F2', 'C3', 'A3', 'F4', 'C5'], 82.8, 4.5, '2', 1.3, rel=2.5, spread=.05); pad(['F2', 'C4', 'F5'], 82.8, 4.2, '1', .8, atk=.4)
s.finish(here / 'sfx_src' / 'score28.wav', cut=87.9)
print('ok')
