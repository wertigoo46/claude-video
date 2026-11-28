// shots/01_all.js — Cutting (9:16, neonGold, 12 shots)
import { E, V, S, registerShot, mood, layer, blurLayer, veil, ease, prog, key, clamp, lerp, shake, seg, circle, ring, rr, poly, glow, alpha, shade, linGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { gym, studio, pill, popIn } from '../sets/gym.js';
import { HERO, neon } from '../cast.js';

const L = (info, gt) => gt - info.shot.start;
const rim = (M, dir = [0, -1]) => ({ color: M.rim, dir, w: 5 });
const blink = (t, p = 3.1) => (t % p) > p - 0.12;
const RED = '#ff3d6e', CY = '#3fd8ff', GRN = '#5fffb0', NAVY = '#0e1430';
const FLEX = { ...POSES.stand, eF: [40, -190], hF: [36, -236], eB: [-36, -190], hB: [-30, -236] };
const PRESS_DN = { ...POSES.stand, eF: [30, -150], hF: [22, -190], eB: [-18, -150], hB: [-12, -190] };
const PRESS_UP = { ...POSES.stand, head: [6, -206], eF: [18, -226], hF: [14, -268], eB: [-8, -226], hB: [-8, -268] };
const lp = (a, b, k) => { const o = {}; for (const n of Object.keys(a)) o[n] = [lerp(a[n][0], b[n][0], k), lerp(a[n][1], b[n][1], k)]; return o; };
function check(g, x, y, s, c) { g.save(); g.shadowColor = c; g.shadowBlur = 20; seg(g, [[x - 30 * s, y], [x - 8 * s, y + 24 * s], [x + 36 * s, y - 28 * s]], 14 * s, c); g.restore(); }
function cross(g, x, y, s, c) { g.save(); g.shadowColor = c; g.shadowBlur = 20; seg(g, [[x - 26 * s, y - 26 * s], [x + 26 * s, y + 26 * s]], 14 * s, c); seg(g, [[x + 26 * s, y - 26 * s], [x - 26 * s, y + 26 * s]], 14 * s, c); g.restore(); }
function card(g, x, y, w, h) { rr(g, x - w / 2, y - h / 2, w, h, 36); g.fillStyle = 'rgba(14,20,44,.93)'; g.fill(); g.strokeStyle = CY; g.lineWidth = 5; g.shadowColor = CY; g.shadowBlur = 28; g.stroke(); g.shadowBlur = 0; }
function arm(g, cx, cy, s, c = S().ink) { // flexed arm icon
  g.save(); g.translate(cx, cy); g.scale(s, s); g.shadowColor = CY; g.shadowBlur = 40;
  seg(g, [[-300, 120], [120, 110]], 150, c); seg(g, [[120, 110], [140, -230]], 120, c); circle(g, 140, -250, 85, c);
  g.beginPath(); g.ellipse(-90, 30, 200, 135, -0.08, 0, 7); g.fillStyle = c; g.fill(); g.restore(); }
function word(g, str, y, t0, t, o = {}) { const a = ease.outBack(prog(t, t0, t0 + 0.35)); if (a <= 0) return; g.save(); g.translate(E.W / 2, y); g.scale(a, a); text(g, str, 0, 0, { size: o.size || 120, color: o.color || '#ffffff', glow: 34, glowColor: o.glow || '#14b2ff', stroke: 14, strokeColor: NAVY, spacing: 4 }); g.restore(); }

// c01 — "You're not cutting."
registerShot('c01', { draw(g, t, info) {
  const cam = { z: 1.15 + 0.06 * t, y: 80 };
  const { GY, CX, M } = gym(g, t, cam);
  veil(g, '#1a0e00', 0.15);
  layer(g, cam, 1, (g) => {
    rr(g, CX + 20, GY - 170, 420, 26, 8); g.fillStyle = '#1a1630'; g.fill(); seg(g, [[CX + 50, GY - 150], [CX + 50, GY]], 14, '#1a1630'); seg(g, [[CX + 410, GY - 150], [CX + 410, GY]], 14, '#1a1630');
    g.fillStyle = '#f2f4f8'; g.beginPath(); g.ellipse(CX + 230, GY - 178, 120, 24, 0, 0, 7); g.fill();
    neon(g, { x: CX - 200, y: GY, s: 2.4, facing: 1, outfit: HERO, pose: breathe(POSES.sad, t), expr: 'sad', look: [1, 0.5], blink: blink(t), rim: rim(M) }, 16);
  });
  const k = popIn(t, 0.3); if (k > 0) { g.save(); g.translate(E.W / 2 - 40, E.H * 0.17); g.scale(k, k); pill(g, 'NOT CUTTING', 0, 0, { size: 72, line: RED }); cross(g, 330, 0, 1.3, RED); g.restore(); }
  FX.dust(g, t, { count: 40, color: '#fff3c0', a: 0.4 });
} });

// c02 — "You're just starving, and losing muscle."  sad face + shrinking arm
registerShot('c02', { draw(g, t, info) {
  const M = mood('golden'), st = L(info, 1.5), m = L(info, 2.94);
  blurLayer(g, 14, (g) => gym(g, t, { z: 1.5, x: -120, y: -200 })); veil(g, '#2a1802', 0.35);
  if (t < m - 0.15) { const r = 320 * (1 + 0.04 * t); g.save(); g.shadowColor = 'rgba(40,200,255,.7)'; g.shadowBlur = 40; bigFace(g, E.W / 2, E.H * 0.52, r, { outfit: HERO, expr: 'sad', look: [0, 0.4], rimColor: M.rim, rimSide: -1, blink: blink(t, 2.2) }); g.restore(); word(g, 'STARVING', E.H * 0.16, st, t, { color: RED, glow: RED }); }
  else { const sh = 1 - 0.35 * ease.inOut(prog(t, m, m + 1.0)); arm(g, E.W / 2 + 40, E.H * 0.5, 1.05 * sh); word(g, '− MUSCLE', E.H * 0.16, m, t, { color: RED, glow: RED });
    FX.rings(g, E.W / 2, E.H * 0.5, t - m, { count: 2, r0: 100, r1: 420, color: RED, a: 0.4 }); }
} });

// c03 — "A real cut is a small deficit."  calorie bar with a small slice cut out
registerShot('c03', { draw(g, t, info) {
  const cam = { z: 1 + 0.04 * t }, d = L(info, 5.84);
  studio(g, t, cam);
  card(g, E.W / 2, E.H * 0.36, 900, 820);
  text(g, 'DAILY CALORIES', E.W / 2, E.H * 0.36 - 350, { size: 52, color: '#8fc8e8', font: FONTS.ui, weight: 900, spacing: 4 });
  const bx = E.W / 2 - 130, by = E.H * 0.36 - 250, bw = 260, bh = 560, cut = 0.16 * ease.out(prog(t, d - 0.2, d + 0.3));
  rr(g, bx, by, bw, bh, 20); g.fillStyle = alpha(CY, 0.15); g.fill();
  g.save(); g.shadowColor = CY; g.shadowBlur = 25; rr(g, bx, by + bh * cut, bw, bh * (1 - cut), 20); g.fillStyle = CY; g.fill(); g.restore();
  seg(g, [[bx - 60, by], [bx + bw + 60, by]], 6, '#ffffff'); text(g, 'MAINTENANCE', bx + bw / 2, by - 34, { size: 36, color: '#ffffff', font: FONTS.ui, weight: 900 });
  if (cut > 0.01) { g.save(); g.setLineDash([14, 10]); g.strokeStyle = RED; g.lineWidth = 5; rr(g, bx, by, bw, bh * cut, 14); g.stroke(); g.restore(); text(g, 'DEFICIT', bx - 30, by + bh * cut / 2, { size: 40, color: RED, font: FONTS.ui, weight: 900, align: 'right' }); }
  layer(g, cam, 1, (g) => neon(g, { x: E.W / 2 - 300, y: E.H * 0.73, s: 1.5, facing: 1, outfit: HERO, pose: breathe(posesAt(t, [[0, 'stand'], [d, 'point']]), t), expr: 'smile', blink: blink(t), rim: rim(mood('void')) }));
  word(g, 'SMALL', E.H * 0.06, L(info, 5.48), t, { size: 90 });
} });

// c04 — "About 300 to 500 calories under maintenance."
registerShot('c04', { draw(g, t, info) {
  const cam = { z: 1.02 + 0.04 * t }, a = L(info, 7.16), b = L(info, 7.6);
  studio(g, t, cam);
  const k = popIn(t, 0.05, 0.4); if (k > 0) { g.save(); g.translate(E.W / 2, E.H * 0.3); g.scale(k, k); card(g, 0, 0, 900, 520);
    text(g, '−' + Math.round(300 * ease.out(prog(t, a, a + 0.3))), -40, -40, { size: 140, color: '#ffffff', font: FONTS.ui, weight: 900, align: 'right', glow: 30, glowColor: CY });
    text(g, 'to', 10, -30, { size: 60, color: '#8fc8e8', font: FONTS.ui, weight: 900 });
    text(g, '−' + Math.round(500 * ease.out(prog(t, b, b + 0.3))), 60, -40, { size: 140, color: '#ffd23a', font: FONTS.ui, weight: 900, align: 'left', glow: 30, glowColor: '#ffd23a' });
    text(g, 'KCAL / DAY', 0, 130, { size: 64, color: '#ffffff', font: FONTS.ui, weight: 900, spacing: 6, alpha: ease.out(prog(t, L(info, 7.94), L(info, 8.3))) });
    text(g, 'UNDER MAINTENANCE', 0, 210, { size: 48, color: '#8fc8e8', font: FONTS.ui, weight: 900, spacing: 3, alpha: ease.out(prog(t, L(info, 8.42), L(info, 8.8))) });
    g.restore(); }
  layer(g, cam, 1, (g) => { const GY = E.H * 0.73; FX.pool(g, E.W / 2, GY + 10, 380, 60, '#fff4b0', 0.35); neon(g, { x: E.W / 2, y: GY, s: 1.8, facing: 1, outfit: HERO, pose: breathe(POSES.pointUp, t), expr: 'smile', look: [0.3, -1], blink: blink(t), rim: rim(mood('void')) }); });
} });

// chart helper: weight over weeks
function chart(g, t, x0, y0, w, h, slope, color, p) { g.save(); g.shadowColor = color; g.shadowBlur = 25; g.strokeStyle = color; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; if (u > p) break; const yy = y0 + h * Math.min(1, slope * u) + Math.sin(u * 30) * 6; i ? g.lineTo(x0 + u * w, yy) : g.moveTo(x0, y0); } g.stroke(); g.restore(); }
// c05 — "Aim to lose half to one percent of your body weight a week."
registerShot('c05', { draw(g, t, info) {
  const cam = { z: 1 + 0.04 * t }, h = L(info, 10.46);
  studio(g, t, cam);
  card(g, E.W / 2, E.H * 0.37, 940, 900);
  text(g, 'BODY WEIGHT', E.W / 2, E.H * 0.37 - 370, { size: 50, color: '#8fc8e8', font: FONTS.ui, weight: 900, spacing: 4 });
  const x0 = E.W / 2 - 380, y0 = E.H * 0.37 - 250, w = 760, hh = 480;
  for (let i = 0; i <= 4; i++) g.fillRect(x0, y0 + i * hh / 4, w, 2), g.fillStyle = alpha('#ffffff', 0.1);
  chart(g, t, x0, y0, w, hh, 0.45, GRN, ease.inOut(prog(t, 0.3, 3.2)));
  const k = popIn(t, h); if (k > 0) { g.save(); g.translate(E.W / 2, E.H * 0.37 + 330); g.scale(k, k); text(g, '−0.5–1% / WEEK', 0, 0, { size: 84, color: GRN, font: FONTS.ui, weight: 900, glow: 24, glowColor: GRN }); g.restore(); }
  text(g, 'WEEKS →', x0 + w, y0 + hh + 40, { size: 32, color: '#8fc8e8', font: FONTS.ui, weight: 900, align: 'right' });
  layer(g, cam, 1, (g) => neon(g, { x: E.W / 2 - 320, y: E.H * 0.74, s: 1.4, facing: 1, outfit: HERO, pose: breathe(POSES.thumbsUp || POSES.explain, t), expr: 'happy', blink: blink(t), rim: rim(mood('void')) }));
} });

