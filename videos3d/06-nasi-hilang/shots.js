/* What If: Nasi hilang dari dunia — 9:16, HD Dizzo, 17 shots cut on the voice pauses; no-scroll structure (mystery tudung saji paid off on day 7) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'HARI', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', YELLOW = '#ffd84a';

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** world position of a hand (forearm end) */
function handPos(g, side = 'R') { g.updateMatrixWorld(true); return g.parts['elbow' + side].localToWorld(V(0, -.36, .03)); }
function hold(g, obj, side = 'R', face) { obj.position.copy(handPos(g, side)); if (face) obj.lookAt(face); }
/** parent an object rigidly to a forearm, in the hand */
function grip(g, obj, side = 'R', off = [0, -.37, .05]) { g.parts['elbow' + side].add(obj); obj.position.set(...off); obj.scale.divideScalar(g.scale.x); return obj; }
/** keep a gripped object upright in world space (optional yaw and tilt about world x) */
const _q = new THREE.Quaternion(), _e = new THREE.Quaternion();
function upright(obj, yaw = 0, tilt = 0) { obj.parent.updateMatrixWorld(true); obj.parent.getWorldQuaternion(_q); _e.setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')); obj.quaternion.copy(_q.invert().multiply(_e)); }
const centered = (o, dy) => { const w = new THREE.Group(); o.position.y = dy; w.add(o); return w; };
function sitPose(g, y = -.36) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.position.y = y; }
function laugh(g, t, a = 1) { g.parts.head.rotation.x -= .22 * a; g.parts.torso.rotation.x -= .05 * a + Math.sin(t * 18) * .02 * a; D.brows(g, -.6 * a); }
function holdFront(g, side = 'R', a = 1) { const p = g.parts; p['arm' + side].rotation.x = -1.05 * a; p['arm' + side].rotation.z = (side === 'R' ? .25 : -.25) * a; p['elbow' + side].rotation.x = -.9 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function armsUp(g, a = 1, t = 0, wiggle = 0) { const p = g.parts; p.armL.rotation.z = lerp(-.12, -2.6, a) + Math.sin(t * 9) * wiggle; p.armR.rotation.z = lerp(.12, 2.6, a) - Math.sin(t * 9 + 1) * wiggle; p.elbowL.rotation.z = -.3 * a; p.elbowR.rotation.z = .3 * a; }
function bellyHold(g, a = 1) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.45 * a; p.armL.rotation.z = .25 * a; p.armR.rotation.z = -.25 * a; p.elbowL.rotation.x = p.elbowR.rotation.x = -1.35 * a; }
function tableArms(g) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.55; p.elbowL.rotation.x = p.elbowR.rotation.x = -.85; p.armL.rotation.z = -.12; p.armR.rotation.z = .12; }
/** hand towards the mouth (eating), e in 0..1 — stops in front of the mouth */
function eat(g, e, side = 'R') { const p = g.parts; p['arm' + side].rotation.x = lerp(-.55, -1.05, e); p['arm' + side].rotation.z = (side === 'R' ? -1 : 1) * lerp(-.12, .3, e); p['elbow' + side].rotation.x = lerp(-.85, -1.85, e); }
function flex(g, a = 1) { const p = g.parts; p.armL.rotation.z = -1.5 * a; p.armR.rotation.z = 1.5 * a; p.elbowL.rotation.z = -1.9 * a; p.elbowR.rotation.z = 1.9 * a; D.brows(g, .6 * a); }
function sweat(g) { const drops = [[-.17, .3, .1], [.18, .26, .12], [.05, .4, .17]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.022, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); d.y0 = y; return d; }); return t => drops.forEach((d, i) => { const u = (t * .6 + i * .33) % 1; d.position.y = d.y0 - u * .2; d.material.opacity = .9 * (1 - u); }); }
function tag(scene, text, w = .9, color = '#ffd84a', bg = '#16161c') { const m = K.fitSign(text, w, w * .3, { bg, color }); m.renderOrder = 5; scene.add(m); m.face = cam => m.quaternion.copy(cam.quaternion); m.pop = k => m.scale.setScalar(Math.max(.001, k)); return m; }
const SKIN = { malay: 0xc08458, chinese: 0xf0cfae, indian: 0x8a5a3a, tan: 0xd59b72 };
/** seated customer on a given seat {x, z, rot} */
function customer(sc, seat, o, t0 = 0) {
  const p = K.personHD(o); sc.add(p); p.t0 = t0;
  p.pose = (t, mode = 'eat') => { D.reset(p); sitPose(p, -.36); p.position.x = seat.x; p.position.z = seat.z; p.rotation.y = seat.rot; D.idle(p, t + p.t0, .05); tableArms(p);
    const e = Math.max(0, Math.sin(t * 2.4 + p.t0 * 1.7)) * (p.eatMax || .85);
    if (mode === 'eat') eat(p, e, p.t0 % 2 ? 'L' : 'R');
    if (mode === 'happy') { laugh(p, t + p.t0, .4 + .4 * Math.max(0, Math.sin(t * 2 + p.t0))); eat(p, e); } };
  return p;
}
/** small toast slice held in a hand */
function toastSlice() { const g = new THREE.Group(); g.add(K.box(.17, .022, .13, 0xc98a3a, 0, 0, 0), K.box(.165, .008, .125, 0x8fae3a, 0, .015, 0), K.box(.165, .022, .125, 0xd99a4a, 0, .03, 0)); return g; }

