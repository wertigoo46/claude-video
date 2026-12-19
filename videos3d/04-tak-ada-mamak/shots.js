/* What If: Malaysia tak ada mamak — 9:16, HD Dizzo, 18 shots cut on the voice pauses */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'MAMAK BUKA', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', YELLOW = '#ffd84a';

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function hold(g, obj, side = 'R', face) { g.updateMatrixWorld(true); const v = V(0, -.44, .06); g.parts['elbow' + side].localToWorld(v); obj.position.copy(v); if (face) obj.lookAt(face); }
function sitPose(g, y = -.38) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.position.y = y; }
function kneel(g, y = -.44) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = 0; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.55; g.position.y = y; }
function laugh(g, t, a = 1) { g.parts.head.rotation.x -= .22 * a; g.parts.torso.rotation.x -= .05 * a + Math.sin(t * 18) * .02 * a; D.brows(g, -.6 * a); }
function holdFront(g, side = 'R', a = 1) { const p = g.parts; p['arm' + side].rotation.x = -1.05 * a; p['arm' + side].rotation.z = (side === 'R' ? .25 : -.25) * a; p['elbow' + side].rotation.x = -.9 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function handsOnHead(g, a = 1) { const p = g.parts; p.armL.rotation.z = -2.5 * a; p.armR.rotation.z = 2.5 * a; p.armL.rotation.x = p.armR.rotation.x = -.5 * a; p.elbowL.rotation.z = -1.6 * a; p.elbowR.rotation.z = 1.6 * a; }
function bellyHold(g, a = 1) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.45 * a; p.armL.rotation.z = .25 * a; p.armR.rotation.z = -.25 * a; p.elbowL.rotation.x = p.elbowR.rotation.x = -1.35 * a; }
function tableArms(g) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.75; p.elbowL.rotation.x = p.elbowR.rotation.x = -.75; p.armL.rotation.z = -.15; p.armR.rotation.z = .15; }
/** Teh tarik pour: right mug high, left mug low in front; tilts m1 towards m2 and returns the lip point. */
function pour(g, m1, m2, a = 1, tilt = 1.3) {
  const p = g.parts; p.armR.rotation.x = lerp(-1.0, -2.75, a); p.armR.rotation.z = -.05; p.elbowR.rotation.x = lerp(-.8, -.15, a);
  p.armL.rotation.x = -.95; p.armL.rotation.z = .12; p.elbowL.rotation.x = -.55;
  hold(g, m1, 'R'); hold(g, m2, 'L'); m1.position.y -= .1; m2.position.y -= .16; m2.rotation.set(0, 0, 0);
  const d = m2.position.clone().sub(m1.position); d.y = 0; const dn = d.clone().normalize(), ax = V(0, 1, 0).cross(dn).normalize();
  m1.quaternion.setFromAxisAngle(ax, tilt); const up = V(0, 1, 0).applyQuaternion(m1.quaternion);
  return m1.position.clone().add(up.multiplyScalar(.27)).add(dn.multiplyScalar(.06));
}
const vanish = (o, s0, t, t0) => o.scale.setScalar(Math.max(.001, s0 * (1 - ramp(t, t0, .16)) * (1 + .25 * Math.sin(ramp(t, t0 - .12, .12) * PI))));
let puffTex = null;
function puff(scene, color = 0xffffff) {
  if (!puffTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); puffTex = new THREE.CanvasTexture(c); }
  const ps = [0, 1, 2, 3, 4, 5].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  return (t, t0, pos, size = .35) => ps.forEach((s, i) => { const u = (t - t0) / .5; s.visible = u > 0 && u < 1; if (!s.visible) return; const a = i * 1.047; s.position.set(pos.x + Math.cos(a) * u * size * .5, pos.y + .05 + u * .1 + Math.sin(a) * u * size * .25, pos.z + .02); s.scale.setScalar(size * (.4 + u * .8)); s.material.opacity = (1 - u) * .9; });
}
function fairyLights(x0, x1, y, z, n = 18, sag = .35) {
  const g = new THREE.Group(), cols = [0xffd27a, 0xff7a5a, 0x7fd0ff, 0x9fe07a];
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), yy = y - Math.sin(u * PI) * sag; const b = K.ball(.045, cols[i % 4], x, yy, z, 0, { emissive: cols[i % 4], emissiveIntensity: 2.2 }); g.add(b); }
  const p = new THREE.PointLight(0xffc888, 2.5, 6, 1.5); p.position.set((x0 + x1) / 2, y - sag, z + .3); g.add(p); return g;
}
/** Dark name tag that faces the camera; .pop(k) */
function tag(scene, text, w = .9, color = '#ffd84a') { const m = K.fitSign(text, w, w * .3, { bg: '#16161c', color }); m.renderOrder = 5; scene.add(m); m.face = cam => m.quaternion.copy(cam.quaternion); m.pop = k => m.scale.setScalar(Math.max(.001, k)); return m; }
const SKIN = { malay: 0xc08458, chinese: 0xf0cfae, indian: 0x8a5a3a, tan: 0xd59b72 };