// c06 — "Faster usually means your muscle goes too."  crash line + shrinking arm
registerShot('c06', { draw(g, t, info) {
  const cam = { z: 1 + 0.04 * t }, m = L(info, 14.52), f = L(info, 13.52);
  studio(g, t, cam); veil(g, '#3a0010', 0.2 * prog(t, f, f + 0.5));
  card(g, E.W / 2, E.H * 0.26, 940, 560);
  const x0 = E.W / 2 - 380, y0 = E.H * 0.26 - 200, w = 760, hh = 380;
  chart(g, t, x0, y0, w, hh, 0.45, alpha(GRN, 0.5), 1);
  chart(g, t, x0, y0, w, hh, 2.2, RED, ease.in(prog(t, f, f + 0.8)));
  word(g, 'TOO FAST', E.H * 0.07, f, t, { color: RED, glow: RED, size: 100 });
  const sh = 1 - 0.4 * ease.inOut(prog(t, m, m + 1.0)), sk = shake(t, 6 * prog(t, m, m + 0.3), 20);
  g.save(); g.translate(sk[0], sk[1]); arm(g, E.W / 2 + 40, E.H * 0.68, 0.75 * sh); g.restore();
  if (t > m) {
    pill(g, '− MUSCLE', E.W / 2, E.H * 0.53, { size: 60, line: RED, sc: popIn(t, m) }); }
} });