// ---------- sets ----------
const PEOPLE = [{ shirt: 0x3f6fd0, skin: SKIN.malay }, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }, { shirt: 0xc23b3b, skin: SKIN.chinese }, { shirt: 0xe0b23a, skin: SKIN.indian }, { shirt: 0x5f6b7a, skin: SKIN.chinese }, { hijab: 0x2f4f7a, shirt: 0xd9668f, skin: SKIN.malay }, { shirt: 0x7a4fc2, skin: SKIN.malay }];
/** Morning street of open shoplots (from ep5). */
function morning({ dawn = 0, walkers = true, skip = null } = {}) {
  const sc = K.outdoor({ skyTop: dawn ? '#5a6ab8' : '#6fb2ea', skyBottom: dawn ? '#ffc47a' : '#ffe6c0', fog: dawn ? 0xf0c090 : 0xf0e2c8, fogNear: 30, fogFar: 170, grass: 0x7a776f });
  sc.add(K.road({ z: 6, along: 'x', length: 160, width: 6 }), K.box(80, .16, .35, 0xb8b2a6, 0, .08, 2.25));
  [[-6.6, 'KEDAI RUNCIT', '#2f6fd0', 0xe6d6b8, 'runcit', 0], [0, 'KEDAI KOPI', '#b5523b', 0xf0e6d2, 'kopi', 0], [6.6, 'FARMASI', '#2f8f5a', 0xd8e0e6, 'farmasi', 0], [-13.2, 'KEDAI GUNTING', '#7a4fc2', 0xe9cfc0, null, .3], [13.2, 'KEDAI TELEFON', '#3a3a48', 0xe6e0d2, 'runcit', 0]].forEach(([x, s, bg, c, kind, sh], i) => {
    if (skip !== null && Math.abs(x - skip) < 1) return;
    const o = K.shoplot({ w: 6.4, color: c, sign: s, signBg: bg, shutter: sh, upLit: 0, seed: 50 + i }); if (kind) K.stockShop(o, kind, i + 1); o.position.set(x, -.12, -7.5); sc.add(o);
    [-1.9, 1.9].forEach((dx, j) => { const pp = K.pottedPlant(.9 + j * .15, i * 3 + j, j ? 0xe8336a : null); pp.position.set(x + dx, 0, -6.05); sc.add(pp); });
  });
  // power poles in front of the shops, wires along the street
  const poles = [-16.5, -9.9, -3.3, 3.3, 9.9, 16.5].map(x => { const p = K.powerPole(7.4); p.position.set(x, 0, -4.95); p.rotation.y = PI / 2; sc.add(p); return p; });
  for (let i = 0; i < poles.length - 1; i++) [-.55, 0, .55].forEach(o => sc.add(K.wire(V(poles[i].position.x, poles[i].top, -4.95 - o), V(poles[i + 1].position.x, poles[i + 1].top, -4.95 - o), .45)));
  // parked motorbikes along the shop front (parallel to the shops)
  [[-8.2, 0x2f6fd0], [-5.2, 0xc23b3b], [4.8, 0x2a2a30], [8.4, 0x3f9a6a]].forEach(([x, c]) => { const b = K.motorbike(c, false); b.position.set(x, 0, -4.85); b.rotation.y = PI / 2 + .25; sc.add(b); });
  // bus stop, bins, trees
  const bs = K.busStop(); bs.position.set(7.6, 0, 2.45); sc.add(bs);
  [[5.4, 0x2f8f5a], [-7.4, 0xe0b23a]].forEach(([x, c]) => sc.add(K.cyl(.22, .2, .7, c, x, .35, 2.0, 16), K.cyl(.24, .24, .05, 0x2a2a30, x, .72, 2.0, 16)));
  [[-4, 2.8], [4, 2.8], [-10.5, 2.8], [10.5, 2.8]].forEach(([x, z]) => sc.add(K.tree(x, z - .4, .8, x * 3 | 0)));
  if (skip !== null) { const fl = K.flats({ floors: 9, w: 12, d: 5, lit: 0 }); fl.position.set(skip + 1, 0, -26); sc.add(fl); }
  const tw = K.twinTowers(.9); tw.position.set(-10, 0, -120); sc.add(tw);
  const kt = K.klTower(.8); kt.position.set(22, 0, -125); sc.add(kt);
  [[-30, 30, -95, 1.6], [12, 26, -100, 1.3], [40, 34, -110, 1.8], [-6, 38, -120, 1.2]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); sc.add(c); });
  const sn = K.sun(4); sn.position.set(dawn ? -30 : 30, dawn ? 6 : 40, -140); sc.add(sn);
  sc.traverse(o => { if (o.isDirectionalLight) { o.color.setHex(dawn ? 0xffc080 : 0xfff0d8); } });
  // passers-by on the walkway behind the action
  const ws = [];
  if (walkers) [[-9, 1, -3.75, 0], [3, 1, -3.75, 2], [-2, -1, -4.25, 3], [10, -1, -4.25, 5], [-14, 1, -3.75, 6]].forEach(([x0, dir, z, pi]) => { const p = K.personHD(Object.assign({}, PEOPLE[pi], { scale: .9 })); p.x0 = x0; p.dir = dir; p.z0 = z; sc.add(p); ws.push(p); });
  sc.tick = t => ws.forEach((p, i) => { D.reset(p); const x = ((p.x0 + p.dir * t * .9 + 15) % 30 + 30) % 30 - 15; p.position.set(x, 0, p.z0); p.rotation.y = p.dir > 0 ? PI / 2 : -PI / 2; p.baseY = 0; K.walk(p, t * 6.5 + i); });
  return sc;
}
const SET_SKIP = 0;
/** Kitchen at dawn: island with the rice cooker, back counter, sink, fridge, cabinets, window. */
function kitchen() {
  const sc = K.indoor({ wall: 0xe8dcc4, floor: 0xb08a5a });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = 1.0; });
  sc.add(K.box(1.8, .9, .8, 0x6b4a2f, 0, .45, -1.3), K.box(1.86, .04, .86, 0xe8e4dc, 0, .92, -1.3, { roughness: .3 }));
  const ck = K.riceCooker(1.1); ck.position.set(.25, .94, -1.25); sc.add(ck); sc.cooker = ck;
  const spoon = K.box(.04, .01, .2, 0xf2f2f2, -.15, .945, -1.1); spoon.rotation.y = .4; sc.add(spoon);
  [[-.55, 0xffffff], [-.35, 0xf2c94c]].forEach(([x, c]) => sc.add(K.cyl(.05, .04, .09, c, x, .99, -1.45, 16)));
  sc.add(K.box(2.2, .9, .6, 0x8a5a36, 1.6, .45, -3.6), K.box(2.24, .04, .64, 0xe8e4dc, 1.6, .92, -3.6, { roughness: .3 }));
  const sk = K.sink(); sk.position.set(-.5, 0, -3.55); sc.add(sk);
  const fr = K.fridge(); fr.position.set(-2.4, 0, -3.45); sc.add(fr);
  sc.add(K.box(2.5, .7, .35, 0x8a5a36, -.05, 2.35, -3.72));
  sc.add(K.cyl(.1, .12, .22, 0xc9ced4, 1.2, 1.05, -3.55, 20, { metalness: .6, roughness: .3 }), K.cyl(.08, .08, .02, 0x2a2a30, 1.2, 1.17, -3.55, 20));
  const pl = K.pottedPlant(.7, 4); pl.position.set(2.3, .94, -3.6); sc.add(pl);
  const clk = K.wallClock(7, 0, .25); clk.position.set(2.6, 3.4, -3.88); sc.add(clk);
  const sunL = new THREE.PointLight(0xffd8a0, 4, 7, 1.4); sunL.position.set(2.4, 2.3, -3.2); sc.add(sunL);
  return sc;
}
/** Dataran: big field, clock hall, tall flag, lamps, trees, city; a pedestal with the covered plate at the origin. */
function dataran({ mood = 'dawn' } = {}) {
  const night = mood === 'night', dusk = mood === 'dusk';
  const sc = K.outdoor({ skyTop: night ? '#0b1030' : dusk ? '#2b3a67' : '#4a5aa8', skyBottom: night ? '#3a2f60' : dusk ? '#ff9a4a' : '#ffc48a', fog: night ? 0x2a2a48 : dusk ? 0xd98a5a : 0xe8b88a, fogNear: 25, fogFar: 140, grass: 0x4f8f3a });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = night ? .5 : .9; if (o.isDirectionalLight) { o.color.setHex(night ? 0x8fa2ff : 0xffc080); o.intensity = night ? .6 : 1.8; } });
  sc.add(K.road({ z: -24, along: 'x', length: 200, width: 8 }));
  const hall = K.clockHall({ snow: false }); hall.position.set(0, 0, -34); sc.add(hall);
  const fl = K.flag(26); fl.position.set(12, 0, -14); fl.scale.setScalar(1.3); sc.add(fl); sc.flag = fl;
  const tw = K.twinTowers(1.0); tw.position.set(-40, 0, -140); sc.add(tw);
  const kt = K.klTower(.9); kt.position.set(45, 0, -150); sc.add(kt);
  const sky = K.skyline({ count: 50, w: 160, d: 30, z: -55, hMin: 8, hMax: 26, seed: 6 }); sky.rotation.y = PI; sc.add(sky);
  [-18, -10, 10, 18].forEach((x, i) => sc.add(K.tree(x, -18, 1.2, i + 3)));
  [[-9, -6], [9, -6], [-9, 8], [9, 8], [-16, 1], [16, 1]].forEach(([x, z]) => { const l = K.lampPost(4.2, 0xffc27a, night || dusk ? 6 : 0); l.position.set(x, 0, z); sc.add(l); });
  const ped = K.pedestal(1.0, .7); sc.add(ped); sc.ped = ped;
  const rp = K.ricePlate(1.15); rp.position.y = ped.top; sc.add(rp); sc.rice = rp;
  const ts = K.tudungSaji(.75); ts.position.y = ped.top; sc.add(ts); sc.cover = ts;
  const beam = K.lightBeam(14, 1.4); sc.add(beam); sc.beam = beam;
  const glow = new THREE.PointLight(0xffd890, 4, 6, 1.4); glow.position.set(0, 2.0, .8); sc.add(glow); sc.glow = glow;
  return sc;
}
/** Daytime mamak with neighbour shops and outdoor tables. sc.seats (x, z, rot) */
function mamakDay() {
  const sc = K.outdoor({ skyTop: '#6fb2ea', skyBottom: '#ffe6c0', fog: 0xf0e2c8, fogNear: 30, fogFar: 170, grass: 0x7a776f });
  sc.add(K.road({ z: 9, along: 'x', length: 160, width: 6 }), K.box(80, .16, .35, 0xb8b2a6, 0, .08, 5.9));
  const m = K.mamakShop({ lit: 1, shutter: 0 }); m.position.y = -.12; sc.add(m); sc.mamak = m;
  [[-7, 'KEDAI RUNCIT', '#2f6fd0', 0xe6d6b8, 'runcit'], [7, 'FARMASI', '#2f8f5a', 0xd8e0e6, 'farmasi']].forEach(([x, s, bg, c, kind], i) => { const o = K.shoplot({ w: 7, color: c, sign: s, signBg: bg, shutter: 0, seed: 70 + i }); K.stockShop(o, kind, i + 4); o.position.set(x, -.12, 0); sc.add(o); });
  const tw = K.twinTowers(.9); tw.position.set(-14, 0, -120); sc.add(tw);
  [[-30, 30, -95, 1.6], [14, 26, -100, 1.3]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); sc.add(c); });
  sc.seats = []; sc.tables = [];
  [[-1.6, 3.4], [1.6, 3.4]].forEach(([x, z], i) => { const tb = K.mamakTable(); tb.position.set(x, 0, z); sc.add(tb); sc.tables.push(tb);
    [-.74, .74].forEach(dx => { const rot = dx > 0 ? -PI / 2 : PI / 2; const ch = K.plasticChair([0xd8333a, 0x2f6fd0][i]); ch.position.set(x + dx, 0, z); ch.rotation.y = rot; sc.add(ch); sc.seats.push({ x: x + dx, z, rot, ch }); }); });
  return sc;
}
const lauk = () => { const t = K.ayamGepuk(1.2); return t; };

