/* What If: setiap manusia mesti sarapan ayam gepuk Set D — 9:16, HD Dizzo, 15 shots cut on the voice pauses */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'LEVEL PEDAS', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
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
/** Bright morning street: open stocked shoplots, power poles and wires, parked bikes, plants, bus stop, clouds, passers-by. */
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
/** Warung ayam gepuk with customer tables in front. sc.seats = [{x, z, rot}] (8 seats) */
function warungSet({ dawn = 0, tables = true } = {}) {
  const sc = morning({ dawn, skip: 0 });
  const w = K.warung({ w: 5.2 }); w.position.set(0, 0, -.6); sc.add(w); sc.warung = w;
  sc.tables = []; sc.seats = []; sc.chairs = [];
  if (tables) [[-1.5, 1.4], [1.5, 1.4], [-1.5, 3.4], [1.5, 3.4]].forEach(([x, z], i) => {
    const tb = K.mamakTable(); tb.position.set(x, 0, z); sc.add(tb); sc.tables.push(tb);
    [-.74, .74].forEach(dx => { const rot = dx > 0 ? -PI / 2 : PI / 2; const ch = K.plasticChair([0xd8333a, 0x2f6fd0, 0x3f9a6a, 0xffc23a][i]); ch.position.set(x + dx, 0, z); ch.rotation.y = rot; sc.add(ch); sc.chairs.push(ch); sc.seats.push({ x: x + dx, z, rot }); });
    [-1, 1].forEach(s => { const st = K.ayamGepukSet(.8, { drink: false }); st.position.set(x + s * .27, .74, z); st.rotation.y = s * PI / 2 - PI; sc.add(st); });
    const jug = K.cyl(.05, .05, .02, 0xbfc4ca, x, .75, z + .28, 16, { metalness: .5 }); sc.add(jug); sc.add(K.cyl(.035, .035, .12, 0xc0392b, x - .05, .81, z + .28, 12), K.cyl(.035, .035, .12, 0xf2c94c, x + .05, .81, z + .28, 12));
  });
  return sc;
}
/** Seated seller pounding a lesung: solves the arm so the pestle meets the chicken at the bottom of every stroke. */
function pounder(person, ls, s) {
  const p = person.parts, gripLen = .25 * s, topY = ls.position.y + .27 * ls.scale.x;
  const pose = (a) => { p.armR.rotation.x = a; p.armR.rotation.z = -.15; p.elbowR.rotation.x = -.75; };
  let best = 0, err = 1e9; for (let a = -.2; a > -2.2; a -= .01) { pose(a); const h = handPos(person, 'R'); const e = Math.abs(h.y - gripLen - topY); if (e < err) { err = e; best = a; } }
  pose(best); let h0 = handPos(person, 'R'); person.position.z = Math.max(-2.84, person.position.z + clamp(-2.2 - h0.z, -.25, .2)); h0 = handPos(person, 'R'); ls.position.x = h0.x; ls.position.z = h0.z;
  return (t) => { const hit = Math.abs(Math.sin(t * 6)); pose(best - (1 - hit) * .38); const h = handPos(person, 'R'); ls.pestle.position.set(h.x, Math.max(topY, h.y - gripLen), h.z); ls.pestle.rotation.set(0, 0, 0); ls.chicken.scale.y = ls.chicken.userData.sy * (hit > .93 ? .72 : 1); };
}
function livingRoom() {
  const sc = K.indoor({ wall: 0xd9cdb8, floor: 0x8a5a36 });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .8; });
  sc.add(K.cyl(1.6, 1.6, .015, 0xb5523b, 0, .008, .2, 40)); sc.add(K.cyl(1.35, 1.35, .017, 0xe0b080, 0, .009, .2, 40));
  [[-.2, 'KELUARGA'], [1.2, '']].forEach(([x, t], i) => { const f = K.box(.7, .5, .04, 0x5a3a22, x, 2.5, -3.88); sc.add(f); sc.add(K.box(.6, .4, .01, [0x7fb2d8, 0xd8a070][i], x, 2.5, -3.85)); });
  return sc;
}