// c07 — "Keep protein high, and keep lifting heavy."
registerShot('c07', { draw(g, t, info) {
  const cam = { z: 1.12 + 0.05 * t, x: 30, y: 40 }, p = L(info, 16.4), hv = L(info, 18.08);
  const { GY, CX, M } = gym(g, t, cam);
  const up = 0.5 - 0.5 * Math.cos(t * 3.4);
  layer(g, cam, 1, (g) => {
    const x = CX - 30, s = 2.5, pose = lp(PRESS_DN, PRESS_UP, up);
    neon(g, { x, y: GY, s, facing: 1, outfit: HERO, pose, expr: up > 0.6 ? 'determined' : 'angry', blink: false, rim: rim(M) });
    const hy = GY + pose.hF[1] * s, hx = x + pose.hF[0] * s;
    seg(g, [[hx - 260, hy], [hx + 260, hy]], 14, '#1a1630');
    for (const d of [-1, 1]) { const px = hx + d * 210; rr(g, px - 26, hy - 130, 52, 260, 10); g.fillStyle = '#1a1630'; g.fill(); rr(g, px - 22 + d * 50, hy - 105, 40, 210, 8); g.fill(); }
  });
  pill(g, 'PROTEIN ↑', E.W / 2 - 200, E.H * 0.12, { size: 64, line: GRN, sc: popIn(t, p) });
  const k = popIn(t, hv); if (k > 0) { g.save(); g.translate(E.W / 2 + 190, E.H * 0.12); g.scale(k, k); pill(g, 'HEAVY', 0, 0, { size: 64, line: CY }); check(g, 200, 0, 1.1, GRN); g.restore(); }
  FX.dust(g, t, { count: 50, color: '#fff3c0', a: 0.45 });
} });