// 1. Bayangkan esok pagi, kau buka periuk nasi… — dapur pagi, Dizzo menguap, buka periuk
{ const st = at(4.6); K.shot({ dur: 4.6, leftLabel: 'JAM', value: '7:00 AM', status: 'LAPAR', statusColor: ORANGE, caption: 'Bayangkan esok pagi,<br>kau buka periuk nasi…', setup() {
  const scene = kitchen(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.6, 2.4], [.55, 1.55, 1.2], [.1, 1.25, -1.6]);
    scene.cooker.open(smooth(ramp(t, 3.35, .5)));
    D.reset(g); g.position.set(0, 0, -2.15); D.idle(g, t, 0); const p = g.parts;
    const yawn = ramp(t, .2, .5) * (1 - ramp(t, 2.0, .5)); armsUp(g, yawn * .85, t, 0); p.mouth.scale.set(1.1, 1 + yawn * 2.5, 1); p.head.rotation.x = -.25 * yawn;
    const reach = ramp(t, 2.7, .5); p.armR.rotation.x = lerp(p.armR.rotation.x, -.95, reach); p.armR.rotation.z = lerp(p.armR.rotation.z, .05, reach); p.elbowR.rotation.x = -.5 * reach; p.head.rotation.x += .35 * reach;
    if (t > 2.3) D.talk(g, st + t);
  } }; } }); }

// 2. kosong. — close-up periuk kosong, Dizzo terkejut
{ const st = at(2.0); K.shot({ dur: 2.0, leftLabel: 'NASI', value: '0', status: 'KOSONG!', statusColor: RED, caption: 'kosong.', setup() {
  const scene = kitchen(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g); scene.cooker.open(1);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.72, -.05], [.27, 1.68, -.28], [.22, 1.4, -1.6]);
    D.reset(g); g.position.set(.2, 0, -2.1); D.idle(g, t, 0); const p = g.parts; p.head.rotation.x = .3; p.armL.rotation.z = -.5; p.armR.rotation.z = .5; p.elbowL.rotation.z = -.6; p.elbowR.rotation.z = .6;
    D.brows(g, -.9); p.eyes.forEach(e => e.scale.setScalar(1.35)); p.mouth.scale.set(1, 2.6, 1.2);
  } }; } }); }