// 1. Bayangkan, esok ada undang-undang baru. — ruang tamu, berita TV
{ const st = at(2.78); K.shot({ dur: 2.78, leftLabel: 'BERITA', value: 'TERKINI', status: 'UNDANG-UNDANG BARU', statusColor: RED, caption: 'Bayangkan, esok ada<br>undang-undang baru.', setup() {
  const scene = livingRoom(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const sofa = K.sofa(0x4d5f7a); sofa.position.set(0, 0, -.9); scene.add(sofa);
  [[-.75, 0xffd84a], [.8, 0xe8333a]].forEach(([x, c]) => { const cu = K.box(.4, .36, .14, c, x, .72, -1.18); cu.rotation.x = -.2; scene.add(cu); });
  const tv = K.newsTV('SARAPAN AYAM GEPUK WAJIB!', 'BERITA TERKINI', 1.5); tv.position.set(-.95, 1.2, .55); tv.rotation.y = .75; scene.add(tv);
  const stand = K.box(1.2, .6, .45, 0x6b4a2f, -.95, .3, .55); stand.rotation.y = .75; scene.add(stand);
  const ct = K.table({ w: 1.0, d: .55, h: .42, color: 0x6b4a2f }); ct.position.set(.35, 0, .35); scene.add(ct);
  const mug = K.mug ? K.mug(0xffffff) : K.cyl(.05, .045, .1, 0xffffff, 0, .05, 0, 16); mug.position.set(.15, .42, .3); scene.add(mug);
  const paper = K.box(.32, .01, .24, 0xf2efe6, .5, .425, .38); paper.rotation.y = .3; scene.add(paper);
  const remote = K.box(.05, .02, .16, 0x2a2a30, .7, .43, .25); remote.rotation.y = -.4; scene.add(remote);
  const lamp = K.cyl(.2, .28, .45, 0xffe2b0, 1.5, 1.45, -1.5, 24, { emissive: 0xffc070, emissiveIntensity: .8 }); scene.add(lamp, K.cyl(.03, .03, 1.2, 0x2a2a30, 1.5, .6, -1.5, 8), K.cyl(.2, .2, .03, 0x2a2a30, 1.5, .015, -1.5, 16));
  const fan = K.standFan(); fan.position.set(-1.6, 0, -1.7); scene.add(fan);
  const pl = K.pottedPlant(1.4, 7); pl.position.set(1.9, 0, -2.6); scene.add(pl);
  const tvL = new THREE.PointLight(0x8fb4ff, 4, 5, 1.5); tvL.position.set(-.8, 1.3, 1.0); scene.add(tvL);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.5, 1.5, 3.9], [1.25, 1.45, 3.3], [-.35, 1.15, -.25]); fan.update(t);
    D.reset(g); g.position.set(0, 0, -.75); sitPose(g, -.3); D.idle(g, t, 0); g.parts.torso.rotation.x = .12 * ramp(t, 1.2, .4); D.brows(g, -.6 * ramp(t, 1.2, .3)); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .2 * ramp(t, 1.3, .3)));
    g.parts.armL.rotation.z = -.3; g.parts.armR.rotation.z = .3; g.parts.head.rotation.y = -.55 + .45 * ramp(t, 1.9, .4); D.talk(g, st + t);
  } }; } }); }

// 2. Setiap manusia wajib sarapan ayam gepuk Set D! — jalan pagi, set gergasi muncul (terapung), orang ramai bersorak
{ const st = at(4.27); K.shot({ dur: 4.27, leftLabel: 'SARAPAN', value: t => st + t < 6.1 ? '?' : 'SET D', status: 'WAJIB', statusColor: RED, sub: 'SEMUA MANUSIA', caption: lines(st, [[0, 'Setiap manusia wajib'], [5.0, 'Setiap manusia wajib sarapan<br>ayam gepuk Set D!']]), setup() {
  const scene = morning(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const big = K.ayamGepukSet(3.4); scene.add(big);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1.25, 48), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -PI / 2; ring.position.set(-.2, .03, -.4); scene.add(ring);
  const glow = new THREE.PointLight(0xffd8a0, 5, 5, 1.4); glow.position.set(-.2, 1.2, .8); scene.add(glow);
  const ban = K.fitSign('WAJIB: AYAM GEPUK SET D', 3.4, .6, { bg: '#c8241a', color: '#ffe14a' }); ban.position.set(0, 3.55, -1.2); scene.add(ban);
  [-1.75, 1.75].forEach(x => scene.add(K.cyl(.05, .05, 3.6, 0xbfc4ca, x, 1.8, -1.2, 8)));
  const spots = [[-3.6, .4], [-2.8, 1.15], [-4.3, 1.4], [-3.3, -.45], [-2.25, .15], [2.35, .2], [3.15, .95], [2.7, -.6], [3.7, -.05]];
  const crowd = spots.map(([x, z], i) => { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .92 })); p.position.set(x, 0, z); scene.add(p); return p; });
  const confetti = []; for (let i = 0; i < 46; i++) { const c = K.box(.05, .05, .005, [0xffd84a, 0xe8333a, 0x3fa0d8, 0x7fbf4a, 0xff7a1a][i % 5], 0, 0, 0); scene.add(c); confetti.push(c); }
  const r = K.rng(4); confetti.forEach(c => c.o = [r() * 5 - 2.5, r() * 3, r() * 2 - .5, r() * 6]);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.8, 9.4], [0, 2.0, 8.2], [0, 1.5, 0]); big.update(t); scene.tick(t);
    const tp = 6.1 - st, s = pop(t, tp - .25, .45); big.scale.setScalar(3.4 * s); big.position.set(-.2, 1.25 + Math.sin(t * 2) * .05, -.4); big.rotation.set(.5, Math.sin(t * .8) * .08, 0); big.visible = s > .01;
    ring.scale.setScalar(Math.max(.001, s)); glow.intensity = 5 * s; ban.scale.setScalar(Math.max(.001, pop(t, tp, .35)));
    crowd.forEach((pn, i) => { D.reset(pn); pn.rotation.y = (pn.position.x < 0 ? .9 : -.9) + (i % 3 - 1) * .2; K.idle(pn, t + i); if (t > tp) armsUp(pn, ramp(t, tp + i * .03, .25), t + i, .25); pn.position.y = t > tp ? Math.abs(Math.sin(t * 8 + i)) * .1 : 0; });
    confetti.forEach(c => { const [x, y0, z, ph] = c.o; const u = ((t - tp) * .5 + y0 / 3) % 1; c.visible = t > tp; c.position.set(x + Math.sin(t * 2 + ph) * .2, 4 - u * 4, z + 1); c.rotation.set(t * 3 + ph, t * 2, ph); });
    D.reset(g); g.position.set(1.35, 0, 2.3); g.rotation.y = -.45; D.idle(g, t, .05); if (t > tp) armsUp(g, ramp(t, tp, .3), t, .2); else pointAtViewer(g, ramp(t, .2, .3)); laugh(g, t, ramp(t, tp, .3) * .6); D.talk(g, st + t);
  } }; } }); }