// ---------- sets ----------
/** Night street of shoplots with the mamak in the middle. */
function street({ lit = 1, shutter = 0, dawn = 0, outside = true } = {}) {
  const sc = K.outdoor({ mood: 'night', fogNear: 30, fogFar: 170, grass: 0x2a2d33 });
  sc.background = dawn ? K.skyGradient('#3a4a8a', '#ffb878') : K.skyGradient('#070b26', '#2c2a58');
  sc.add(K.road({ z: 6, along: 'x', length: 160, width: 6 }));
  sc.add(K.box(80, .16, .35, 0xb8b2a6, 0, .08, 2.25), K.box(80, .02, .5, 0x3a3e46, 0, .01, 2.65));
  const m = K.mamakShop({ lit, shutter }); m.position.y = -.12; sc.add(m); sc.mamak = m;
  [[-6.6, 6.2, 'KEDAI RUNCIT', '#2f6fd0', 0xe6d6b8], [6.6, 6.2, 'FARMASI', '#2f8f5a', 0xd8e0e6], [-12.9, 6.4, 'KEDAI GUNTING', '#b5523b', 0xe9cfc0], [12.9, 6.4, 'KEDAI TELEFON', '#7a4fc2', 0xe6e0d2], [-19.3, 6.4, 'BENGKEL', '#3a3a48', 0xd8d0c0], [19.3, 6.4, 'KEDAI EMAS', '#c99a2a', 0xf0e6d2]].forEach(([x, w, s, bg, c], i) => {
    const o = K.shoplot({ w, color: c, sign: s, signBg: bg, shutter: 1, upLit: .45, seed: 20 + i }); o.position.set(x, -.12, 0); sc.add(o); });
  [[-4.2], [4.2], [-11], [11], [-17], [17]].forEach(([x]) => { const l = K.lampPost(4.2, 0xffb661, 7); l.position.set(x, 0, 2.7); l.rotation.y = -PI / 2; sc.add(l); });
  [[-8.5, 0xd9d9d9, 1], [9.5, 0xb5523b, -1], [-15, 0x2f6fb8, 1]].forEach(([x, c, d]) => { const car = K.car(c); car.position.set(x, 0, 4.1); car.rotation.y = d * PI / 2; sc.add(car); });
  [[-3.2, 0xd8333a], [-2.4, 0x2f6fd0], [3.4, 0x3a3a48]].forEach(([x, c]) => { const b = K.motorbike(c, false); b.position.set(x, 0, 3.0); b.rotation.y = .3; sc.add(b); });
  const tw = K.twinTowers(.9); tw.position.set(-14, 0, -120); sc.add(tw); tw.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffe2b0); o.material.emissiveIntensity = dawn ? .2 : .7; } });
  const kt = K.klTower(.8); kt.position.set(24, 0, -125); sc.add(kt);
  sc.tables = [];
  if (outside) [[-1.7, 1.0], [1.7, 1.0], [-1.2, 3.6], [1.4, 3.7]].forEach(([x, z], i) => {
    const tb = K.mamakTable(); tb.position.set(x, 0, z); sc.add(tb); sc.tables.push(tb);
    [-.58, .58].forEach(dx => { const ch = K.plasticChair([0xd8333a, 0x2f6fd0, 0x3f9a6a, 0xd8333a][i]); ch.position.set(x + dx, 0, z); ch.rotation.y = dx > 0 ? -PI / 2 : PI / 2; sc.add(ch); });
    sc.add(K.tehTarik(1)); sc.children[sc.children.length - 1].position.set(x - .2, .74, z + .1);
  });
  const st = K.starDome({ count: 1500 }); st.fade = dawn ? 0 : .35; sc.add(st);
  return sc;
}
/** Seated customer for the outside tables. */
function customer(sc, x, z, side, o, t0 = 0) {
  const p = K.personHD(o); sc.add(p); p.x0 = x; p.z0 = z; p.side = side; p.t0 = t0;
  p.pose = (t, talkT) => { D.reset(p); sitPose(p, -.36); p.position.x = p.x0; p.position.z = p.z0; p.rotation.y = p.side * PI / 2; D.idle(p, t + p.t0, .05); tableArms(p); if (talkT !== undefined) { laugh(p, t + p.t0, .4 + .4 * Math.max(0, Math.sin(t * 2 + p.t0))); D.talk(p, talkT + p.t0 * 3); } };
  return p;
}
function homeRoom({ mood = 'night', wall = 0x3a3f6a } = {}) {
  const sc = K.indoor({ mood, wall });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .4; if (o.isDirectionalLight) o.intensity = .35; });
  return sc;
}
function kitchen() {
  const sc = K.indoor({ wall: 0xe8dcc4, floor: 0xb8a88a });
  sc.add(K.box(3.4, .9, .65, 0xd8cdb8, .3, .45, -3.0), K.box(3.45, .05, .7, 0x6a6a72, .3, .92, -3.0));
  const fr = K.fridge(); fr.position.set(-1.9, 0, -3.0); sc.add(fr);
  sc.add(K.box(.5, .4, .3, 0xffc23a, 1.2, 1.15, -3.05), K.box(.3, .35, .3, 0xe8333a, .6, 1.12, -3.05));
  const ps = K.potStove(); ps.position.set(-.3, .95, -3.0); sc.add(ps); sc.pot = ps;
  const clock = K.wallClock(3, 10, .28); clock.position.set(1.6, 2.4, -3.85); sc.add(clock);
  const lamp = new THREE.PointLight(0xffe2b0, 6, 8, 1.3); lamp.position.set(0, 2.9, -.5); sc.add(lamp);
  return sc;
}
/** Inside the mamak, looking towards the back wall. */
function inside({ lit = 1 } = {}) {
  const sc = K.outdoor({ mood: 'night', fogNear: 30, fogFar: 120, grass: 0x2a2d33 });
  sc.background = new THREE.Color(0x10142a);
  const m = K.mamakShop({ lit }); m.position.y = -.12; sc.add(m); sc.mamak = m;
  const fill = new THREE.PointLight(0xfff0e0, 5 * Math.max(lit, .3), 7, 1.2); fill.position.set(.4, 1.6, 1.8); sc.add(fill); sc.fill = fill;
  return sc;
}

// 1. Bayangkan… pukul dua pagi, kau lapar gila. — bilik tidur, jam 2:00, perut berbunyi
{ const st = at(3.43); K.shot({ dur: 3.43, leftLabel: 'JAM', value: '2:00 AM', status: 'LAPAR', statusColor: ORANGE, caption: 'Bayangkan… pukul dua pagi,<br>kau lapar gila.', setup() {
  const scene = homeRoom(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const bed = K.bed(0xff7a1a); bed.rotation.y = PI / 2; bed.position.set(.1, 0, -1.0); scene.add(bed);
  const clock = K.wallClock(2, 0, .3); clock.position.set(-.9, 2.25, -3.85); scene.add(clock);
  const ph = K.phone({ battery: 64, wifi: true }); ph.scale.setScalar(.4); ph.rotation.x = -PI / 2; ph.position.set(1.2, .66, -1.0); scene.add(ph);
  const side = K.box(.5, .6, .5, 0x6b4a2f, 1.25, .3, -1.6); scene.add(side, K.mug(1.15, .6, -1.6));
  const moon = new THREE.PointLight(0x8fa8ff, 4, 7, 1.4); moon.position.set(-1.5, 2.4, 1); scene.add(moon);
  const warm = new THREE.PointLight(0xffb070, 2.5, 4, 1.6); warm.position.set(1.2, 1.2, .2); scene.add(warm);
  const gr = K.label('GRRR…', .42, '#ffd84a'); gr.position.set(.55, 1.15, .1); scene.add(gr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.25, 1.45, 3.9], [.15, 1.4, 3.2], [0, 1.15, -.8]);
    D.reset(g); g.position.set(0, 0, -.45); sitPose(g, -.3); D.idle(g, t, 0); bellyHold(g, ramp(t, 1.6, .35));
    g.parts.head.rotation.x = .1 * ramp(t, 1.6, .3); D.brows(g, -.8 * ramp(t, 1.7, .3)); gr.pop(pop(t, 2.2, .3)); gr.position.y = 1.15 + Math.sin(t * 20) * .01 * ramp(t, 2.2, .1); D.talk(g, st + t);
  } }; } }); }