// 3. Bukan rumah kau je. Satu dunia. — taman perumahan, jiran pegang periuk kosong, kamera naik tinggi
{ const st = at(3.5); K.shot({ dur: 3.5, leftLabel: 'NASI', value: '0', status: 'HILANG', statusColor: RED, sub: 'SATU DUNIA', caption: lines(st, [[0, 'Bukan rumah kau je.'], [8.4, 'Bukan rumah kau je.<br>Satu dunia.']]), setup() {
  const scene = K.outdoor({ skyTop: '#6fb2ea', skyBottom: '#ffe6c0', fog: 0xf0e2c8, fogNear: 40, fogFar: 220, grass: 0x6dae4a }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  scene.add(K.road({ z: 2.2, along: 'x', length: 200, width: 5 }));
  const cols = [[0xe9dcc0, 0x3f6f8f], [0xf2e6d0, 0xb5523b], [0xdfe8e0, 0x2f8f5a], [0xf0e0c8, 0x7a4fc2], [0xe6e0d2, 0x3a3a48]];
  for (let i = -6; i <= 6; i++) { const [w, r] = cols[(i + 6) % 5]; scene.add(K.house(i * 7, -6, { wall: w, roof: r })); scene.add(K.house(i * 7, 11, { wall: cols[(i + 8) % 5][0], roof: cols[(i + 8) % 5][1], rot: PI })); }
  for (let i = -6; i <= 6; i++) { scene.add(K.tree(i * 7 + 3.5, -2.5, .7, i + 20)); }
  [[-5, 0xd9d9d9], [8.5, 0xb5523b]].forEach(([x, c]) => { const car = K.car(c); car.position.set(x, 0, -1.6); car.rotation.y = PI / 2; car.scale.setScalar(.85); scene.add(car); });
  const tw = K.twinTowers(1.1); tw.position.set(-6, 0, -130); scene.add(tw); const kt = K.klTower(.9); kt.position.set(30, 0, -140); scene.add(kt);
  const sky = K.skyline({ count: 60, w: 260, d: 40, z: -170, hMin: 10, hMax: 34, seed: 3 }); scene.add(sky);
  const nb = [[-3.2, -1.2, .5, PEOPLE[0]], [-1.8, -.2, .2, PEOPLE[1]], [1.7, -.4, -.3, PEOPLE[2]], [3.1, -1.4, -.6, PEOPLE[3]], [-4.6, .2, .9, PEOPLE[5]]].map(([x, z, r, o], i) => { const p = K.personHD(o); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.pot = K.riceCooker(.75); p.pot.open(1); scene.add(p.pot); return p; });
  const mine = K.riceCooker(.8); mine.open(1); scene.add(mine);
  return { scene, camera: cam, update(t, k) {
    const e = smooth(ramp(t, 1.7, 1.7)); cam.position.set(lerp(0, 0, e), lerp(1.6, 11, e), lerp(6.2, 17, e)); cam.lookAt(0, lerp(1.2, 2.5, e), lerp(-1, -6, e));
    nb.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); holdFront(p, 'R', .85); holdFront(p, 'L', .85); p.parts.head.rotation.y = Math.sin(t * 1.5 + i) * .5; D.brows(p, -.8); hold(p, p.pot, 'R'); p.pot.position.x -= p.rotation.y * 0; p.pot.position.y += .02; p.pot.rotation.y = p.rotation.y - PI / 2; });
    nb.forEach(p => { const a = handPos(p, 'R'), b = handPos(p, 'L'); p.pot.position.copy(a.add(b).multiplyScalar(.5)).add(V(0, .03, 0)); });
    D.reset(g); g.position.set(.1, 0, .9); D.idle(g, t, 0); holdFront(g, 'R', .85); holdFront(g, 'L', .85); D.brows(g, -.8); g.parts.eyes.forEach(e2 => e2.scale.setScalar(1.25)); const a = handPos(g, 'R'), b = handPos(g, 'L'); mine.position.copy(a.add(b).multiplyScalar(.5)).add(V(0, .03, 0)); mine.rotation.y = -PI / 2; D.talk(g, st + t);
  } }; } }); }

// 4. Dan tunggu sampai hari ketujuh… — kalendar berselak 1→7, Dizzo "shh"
{ const st = at(3.1); K.shot({ dur: 3.1, value: t => String(Math.min(7, 1 + Math.floor(Math.max(0, t - .3) * 2.6))), status: 'TUNGGU…', statusColor: YELLOW, caption: 'Dan tunggu sampai<br>hari ketujuh…', setup() {
  const scene = K.indoor({ mood: 'night' }), cam = K.camera(38), g = K.dizzoHD(); scene.add(g);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .35; if (o.isDirectionalLight) o.intensity = .3; });
  const cals = [1, 2, 3, 4, 5, 6, 7].map(d => { const c = K.calendar(d, 'HARI'); c.scale.setScalar(1.7); c.position.set(-.7, 2.2, -3.85); scene.add(c); return c; });
  const spot = new THREE.SpotLight(0xffe0b0, 18, 8, .45, .6, 1.3); spot.position.set(.6, 3.8, 2); spot.target.position.set(-.3, 1.8, -1); scene.add(spot, spot.target);
  const calL = new THREE.PointLight(0xffd8a0, 2.5, 3, 1.5); calL.position.set(-.7, 2.2, -3.0); scene.add(calL);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.85, 3.9], [.2, 1.85, 3.2], [-.2, 1.8, -.8]);
    const d = Math.min(6, Math.floor(Math.max(0, t - .3) * 2.6)); cals.forEach((c, i) => c.visible = i === d);
    D.reset(g); g.position.set(.3, 0, .2); g.rotation.y = -.25; D.idle(g, t, 0); eat(g, ramp(t, .2, .3), 'R'); g.parts.head.rotation.x = .1; D.brows(g, .3); g.parts.eyes.forEach(e => e.scale.set(1, .85, 1)); D.talk(g, st + t);
  } }; } }); }