// 3. Hari pertama, semua orang happy gila. — warung penuh
{ const st = at(3.83); K.shot({ dur: 3.83, leftLabel: 'RAKYAT MAKAN', value: t => Math.round(lerp(3, 34, ramp(t, .2, 2.5))) + ' JUTA', status: 'HAPPY GILA', statusColor: GREEN, sub: 'HARI 1', caption: 'Hari pertama,<br>semua orang happy gila.', setup() {
  const scene = warungSet(), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  const S = scene.seats; // 0,1: table(-1.5,1.4)  2,3: (1.5,1.4)  4,5: (-1.5,3.4)  6,7: (1.5,3.4)
  const ppl = [0, 1, 3, 4, 5, 7].map((si, i) => customer(scene, S[si], PEOPLE[i], i));
  const seat = S[2], rot = seat.rot - .55; scene.chairs[2].rotation.y = rot;
  const cook = K.personHD({ shirt: 0xffffff, skin: SKIN.malay }); scene.add(cook); cook.position.set(.6, 0, -2.8); cook.parts.torso.add(K.box(.36, .5, .02, 0xff7a1a, 0, .2, .2));
  const ls = scene.warung.lesung; let pd = null;
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 2.4, 9.6], [.2, 2.2, 8.4], [0, 1.4, 1.2]); scene.warung.update(t); scene.tick(t);
    ppl.forEach(p => p.pose(t, 'happy'));
    D.reset(cook); D.idle(cook, t, 0); cook.parts.head.rotation.x = .3;
    if (!pd) { ls.chicken.userData.sy = ls.chicken.scale.y; ls.pestle.parent.remove(ls.pestle); scene.add(ls.pestle); ls.pestle.scale.setScalar(1); const lw = ls.getWorldPosition(V(0, 0, 0)); ls.parent.remove(ls); scene.add(ls); ls.position.copy(lw); pd = pounder(cook, ls, 1); }
    pd(t);
    D.reset(g); g.position.set(seat.x, 0, seat.z); sitPose(g, -.36); g.rotation.y = rot; D.idle(g, t, 0); tableArms(g); armsUp(g, ramp(t, .4, .3) * .9, t, .15); laugh(g, t, .8); D.talk(g, st + t);
  } }; } }); }

// 4. Pukul tujuh pagi, nasi panas, ayam rangup, sambal berapi. — close-up set di meja
{ const st = at(4.92); K.shot({ dur: 4.92, value: t => String(st + t < 14.2 ? 1 : Math.min(10, 1 + Math.round(9 * ramp(t, 14.2 - st, .5)))), status: t => st + t < 14.2 ? 'SEDAP' : 'BERAPI!', statusColor: ORANGE, sub: 'PUKUL 7 PAGI', caption: lines(st, [[0, 'Pukul tujuh pagi,'], [12.0, 'nasi panas, ayam rangup,<br>sambal berapi.']]), setup() {
  const scene = warungSet({ tables: false }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const tb = K.mamakTable(); tb.position.set(0, 0, 1.0); scene.add(tb);
  const ch = K.plasticChair(0xd8333a); ch.position.set(0, 0, .3); scene.add(ch);
  const SC = 1.1, set = K.ayamGepukSet(SC); set.position.set(-.02, .74, 1.03); scene.add(set);
  const tis = K.box(.14, .08, .1, 0xffffff, .42, .78, .72); scene.add(tis);
  const fl = K.flames(22, { w: .08, h: .36 }); scene.add(fl);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.6, 4.3], [.2, 1.55, 3.7], [0, 1.12, 1.0]); set.update(t); scene.warung.update(t); scene.tick(t);
    const tr = 12.06 - st, tc = 13.14 - st, ts = 14.2 - st, P = set.parts;
    P.rice.scale.setScalar(Math.max(.001, pop(t, tr, .3))); P.steam.visible = t > tr; P.chicken.scale.setScalar(.78 * Math.max(.001, pop(t, tc, .3))); P.sambal.scale.setScalar(.95 * Math.max(.001, pop(t, ts, .3))); P.extras.scale.setScalar(Math.max(.001, pop(t, .2, .3))); if (P.drink) P.drink.scale.setScalar(Math.max(.001, pop(t, .3, .3)));
    fl.position.copy(P.sambal.position).multiplyScalar(SC).add(set.position); fl.update(t, ramp(t, ts + .1, .3));
    D.reset(g); g.position.set(0, 0, .3); sitPose(g, -.36); D.idle(g, t, 0); g.parts.armL.rotation.x = g.parts.armR.rotation.x = -.3; g.parts.elbowL.rotation.x = g.parts.elbowR.rotation.x = -.6; g.parts.head.rotation.x = .2 - .3 * ramp(t, ts, .2);
    D.brows(g, t < ts ? -.4 : .2); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .25 * ramp(t, ts, .2))); D.talk(g, st + t);
  } }; } }); }