// 2. Tapi semua kedai mamak kat Malaysia… tutup. — jalan kedai, shutter turun, lampu padam
{ const st = at(2.77); K.shot({ dur: 2.77, value: t => Math.round(100 * (1 - ramp(t, 1.5, .7))) + '%', status: t => t < 1.6 ? 'BUKA 24 JAM' : 'TUTUP', statusColor: RED, sub: 'SELURUH MALAYSIA', caption: 'Tapi semua kedai mamak<br>kat Malaysia… tutup.', setup() {
  const scene = street(), cam = K.camera(50);
  const ppl = [[-2.28, 1.0, 1, { shirt: 0x3f6fd0, skin: SKIN.malay }], [-1.12, 1.0, -1, { shirt: 0xe0b23a, skin: SKIN.indian }], [1.12, 1.0, 1, { shirt: 0xc23b3b, skin: SKIN.chinese }], [2.28, 1.0, -1, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }], [-1.78, 3.6, 1, { shirt: 0x5f6b7a, skin: SKIN.indian }]].map(([x, z, s, o], i) => customer(scene, x, z, s, o, i));
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.9, 12.5], [0, 1.8, 11], [0, 2.6, 0]);
    const sh = ramp(t, 1.45, .65); scene.mamak.shutter(sh); scene.mamak.lights(sh > .98 ? 0 : (sh > .7 ? (Math.sin(t * 70) > 0 ? .4 : 1) : 1)); scene.mamak.update(t);
    ppl.forEach((p, i) => { p.pose(t); p.parts.head.rotation.y = -p.side * .9 * ramp(t, 1.6 + i * .08, .3); D.brows(p, -.8 * ramp(t, 1.7, .3)); });
  } }; } }); }

// 3. Selamanya. — Dizzo melutut depan shutter "TUTUP SELAMANYA"
{ const st = at(2.2); K.shot({ dur: 2.2, value: '0%', status: 'SELAMANYA', statusColor: RED, caption: 'Selamanya.', setup() {
  const scene = street({ lit: 0, shutter: 1, outside: false }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const note = K.fitSign('TUTUP SELAMANYA', 1.4, .42, { bg: '#ffffff', color: '#e8333a' }); note.position.set(.25, 2.42, .01); note.rotation.z = -.05; scene.add(note);
  [[-1.6, 0xd8333a], [1.5, 0x2f6fd0]].forEach(([x, c]) => { for (let i = 0; i < 4; i++) { const ch = K.plasticChair(c); ch.position.set(x, i * .09, 1.1); scene.add(ch); } });
  const spot = new THREE.SpotLight(0xffd8a0, 18, 9, .55, .5, 1.3); spot.position.set(.6, 4.2, 3.5); spot.target.position.set(0, .5, .6); scene.add(spot, spot.target);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.3, 7.0], [.15, 1.2, 5.9], [0, 1.3, .6]);
    D.reset(g); g.position.set(-.15, 0, 1.0); g.rotation.y = .05; D.idle(g, t, 0);
    const kd = ramp(t, .2, .6), p = g.parts;
    p.armL.rotation.z = lerp(-.5, -.05, kd); p.armR.rotation.z = lerp(.5, .05, kd); p.torso.rotation.x = .12 * kd; p.head.rotation.x = .12 * kd;
    p.kneeL.rotation.x = p.kneeR.rotation.x = .25 * kd; p.legL.rotation.x = p.legR.rotation.x = -.12 * kd; g.position.y = -.03 * kd; D.brows(g, -.95); p.mouth.scale.set(.9, 1 + 2.5 * kd, 1.2); D.talk(g, st + t);
  } }; } }); }

// 4. Hari pertama, roti canai hilang. — dalam mamak, roti hilang dari pinggan
{ const st = at(2.15); K.shot({ dur: 2.15, leftLabel: 'ROTI CANAI', value: t => t < 1.75 ? '1' : '0', status: t => t < 1.75 ? 'ADA' : 'HILANG', statusColor: RED, sub: 'HARI 1', caption: 'Hari pertama,<br>roti canai hilang.', setup() {
  const scene = inside({ lit: .75 }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g); scene.mamak.menu.visible = false;
  const tb = K.mamakTable(); tb.position.set(0, 0, -1.0); scene.add(tb);
  const ch = K.plasticChair(0xd8333a); ch.position.set(0, 0, -1.55); scene.add(ch);
  const roti = K.rotiCanai(1.3); roti.position.set(0, .74, -.85); scene.add(roti);
  const tt = K.tehTarik(1.1); tt.position.set(.38, .74, -.95); scene.add(tt);
  const pf = puff(scene, 0xfff2d0);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.38, 2.4], [.2, 1.36, 1.85], [0, 1.05, -1.3]); scene.mamak.update(t);
    vanish(roti, 1.3, t, 1.75); pf(t, 1.72, roti.position, .5);
    D.reset(g); g.position.set(0, 0, -1.6); sitPose(g, -.38); D.idle(g, t, 0); tableArms(g);
    g.parts.head.rotation.x = .3 * (1 - ramp(t, 1.75, .2)); D.brows(g, -.9 * ramp(t, 1.8, .2)); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .25 * ramp(t, 1.8, .2))); D.talk(g, st + t);
  } }; } }); }