// 5. sebab ada satu benda muncul balik, yang buat satu Malaysia jadi gila. — Dataran malam, tudung saji misteri bercahaya
{ const st = at(3.8); K.shot({ dur: 3.8, value: '?', status: 'MISTERI', statusColor: YELLOW, caption: lines(st, [[0, 'sebab ada satu benda<br>muncul balik,'], [14.2, 'yang buat satu Malaysia<br>jadi gila.']]), setup() {
  const scene = dataran({ mood: 'night' }), cam = K.camera(42);
  const q = tag(scene, '?', .7, '#ffd84a', '#16161c'); q.position.set(0, 2.45, 0);
  const sp = K.fireflies({ count: 80, w: 3, h: 3, d: 3, center: [0, 1.6, 0], size: .07, seed: 3, color: [1, .85, .45] }); scene.add(sp);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.7, 6.8], [0, 1.85, 4.4], [0, 1.4, 0]); scene.flag.update(t); sp.update(t);
    scene.beam.set(.7 + .3 * Math.sin(t * 3)); scene.glow.intensity = 3 + Math.sin(t * 5) * .8; scene.cover.rotation.y = t * .2; scene.cover.position.y = scene.ped.top + Math.abs(Math.sin(t * 9)) * .012 * ramp(t, 1.6, .3);
    q.face(cam); q.pop(pop(t, .4, .35)); q.position.y = 2.45 + Math.sin(t * 2) * .05;
  } }; } }); }

// 6. Hari pertama, orang masih rileks. — mamak pagi, orang ketawa santai
{ const st = at(2.6); K.shot({ dur: 2.6, value: '1', status: 'RILEKS', statusColor: GREEN, caption: 'Hari pertama,<br>orang masih rileks.', setup() {
  const scene = mamakDay(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const S = scene.seats; const ppl = [0, 1, 3].map((si, i) => customer(scene, S[si], PEOPLE[i], i));
  const seat = S[2], rot = seat.rot - .5; seat.ch.rotation.y = rot;
  scene.tables.forEach((tb, i) => { [-1, 1].forEach(s => { const m = K.tehTarik(.9); m.position.set(tb.position.x + s * .3, .74, tb.position.z + .15); scene.add(m); }); const pl = K.nasiLemakPlate(.8, { rice: false }); pl.position.set(tb.position.x, .74, tb.position.z - .1); scene.add(pl); });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.9, 9.6], [.2, 1.8, 8.6], [0, 1.4, 2.6]); scene.mamak.update(t);
    ppl.forEach(p => p.pose(t, 'happy'));
    D.reset(g); g.position.set(seat.x, 0, seat.z); sitPose(g, -.36); g.rotation.y = rot; D.idle(g, t, 0); tableArms(g); laugh(g, t, .7); g.parts.armL.rotation.z = -.5; g.parts.elbowL.rotation.x = -.3; D.talk(g, st + t);
  } }; } }); }

// 7. Nasi lemak tanpa nasi… sambal dengan telur je. — close-up pinggan tanpa nasi
{ const st = at(3.1); K.shot({ dur: 3.1, leftLabel: 'NASI', value: '0', status: 'SAMBAL + TELUR', statusColor: ORANGE, caption: 'Nasi lemak tanpa nasi…<br>sambal dengan telur je.', setup() {
  const scene = mamakDay(), cam = K.camera(38), g = K.dizzoHD(); scene.add(g);
  const tb = scene.tables[1], pl = K.nasiLemakPlate(1.25, { rice: false }); pl.position.set(tb.position.x, .74, tb.position.z + .05); scene.add(pl);
  const m = K.tehTarik(1); m.position.set(tb.position.x + .38, .74, tb.position.z - .1); scene.add(m);
  const sp = K.box(.03, .008, .2, 0xd4d8dc, tb.position.x - .38, .745, tb.position.z + .08, { metalness: .6 }); scene.add(sp);
  const q = tag(scene, 'NASI?', .12, '#ffffff', '#e8333a');
  return { scene, camera: cam, update(t, k) {
    const x0 = tb.position.x, z0 = tb.position.z; K.dolly(cam, k, [x0 + .15, 1.55, z0 + 1.9], [x0 + .1, 1.5, z0 + 1.6], [x0, 1.0, z0 - .4]); scene.mamak.update(t);
    q.position.set(x0 - .07, .9, z0 + .02); q.face(cam); q.pop(pop(t, .5, .3));
    D.reset(g); g.position.set(x0, 0, z0 - .85); sitPose(g, -.36); D.idle(g, t, 0); tableArms(g); g.parts.armL.rotation.z = -.55; g.parts.armR.rotation.z = .55; g.parts.elbowL.rotation.z = -.5; g.parts.elbowR.rotation.z = .5; laugh(g, t, .4); D.talk(g, st + t);
  } }; } }); }

// 8. Tapi hari ketiga… roti habis, — rak roti kosong
{ const st = at(2.6); K.shot({ dur: 2.6, value: '3', status: 'ROTI HABIS', statusColor: RED, caption: 'Tapi hari ketiga…<br>roti habis,', setup() {
  const scene = K.indoor({ wall: 0xeef0f2, floor: 0xd8d8d0 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const bs = K.breadShelf({ empty: true, w: 1.8 }); bs.position.set(0, 0, -2.6); scene.add(bs);
  [-2.0, 2.0].forEach((x, i) => { const s = K.shelfUnit({ w: 1.6, h: 1.8, seed: 40 + i, rows: 4 }); s.position.set(x, 0, -2.6); scene.add(s); });
  [-1.2, 1.2].forEach(x => scene.add(K.box(1.4, .05, .1, 0xffffff, x, 3.2, -1, { emissive: 0xffffff, emissiveIntensity: 1.5 })));
  const ppl = [[-1.25, -1.3, .5, PEOPLE[4]], [2.1, -1.4, -.6, PEOPLE[5]]].map(([x, z, r, o]) => { const p = K.personHD(o); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.bk = K.box(.4, .22, .3, 0xe8333a, 0, 0, 0); scene.add(p.bk); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.45, 1.6, 3.2], [.35, 1.6, 2.6], [.35, 1.3, -1.6]);
    ppl.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.armL.rotation.z = -.55; p.parts.head.rotation.y = (i ? 1 : -1) * .5; D.brows(p, -.8); hold(p, p.bk, 'L'); p.bk.position.y -= .15; p.bk.rotation.y = p.rotation.y; });
    D.reset(g); g.position.set(1.0, 0, -.5); g.rotation.y = -.45; D.idle(g, t, 0); const p = g.parts; armsUp(g, .55 * ramp(t, .9, .3)); p.elbowL.rotation.z = -1.9 * ramp(t, .9, .3); p.elbowR.rotation.z = 1.9 * ramp(t, .9, .3); D.brows(g, -.9); p.eyes.forEach(e => e.scale.setScalar(1.3)); D.talk(g, st + t);
  } }; } }); }

