// ================= Kononnya Driver Grab — Episod 2: natural arm IK, motion helpers, new cast + sets =================

// ---------- arm IK with a pole and collision search ----------
// Replaces the kit's reach(): the elbow is placed with a pole (out, down, a little back, like a relaxed person)
// and swung around the shoulder→hand line until neither the upper arm, the forearm nor the hand touches the
// torso, the head, the legs or any box in scene.ikSolids. The hand target itself is pushed out of the body first.
const IKA = .29, IKC = .33, IKMAX = .608;
const _ikT = new T.Vector3(), _ikM = new T.Matrix4();
function sdBox3(px, py, pz, hx, hy, hz) { const dx = Math.abs(px) - hx, dy = Math.abs(py) - hy, dz = Math.abs(pz) - hz; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0); }
function segDist(p, a, b) { const ab = _ikT.copy(b).sub(a), t = clamp(p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); }
function ikBody(p) {
  const q = p.parts, u = p.userData; if (!u.ikb) { const tg = q.torso.geometry; if (!tg.boundingBox) tg.computeBoundingBox(); u.ikb = { th: tg.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5) }; }
  const legs = ['legL', 'legR'].map(n => { const l = q[n]; l.updateMatrix(); const hip = l.position.clone(), knee = V3(0, -.4, 0).applyMatrix4(l.matrix), ank = l.children[1].position.clone().applyMatrix4(l.matrix); return [hip, knee, ank]; });
  return { tc: q.torso.position, th: u.ikb.th, hc: q.head.position.clone().add(V3(0, .25, 0)), hr: .272, legs };
}
function ikCost(p, B, S, E, H, solids) {
  let c = 0; const pts = [];
  for (const t of [.45, .72, 1]) pts.push([S.clone().lerp(E, t), .083, t < .5]);
  for (const t of [.25, .5, .75]) pts.push([E.clone().lerp(H, t), .08, false]);
  pts.push([H, .093, false]);
  for (const [pt, r, nearSh] of pts) {
    const tc = B.tc; c += Math.max(0, r - sdBox3(pt.x - tc.x, pt.y - tc.y, pt.z - tc.z, B.th.x, B.th.y, B.th.z)) * (nearSh ? .5 : 1);
    c += Math.max(0, r - (pt.distanceTo(B.hc) - B.hr));
    for (const [hip, knee, ank] of B.legs) c += Math.max(0, r + .1 - Math.min(segDist(pt, hip, knee), segDist(pt, knee, ank)));
    if (solids) { const w = p.localToWorld(pt.clone()); for (const b of solids) { const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2; c += Math.max(0, r - .012 - sdBox3(w.x - cx, w.y - cy, w.z - cz, (b.max.x - b.min.x) / 2, (b.max.y - b.min.y) / 2, (b.max.z - b.min.z) / 2)); } }
  }
  return c;
}
function reach(p, arm, w, side = 0) {
  const piv = p.parts[arm]; p.updateMatrixWorld(true);
  const sx = arm === 'armR' ? 1 : -1, S = piv.position.clone(), B = ikBody(p), H = p.worldToLocal(w.clone());
  // keep the hand target out of its own torso and head
  { const tc = B.tc, d = H.clone().sub(tc), R = .093 + .006, px = B.th.x + R - Math.abs(d.x), py = B.th.y + R - Math.abs(d.y), pz = B.th.z + R - Math.abs(d.z);
    if (px > 0 && py > 0 && pz > 0) { if (pz <= px && pz <= py) H.z += Math.sign(d.z || 1) * pz; else if (px <= py) H.x += Math.sign(d.x || sx) * px; else H.y += Math.sign(d.y || 1) * py; }
    const hd = H.clone().sub(B.hc), need = B.hr + (p.userData.hrPad ?? .095); if (hd.length() < need) H.copy(B.hc).addScaledVector(hd.normalize(), need); }
  let dv = H.clone().sub(S), d = dv.length(); if (d > IKMAX) { dv.setLength(IKMAX); d = IKMAX; } if (d < .08) { dv.setLength(.08); d = .08; }
  const Hc = S.clone().add(dv), u = dv.clone().normalize();
  const ca = clamp((IKA * IKA + d * d - IKC * IKC) / (2 * IKA * d), -1, 1), al = Math.acos(ca);
  const pole = p.userData.pole && p.userData.pole[arm] ? p.userData.pole[arm].clone() : V3(sx * .85, -.5, -.3);
  let w0 = pole.sub(u.clone().multiplyScalar(pole.dot(u))); if (w0.lengthSq() < 1e-6) w0 = V3(sx, 0, 0).sub(u.clone().multiplyScalar(u.x * sx)); w0.normalize();
  let root = p; while (root.parent) root = root.parent; const solids = p.ikSolids || root.ikSolids || null;
  let best = null;
  for (const deg of [0, 14, -14, 28, -28, 42, -42, 58, -58, 75, -75, 95, -95, 120, -120, 150, -150, 180]) {
    const wv = w0.clone().applyAxisAngle(u, deg * PI / 180), E = S.clone().addScaledVector(u, IKA * ca).addScaledVector(wv, IKA * Math.sin(al));
    const c = ikCost(p, B, S, E, Hc, solids), score = c + Math.abs(deg) * 2e-5;
    if (!best || score < best.score) best = { score, E, c }; if (c < 1e-5) break;
  }
  const E = best.E, y = S.clone().sub(E).normalize(), f = Hc.clone().sub(E).normalize();
  let z = f.clone().sub(y.clone().multiplyScalar(f.dot(y))); if (z.lengthSq() < 1e-8) z = V3(0, 0, 1).sub(y.clone().multiplyScalar(y.z)); z.normalize();
  const x = y.clone().cross(z).normalize(); _ikM.makeBasis(x, y, z); piv.quaternion.setFromRotationMatrix(_ikM);
  piv.userData.bend = -Math.acos(clamp(-y.dot(f), -1, 1)); piv.userData.comp = 0;
}