// 5. Teh tarik? Tak ada. Maggi goreng? Lupakan.
{ const st = at(3.25); K.shot({ dur: 3.25, leftLabel: 'MENU', value: t => String((st + t < 11.4 ? 1 : 0) + (st + t < 13.1 ? 1 : 0)), status: t => st + t < 13.1 ? 'HILANG' : 'KOSONG', statusColor: RED, sub: 'HARI 1', caption: lines(st, [[0, 'Teh tarik? Tak ada.'], [12.0, 'Teh tarik? Tak ada.<br>Maggi goreng? Lupakan.']]), setup() {
  const scene = inside({ lit: .7 }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g); scene.mamak.menu.visible = false;
  const tb = K.mamakTable(); tb.position.set(0, 0, -1.0); scene.add(tb);
  const ch = K.plasticChair(0xd8333a); ch.position.set(0, 0, -1.55); scene.add(ch);
  const tt = K.tehTarik(1.5); tt.position.set(-.25, .74, -.85); scene.add(tt);
  const mg = K.maggiGoreng(1.25); mg.position.set(.22, .74, -.85); scene.add(mg);
  const sm = K.steam(5); scene.add(sm); const pf1 = puff(scene, 0xfff2d0), pf2 = puff(scene, 0xfff2d0);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.2, 1.36, 2.2], [-.1, 1.34, 1.75], [0, 1.03, -1.2]); scene.mamak.update(t); sm.update(t);
    const t1 = 11.4 - st, t2 = 13.1 - st;
    vanish(tt, 1.5, t, t1); pf1(t, t1 - .03, tt.position, .4); vanish(mg, 1.25, t, t2); pf2(t, t2 - .03, mg.position, .5);
    sm.position.set(.22, .84, -.85); sm.visible = t < t2;
    D.reset(g); g.position.set(0, 0, -1.6); sitPose(g, -.38); D.idle(g, t, 0); tableArms(g);
    const hh = ramp(t, t2 + .05, .3); if (hh > 0) handsOnHead(g, hh);
    g.parts.head.rotation.x = .25 - .35 * hh; D.brows(g, -.5 - .4 * ramp(t, t1, .2)); D.talk(g, st + t);
  } }; } }); }

// 6. Tapi tunggu… benda paling teruk bukan makanan. Kejap lagi aku bagitau. — close-up, jari "tunggu", kenyit mata
{ const st = at(4.6); K.shot({ dur: 4.6, value: '0%', status: 'RAHSIA…', statusColor: YELLOW, sub: 'BUKAN MAKANAN', caption: lines(st, [[0, 'Tapi tunggu…'], [15.15, 'benda paling teruk<br>bukan makanan.'], [17.1, 'Kejap lagi aku bagitau.']]), setup() {
  const scene = street({ lit: 0, shutter: 1, outside: false }), cam = K.camera(34), g = K.dizzoHD(); scene.add(g);
  const key = new THREE.PointLight(0xffc488, 4, 5, 1.5); key.position.set(1.2, 2.4, 3.6); scene.add(key);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.35, 1.95, 4.9], [.25, 1.92, 4.1], [0, 1.85, 2.0]);
    D.reset(g); g.position.set(0, 0, 2.05); D.idle(g, t, .05); const p = g.parts;
    const up = ramp(t, .1, .3) * (1 - ramp(t, 1.3, .3)); p.armR.rotation.z = 2.2 * up + .12; p.armR.rotation.x = -.4 * up; p.elbowR.rotation.z = 1.3 * up;
    const lean = ramp(t, 1.4, .4); p.torso.rotation.x = .12 * lean; p.head.rotation.z = -.1 * lean; D.brows(g, lerp(.6, -.2, ramp(t, 3.2, .3)) + .3 * lean);
    if (t > 3.95 && t < 4.4) p.eyes[0].scale.y = .1; D.talk(g, st + t);
  } }; } }); }

// 7. Malam bola, kaki bola tak tahu nak tengok kat mana.
{ const st = at(3.2); K.shot({ dur: 3.2, leftLabel: 'SKRIN BOLA', value: '0', status: 'NAK TENGOK MANA?', statusColor: ORANGE, sub: 'MALAM BOLA', caption: 'Malam bola, kaki bola<br>tak tahu nak tengok kat mana.', setup() {
  const scene = street({ lit: 0, shutter: 1, outside: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  K.scarf(g, 0xe8333a);
  const fans = [[-1.3, 1.4, 0xe8333a, SKIN.malay, null], [-.55, 2.2, 0xe8333a, SKIN.chinese, null], [.9, 1.5, 0xffd84a, SKIN.indian, null], [1.6, 2.4, 0xe8333a, SKIN.tan, 0x3a3a48], [-2.0, 2.5, 0xffd84a, SKIN.malay, null]].map(([x, z, c, skin, hijab], i) => { const p = K.personHD({ shirt: c, skin, hijab, hair: 0x16110d }); K.scarf(p, i % 2 ? 0xffd84a : 0x16161c); p.position.set(x, 0, z); p.x0 = x; scene.add(p); return p; });
  const flagM = new THREE.Group(); flagM.add(K.cyl(.015, .015, 1.2, 0xbfc4ca, 0, .6, 0, 8)); const fl = K.box(.6, .38, .01, 0xffd84a, .3, 1.0, 0); flagM.add(fl); scene.add(flagM);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.8, 7.8], [.3, 1.8, 6.8], [0, 1.4, 1.4]);
    fans.forEach((p, i) => { D.reset(p); p.position.x = p.x0 + Math.sin(t * .7 + i) * .1; D.idle(p, t + i, .05); p.parts.head.rotation.y = Math.sin(t * 1.6 + i * 1.7) * .8; D.brows(p, -.7); p.parts.armR.rotation.z = i === 2 ? 2.4 : .12; p.parts.armL.rotation.z = i === 0 ? -.5 : -.12; });
    hold(fans[2], flagM, 'R'); flagM.position.y -= .2; fl.rotation.y = Math.sin(t * 5) * .3;
    D.reset(g); g.position.set(.1, 0, 2.6); D.idle(g, t, .05); g.parts.head.rotation.y = Math.sin(t * 1.2) * .6; D.brows(g, -.8);
    g.parts.armL.rotation.z = -.6; g.parts.armR.rotation.z = .6; g.parts.elbowL.rotation.z = -.9; g.parts.elbowR.rotation.z = .9; D.talk(g, st + t);
  } }; } }); }

// 8. Group lepak terus senyap. — telefon, chat sunyi
{ const st = at(2.1); K.shot({ dur: 2.1, leftLabel: 'MESEJ BARU', value: '0', status: 'SENYAP', statusColor: RED, caption: 'Group lepak terus senyap.', setup() {
  const scene = homeRoom(), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  const sofa = K.sofa(0x4d5f7a); sofa.position.set(0, 0, -.5); scene.add(sofa);
  const tv = K.tvSet(1.4); tv.position.set(-1.6, 1.5, -3.8); tv.on(0); scene.add(tv);
  const ph = K.chatPhone('GENG LEPAK MAMAK', [['Ali', 'jom mamak tengok bola?'], ['Ah Seng', 'mamak semua tutup bro'], ['Ravi', '…'], [null, 'habis la kita', true]]); ph.scale.setScalar(.8); scene.add(ph);
  const blue = new THREE.PointLight(0xb8d8ff, 3, 3, 1.5); scene.add(blue);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.25, 1.65, 3.0], [.2, 1.62, 2.6], [.1, 1.45, -.3]);
    D.reset(g); g.position.set(0, 0, -.35); sitPose(g, -.3); D.idle(g, t, 0); holdFront(g, 'R', 1); g.parts.armR.rotation.x = -1.25; g.parts.armR.rotation.z = -.2;
    hold(g, ph, 'R', cam.position); ph.position.add(V(.22, -.08, .1)); blue.position.copy(ph.position).add(V(0, .2, .2));
    g.parts.head.rotation.x = .25; D.brows(g, -.85); D.talk(g, st + t);
  } }; } }); }