// 9. harga kentang naik sepuluh kali ganda. — gerai kentang, RM4 → RM40
{ const st = at(2.4); K.shot({ dur: 2.4, leftLabel: 'KENTANG', value: t => 'RM' + Math.round(lerp(4, 40, ramp(t, .6, 1.2))), status: '10X GANDA', statusColor: RED, sub: 'HARI 3', caption: 'harga kentang naik<br>sepuluh kali ganda.', setup() {
  const scene = morning(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const ps = K.potatoStall(); ps.position.set(-.3, 0, .4); scene.add(ps);
  const seller = K.personHD({ shirt: 0x3f9a6a, skin: SKIN.chinese }); seller.position.set(-.3, 0, -.6); scene.add(seller);
  const arrow = K.upArrow(); scene.add(arrow);
  const crowd = [[-3.3, .9], [-4.1, 1.5], [-3.6, .1], [-2.7, 1.7]].map(([x, z], i) => { const p = K.personHD(Object.assign({}, PEOPLE[(i + 1) % 7], { scale: .92 })); p.position.set(x, 0, z); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.7, 6.2], [.75, 1.65, 5.5], [.2, 1.45, .7]); scene.tick(t);
    ps.price(lerp(4, 40, ramp(t, .6, 1.2))); arrow.scale.setScalar(Math.max(.001, pop(t, .8, .3) * .6)); arrow.position.set(1.45, 1.1 + ramp(t, .8, 1.2) * .6, .4);
    D.reset(seller); D.idle(seller, t, 0); seller.parts.armR.rotation.z = .6 * ramp(t, .6, .3); seller.parts.elbowR.rotation.z = 1.2 * ramp(t, .6, .3);
    crowd.forEach((pn, i) => { D.reset(pn); pn.rotation.y = .9; K.idle(pn, t + i); D.brows(pn, -.8 * ramp(t, .8, .3)); pn.parts.eyes.forEach(e => e.scale.setScalar(1 + .3 * ramp(t, .8, .2))); });
    D.reset(g); g.position.set(1.0, 0, 1.9); g.rotation.y = -.7; D.idle(g, t, 0); D.brows(g, -.9 * ramp(t, .7, .2)); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .3 * ramp(t, .8, .2)));
    g.parts.armL.rotation.z = -.6 * ramp(t, .8, .2); g.parts.armR.rotation.z = .6 * ramp(t, .8, .2); g.parts.elbowL.rotation.z = -.8 * ramp(t, .8, .2); g.parts.elbowR.rotation.z = .8 * ramp(t, .8, .2); D.talk(g, st + t);
  } }; } }); }

// 10. Hari kelima, lagi teruk. — jalan mendung, orang jalan lesu
{ const st = at(1.85); K.shot({ dur: 1.85, value: '5', status: 'LAGI TERUK', statusColor: RED, caption: 'Hari kelima, lagi teruk.', setup() {
  const scene = morning({ walkers: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#7a8494', '#c8c4bc'); scene.fog.color.setHex(0xb8b8b4); scene.traverse(o => { if (o.isDirectionalLight) o.intensity *= .55; });
  const ws = [[-2.6, .6, 1], [2.4, -.3, -1], [-1.2, -1.6, 1], [3.4, 1.2, -1]].map(([x, z, d], i) => { const p = K.personHD(Object.assign({}, PEOPLE[i + 2], { scale: .92 })); p.x0 = x; p.z0 = z; p.dir = d; scene.add(p); return p; });
  const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.35, 7.0], [.1, 1.35, 6.4], [0, 1.3, 1.6]); sw(t);
    ws.forEach((p, i) => { D.reset(p); p.position.set(p.x0 + p.dir * t * .35, 0, p.z0); p.rotation.y = p.dir * PI / 2; p.baseY = 0; K.walk(p, t * 3.5 + i, .3); p.parts.torso.rotation.x = .3; p.parts.head.rotation.x = .35; bellyHold(p, .8); D.brows(p, -.8); });
    D.reset(g); g.position.set(0, 0, 2.0 + t * .3); g.baseY = 0; K.walk(g, t * 3.5, .3); bellyHold(g, 1); g.parts.torso.rotation.x = .15; g.parts.head.rotation.x = .02; D.brows(g, -.9); g.parts.eyes.forEach(e => e.scale.set(1, .6, 1)); D.talk(g, st + t);
  } }; } }); }

// 11. Dah makan mi tiga pinggan, perut masih rasa kosong. — Dizzo dengan 3 pinggan kosong
{ const st = at(3.15); K.shot({ dur: 3.15, leftLabel: 'MI', value: t => Math.min(3, 1 + Math.floor(t * 1.4)) + ' PINGGAN', status: 'MASIH LAPAR', statusColor: RED, sub: 'HARI 5', caption: 'Dah makan mi tiga pinggan,<br>perut masih rasa kosong.', setup() {
  const scene = mamakDay(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const tb = scene.tables[1], x0 = tb.position.x, z0 = tb.position.z;
  const plates = [0, 1, 2].map(i => { const p = K.cyl(.21, .17, .025, 0xd4d8dc, x0 + .33, .755 + i * .027, z0 + .02, 20, { metalness: .55, roughness: .3 }); scene.add(p); return p; });
  const mee = K.maggiGoreng(1.0); mee.position.set(x0 - .15, .74, z0 + .05); scene.add(mee);
  const fork = K.box(.03, .008, .2, 0xd4d8dc, x0 - .42, .745, z0 + .1, { metalness: .6 }); scene.add(fork);
  const kr = tag(scene, 'KRUUUK~', .36, '#ffffff', '#e8333a'); const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [x0 + .4, 1.6, z0 + 2.9], [x0 + .3, 1.55, z0 + 2.4], [x0, .98, z0 - .25]); scene.mamak.update(t); sw(t);
    plates.forEach((p, i) => p.visible = t > i * .7);
    kr.position.set(x0 + .2, .98 + Math.sin(t * 8) * .02, z0 - .2); kr.face(cam); kr.pop(pop(t, 2.1, .25));
    D.reset(g); g.position.set(x0, 0, z0 - .78); sitPose(g, -.36); D.idle(g, t, 0); bellyHold(g, 1); g.parts.torso.rotation.x = .15; D.brows(g, -.9); g.parts.eyes.forEach(e => e.scale.set(1, .7, 1)); g.parts.head.rotation.z = .08; D.talk(g, st + t);
  } }; } }); }