// c08 — "That tells your body, this muscle stays."  flex with glowing biceps
registerShot('c08', { draw(g, t, info) {
  const cam = { z: 1.15 + 0.06 * t, y: 80 }, m = L(info, 20.42);
  const { GY, CX, M } = gym(g, t, cam);
  layer(g, cam, 1, (g) => { glow(g, CX, GY - 500, 420, CY, 0.3 * prog(t, m - 0.3, m + 0.3)); neon(g, { x: CX, y: GY, s: 2.6, facing: 1, outfit: HERO, pose: breathe(posesAt(t, [[0, 'stand'], [0.4, FLEX]]), t), expr: 'smirk', blink: blink(t), rim: rim(M) }, 26 + 24 * prog(t, m - 0.3, m + 0.3)); });
  if (t > m) for (let i = 0; i < 5; i++) FX.sparkle(g, CX + Math.cos(i * 1.3 + t) * 240, GY - 560 + Math.sin(i * 2 + t * 1.4) * 120, 20, '#ffffff', 0.9);
  word(g, 'MUSCLE STAYS', E.H * 0.15, m - 0.1, t, { size: 104 });
  FX.dust(g, t, { count: 50, color: '#fff3c0', a: 0.45 });
} });

// c09 — "Sleep."  hero asleep under a golden moon
registerShot('c09', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.05 * t };
  const { M } = studio(g, t, cam, { gy: 0.3 }); veil(g, '#140a00', 0.55);
  layer(g, cam, 1, (g) => { const GY = E.H * 0.62; FX.moon(g, E.W * 0.8, E.H * 0.27, 60, '#fff4c0');
    rr(g, E.W / 2 - 330, GY - 70, 660, 80, 20); g.fillStyle = '#1a1630'; g.fill(); rr(g, E.W / 2 - 320, GY - 110, 120, 44, 18); g.fillStyle = '#3a3a5a'; g.fill();
    neon(g, { x: E.W / 2 + 120, y: GY + 55, s: 1.6, rot: -Math.PI / 2, facing: 1, outfit: HERO, pose: POSES.lie, expr: 'sleepy', blink: true, rim: rim(M), shadow: false });
    for (let i = 0; i < 3; i++) text(g, 'z', E.W / 2 - 120 + i * 60, GY - 300 - i * 70 - t * 30, { size: 60 + 20 * i, color: CY, alpha: clamp((t - i * 0.2) * 3), glow: 20, glowColor: CY }); });
  word(g, 'SLEEP', E.H * 0.14, 0.15, t, { size: 130 });
} });