// 9. Hari ketiga, semua orang cuba tarik teh sendiri kat rumah… — dapur, tarik teh tinggi
{ const st = at(3.3); K.shot({ dur: 3.3, leftLabel: 'TARIKAN', value: t => Math.round(lerp(20, 70, ramp(t, .3, 2))) + ' cm', status: 'CUBA SENDIRI', statusColor: ORANGE, sub: 'HARI 3', caption: 'Hari ketiga, semua orang cuba<br>tarik teh sendiri kat rumah…', setup() {
  const scene = kitchen(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const m1 = K.tehTarik(1.6), m2 = K.tehTarik(1.6); scene.add(m1, m2); m1.foam.visible = false;
  const stream = K.teaStream(); scene.add(stream);
  const mak = K.personHD({ hijab: 0x6a8f6a, shirt: 0xd9668f, skin: SKIN.tan }); mak.position.set(-.9, 0, -1.7); mak.rotation.y = .5; scene.add(mak);
  const kid = K.personHD({ shirt: 0x3f9a6a, skin: SKIN.malay, scale: .6 }); kid.position.set(.95, 0, -1.2); kid.rotation.y = -.6; scene.add(kid);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.55, 4.7], [.2, 1.55, 4.0], [0, 1.45, -.8]); scene.pot.update(t);
    D.reset(g); g.position.set(0, 0, -.6); g.rotation.y = .5; D.idle(g, t, 0); const p = g.parts;
    const lip = pour(g, m1, m2, ramp(t, .1, .9), 1.3 * ramp(t, .5, .3));
    stream.set(lip, m2.position.clone().add(V(0, .22, 0)), ramp(t, .75, .15));
    p.head.rotation.x = -.3; p.head.rotation.y = -.25; D.brows(g, -.4); p.head.rotation.z = Math.sin(t * 3) * .05;
    D.reset(mak); D.idle(mak, t + 2, 0); mak.parts.armL.rotation.x = mak.parts.armR.rotation.x = -.9; mak.parts.elbowL.rotation.y = .5; mak.parts.armL.rotation.z = .5; mak.parts.armR.rotation.z = -.5; D.brows(mak, .5);
    D.reset(kid); D.idle(kid, t + 1, .1); kid.parts.head.rotation.x = -.4; laugh(kid, t, .5); D.talk(g, st + t);
  } }; } }); }

// 10. separuh atas lantai. — teh tumpah, Dizzo ketawa, mak tepuk dahi
{ const st = at(2.5); K.shot({ dur: 2.5, leftLabel: 'TUMPAH', value: t => Math.round(50 * ramp(t, .1, 1.4)) + '%', status: 'ATAS LANTAI', statusColor: RED, sub: 'HARI 3', caption: 'separuh atas lantai.', setup() {
  const scene = kitchen(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const m1 = K.tehTarik(1.6), m2 = K.tehTarik(1.6); scene.add(m1, m2); m1.foam.visible = false;
  const stream = K.teaStream(); scene.add(stream); const pud = K.teaPuddle(); pud.position.set(.55, 0, -.25); scene.add(pud);
  const drops = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const d = K.ball(.025, 0xc0814f); scene.add(d); return d; });
  const mak = K.personHD({ hijab: 0x6a8f6a, shirt: 0xd9668f, skin: SKIN.tan }); mak.position.set(-.75, 0, -1.7); mak.rotation.y = .5; scene.add(mak);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.3, 1.3, 4.0], [1.1, 1.25, 3.4], [.2, 1.1, -.6]);
    D.reset(g); g.position.set(0, 0, -.6); g.rotation.y = .5; D.idle(g, t, 0); const p = g.parts;
    const lip = pour(g, m1, m2, 1, 1.5); p.armL.rotation.z = .7; hold(g, m2, 'L'); m2.position.y -= .16; const floor = V(.55, 0, -.25);
    stream.set(lip, floor, 1 - ramp(t, 1.5, .2)); pud.grow(ramp(t, 0, 1.6));
    drops.forEach((d, i) => { const u = ((t * 1.6 + i / 8) % 1); const a = i * .8; d.position.set(.55 + Math.cos(a) * u * .5, .02 + Math.sin(u * PI) * .3, -.25 + Math.sin(a) * u * .4); d.visible = t < 1.8; });
    laugh(g, t, ramp(t, .5, .3)); D.idle(g, t, 0);
    D.reset(mak); D.idle(mak, t + 2, 0); mak.parts.armR.rotation.x = -2.2 * ramp(t, .4, .3); mak.parts.elbowR.rotation.x = -1.7 * ramp(t, .4, .3); mak.parts.head.rotation.x = .2; D.brows(mak, .9); D.talk(g, st + t);
  } }; } }); }