// 5. Tapi pukul lapan… jalan raya sunyi. — jalan kosong
{ const st = at(3.62); K.shot({ dur: 3.62, leftLabel: 'KERETA', value: '0', status: 'SUNYI', statusColor: YELLOW, sub: 'PUKUL 8 PAGI', caption: 'Tapi pukul lapan…<br>jalan raya sunyi.', setup() {
  const scene = morning({ walkers: false }), cam = K.camera(46);
  const tw2 = K.twinTowers(1.1); tw2.position.set(120, 0, 2); tw2.rotation.y = PI / 2; scene.add(tw2);
  const tl = K.trafficLight(); tl.position.set(2.4, 0, 6.6); tl.rotation.y = PI / 2; scene.add(tl); tl.set(1);
  const bag = K.box(.2, .25, .02, 0xf2f2f2, 0, .3, 6, { transparent: true, opacity: .8 }); scene.add(bag);
  const leaves = []; for (let i = 0; i < 10; i++) { const l = K.box(.06, .005, .04, [0xb8862e, 0x8a6a2a, 0x6a8a3a][i % 3], 0, 0, 0); scene.add(l); leaves.push(l); }
  const birds = [0, 1, 2].map(i => { const b = K.bird(0x2a2a30, 1.4); scene.add(b); return b; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-15, 1.5, 6.6], [-12.5, 1.6, 6.4], [6, 1.9, 4.6]);
    bag.position.set(-6 + t * 1.3, .2 + Math.abs(Math.sin(t * 3)) * .5, 6 + Math.sin(t) * .4); bag.rotation.set(t * 2, t * 3, t);
    leaves.forEach((l, i) => { l.position.set(-9 + i * 1.1 + t * .8, .02 + Math.abs(Math.sin(t * 2 + i)) * .12, 4.5 + (i % 4) * .9); l.rotation.y = t + i; });
    birds.forEach((b, i) => { b.position.set(-8 + t * 2 + i * .6, 4.2 + i * .3 + Math.sin(t * 2 + i) * .1, 3 - i); b.rotation.y = PI / 2; b.flap(t * 1.3 + i); });
  } }; } }); }

// 6. Sebab semua orang… beratur kat tandas. — barisan panjang
{ const st = at(4.58); K.shot({ dur: 4.58, leftLabel: 'BARISAN', value: t => Math.round(lerp(40, 380, ramp(t, .2, 3.5))) + ' ORANG', status: 'KECEMASAN!', statusColor: RED, caption: lines(st, [[0, 'Sebab semua orang…'], [20.35, 'Sebab semua orang…<br>beratur kat tandas.']]), setup() {
  const scene = morning({ skip: 0 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const tb = K.toiletBlock(); tb.position.set(-2.6, 0, 0); scene.add(tb);
  const auntie = K.personHD({ hijab: 0x8a5a9a, shirt: 0xd8a0b0, skin: SKIN.malay }); auntie.position.set(-2.6, 0, .3); scene.add(auntie);
  const q = [];
  for (let i = 0; i < 13; i++) { const p = K.personHD({ shirt: [0x3f6fd0, 0xc23b3b, 0x3f9a6a, 0x7a4fc2, 0xe0b23a, 0x2fa3b0][i % 6], skin: [SKIN.malay, SKIN.chinese, SKIN.indian, SKIN.tan][i % 4], hijab: i % 5 === 2 ? 0xc96a7a : null, hair: 0x16110d }); scene.add(p); q.push(p); }
  const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    { const e = smooth(k); cam.position.set(lerp(-1.4, .6, e), 1.7, 6.6); cam.lookAt(lerp(-2.0, .2, e), 1.4, .9); } sw(t); scene.tick(t);
    D.reset(auntie); D.idle(auntie, t, 0); auntie.parts.armR.rotation.x = auntie.parts.armL.rotation.x = -.5; auntie.parts.elbowR.rotation.x = auntie.parts.elbowL.rotation.x = -.6; auntie.parts.head.rotation.y = .4;
    q.forEach((p, i) => { D.reset(p); const x = -1.25 + i * .8 + (i > 2 ? .8 : 0), z = 1.0 + (i % 2) * .16; p.position.set(x + Math.sin(t * 9 + i) * .03, 0, z); p.rotation.y = -PI / 2 + .6; p.parts.head.rotation.y = .3; D.idle(p, t + i, 0); bellyHold(p, 1); p.parts.legL.rotation.x = Math.sin(t * 10 + i) * .15; p.parts.legR.rotation.x = -Math.sin(t * 10 + i) * .15; D.brows(p, -.8); });
    D.reset(g); g.position.set(.75, 0, 1.5); g.rotation.y = -.6 + Math.sin(t * 2) * .2; D.idle(g, t, 0); bellyHold(g, 1); g.parts.legL.rotation.x = Math.sin(t * 11) * .2; g.parts.legR.rotation.x = -Math.sin(t * 11) * .2; D.brows(g, -.9); laugh(g, t, ramp(t, 2.6, .3) * .4); D.talk(g, st + t);
  } }; } }); }