// ---------- natural motion ----------
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };     // cubic in-out
const win = (T0, a, b, fi = .25, fo = .25) => smooth((T0 - a) / fi) * (1 - smooth((T0 - b) / fo));
let _lifeId = 0;
/** breathing, a slow weight shift, small head drift and natural blinks. Call after P.reset, before any expression. */
function life(p, T0, o = {}) {
  const q = p.parts, id = p.userData.lid ?? (p.userData.lid = _lifeId++), ph = id * 1.73;
  p.position.y = (p.baseY || 0) + Math.sin(T0 * 2.05 + ph) * .005 * (o.breath ?? 1);
  if (!o.still) { q.head.rotation.y += Math.sin(T0 * .43 + ph) * (o.look ?? .035) + Math.sin(T0 * 1.13 + ph * 2) * .01; q.head.rotation.x += Math.sin(T0 * .71 + ph) * .012; q.head.rotation.z += Math.sin(T0 * .37 + ph) * .012; }
  q.armL.rotation.x += Math.sin(T0 * 1.05 + ph) * .025; q.armR.rotation.x += Math.sin(T0 * 1.05 + ph + .6) * .025;
}
/** blink (after smirk / eye shapes): returns the lid factor */
function blink(p, T0, every = 3.6) {
  const id = p.userData.lid ?? 0, t = (T0 + id * 1.91) % every, t2 = (T0 + id * 1.91 + 1.3) % (every * 2.7);
  const k = Math.min(t < .14 ? Math.abs(t - .07) / .07 : 1, t2 < .12 ? Math.abs(t2 - .06) / .06 : 1), s = .08 + .92 * k;
  p.parts.eyes.forEach(e => e.scale.y *= s); return s; }
/** lip-sync for a speaking character between a and b (voice envelope), with a tiny nod on stressed syllables */
function speak(p, T0, a, b) { if (T0 < a || T0 > b) return 0; const env = K.ENV, o = env ? env[clamp(Math.round(T0 * 30), 0, env.length - 1)] || 0 : 0;
  const m = p.parts.mouth; m.scale.y = Math.max(m.scale.y, 1 + o * 5.5); m.scale.x *= 1 - o * .15; p.parts.head.rotation.x += o * .025; return o; }
/** head turn toward a world point (yaw + pitch), weight k */
function lookAt(p, wp, k = 1, max = 1.1) { p.updateMatrixWorld(true); const l = p.worldToLocal(wp.clone()).sub(V3(0, 1.74, 0)); const yaw = Math.atan2(l.x, l.z), pit = -Math.atan2(l.y, Math.hypot(l.x, l.z));
  p.parts.head.rotation.y += clamp(yaw, -max, max) * k; p.parts.head.rotation.x += clamp(pit, -.5, .5) * k * .8; }