// 11. Budak U, abang rider, pekerja shift malam… — jalan malam, tiga watak lapar
{ const st = at(3.7); K.shot({ dur: 3.7, leftLabel: 'LAPAR', value: t => String(st + t < 31.1 ? 1 : st + t < 32.0 ? 2 : 3), status: 'MAMAK TUTUP', statusColor: RED, sub: 'PUKUL 3 PAGI', caption: lines(st, [[0, 'Budak U,'], [31.1, 'Budak U, abang rider,'], [32.0, 'Budak U, abang rider,<br>pekerja shift malam…']]), setup() {
  const scene = street({ lit: 0, shutter: 1, outside: false }), cam = K.camera(46);
  const stu = K.personHD({ shirt: 0x7a4fc2, skin: SKIN.chinese, hair: 0x16110d }); stu.parts.torso.add(K.box(.34, .4, .16, 0x2a3a5a, 0, .35, -.22)); stu.position.set(-1.1, 0, 3.0); scene.add(stu);
  const book = K.box(.3, .04, .22, 0xbfc4ca, 0, 0, 0); scene.add(book);
  const bike = K.motorbike(0xd8333a, true); bike.position.set(.05, 0, 3.4); bike.rotation.y = .55; scene.add(bike);
  const rider = K.personHD({ shirt: 0x3a3a48, skin: SKIN.malay }); K.helmet(rider, 0xff7a1a); scene.add(rider);
  const nurse = K.personHD({ shirt: 0x5fb8c8, pants: 0x5fb8c8, skin: SKIN.indian, hijab: null, longHair: true, hair: 0x16110d }); nurse.position.set(1.15, 0, 3.0); scene.add(nurse);
  const badge = K.box(.08, .11, .01, 0xffffff, .1, .42, .2); nurse.parts.torso.add(badge);
  const people = [stu, rider, nurse];
  return { scene, camera: cam, update(t, k) {
    const e = smooth(k); cam.position.set(lerp(-.6, .6, e), 2.1, 9.0); cam.lookAt(lerp(-.25, .25, e), .95, 3.0);
    D.reset(stu); stu.rotation.y = .3; D.idle(stu, t, 0); holdFront(stu, 'L', 1); hold(stu, book, 'L'); book.rotation.set(0, .3, 0); D.brows(stu, -.8); stu.parts.head.rotation.y = .6;
    D.reset(rider); sitPose(rider, .0); rider.position.set(.05 + Math.sin(.55) * -.15, .0, 3.4 + Math.cos(.55) * -.15); rider.rotation.y = .55; rider.parts.armL.rotation.x = rider.parts.armR.rotation.x = -1.2; D.brows(rider, -.8); rider.parts.head.rotation.y = .3;
    D.reset(nurse); nurse.rotation.y = -.4; D.idle(nurse, t + 1, 0); bellyHold(nurse, 1); D.brows(nurse, -.85);
    people.forEach((p, i) => { const on = [0, 31.1, 32.0][i] - st; p.parts.head.rotation.x = t > on ? -.05 : .25; });
  } }; } }); }

// 12. Semua makan roti kedai serbaneka je. — duduk tepi longkang depan kedai 24 jam
{ const st = at(2.45); K.shot({ dur: 2.45, leftLabel: 'PILIHAN', value: '1', status: 'ROTI JE', statusColor: ORANGE, sub: 'KEDAI 24 JAM', caption: 'Semua makan roti<br>kedai serbaneka je.', setup() {
  const scene = K.outdoor({ mood: 'night', fogNear: 30, fogFar: 160, grass: 0x2a2d33 }), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#070b26', '#2c2a58'); scene.add(K.road({ z: 6, along: 'x', length: 160, width: 6 }), K.box(80, .2, .4, 0xb8b2a6, 0, .1, 2.3));
  const cb = K.conbini(); cb.position.set(0, -.12, 0); scene.add(cb);
  [[-6.4, 'KEDAI RUNCIT', '#2f6fd0'], [6.4, 'DOBI', '#2fa3b0']].forEach(([x, s, bg], i) => { const o = K.shoplot({ w: 6.2, sign: s, signBg: bg, shutter: 1, seed: 40 + i }); o.position.set(x, -.12, 0); scene.add(o); });
  const crates = [-1.1, -.37, .37, 1.1].map((x, i) => { const c = K.box(.42, .34, .36, [0xd8333a, 0x2f6fd0, 0xffc23a, 0x3f9a6a][i], x, .17, 2.75); scene.add(c); return c; });
  const crew = [[-1.1, { shirt: 0x7a4fc2, skin: SKIN.chinese }], [-.37, { shirt: 0x3a3a48, skin: SKIN.malay }], [1.1, { shirt: 0x5fb8c8, pants: 0x5fb8c8, skin: SKIN.indian, longHair: true }]].map(([x, o]) => { const p = K.personHD(o); p.position.set(x, 0, 2.75); scene.add(p); p.x0 = x; return p; });
  K.helmet(crew[1], 0xff7a1a);
  const front = new THREE.PointLight(0xffd8b0, 6, 9, 1.2); front.position.set(.3, 2.2, 6.0); scene.add(front);
  const breads = [0, 1, 2, 3].map(i => { const b = K.breadPack([0xffd84a, 0xe8333a, 0x3fa0d8, 0x7fbf4a][i]); b.scale.setScalar(.9); scene.add(b); return b; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.35, 8.6], [.15, 1.3, 7.8], [0, 1.05, 2.5]);
    [...crew, g].forEach((p, i) => { D.reset(p); sitPose(p, -.49); p.position.z = 2.75; p.position.x = p === g ? .37 : p.x0; D.idle(p, t + i, 0); holdFront(p, 'R', 1); p.parts.armR.rotation.x = -1.35 + Math.max(0, Math.sin(t * 3 + i)) * .35; hold(p, breads[i], 'R', cam.position); breads[i].rotation.x = .3; p.parts.head.rotation.x = .15; D.brows(p, -.75); });
    D.talk(g, st + t);
  } }; } }); }

// 13. Dan inilah yang paling teruk. — mamak gelap, kerusi atas meja, satu lampu berkelip
{ const st = at(2.25); K.shot({ dur: 2.25, value: '0%', status: 'PALING TERUK', statusColor: RED, caption: 'Dan inilah yang paling teruk.', setup() {
  const scene = inside({ lit: 0 }), cam = K.camera(36), g = K.dizzoHD(); scene.add(g); scene.mamak.menu.visible = false;
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .2; if (o.isDirectionalLight) o.intensity = .15; });
  [[-1.3, -1.6], [1.2, -1.7]].forEach(([x, z]) => { const tb = K.mamakTable(); tb.position.set(x, 0, z); scene.add(tb); [-.25, .25].forEach(dx => { const ch = K.plasticChair(0xd8333a); ch.rotation.x = PI; ch.position.set(x + dx, .74 + .5, z); scene.add(ch); }); });
  const tube = new THREE.PointLight(0xeef4ff, 6, 6, 1.4); tube.position.set(0, 3.1, -.6); scene.add(tube);
  const key = new THREE.PointLight(0x9fb8ff, 2.2, 5, 1.4); key.position.set(-.8, 1.9, 2.2); scene.add(key); scene.fill.intensity = 0;
  const tb = K.box(1.2, .05, .08, 0xffffff, 0, 3.45, -.6, { emissive: 0xf4f8ff, emissiveIntensity: 1.5 }); scene.add(tb);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.8, 3.2], [.3, 1.85, 2.3], [0, 1.8, 0]); scene.mamak.update(0);
    const f = (Math.sin(t * 37) > .55 || (t > .9 && t < 1.05)) ? .15 : 1; tube.intensity = 6 * f; tb.material.emissiveIntensity = 1.5 * f;
    D.reset(g); g.position.set(0, 0, 0); D.idle(g, t, 0); D.brows(g, .6); g.parts.head.rotation.x = .05; D.talk(g, st + t);
  } }; } }); }