// 7. Hari ketiga, harga ayam naik mendadak. — gerai ayam, harga naik
{ const st = at(3.55); K.shot({ dur: 3.55, leftLabel: 'HARGA AYAM', value: t => 'RM' + Math.round(lerp(10, 38, ramp(t, 1.9, 1.2))), status: 'NAIK MENDADAK', statusColor: RED, sub: 'HARI 3', caption: 'Hari ketiga,<br>harga ayam naik mendadak.', setup() {
  const scene = morning(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const cs = K.chickenStall(); cs.position.set(-.3, 0, .4); scene.add(cs);
  const seller = K.personHD({ shirt: 0xffffff, skin: SKIN.indian }); seller.position.set(-.3, 0, -.55); scene.add(seller); seller.parts.torso.add(K.box(.36, .5, .02, 0x2f8f5a, 0, .2, .2));
  const arrow = K.upArrow(); scene.add(arrow);
  const spots = [[-3.3, .9], [-4.1, 1.5], [-3.6, .1], [-2.7, 1.6]];
  const crowd = spots.map(([x, z], i) => { const p = K.personHD(Object.assign({}, PEOPLE[(i + 2) % 7], { scale: .92 })); p.position.set(x, 0, z); scene.add(p); return p; });
  const crates = [0, 1].map(i => { const c = K.box(.5, .3, .4, 0x2f6fd0, -2.0 + i * .02, .15 + i * .3, -.3); scene.add(c); return c; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.7, 6.4], [.7, 1.65, 5.6], [.2, 1.45, .7]); scene.tick(t);
    const n = lerp(10, 38, ramp(t, 1.9, 1.2)); cs.price(n); arrow.scale.setScalar(Math.max(.001, pop(t, 2.0, .35) * .6)); arrow.position.set(1.45, 1.2 + ramp(t, 2.0, 1.2) * .6, .4);
    D.reset(seller); D.idle(seller, t, 0); seller.parts.armR.rotation.z = .6 * ramp(t, 1.9, .3); seller.parts.elbowR.rotation.z = 1.2 * ramp(t, 1.9, .3);
    crowd.forEach((pn, i) => { D.reset(pn); pn.rotation.y = .9; K.idle(pn, t + i); D.brows(pn, -.8 * ramp(t, 2.0, .3)); pn.parts.eyes.forEach(e => e.scale.setScalar(1 + .25 * ramp(t, 2.0, .2))); });
    D.reset(g); g.position.set(1.0, 0, 1.9); g.rotation.y = -.7; D.idle(g, t, 0); D.brows(g, -.9 * ramp(t, 1.95, .2)); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .3 * ramp(t, 2.0, .2)));
    g.parts.armL.rotation.z = -.6 * ramp(t, 2.0, .2); g.parts.armR.rotation.z = .6 * ramp(t, 2.0, .2); g.parts.elbowL.rotation.z = -.8 * ramp(t, 2.0, .2); g.parts.elbowR.rotation.z = .8 * ramp(t, 2.0, .2); D.talk(g, st + t);
  } }; } }); }

// 8. Peniaga gepuk ayam dari subuh, tangan pun dah lenguh. — warung waktu subuh, lesung di kaunter
{ const st = at(3.05); K.shot({ dur: 3.05, leftLabel: 'GEPUK', value: t => Math.round(lerp(980, 1360, t / 3)).toLocaleString('en-US') + 'x', status: 'TANGAN LENGUH', statusColor: ORANGE, sub: 'SUBUH', caption: 'Peniaga gepuk ayam dari subuh,<br>tangan pun dah lenguh.', setup() {
  const scene = warungSet({ dawn: 1, tables: false }), cam = K.camera(42);
  scene.warung.lesung.visible = false; scene.warung.lesung.pestle.visible = false;
  const ls = K.lesung(1.0); ls.position.set(.1, 1.03, -2.25); scene.add(ls); scene.add(ls.pestle); ls.chicken.userData.sy = ls.chicken.scale.y;
  const seller = K.personHD({ shirt: 0xffffff, skin: SKIN.malay, pants: 0x3a3a42 }); seller.parts.torso.add(K.box(.36, .5, .02, 0xff7a1a, 0, .2, .2)); seller.position.set(.2, 0, -2.8); scene.add(seller);
  const sw = sweat(seller);
  const warm = new THREE.PointLight(0xffb070, 3, 5, 1.5); warm.position.set(.6, 2.2, -.8); scene.add(warm);
  let pd = null;
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.1, 1.8, .1], [1.85, 1.76, -.25], [.15, 1.45, -2.45]); sw(t); scene.tick(t);
    D.reset(seller); D.idle(seller, t, 0); const p = seller.parts;
    p.armL.rotation.x = -.55; p.armL.rotation.z = -.05; p.elbowL.rotation.x = -.9; p.head.rotation.x = .3; D.brows(seller, -.9); p.mouth.scale.set(1.2, .6, 1);
    if (!pd) pd = pounder(seller, ls, 1.0); pd(t);
  } }; } }); }