/** relaxed hand at the side (no swing): both arms hang slightly out; adds the life sway */
function restArms(p, T0, out = .075) { const q = p.parts; q.armL.rotation.z = -out; q.armR.rotation.z = out; }
/** walk without foot sliding: phase from distance (stride ~1.24 m per cycle at amp .4) */
function walkBy(p, dist, amp = .38, k = 1) { if (k <= 0) return; const stride = 1.24 * Math.sin(amp) / Math.sin(.38) * (p.scale.y || 1), ph = dist / stride * 2 * PI; K.walk(p, ph, amp * k); }
/** subtle handheld camera breathing */
function camAlive(cam, T0, a = 1) { cam.position.x += Math.sin(T0 * .9) * .004 * a + Math.sin(T0 * 2.3) * .0015 * a; cam.position.y += Math.sin(T0 * 1.1 + 1) * .003 * a; cam.rotation.z += Math.sin(T0 * .7) * .0015 * a; }
/** a talking hand: hand drifts and beats with the voice in front of the body (p-local base point) */
function gesture(p, arm, T0, base, amp = 1, a = 0, b = 999) { const env = K.ENV, o = env ? env[clamp(Math.round(T0 * 30), 0, env.length - 1)] || 0 : 0, on = T0 > a && T0 < b ? 1 : 0;
  const sx = arm === 'armR' ? 1 : -1, j = V3(base[0] + sx * Math.sin(T0 * 1.7) * .02 * amp, base[1] + (o * .07 * on + Math.sin(T0 * 2.3) * .012) * amp, base[2] + o * .04 * on * amp);
  reach(p, arm, LW(p, j.x, j.y, j.z)); }