// 14. Mamak la tempat Melayu, Cina, India duduk satu meja, — kenangan, meja penuh ketawa
{ const st = at(3.8); K.shot({ dur: 3.8, leftLabel: 'SATU MEJA', value: t => String(1 + (st + t >= 39.1) + (st + t >= 39.88) + (st + t >= 40.36)), status: 'MALAYSIA', statusColor: GREEN, sub: 'SATU MEJA', caption: lines(st, [[0, 'Mamak la tempat<br>Melayu,'], [39.85, 'Melayu, Cina, India<br>duduk satu meja,']]), setup() {
  const scene = inside({ lit: 1.15 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const warm = new THREE.PointLight(0xffc488, 4, 6, 1.4); warm.position.set(0, 2.2, 1.0); scene.add(warm);
  const tb = K.mamakTable({ w: 1.5, d: .9 }); tb.position.set(0, 0, -1.6); scene.add(tb);
  const seats = [[-.95, -1.95, PI / 2 - .3, 'MELAYU', { shirt: 0x2fa3b0, skin: SKIN.malay, hair: 0x16110d }], [-.95, -1.2, PI / 2 + .3, null, { hijab: 0xc96a7a, shirt: 0xe9d8c4, skin: SKIN.tan }], [.95, -1.95, -PI / 2 + .3, 'CINA', { shirt: 0xc23b3b, skin: SKIN.chinese, hair: 0x16110d }], [.95, -1.2, -PI / 2 - .3, 'INDIA', { shirt: 0xe0b23a, skin: SKIN.indian, hair: 0x16110d }]];
  const ppl = seats.map(([x, z, ry, lab, o], i) => { const ch = K.plasticChair([0xd8333a, 0x2f6fd0, 0x3f9a6a, 0xd8333a][i]); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch); const p = K.personHD(o); p.position.set(x, 0, z); p.ry = ry; scene.add(p); if (lab) { const l = tag(scene, lab, .62); l.position.set(x * .8, z < -1.5 ? 2.2 : 1.9, z); p.lab = l; p.labT = { MELAYU: 39.1, CINA: 39.88, INDIA: 40.36 }[lab] - st; } return p; });
  const items = [[K.tehTarik(1.2), -.35, -1.45], [K.tehTarik(1.2), .35, -1.8], [K.rotiCanai(1), -.15, -1.8], [K.maggiGoreng(1), .3, -1.4], [K.tehTarik(1.2), .05, -1.3]];
  items.forEach(([o, x, z]) => { o.position.set(x, .74, z); scene.add(o); });
  const sm = K.steam(5); sm.position.set(-.35, .95, -1.45); scene.add(sm);
  const dch = K.plasticChair(0x3f9a6a); dch.position.set(0, 0, -2.35); scene.add(dch);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.22, .18, smooth(k)); cam.position.set(Math.sin(a) * 5.4, 1.95, -1.6 + Math.cos(a) * 5.4); cam.lookAt(0, 1.25, -1.6);
    scene.mamak.update(t); sm.update(t);
    ppl.forEach((p, i) => { D.reset(p); sitPose(p, -.36); p.rotation.y = p.ry; D.idle(p, t + i, .05); tableArms(p); laugh(p, t + i, .5 + .5 * Math.max(0, Math.sin(t * 2.2 + i * 1.3))); D.talk(p, st + t + i * 2.5); if (p.lab) { p.lab.face(cam); p.lab.pop(pop(t, p.labT, .3)); } });
    D.reset(g); g.position.set(0, 0, -2.35); sitPose(g, -.36); D.idle(g, t, 0); tableArms(g); laugh(g, t, .6); D.talk(g, st + t);
  } }; } }); }

// 15. borak sampai subuh. — luar mamak waktu subuh, langit oren
{ const st = at(1.5); K.shot({ dur: 1.5, leftLabel: 'JAM', value: '6:15 AM', status: 'SUBUH', statusColor: YELLOW, caption: 'borak sampai subuh.', setup() {
  const scene = street({ dawn: 1, lit: .8 }), cam = K.camera(48);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .9; });
  const sunL = new THREE.DirectionalLight(0xffb070, 1.6); sunL.position.set(-8, 3, -10); scene.add(sunL);
  const ppl = [[-2.28, 1.0, 1, { shirt: 0x2fa3b0, skin: SKIN.malay }], [-1.12, 1.0, -1, { hijab: 0xc96a7a, shirt: 0xe9d8c4, skin: SKIN.tan }], [1.12, 1.0, 1, { shirt: 0xc23b3b, skin: SKIN.chinese }], [2.28, 1.0, -1, { shirt: 0xe0b23a, skin: SKIN.indian }], [-1.78, 3.6, 1, { shirt: 0x5f6b7a, skin: SKIN.indian }], [-.62, 3.6, -1, { shirt: 0x3f9a6a, skin: SKIN.chinese }], [1.98, 3.7, -1, { shirt: 0x7a4fc2, skin: SKIN.malay }]].map(([x, z, s, o], i) => customer(scene, x, z, s, o, i));
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.6, 1.3, 12.5], [.4, 1.3, 11.5], [0, 4.6, 0]); scene.mamak.update(t);
    ppl.forEach(p => p.pose(t, st + t));
  } }; } }); }