// 12. Orang tua-tua betul… tak makan nasi, tak kenyang. — rumah kampung, atuk & nenek angguk
{ const st = at(2.9); K.shot({ dur: 2.9, leftLabel: 'NASI', value: '0', status: 'TAK KENYANG', statusColor: ORANGE, caption: 'Orang tua-tua betul…<br>tak makan nasi, tak kenyang.', setup() {
  const scene = K.outdoor({ mood: 'dusk', grass: 0x6a9a3a, fogNear: 30, fogFar: 140 }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const kh = K.kampungHouse({}); kh.position.set(0, 0, -4.2); scene.add(kh);
  [[-4.5, -2, 1.1], [4.2, -3, 1.2], [-7, -7, 1.3], [6.5, -8, 1.1]].forEach(([x, z, s], i) => scene.add(K.coconutTree(x, z, s, i + 3)));
  scene.add(K.box(2.4, .1, .7, 0x8a5a32, 0, .45, -.6)); [[-1.1, -.85], [1.1, -.85], [-1.1, -.35], [1.1, -.35]].forEach(([x, z]) => scene.add(K.cyl(.05, .05, .45, 0x6b4a2f, x, .22, z, 8)));
  const atuk = K.kopiah(K.personHD({ shirt: 0x2f6f5a, pants: 0x5a4a3a, skin: SKIN.malay, hair: 0xdedede }));
  const nenek = K.personHD({ hijab: 0xf2efe6, shirt: 0x9a5a7a, skin: SKIN.malay }); [atuk, nenek].forEach(p => scene.add(p));
  const cup = K.cyl(.045, .04, .09, 0xf2efe6, .7, .55, -.6, 16); scene.add(cup);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.4, 4.8], [.3, 1.4, 4.2], [.15, 1.05, -.4]);
    [[atuk, -.55], [nenek, .35]].forEach(([p, x], i) => { D.reset(p); sitPose(p, -.12); p.position.set(x, -.12 + .0, -.62); D.idle(p, t + i, 0); p.parts.head.rotation.x = .25 * Math.max(0, Math.sin(t * 5 + i)); D.brows(p, .2); });
    atuk.parts.armR.rotation.x = -1.3; atuk.parts.elbowR.rotation.x = -.6 - Math.sin(t * 8) * .15;
    D.reset(g); g.position.set(.95, 0, .35); g.rotation.y = -.55; D.idle(g, t, 0); bellyHold(g, .8); D.brows(g, -.8); g.parts.head.rotation.x = .2 * Math.max(0, Math.sin(t * 5)); D.talk(g, st + t);
  } }; } }); }

// 13. Dan hari ketujuh… — Dataran subuh, orang ramai berkumpul, tudung saji bercahaya
{ const st = at(2.0); K.shot({ dur: 2.0, value: '7', status: '?', statusColor: YELLOW, caption: 'Dan hari ketujuh…', setup() {
  const scene = dataran({ mood: 'dawn' }), cam = K.camera(42);
  const crowd = []; for (let i = 0; i < 14; i++) { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .92 })); const r = K.rng(i + 7); const sx = i % 2 ? 1 : -1, j = Math.floor(i / 2); p.position.set(sx * (1.3 + (j % 4) * .8) + (r() - .5) * .2, 0, 2.6 + Math.floor(j / 4) * 1.0 + (r() - .5) * .3); p.rotation.y = PI + (r() - .5) * .4; scene.add(p); crowd.push(p); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.9, 8.4], [.2, 1.9, 7.6], [0, 1.45, 0]); scene.flag.update(t);
    scene.beam.set(.6 + .4 * ramp(t, .2, 1.5)); scene.glow.intensity = 3 + 3 * ramp(t, .2, 1.5);
    crowd.forEach((p, i) => { D.reset(p); K.idle(p, t + i); p.parts.head.rotation.y = 0; p.parts.head.rotation.x = -.1; });
  } }; } }); }

// 14. satu pinggan nasi putih muncul, panas berasap, kat tengah Dataran Merdeka. — tudung saji terangkat
{ const st = at(4.9); K.shot({ dur: 4.9, leftLabel: 'NASI', value: t => t > .9 ? '1 PINGGAN' : '?', status: t => t > .9 ? 'NASI MUNCUL!' : '?', statusColor: GREEN, caption: lines(st, [[0, 'satu pinggan nasi putih<br>muncul,'], [39.3, 'panas berasap,<br>kat tengah Dataran Merdeka.']]), setup() {
  const scene = dataran({ mood: 'dawn' }), cam = K.camera(42);
  const sp = K.fireflies({ count: 120, w: 3, h: 3.5, d: 3, center: [0, 1.8, 0], size: .07, seed: 8, color: [1, .9, .55] }); scene.add(sp);
  const crowd = []; for (let i = 0; i < 12; i++) { const p = K.personHD(Object.assign({}, PEOPLE[(i + 3) % 7], { scale: .92 })); const r = K.rng(i + 31); p.position.set(-4.6 + (i % 6) * 1.8 + (r() - .5) * .3, 0, -7 - Math.floor(i / 6) * 1.4); scene.add(p); crowd.push(p); }
  return { scene, camera: cam, update(t, k) {
    const tc = 1.7; if (t < tc) { const e = smooth(t / tc); cam.position.set(0, lerp(1.7, 1.75, e), lerp(5.2, 4.5, e)); cam.lookAt(0, 1.55, 0); }
    else { const e = smooth((t - tc) / (4.9 - tc)); cam.position.set(lerp(.55, .4, e), lerp(1.55, 1.5, e), lerp(1.75, 1.45, e)); cam.lookAt(0, 1.08, 0); }
    scene.flag.update(t); scene.rice.update(t); sp.update(t);
    const lift = smooth(ramp(t, .2, 1.0)); scene.cover.position.set(lift * 1.2, scene.ped.top + lift * 2.6, -lift * .8); scene.cover.rotation.set(-lift * .6, t * .6, lift * .5); scene.cover.visible = lift < .999 || t < tc;
    scene.beam.set(t < tc ? 1 : .35); scene.glow.intensity = t < tc ? 4 + 2 * lift : 2.2;
    crowd.forEach((p, i) => { D.reset(p); K.idle(p, t + i); armsUp(p, ramp(t, .9 + i * .03, .3), t + i, .2); laugh(p, t + i, .4); p.parts.eyes.forEach(e => e.scale.setScalar(1.25)); });
  } }; } }); }