// c10 — "Walk."
registerShot('c10', { draw(g, t, info) {
  const cam = { z: 1.1, x: -40 + 120 * t, y: 60 };
  const { GY, CX, M } = gym(g, t, cam);
  layer(g, cam, 1, (g) => neon(g, { x: CX - 140 + t * 220, y: GY, s: 2.4, facing: 1, outfit: HERO, pose: walkPose(t * 6.28 * 0.9), expr: 'happy', blink: blink(t), rim: rim(M) }));
  word(g, 'WALK', E.H * 0.14, 0.1, t, { size: 130 });
  pill(g, Math.round(lerp(6200, 8000, prog(t, 0.2, 1.0))) + ' STEPS', E.W / 2, E.H * 0.23, { size: 54, sc: popIn(t, 0.2) });
  FX.dust(g, t, { count: 40, color: '#fff3c0', a: 0.4 });
} });

// c11 — "Be patient."  week counter ticking, calm hero
registerShot('c11', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.05 * t };
  studio(g, t, cam);
  const wk = 1 + Math.floor(11 * ease.inOut(prog(t, 0.2, 1.4)));
  card(g, E.W / 2, E.H * 0.3, 640, 340);
  text(g, 'WEEK', E.W / 2, E.H * 0.3 - 90, { size: 56, color: '#8fc8e8', font: FONTS.ui, weight: 900, spacing: 8 });
  text(g, String(wk), E.W / 2, E.H * 0.3 + 40, { size: 180, color: '#ffffff', font: FONTS.ui, weight: 900, glow: 30, glowColor: CY });
  layer(g, cam, 1, (g) => { const GY = E.H * 0.78; FX.pool(g, E.W / 2, GY + 10, 380, 60, '#fff4b0', 0.35); neon(g, { x: E.W / 2, y: GY, s: 1.9, facing: 1, outfit: HERO, pose: breathe(POSES.crossArms, t), expr: 'smile', blink: blink(t), rim: rim(mood('void')) }); });
  word(g, 'BE PATIENT', E.H * 0.07, L(info, 24.68), t, { size: 100 });
} });

// c12 — "Lose the fat. Keep the gains."
registerShot('c12', { draw(g, t, info) {
  const cam = { z: 1.12 + 0.04 * t, y: 80 }, f = L(info, 26.72), gn = L(info, 28.04);
  const { GY, CX, M } = gym(g, t, cam);
  layer(g, cam, 1, (g) => { glow(g, CX, GY - 300, 500, CY, 0.25 + 0.2 * prog(t, gn - 0.2, gn + 0.3)); neon(g, { x: CX, y: GY, s: 2.6, facing: 1, outfit: HERO, pose: breathe(posesAt(t, [[0, 'stand'], [gn - 0.4, FLEX]]), t), expr: t < gn ? 'determined' : 'joy', blink: blink(t), rim: rim(M) }, 30 + 30 * prog(t, gn - 0.2, gn + 0.3)); });
  if (t > gn) for (let i = 0; i < 6; i++) FX.sparkle(g, CX + Math.cos(i * 1.1 + t) * 260, GY - 520 + Math.sin(i * 2 + t * 1.3) * 160, 22, '#ffffff', 0.9);
  word(g, 'LOSE THE FAT.', E.H * 0.1, L(info, 26.26), t, { size: 104 });
  word(g, 'KEEP THE GAINS.', E.H * 0.19, gn - 0.2, t, { size: 104, color: '#ffd23a', glow: '#ffb000' });
  FX.dust(g, t, { count: 60, color: '#fff3c0', a: 0.5 });
} });