// 16. Bila mamak hilang… kita hilang tempat yang satukan kita. — meja sama, kawan-kawan hilang, tinggal Dizzo
{ const st = at(4.4); K.shot({ dur: 4.4, leftLabel: 'SATU MEJA', value: t => String(Math.max(1, 4 - Math.floor(clamp((t - .5) / .35, 0, 3)))), status: 'HILANG', statusColor: RED, caption: lines(st, [[0, 'Bila mamak hilang…'], [45.35, 'kita hilang tempat<br>yang satukan kita.']]), setup() {
  const scene = inside({ lit: .9 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g); scene.mamak.menu.visible = false;
  const tb = K.mamakTable({ w: 1.5, d: .9 }); tb.position.set(0, 0, -1.6); scene.add(tb);
  const seats = [[-.95, -1.95, PI / 2 - .3, { shirt: 0x2fa3b0, skin: SKIN.malay, hair: 0x16110d }], [-.95, -1.2, PI / 2 + .3, { hijab: 0xc96a7a, shirt: 0xe9d8c4, skin: SKIN.tan }], [.95, -1.95, -PI / 2 + .3, { shirt: 0xc23b3b, skin: SKIN.chinese, hair: 0x16110d }], [.95, -1.2, -PI / 2 - .3, { shirt: 0xe0b23a, skin: SKIN.indian, hair: 0x16110d }]];
  const ppl = seats.map(([x, z, ry, o], i) => { const ch = K.plasticChair([0xd8333a, 0x2f6fd0, 0x3f9a6a, 0xd8333a][i]); ch.position.set(x, 0, z); ch.rotation.y = ry; scene.add(ch); const p = K.personHD(o); p.position.set(x, 0, z); p.ry = ry; scene.add(p); return p; });
  const dch = K.plasticChair(0x3f9a6a); dch.position.set(0, 0, -2.35); scene.add(dch);
  const tt = K.tehTarik(1.2); tt.position.set(.05, .74, -1.3); scene.add(tt);
  const pfs = ppl.map(() => puff(scene, 0xfff2d0));
  return { scene, camera: cam, update(t, k) {
    const a = lerp(.2, .05, smooth(k)), rr = lerp(5.4, 4.3, smooth(k)); cam.position.set(Math.sin(a) * rr, 1.9, -1.6 + Math.cos(a) * rr); cam.lookAt(0, 1.2, -1.7);
    scene.mamak.update(t); const dim = 1 - .75 * ramp(t, 1.0, 2.5); scene.mamak.lights(.9 * dim);
    ppl.forEach((p, i) => { const tv = .5 + i * .35; D.reset(p); sitPose(p, -.36); p.rotation.y = p.ry; D.idle(p, t + i, 0); tableArms(p); vanish(p, .94, t, tv); pfs[i](t, tv - .03, V(p.position.x, 1.1, p.position.z), .9); });
    D.reset(g); g.position.set(0, 0, -2.35); sitPose(g, -.36); D.idle(g, t, 0); tableArms(g); g.parts.head.rotation.y = Math.sin(t * .9) * .5 * (1 - ramp(t, 2.4, .5)); g.parts.head.rotation.x = .3 * ramp(t, 2.4, .5); D.brows(g, -.9); D.talk(g, st + t);
  } }; } }); }

// 17. Kalau mamak hilang esok, menu apa yang kau paling rindu? — Dizzo tunjuk, menu terapung
{ const st = at(3.25); K.shot({ dur: 3.25, leftLabel: 'MENU', value: '?', status: 'KAU RINDU APA?', statusColor: ORANGE, sub: 'KOMEN BAWAH', caption: 'Kalau mamak hilang esok,<br>menu apa yang kau paling rindu?', setup() {
  const scene = street({ lit: 1 }), cam = K.camera(38), g = K.dizzoHD(); scene.add(g);
  const items = [K.rotiCanai(1.5), K.tehTarik(2.2), K.maggiGoreng(1.4), K.nasiLemak(1.5)]; scene.add(...items);
  const labs = ['ROTI CANAI', 'TEH TARIK', 'MAGGI GORENG', 'NASI LEMAK'].map(s => tag(scene, s, .5, '#ffffff'));
  const q = K.label('?', 1.0, '#ff7a1a'); q.position.set(-.5, 2.75, 2.8); scene.add(q);
  const fill = new THREE.PointLight(0xffc488, 3, 5, 1.5); fill.position.set(.5, 2.4, 4.8); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.85, 8.4], [.2, 1.85, 7.6], [0, 1.7, 2.6]); scene.mamak.update(t); q.pop(pop(t, .5, .35));
    items.forEach((o, i) => { const a = t * .8 + i * PI / 2; const s = pop(t, .2 + i * .15, .35); o.position.set(Math.cos(a) * 1.0, 1.25 + Math.sin(a) * .3, 2.6 + Math.sin(a) * .55); o.rotation.set(.7, a, 0); o.scale.setScalar([1.2, 1.8, 1.15, 1.2][i] * s); labs[i].position.copy(o.position).add(V(0, .3, .05)); labs[i].face(cam); labs[i].pop(s); });
    D.reset(g); g.position.set(0, 0, 2.6); D.idle(g, t, .05); pointAtViewer(g, ramp(t, .3, .35)); g.parts.head.rotation.z = .1; D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 18. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — mamak hidup semula, lampu lip-lap, Dizzo lambai
{ const st = at(3.75); K.shot({ dur: 3.75, hud: false, caption: 'Komen kat bawah. Follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = street({ lit: 1.1 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#0b1236', '#4a3a78');
  scene.add(fairyLights(-3.4, 3.4, 3.35, 2.1, 22, .3));
  const ppl = [[-2.28, 1.0, 1, { shirt: 0x2fa3b0, skin: SKIN.malay }], [-1.12, 1.0, -1, { hijab: 0xc96a7a, shirt: 0xe9d8c4, skin: SKIN.tan }], [1.12, 1.0, 1, { shirt: 0xc23b3b, skin: SKIN.chinese }], [2.28, 1.0, -1, { shirt: 0xe0b23a, skin: SKIN.indian }], [-1.78, 3.6, 1, { shirt: 0x5f6b7a, skin: SKIN.indian }], [1.98, 3.7, -1, { shirt: 0x7a4fc2, skin: SKIN.malay }]].map(([x, z, s, o], i) => customer(scene, x, z, s, o, i));
  const tt = K.tehTarik(1.5); scene.add(tt); const sm = K.steam(5); scene.add(sm);
  const sms = scene.tables.map(tb => { const s = K.steam(4); s.position.set(tb.position.x - .2, .92, tb.position.z + .1); scene.add(s); return s; });
  const fill = new THREE.PointLight(0xffc488, 3.5, 6, 1.5); fill.position.set(.8, 2.4, 5.2); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)), r = lerp(10.2, 8.9, smooth(k));
    cam.position.set(Math.sin(a) * r, lerp(1.5, 1.85, k), 2.6 + Math.cos(a) * r); cam.lookAt(0, 2.35, 1.4);
    scene.mamak.update(t); sm.update(t); sms.forEach(s => s.update(t)); ppl.forEach(p => p.pose(t, st + t));
    D.reset(g); g.position.set(-.1, 0, 2.6); g.rotation.y = .1; D.idle(g, t, .05); holdFront(g, 'L', .8); hold(g, tt, 'L'); tt.rotation.set(0, 0, 0); tt.position.y -= .12; sm.position.copy(tt.position).add(V(0, .3, 0));
    D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.1, .5))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