// 15. Satu Malaysia lari! — orang ramai berlari ke arah pinggan
{ const st = at(2.8); K.shot({ dur: 2.8, leftLabel: 'RAKYAT', value: t => Math.round(lerp(1, 33, ramp(t, .1, 2.4))) + ' JUTA', status: 'LARI!', statusColor: RED, caption: 'Satu Malaysia lari!', setup() {
  const scene = dataran({ mood: 'dawn' }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g); scene.cover.visible = false;
  const run = []; const r = K.rng(12); for (let i = 0; i < 26; i++) { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .9 + r() * .06 })); p.x0 = -4.5 + (i % 9) * 1.1 + (r() - .5) * .3; p.z0 = 9 + Math.floor(i / 9) * 1.5 + (r() - .5) * .3; p.ph = r() * 6; scene.add(p); run.push(p); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.45, -2.0], [.25, 1.5, -2.4], [0, 1.35, 6]); scene.flag.update(t); scene.rice.update(t);
    const run1 = (p, z) => { D.reset(p); p.position.z = z; p.rotation.y = PI; p.baseY = 0; K.walk(p, t * 12 + p.ph, .95); p.parts.torso.rotation.x = .25; p.parts.elbowL.rotation.x = p.parts.elbowR.rotation.x = -1.3; laugh(p, t, .5); p.parts.mouth.scale.set(1.1, 2, 1); };
    run.forEach(p => { p.position.x = p.x0; run1(p, p.z0 - t * 2.4); });
    g.position.x = .25; run1(g, Math.max(1.5, 7.4 - t * 2.4)); D.brows(g, .5); D.talk(g, st + t);
  } }; } }); }

// 16. Kalau tinggal satu pinggan nasi je kat dunia, kau nak makan dengan lauk apa? — Dizzo pegang pinggan, lauk berpusing
{ const st = at(4.1); K.shot({ dur: 4.1, leftLabel: 'LAUK', value: '?', status: 'PILIH MANA?', statusColor: ORANGE, sub: 'KOMEN BAWAH', caption: lines(st, [[0, 'Kalau tinggal satu pinggan nasi je<br>kat dunia,'], [48.0, 'kau nak makan<br>dengan lauk apa?']]), setup() {
  const scene = dataran({ mood: 'dawn' }), cam = K.camera(48), g = K.dizzoHD(); scene.add(g); scene.cover.visible = false; scene.rice.visible = false; scene.beam.set(.5);
  const plate = K.ricePlate(.85); scene.add(plate);
  const rendang = () => { const gr = new THREE.Group(); gr.add(K.cyl(.13, .09, .06, 0xf2efe6, 0, .03, 0, 20)); for (let i = 0; i < 4; i++) { const m = K.lumpy(.05, { seg: 16, amp: .25, freq: 4, seed: i + 50, color: 0x5a2a14, vary: .25, rough: .5 }); m.position.set(Math.cos(i * 1.6) * .05, .07, Math.sin(i * 1.6) * .05); gr.add(m); } return gr; };
  const telur = () => { const gr = new THREE.Group(); const w = K.lumpy(.09, { seg: 24, amp: .1, freq: 3, seed: 61, color: 0xffffff, vary: .05, sy: .12 }); gr.add(w); const y = K.ball(.035, 0xffb21a, 0, .012, 0); y.scale.y = .5; gr.add(y); return gr; };
  const ikan = () => { const f = K.fish(0x9a5a22, .9); f.rotation.z = PI / 2; return f; };
  const ayam = () => K.ayamGepuk(1.0, 3);
  const POS = [[-.62, 1.55, 2.2], [-.32, 2.2, 2.2], [.32, 2.2, 2.2], [.62, 1.55, 2.2]];
  const L = [[ayam, 'AYAM GORENG'], [rendang, 'RENDANG'], [telur, 'TELUR MATA'], [ikan, 'IKAN GORENG']].map(([f, n]) => { const o = f(); scene.add(o); o.tg = tag(scene, n, .44); return o; });
  const crowd = []; for (let i = 0; i < 10; i++) { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .9 })); p.position.set(-4 + (i % 5) * 2 + (i > 4 ? 1 : 0), 0, -3.2 - (i > 4 ? 1.3 : 0)); scene.add(p); crowd.push(p); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.8, 6.4], [.2, 1.8, 5.9], [0, 1.6, 1.4]); scene.flag.update(t); plate.update(t);
    L.forEach((o, i) => { const s = Math.max(.001, pop(t, .3 + i * .15, .35)); const [x, y, z] = POS[i]; o.position.set(x, y + Math.sin(t * 2 + i) * .05, z); o.scale.setScalar(1.3 * s); o.rotation.y = t * .6 + i; o.tg.position.set(x, y + .3, z); o.tg.face(cam); o.tg.pop(s); });
    crowd.forEach((p, i) => { D.reset(p); K.idle(p, t + i); armsUp(p, .5 + .3 * Math.sin(t * 3 + i), t + i, .2); });
    D.reset(g); g.position.set(0, 0, 1.2); D.idle(g, t, .05); holdFront(g, 'L', .9); pointAtViewer(g, ramp(t, .3, .35)); const h = handPos(g, 'L'); plate.position.set(h.x, h.y + .06, h.z + .08); D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 17. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — Dataran senja, piknik, Dizzo lambai
{ const st = at(4.0); K.shot({ dur: 4.0, hud: false, caption: 'Komen kat bawah. Follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = dataran({ mood: 'dusk' }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g); scene.cover.visible = false; scene.beam.set(.6);
  const sit = []; const r = K.rng(77); [[-3, 2.4], [-2.2, 3.3], [-3.6, 3.6], [2.8, 2.2], [3.5, 3.2], [2.2, 3.6], [-1.4, -2.6], [1.6, -2.8], [-4.4, -1.5], [4.6, -1.2]].forEach(([x, z], i) => { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .9 })); p.position.set(x, 0, z); p.rotation.y = Math.atan2(-x, -z); scene.add(p); sit.push(p); });
  [[-3, 3.1, 0xd8333a], [2.9, 2.9, 0x2f6fd0]].forEach(([x, z, c]) => { const m = K.box(1.4, .01, 1.1, c, x, .006, z); scene.add(m); });
  const birds = [0, 1, 2].map(i => { const b = K.bird(0x2a2a30, 1.3); scene.add(b); return b; });
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.3, .2, smooth(k)), rr = lerp(8.6, 7.6, smooth(k)); cam.position.set(Math.sin(a) * rr, lerp(1.6, 2.0, k), 1.2 + Math.cos(a) * rr); cam.lookAt(0, 1.7, 0);
    scene.flag.update(t); scene.rice.update(t);
    sit.forEach((p, i) => { D.reset(p); p.parts.legL.rotation.x = p.parts.legR.rotation.x = -1.5; p.position.y = -.46; D.idle(p, t + i, 0); laugh(p, t + i, .3 + .3 * Math.max(0, Math.sin(t * 2 + i))); p.parts.armL.rotation.z = -.2; p.parts.armR.rotation.z = .2; });
    birds.forEach((b, i) => { b.position.set(-6 + t * 1.6 + i * .8, 6 + i * .4, -4 - i); b.rotation.y = PI / 2; b.flap(t * 1.3 + i); });
    D.reset(g); g.position.set(.9, 0, 1.3); g.rotation.y = -.15; D.idle(g, t, .05); D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.4, .5))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