// 9. Susu dan air sejuk habis satu Malaysia. — dalam kedai 24 jam, peti susu kosong
{ const st = at(3.3); K.shot({ dur: 3.3, leftLabel: 'SUSU', value: t => Math.round(100 * (1 - ramp(t, .3, 2.4))) + '%', status: 'HABIS', statusColor: RED, sub: 'SATU MALAYSIA', caption: 'Susu dan air sejuk<br>habis satu Malaysia.', setup() {
  const scene = K.outdoor({ skyTop: '#6fb2ea', skyBottom: '#ffe6c0', grass: 0x7a776f }), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  const cb = K.conbini({ milkEmpty: true, aisle: false }); cb.position.set(0, -.12, 0); scene.add(cb);
  scene.add(K.box(5.6, .02, 7.6, 0xe8ecef, 0, .01, -2.2, { roughness: .2 }));
  const ppl = [[1.05, -4.25, -.35, { hijab: 0x6a8f6a, shirt: 0xd9668f, skin: SKIN.tan }], [-1.25, -4.4, .4, { shirt: 0xc23b3b, skin: SKIN.chinese }]].map(([x, z, r, o], i) => { const p = K.personHD(o); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.milk = grip(p, centered(K.milkCarton(1.2, ['#e8333a', '#3f9a6a'][i]), -.12), 'R', [0, -.35, .1]); return p; });
  const mk = grip(g, centered(K.milkCarton(1.3), -.13), 'R', [0, -.35, .11]);
  const sw = sweat(g); const basket = K.box(.4, .22, .3, 0xe8333a, 0, 0, 0); scene.add(basket);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.15, 1.65, -.3], [.1, 1.65, -.9], [.1, 1.75, -4.6]); sw(t);
    if (cb.habis) cb.habis.scale.setScalar(Math.max(.001, pop(t, 1.2, .35)));
    ppl.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); const d = Math.max(0, Math.sin(t * 2 + i * 1.3)); p.parts.armR.rotation.x = -.9 - d * .45; p.parts.armR.rotation.z = (i ? .15 : -.1); p.parts.elbowR.rotation.x = -1.1 - d * .4; p.parts.head.rotation.x = -.3 * d; upright(p.milk, 0, -.5 * d); });
    D.reset(g); g.position.set(-.22, 0, -3.35); D.idle(g, t, 0); const p = g.parts; p.armR.rotation.x = -.95; p.armR.rotation.z = .1; p.elbowR.rotation.x = -.9; p.armL.rotation.z = -.6 - .25 * ramp(t, 1.2, .3); p.elbowL.rotation.z = -.4 * ramp(t, 1.2, .3); D.brows(g, -.7); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .25 * ramp(t, 1.2, .2))); D.talk(g, st + t);
    upright(mk, .25); hold(g, basket, 'L'); basket.position.y -= .15; basket.rotation.set(0, g.rotation.y, 0);
  } }; } }); }

// 10. Tapi tunggu… hari ketujuh, ada benda pelik jadi. — kalendar HARI 7, suspens
{ const st = at(5.1); K.shot({ dur: 5.1, leftLabel: 'HARI', value: '7', status: 'PELIK…', statusColor: YELLOW, caption: lines(st, [[0, 'Tapi tunggu…'], [35.8, 'hari ketujuh,<br>ada benda pelik jadi.']]), setup() {
  const scene = K.indoor({ mood: 'night' }), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .3; if (o.isDirectionalLight) o.intensity = .25; });
  const cal = K.calendar(7, 'HARI'); cal.scale.setScalar(1.6); cal.position.set(-.9, 2.25, -3.85); scene.add(cal);
  const clock = K.wallClock(7, 0, .3); clock.position.set(.9, 2.6, -3.88); scene.add(clock);
  const shelf = K.box(1.2, .05, .3, 0x6b4a2f, 1.0, 1.6, -3.75); scene.add(shelf); [0, 1, 2].forEach(i => scene.add(K.box(.08, .26, .2, [0xc23b3b, 0x3f6fd0, 0xe0b23a][i], .6 + i * .12, 1.76, -3.75)));
  const sauce = K.chili(1.2); sauce.position.set(1.3, 1.69, -3.72); sauce.rotation.z = PI / 2; scene.add(sauce);
  const spot = new THREE.SpotLight(0xffe0b0, 16, 7, .5, .6, 1.3); spot.position.set(.8, 3.6, 2); spot.target.position.set(0, 1.6, 0); scene.add(spot, spot.target);
  const calL = new THREE.PointLight(0xffd8a0, 2, 3, 1.5); calL.position.set(-.9, 2.2, -3.0); scene.add(calL);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.9, 4.2], [.3, 1.9, 3.2], [-.15, 1.85, -.5]);
    D.reset(g); g.position.set(.25, 0, 0); g.rotation.y = lerp(-.6, .1, ramp(t, 1.6, .5)); D.idle(g, t, .05); const p = g.parts;
    const up = ramp(t, .1, .3) * (1 - ramp(t, 1.5, .3)); p.armR.rotation.z = 2.2 * up + .12; p.armR.rotation.x = -.4 * up; p.elbowR.rotation.z = 1.3 * up;
    p.head.rotation.y = .5 * (1 - ramp(t, 1.6, .5)); D.brows(g, .3 + .3 * ramp(t, 2.5, .4)); p.torso.rotation.x = .1 * ramp(t, 3, .5); D.talk(g, st + t);
  } }; } }); }

// 11. Semua orang dah tak rasa pedas. — makan cili mentah, muka selamba
{ const st = at(2.8); K.shot({ dur: 2.8, value: '0', status: 'TAK RASA PEDAS', statusColor: YELLOW, sub: 'HARI 7', caption: 'Semua orang dah tak rasa pedas.', setup() {
  const scene = warungSet(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g); scene.warung.banner.visible = false;
  const S = scene.seats;
  const ppl = [0, 1, 4, 2].map((si, i) => customer(scene, S[si], PEOPLE[i], i));
  const upChili = s => centered(K.chili(s), .13 * s);
  const cps = [0, 2].map(i => { const c = grip(ppl[i], upChili(1.1), ppl[i].t0 % 2 ? 'L' : 'R', [0, -.38, .04]); ppl[i].eatMax = .55; ppl[i].chili = c; return ppl[i]; });
  const seat = S[3]; const rot = seat.rot + .9; scene.chairs[3].rotation.y = rot;
  const ch = grip(g, upChili(1.3), 'R', [0, -.38, .04]);
  const bowl = new THREE.Group(); bowl.add(K.cyl(.1, .07, .07, 0xf2efe6, 0, .035, 0, 20)); for (let i = 0; i < 6; i++) { const c = K.chili(.6, 0xd8201a); c.position.set(-.04 + (i % 3) * .04, .08, -.02 + Math.floor(i / 3) * .04); c.rotation.set(PI / 2, i, 0); bowl.add(c); } bowl.position.set(1.5, .74, 1.13); scene.add(bowl);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [3.0, 1.6, 4.9], [2.8, 1.55, 4.1], [1.85, 1.2, 1.4]); scene.warung.update(t); scene.tick(t);
    ppl.forEach(p => p.pose(t, 'eat')); cps.forEach(p => upright(p.chili, p.rotation.y, .7));
    D.reset(g); g.position.set(seat.x, 0, seat.z); sitPose(g, -.36); g.rotation.y = rot; D.idle(g, t, 0); tableArms(g); eat(g, Math.max(0, Math.sin(t * 2.2)) * .6, 'R'); upright(ch, rot, .7);
    D.brows(g, 0); g.parts.eyes.forEach(e => e.scale.set(1, .55, 1)); g.parts.mouth.scale.set(1.3, .5, 1); D.talk(g, st + t);
  } }; } }); }