// ---------- cast ----------
/** PN. RINA, Haziq's secretary: beige tudung, charcoal blazer over a cream blouse, long dark skirt, a tablet */
function rina() {
  const p = browsOn(mak());
  recolor(p, { 0x6a4fb0: 0xcdb79c, 0x4e3590: 0xa8927a, 0xe07aa8: 0x3a3f48, 0xc2578a: 0x2a2d34, 0xd9a27a: 0xd4a07a });
  p.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'LatheGeometry') { o.scale.set(1.0, .55, .72); o.position.y = 1.5; } });
  p.add(box(.12, .2, .008, 0xf0e6d4, 0, 1.3, .152));                                      // blouse
  for (const sx of [-1, 1]) { const l = addC(p, box(.07, .3, .012, 0x2e323a, sx * .09, 1.24, .158)); l.rotation.z = sx * .28; }
  p.add(cyl(.011, .011, .006, 0x1e2026, 0, 1.0, .156, 14)).children.slice(-1)[0].rotation.x = PI / 2;
  const tag = box(.07, .03, .006, 0xd8b060, .14, 1.32, .156); p.add(tag);
  p.name = 'Rina'; return p;
}
function tablet() { const g = new T.Group(); g.add(box(.2, .28, .012, 0x16181c, 0, 0, 0, { roughness: .3, metalness: .4 }));
  const s = new T.Mesh(new T.PlaneGeometry(.18, .25), new T.MeshBasicMaterial({ map: canvasTex(256, 360, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1c2a44'); gr.addColorStop(1, '#0e1422'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d8b060'; c.font = '800 22px Inter, Arial'; c.fillText('TERAJU HOLDINGS', 18, 40); c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '500 16px Inter, Arial'; ['Jadual hari ini', '9:00  Lembaga Pengarah', '10:30 Temuduga Pengurus Besar', '2:00  Audit kewangan'].forEach((s, i) => c.fillText(s, 18, 90 + i * 34)); }), toneMapped: false }));
  s.position.z = .0065; g.add(s); return g; }

// ---------- the boardroom, three times of day, with a real glass door ----------
function skyTex(mode) { return canvasTex(2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (mode === 'night') { gr.addColorStop(0, '#060a18'); gr.addColorStop(.6, '#101a34'); gr.addColorStop(1, '#22263a'); }
  else if (mode === 'dusk') { gr.addColorStop(0, '#3a4a7a'); gr.addColorStop(.45, '#e8925a'); gr.addColorStop(.75, '#ffc27a'); gr.addColorStop(1, '#f0c890'); }
  else { gr.addColorStop(0, '#9cc4ea'); gr.addColorStop(.7, '#e8eef2'); gr.addColorStop(1, '#d8d8d0'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (mode === 'dusk') { const sg = g.createRadialGradient(w * .7, h * .62, 10, w * .7, h * .62, 260); sg.addColorStop(0, 'rgba(255,236,190,1)'); sg.addColorStop(.25, 'rgba(255,190,110,.6)'); sg.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
  const r = rng(11); for (let i = 0; i < 52; i++) { const x = r() * w, bw = 40 + r() * 110, bh = 140 + r() * (i % 7 === 0 ? 620 : 380), y = h - bh;
    g.fillStyle = mode === 'night' ? `rgb(${14 + r() * 14},${18 + r() * 14},${30 + r() * 16})` : mode === 'dusk' ? `rgb(${70 + r() * 40},${60 + r() * 30},${80 + r() * 30})` : `rgb(${120 + r() * 60},${140 + r() * 50},${160 + r() * 40})`; g.fillRect(x, y, bw, bh);
    for (let yy = y + 10; yy < h - 10; yy += 18) for (let xx = x + 6; xx < x + bw - 10; xx += 14) { const on = r();
      if (mode === 'night') { if (on < .38) { g.fillStyle = on < .1 ? 'rgba(255,236,180,.95)' : 'rgba(255,214,150,.7)'; g.fillRect(xx, yy, 8, 6); } }
      else if (mode === 'dusk') { if (on < .22) { g.fillStyle = 'rgba(255,214,150,.75)'; g.fillRect(xx, yy, 8, 6); } else { g.fillStyle = 'rgba(255,200,160,.12)'; g.fillRect(xx, yy, 8, 6); } }
      else { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(xx, yy, 8, 6); } } }
  if (mode === 'night') { g.fillStyle = 'rgba(255,90,70,.9)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(r() * w, h - 300 - r() * 400, 3, 0, 2 * PI); g.fill(); } } }); }
function boardroom2(mode = 'day') {
  const scene = new T.Scene(), night = mode === 'night', dusk = mode === 'dusk';
  scene.background = new T.Color(night ? 0x0a0e1a : dusk ? 0x6a4a50 : 0xcfe0f0);
  scene.add(new T.HemisphereLight(night ? 0x34406a : dusk ? 0xffd2b0 : 0xf2f6ff, night ? 0x141014 : dusk ? 0x5a4038 : 0x8a8478, night ? .32 : dusk ? .7 : 1.15));
  const d = new T.DirectionalLight(night ? 0x8aa0ff : dusk ? 0xffa45a : 0xfff6e8, night ? .35 : dusk ? 2.8 : 2.2); d.position.set(dusk ? -1.5 : -3, dusk ? 2.6 : 7, -8); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 4; d.shadow.bias = -.0005; d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: .5, far: 30 }); scene.add(d, d.target);
  if (!night && !dusk) { const f = new T.PointLight(0xfff4e8, 3, 9, 1.6); f.position.set(.5, 3.6, 1.2); scene.add(f); }
  const fl = K.mesh(new T.PlaneGeometry(20, 20), new T.MeshStandardMaterial({ color: night ? 0x3a3c42 : 0x55585e, roughness: .9 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const rug = K.mesh(new T.PlaneGeometry(3.6, 7.4), new T.MeshStandardMaterial({ color: 0x2c3038, roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(0, .004, .2); rug.receiveShadow = true; scene.add(rug);
  const sk = new T.Mesh(new T.PlaneGeometry(30, 15), new T.MeshBasicMaterial({ map: skyTex(mode), toneMapped: false, fog: false })); sk.position.set(0, 3.5, -14); scene.add(sk);
  for (let i = -4; i <= 4; i++) scene.add(box(.08, 4, .1, 0x2a2e34, i * 1.6, 2, -5));
  scene.add(box(14, .2, .2, 0x2a2e34, 0, 4.0, -5)); scene.add(box(14, .1, .2, 0x2a2e34, 0, .05, -5));
  scene.add(box(14, 4, .03, 0xc8dcec, 0, 2, -5, { transparent: true, opacity: night ? .1 : .06, roughness: .02, metalness: .3 }));
  scene.add(box(14, .3, 14, night ? 0x9a9ca2 : 0xe8eaec, 0, 4.15, 0));
  for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) scene.add(K.mesh(new T.CylinderGeometry(.12, .12, .02, 32), new T.MeshStandardMaterial({ color: 0xfffbf0, emissive: 0xfff4d8, emissiveIntensity: night ? .0 : dusk ? .6 : 1.2 }), sx * 1.6, 3.99, -2 + i * 2.6));
  scene.add(box(.2, 4, 12, night ? 0x8e8c88 : 0xe2e0da, -6, 2, 1)); scene.add(box(.2, 4, 12, night ? 0x8e8c88 : 0xe2e0da, 6, 2, 1));
  const logo = K.sign('TERAJU HOLDINGS', 3.2, .5, { bg: night ? '#8e8c88' : '#e2e0da', color: '#1c2a44', font: '800 88px Inter, Arial' }); logo.position.set(-5.88, 2.6, -.5); logo.rotation.y = PI / 2; scene.add(logo);
  const lg2 = K.mesh(new T.TorusGeometry(.22, .05, 12, 40), K.mat(0xc8a040, { metalness: .8, roughness: .3 }), -5.88, 3.3, -.5); lg2.rotation.y = PI / 2; scene.add(lg2); const lgp = K.mesh(new T.CylinderGeometry(.3, .3, .02, 48), K.mat(0x1c2a44, { roughness: .5 }), -5.89, 3.3, -.5); lgp.rotation.z = PI / 2; scene.add(lgp); lg2.position.x = -5.86;
  // front wall z 4.2: glass panels, the door opening x 1.2..2.2, a corridor behind
  const GL = { transparent: true, opacity: .2, roughness: .04, metalness: .2 };
  scene.add(box(8.2, 4, .05, 0xd8e8f0, -2.9, 2, 4.2, GL)); scene.add(box(4.8, 4, .05, 0xd8e8f0, 4.6, 2, 4.2, GL)); scene.add(box(1.0, 1.6, .05, 0xd8e8f0, 1.7, 3.2, 4.2, GL));
  for (const x of [1.17, 2.23]) scene.add(box(.06, 4, .12, 0x2a2e34, x, 2, 4.2)); scene.add(box(1.12, .06, .12, 0x2a2e34, 1.7, 2.4, 4.2));
  const band = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = 'rgba(240,244,248,.75)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(28,42,68,.8)'; g.font = '700 30px Inter, Arial'; for (let x = 20; x < w; x += 300) g.fillText('TERAJU', x, 43); });
  const bd = new T.Mesh(new T.PlaneGeometry(13, .18), new T.MeshBasicMaterial({ map: band, transparent: true, opacity: .55, depthWrite: false })); bd.position.set(0, 1.45, 4.17); scene.add(bd);
  scene.add(box(4, .02, 3, 0xbab6ae, 1.7, 0, 5.7)); scene.add(box(4, 4, .1, night ? 0x6a6660 : 0xe8e4dc, 1.7, 2, 7.2, { emissive: 0xfff0d8, emissiveIntensity: night ? .05 : .2 }));
  const cl = new T.PointLight(0xfff0d8, night ? 1.5 : 4, 6, 1.5); cl.position.set(1.7, 3.2, 5.8); scene.add(cl);
  const door = new T.Group(); door.position.set(1.2, 0, 4.2); scene.add(door);
  door.add(box(.98, 2.36, .035, 0xd8e8f0, .5, 1.19, 0, GL)); door.add(box(.98, .05, .05, 0x2a2e34, .5, 2.35, 0)); door.add(box(.98, .05, .05, 0x2a2e34, .5, .03, 0)); door.add(box(.04, 2.36, .05, 0x2a2e34, .97, 1.19, 0));
  const dband = new T.Mesh(new T.PlaneGeometry(.96, .18), bd.material); dband.position.set(.5, 1.45, -.03); door.add(dband);
  const MM = K.mat(0xb8bec6, { metalness: .9, roughness: .2 });
  for (const zz of [-.07, .07]) { door.add(K.mesh(new T.CylinderGeometry(.014, .014, .5, 16), MM, .86, 1.05, zz)); door.add(box(.03, .03, .05, 0xb8bec6, .86, .84, zz * .6)); door.add(box(.03, .03, .05, 0xb8bec6, .86, 1.28, zz * .6)); }
  const lock = new T.Group(); lock.position.set(.72, .95, -.04); door.add(lock); lock.add(K.mesh(new T.CylinderGeometry(.03, .03, .02, 24), MM, 0, 0, 0)).rotation.x = PI / 2;
  const lever = box(.012, .045, .02, 0xb8bec6, 0, 0, -.012); lock.add(lever); lock.lever = lever;
  scene.door = door; scene.lock = lock;
  // table + chairs (the head of the table is left clear for standing)
  const tm = new T.MeshPhysicalMaterial({ color: 0x3a2418, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 });
  const top = K.mesh(new T.BoxGeometry(1.7, .07, 5.6), tm, 0, .86, .2); scene.add(top); scene.add(box(.9, .82, 4.6, 0x24160e, 0, .41, .2)); top.userData.solid = true;
  scene.ikSolids = [new T.Box3(V3(-.85, .825, -2.6), V3(.85, .895, 3.0))];
  const chairs = []; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const c = officeChair(false); c.position.set(sx * 1.25, 0, -.45 + i * 1.15); c.rotation.y = -sx * PI / 2; scene.add(c); chairs.push(c); }
  const boss = officeChair(true); boss.position.set(0, 0, -2.85); boss.rotation.y = PI; scene.add(boss);
  boss.top.children.forEach(m => { if (m.geometry && m.geometry.parameters && Math.abs(m.geometry.parameters.depth - .46) < .01) m.userData.solid = true; });
  for (let i = 0; i < 3; i++) { const p = cyl(.18, .14, .3, 0xe8e4dc, -5.4, .15, 3 - i * 3.5, 20); scene.add(p); const pl = K.mesh(new T.SphereGeometry(.4, 16, 12), K.mat(0x3a7a3a), -5.4, .62, 3 - i * 3.5); pl.scale.y = 1.3; scene.add(pl); }
  // desk things at the head: nameplate, pen, glass of water
  const np = K.sign('HAZIQ · PENGARAH URUSAN', .36, .07, { bg: '#1a1612', color: '#d8b060', font: '700 40px Inter, Arial' }); np.position.set(-.5, .935, -2.28); np.rotation.x = -.35; scene.add(np);
  scene.add(box(.37, .08, .05, 0x1a1612, -.5, .925, -2.3));
  const pen = cyl(.008, .008, .16, 0x18181c, .45, .905, -2.25, 12); pen.rotation.z = PI / 2; pen.rotation.y = .4; scene.add(pen);
  if (night) { const lamp = new T.Group(); lamp.position.set(-.62, .895, -2.4); scene.add(lamp); lamp.add(cyl(.08, .09, .02, 0x1a1a1c, 0, .01, 0, 32)); lamp.add(cyl(.01, .01, .42, 0x2a2a2e, 0, .22, 0, 12));
    const sh = K.mesh(new T.ConeGeometry(.12, .14, 32, 1, true), new T.MeshStandardMaterial({ color: 0x1a1a1c, side: T.DoubleSide, roughness: .5 }), .06, .44, .04); sh.rotation.z = -.5; lamp.add(sh);
    const bulb = K.mesh(new T.SphereGeometry(.03, 16, 12), new T.MeshBasicMaterial({ color: 0xfff0c8 }), .07, .41, .04); lamp.add(bulb);
    const ll = new T.PointLight(0xffc888, 5, 4.5, 1.6); ll.position.set(-.5, 1.25, -2.35); ll.castShadow = true; ll.shadow.mapSize.set(1024, 1024); ll.shadow.bias = -.002; scene.add(ll); scene.lampLight = ll; }
  scene.boss = boss; scene.chairs = chairs; return scene;
}
/** seat a person in the boss chair (faces +z when the chair top is turned to 0 + PI) */
function seatBoss(scene, p) { const boss = scene.boss; boss.top.add(p); p.position.set(0, -.265, .05); p.baseY = -.265; p.rotation.y = 0; boss.top.rotation.y = PI; return p; }
function bossSit(p) { P.reset(p); K.sit(p); p.position.y = p.baseY; }

// ---------- props ----------
function avatarDraw(g, x, y, s, skin, hair, suit) { g.fillStyle = '#c8d2dc'; g.fillRect(x, y, s, s * 1.25); g.fillStyle = suit; g.beginPath(); g.ellipse(x + s / 2, y + s * 1.25, s * .45, s * .35, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#f4f4f2'; g.beginPath(); g.moveTo(x + s * .42, y + s * .92); g.lineTo(x + s * .5, y + s * 1.1); g.lineTo(x + s * .58, y + s * .92); g.fill(); g.fillStyle = '#8a1e2e'; g.fillRect(x + s * .48, y + s * .95, s * .04, s * .2);
  g.fillStyle = skin; g.beginPath(); g.ellipse(x + s / 2, y + s * .55, s * .26, s * .3, 0, 0, 2 * PI); g.fill(); g.fillStyle = hair; g.beginPath(); g.ellipse(x + s / 2, y + s * .36, s * .27, s * .15, 0, PI, 2 * PI); g.fill();
  g.fillStyle = '#1a1512'; g.fillRect(x + s * .39, y + s * .52, s * .05, s * .05); g.fillRect(x + s * .56, y + s * .52, s * .05, s * .05); }
function fileTex() { return canvasTex(720, 960, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c2a44'; g.font = '800 34px Inter, Arial'; g.fillText('TERAJU HOLDINGS', 50, 80); g.fillStyle = '#d8b060'; g.fillRect(50, 98, 620, 5);
  g.fillStyle = '#1c2a44'; g.font = '700 30px Inter, Arial'; g.fillText('PERMOHONAN JAWATAN', 50, 160); g.font = '900 46px Inter, Arial'; g.fillStyle = '#9a1e2e'; g.fillText('CALON PENGURUS BESAR', 50, 222);
  avatarDraw(g, 50, 270, 190, '#e6c2a0', '#0c0a08', '#1d2640');
  g.fillStyle = '#333'; g.font = '600 26px Inter, Arial'; [['Nama', 'Firdaus Rahman'], ['Jabatan', 'Jualan & Pemasaran'], ['Pengalaman', '8 tahun'], ['Status', 'Menunggu kelulusan']].forEach(([k, v], i) => { g.fillStyle = '#8a8a8a'; g.fillText(k, 280, 300 + i * 52); g.fillStyle = '#1a1a1a'; g.fillText(v, 280, 326 + i * 52); });
  g.fillStyle = '#c8c8c4'; for (let i = 0; i < 9; i++) g.fillRect(50, 560 + i * 34, 520 + (i % 3) * 40, 12);
  g.fillStyle = '#8a8a8a'; g.font = '500 22px Inter, Arial'; g.fillText('Diluluskan oleh:', 50, 900); g.fillStyle = '#1a1a1a'; g.fillRect(250, 890, 220, 2); }); }
function stampTex() { return canvasTex(512, 256, (g, w, h) => { g.strokeStyle = 'rgba(200,30,40,.92)'; g.lineWidth = 16; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 5; g.strokeRect(42, 42, w - 84, h - 84);
  g.fillStyle = 'rgba(200,30,40,.92)'; g.font = '900 118px Inter, Arial'; g.textAlign = 'center'; g.fillText('LULUS', w / 2, h / 2 + 42);
  g.globalCompositeOperation = 'destination-out'; const r = rng(4); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${r() * .6})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 5); } }); }
/** a manila folder lying on the table; open(k) lifts the cover over its far edge (away from the reader); stamp(k) shows the red mark */
function folder() {
  const g = new T.Group(), W = .3, D = .4;
  g.add(box(W, .006, D, 0xd8b872, 0, .003, 0, { roughness: .8 })); const pg = K.mesh(new T.PlaneGeometry(W - .02, D - .02), new T.MeshStandardMaterial({ map: fileTex(), roughness: .9 }), 0, .0075, 0); pg.rotation.x = -PI / 2; g.add(pg);
  const st = K.mesh(new T.PlaneGeometry(.15, .075), new T.MeshBasicMaterial({ map: stampTex(), transparent: true, depthWrite: false }), -.05, .008, .1); st.rotation.x = -PI / 2; st.rotation.z = -.14; g.add(st); st.visible = false;
  const hinge = new T.Group(); hinge.position.set(0, .009, -D / 2); g.add(hinge); const cv = box(W, .004, D, 0xe0c27e, 0, 0, D / 2, { roughness: .8 }); hinge.add(cv);
  const lab = K.mesh(new T.PlaneGeometry(.18, .05), new T.MeshBasicMaterial({ map: canvasTex(360, 100, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#9a1e2e'; c.font = '800 40px Inter, Arial'; c.fillText('SULIT', 20, 66); c.fillStyle = '#333'; c.font = '600 28px Inter, Arial'; c.fillText('F. RAHMAN', 160, 64); }) }), 0, .0025, D * .62); lab.rotation.x = -PI / 2; lab.rotation.z = PI; hinge.add(lab);
  g.open = k => { hinge.rotation.x = -PI * .985 * clamp(k); }; g.stamp = k => { st.visible = k > .01; st.material.opacity = Math.min(1, k * 1.5); st.scale.setScalar(1 + .25 * (1 - k)); };
  g.hinge = hinge; g.W = W; g.D = D; return g; }
function rubberStamp() { const g = new T.Group(); g.add(box(.09, .028, .055, 0x2a1c14, 0, .014, 0)); g.add(box(.088, .006, .053, 0xa01818, 0, .003, 0));
  g.add(cyl(.012, .016, .07, 0x6a4022, 0, .062, 0, 20)); g.add(K.mesh(new T.SphereGeometry(.024, 24, 16), K.mat(0x6a4022), 0, .105, 0)); return g; }
function ledgerTex() { return canvasTex(900, 1200, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2a44'; g.font = '800 40px Inter, Arial'; g.fillText('PENYATA AKAUN SYARIKAT', 50, 80);
  g.font = '600 26px Inter, Arial'; g.fillStyle = '#666'; g.fillText('Teraju Holdings Sdn Bhd  ·  Jan–Dis', 50, 122); g.fillStyle = '#d8b060'; g.fillRect(50, 140, 800, 5);
  const rows = [['03/02', 'Bekalan pejabat', '2,140.00'], ['17/03', 'F. RAHMAN — "perunding luar"', '95,000.00', 1], ['02/05', 'Sewa gudang', '18,500.00'], ['21/06', 'BMW 530i — atas nama F. Rahman', '389,000.00', 1], ['09/08', 'Gaji kontrak', '32,000.00'], ['30/09', 'Kedai emas — cincin berlian', '48,700.00', 1], ['14/11', 'Iklan media sosial', '12,300.00'], ['05/12', 'F. RAHMAN — "bonus khas"', '120,000.00', 1]];
  rows.forEach(([d, s, v, hl], i) => { const y = 210 + i * 92; if (hl) { g.fillStyle = 'rgba(255,214,60,.55)'; g.fillRect(40, y - 40, 820, 60); } g.fillStyle = '#222'; g.font = '500 28px Inter, Arial'; g.fillText(d, 56, y); g.fillText(s, 180, y); g.textAlign = 'right'; g.font = '700 28px "DejaVu Sans Mono", monospace'; g.fillText('RM ' + v, 850, y); g.textAlign = 'left';
    if (hl) { g.strokeStyle = 'rgba(200,30,40,.85)'; g.lineWidth = 5; g.beginPath(); g.ellipse(700, y - 10, 165, 38, -.02, 0, 2 * PI); g.stroke(); } });
  g.fillStyle = '#9a1e2e'; g.font = '900 44px Inter, Arial'; g.fillText('JUMLAH: RM 652,700.00', 50, 1010); g.font = '600 26px Inter, Arial'; g.fillStyle = '#666'; g.fillText('Kelulusan: F. Rahman (tandatangan sendiri)', 50, 1060); }); }
function phoneFlat(tex) { const g = new T.Group(); g.add(box(.076, .011, .152, 0x111116, 0, .0055, 0, { metalness: .5, roughness: .35 }));
  const s = new T.Mesh(new T.PlaneGeometry(.068, .136), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.rotation.x = -PI / 2; s.position.y = .0115; g.add(s); g.screen = s; return g; }
const callTex = (name, sub, col = '#2fbf5a') => screenTex((g, T0) => { bgGrad(g, '#141a26', '#07090e'); statusBar(g, '11:48');
  g.fillStyle = 'rgba(255,255,255,.65)'; g.textAlign = 'center'; g.font = '500 34px Inter, Arial'; g.fillText('Panggilan masuk', SCW / 2, 210);
  g.fillStyle = '#fff'; g.font = '800 54px Inter, Arial'; g.fillText(name, SCW / 2, 300); g.font = '500 28px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(sub, SCW / 2, 350);
  rr(g, SCW / 2 - 90, 420, 180, 180, 90, '#d8b060'); g.fillStyle = '#16120e'; g.font = '900 84px Inter, Arial'; g.fillText('TH', SCW / 2, 540);
  const p = .5 + .5 * Math.sin(T0 * 7); phoneIcon(g, 160, 960, 62, '#e8483a'); phoneIcon(g, 440, 960, 62 + 8 * p, col); g.textAlign = 'left'; });