// 12. Lidah rakyat Malaysia dah naik level. — LEVEL UP, aura api
{ const st = at(2.8); K.shot({ dur: 2.8, leftLabel: 'LEVEL LIDAH', value: t => String(Math.round(lerp(10, 99, ramp(t, .3, 1.6)))), status: 'LEVEL UP!', statusColor: GREEN, caption: 'Lidah rakyat Malaysia<br>dah naik level.', setup() {
  const scene = morning(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const aura = K.flames(60, { w: .9, h: 2.6, color: 0xff7a1a, seed: 9 }); aura.position.set(0, 0, 1.3); scene.add(aura);
  const lv = tag(scene, 'LEVEL UP!', .9, '#16161c', '#ffd84a'); lv.position.set(0, 2.28, 1.7);
  const chs = []; for (let i = 0; i < 8; i++) { const c = K.chili(1.5); scene.add(c); chs.push(c); }
  const flag = K.flag(); flag.position.set(-1.7, 0, -.4); scene.add(flag);
  const fans = [[1.9, .2], [2.6, -.4], [-2.6, .6]].map(([x, z], i) => { const p = K.personHD(Object.assign({}, PEOPLE[i + 3], { scale: .9 })); p.position.set(x, 0, z); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.3, 5.6], [0, 1.4, 4.7], [0, 1.65, 1.3]); aura.update(t, ramp(t, .2, .4)); lv.face(cam); lv.pop(pop(t, .6, .35)); scene.tick(t);
    chs.forEach((c, i) => { const a = t * 1.4 + i * PI / 4; c.position.set(Math.cos(a) * 1.0, 1.3 + Math.sin(a * 2) * .2, 1.3 + Math.sin(a) * .75); c.rotation.set(a, a * 2, 0); c.scale.setScalar(1.5 * Math.max(.001, pop(t, .3 + i * .05, .3))); });
    fans.forEach((p, i) => { D.reset(p); p.rotation.y = p.position.x > 0 ? -.6 : .6; K.idle(p, t + i); armsUp(p, ramp(t, .5 + i * .1, .3), t + i, .2); laugh(p, t + i, .5); });
    D.reset(g); g.position.set(0, 0, 1.3); D.idle(g, t, 0); flex(g, ramp(t, .25, .35)); g.parts.mouth.scale.set(1.4, 1.2, 1.1); g.position.y = Math.abs(Math.sin(t * 6)) * .03; D.talk(g, st + t);
  } }; } }); }

// 13. Dan sekarang, sarapan biasa rasa… kosong. — kopitiam, roti bakar, muka kosong
{ const st = at(5.2); K.shot({ dur: 5.2, leftLabel: 'RASA', value: t => Math.round(100 * (1 - ramp(t, 2.3, 1.8))) + '%', status: 'KOSONG', statusColor: '#bfc4ca', sub: 'ROTI BAKAR', caption: lines(st, [[0, 'Dan sekarang,'], [46.5, 'sarapan biasa rasa…<br>kosong.']]), setup() {
  const scene = morning({ skip: 0 }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#9aa8b8', '#d8d4cc');
  const tb = K.table({ w: 1.1, d: .8, h: .74, color: 0xf2f0ec }); tb.position.set(0, 0, 1.6); scene.add(tb);
  const ch = K.plasticChair(0x2f6fd0); ch.position.set(0, 0, .95); scene.add(ch);
  const ks = K.kopitiamSet(1.2); ks.position.set(0, .74, 1.72); scene.add(ks);
  const toast = grip(g, toastSlice(), 'R', [0, -.37, .08]); toast.rotation.set(PI / 2, 0, 0);
  const others = [[-2.0, .2, PI / 2, 0], [2.1, .4, -PI / 2, 2]].map(([x, z, r, pi]) => { const t2 = K.table({ w: .9, d: .7, h: .74, color: 0xf2f0ec }); t2.position.set(x + (r > 0 ? .72 : -.72), 0, z); scene.add(t2); const c = K.plasticChair(0x2f6fd0); c.position.set(x, 0, z); c.rotation.y = r; scene.add(c); const cup = K.cyl(.05, .04, .1, 0xf2efe6, x + (r > 0 ? .5 : -.5), .79, z, 16); scene.add(cup); return customer(scene, { x, z, rot: r }, PEOPLE[pi], pi); });
  const flyM = K.mosquito(.5); scene.add(flyM);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.5, 4.7], [.2, 1.47, 4.1], [0, 1.18, 1.4]); scene.tick(t);
    others.forEach(p => { p.pose(t * .4, 'eat'); D.brows(p, 0); p.parts.eyes.forEach(e => e.scale.set(1, .5, 1)); });
    D.reset(g); g.position.set(0, 0, .95); sitPose(g, -.36); D.idle(g, t, 0); tableArms(g); const ch2 = Math.max(0, Math.sin(t * 1.6)); eat(g, ch2 * .6, 'R'); upright(toast, .3, .5);
    D.brows(g, 0); g.parts.eyes.forEach(e => e.scale.set(1, lerp(1, .45, ramp(t, 2.2, .6)), 1)); g.parts.mouth.scale.set(1.2, .4 + ch2 * .5, 1); g.parts.head.rotation.z = .08 * ramp(t, 3, .5);
    flyM.position.set(.35 + Math.sin(t * 3) * .25, 2.2 + Math.sin(t * 4) * .1, 1.2 + Math.cos(t * 2.5) * .2); flyM.flap(t);
    D.talk(g, st + t);
  } }; } }); }

// 14. Kalau kau kena makan ayam gepuk tiap pagi, kau pilih sambal level berapa? — mangkuk sambal level
{ const st = at(4.25); K.shot({ dur: 4.25, leftLabel: 'SAMBAL', value: '?', status: 'LEVEL BERAPA?', statusColor: ORANGE, sub: 'KOMEN BAWAH', caption: lines(st, [[0, 'Kalau kau kena makan<br>ayam gepuk tiap pagi,'], [52.7, 'kau pilih sambal<br>level berapa?']]), setup() {
  const scene = warungSet(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g); scene.warung.banner.visible = false;
  const ppl = [0, 1, 2, 3].map((si, i) => customer(scene, scene.seats[si], PEOPLE[i + 2], i));
  const POS = [[-.8, 1.2, 2.95], [-.45, 2.1, 2.8], [.45, 2.1, 2.8], [.8, 1.2, 2.95]];
  const lv = [[1, 0xe8642a], [3, 0xd8401a], [5, 0xc8241a], [10, 0x8a0a0a]].map(([n, c], i) => { const gr = new THREE.Group(); gr.add(K.cyl(.13, .09, .1, 0xf2efe6, 0, .05, 0, 16)); const sm = K.sambal(1.5, c); sm.position.y = .085; gr.add(sm); scene.add(gr); gr.tg = tag(scene, 'LEVEL ' + n, .5, n === 10 ? '#ffffff' : '#ffd84a', n === 10 ? '#c8241a' : '#16161c'); gr.fl = K.flames(10, { w: .08, h: .3 + i * .1 }); scene.add(gr.fl); return gr; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.85, 8.9], [.2, 1.85, 8.1], [0, 1.65, 2.7]); scene.warung.update(t); scene.tick(t);
    ppl.forEach(p => p.pose(t, 'eat'));
    lv.forEach((o, i) => { const s = Math.max(.001, pop(t, .3 + i * .18, .35)); const [x, y, z] = POS[i]; o.position.set(x, y + Math.sin(t * 2 + i) * .05, z); o.scale.setScalar(1.6 * s); o.rotation.set(.3, t * .5, 0);
      o.tg.position.copy(o.position).add(V(0, .38, 0)); o.tg.face(cam); o.tg.pop(s); o.fl.position.copy(o.position).add(V(0, .15, 0)); o.fl.update(t, s * (.3 + i * .23)); });
    D.reset(g); g.position.set(0, 0, 2.6); D.idle(g, t, .05); pointAtViewer(g, ramp(t, .3, .35)); g.parts.head.rotation.z = .1; D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 15. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — warung pagi keemasan, Dizzo lambai
{ const st = at(4.05); K.shot({ dur: 4.05, hud: false, caption: 'Komen kat bawah. Follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = warungSet({ dawn: 1 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const ppl = [0, 1, 2, 4, 7].map((si, i) => customer(scene, scene.seats[si], PEOPLE[i], i));
  const set = K.ayamGepukSet(.8, { drink: false }); scene.add(set);
  const sms = scene.tables.map(tb => { const s = K.steam(4); s.position.set(tb.position.x, .92, tb.position.z); scene.add(s); return s; });
  const birds = [0, 1, 2, 3].map(i => { const b = K.bird(0x2a2a30, 1.2); scene.add(b); return b; });
  const fill = new THREE.PointLight(0xffc488, 3.5, 6, 1.5); fill.position.set(.8, 2.4, 5.2); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)), r = lerp(10.2, 8.9, smooth(k));
    cam.position.set(Math.sin(a) * r, lerp(1.5, 1.85, k), 2.6 + Math.cos(a) * r); cam.lookAt(0, 2.2, 1.4);
    scene.warung.update(t); sms.forEach(s => s.update(t)); set.update(t); ppl.forEach(p => p.pose(t, 'happy')); scene.tick(t);
    birds.forEach((b, i) => { b.position.set(-5 + t * 1.6 + i * .8, 5 + i * .35 + Math.sin(t * 2 + i) * .1, -1 - i); b.rotation.y = PI / 2; b.flap(t * 1.3 + i); });
    D.reset(g); g.position.set(-.1, 0, 2.55); g.rotation.y = .1; D.idle(g, t, .05); holdFront(g, 'L', .9); const h = handPos(g, 'L'); set.position.set(h.x + .02, h.y + .07, h.z + .1); set.rotation.set(0, PI, 0);
    D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.4, .5))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
