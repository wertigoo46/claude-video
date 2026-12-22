/* What If: Cicak sebesar dinosaur — 9:16, HD Dizzo, 18 shots cut on the voice pauses; no-scroll structure (why the geckos came, paid off on day 7) */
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

const WALL = (g, x, y, z, down = false) => { g.rotation.set(down ? PI / 2 : -PI / 2, 0, down ? 0 : PI); g.position.set(x, y, z); return g; };   // gecko clinging to a wall that faces +z
function silhouette(c) { c.traverse(o => { if (!o.isMesh) return; const h = o.material.color.getHex(); if (h === 0xc89a3a) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffc030); o.material.emissiveIntensity = 2.2; } else if (h !== 0x111111) { o.material = o.material.clone(); o.material.color.setHex(0x0b0d18); o.material.roughness = 1; } }); }
function tags(scene, words, w, color, bg) { return words.map(x => tag(scene, x, w, color, bg)); }
function umbrella(color = 0x2f6fd0) { const g = new THREE.Group(); const c = K.mesh(new THREE.ConeGeometry(.55, .28, 16, 1, true), K.mat(color, { side: THREE.DoubleSide })); c.position.y = .62; g.add(c, K.cyl(.012, .012, .7, 0x2a2a30, 0, .3, 0, 8)); return g; }
function scratchHead(g, a = 1) { const p = g.parts; p.armR.rotation.z = 2.3 * a; p.armR.rotation.x = -.3 * a; p.elbowR.rotation.z = 1.7 * a; p.head.rotation.z = -.12 * a; }

// ---------- sets ----------
/** Bedroom with a real window opening in the back wall (x 1.5..3.7, y 1.4..3.1); sc.win (frame+glass group), sc.out (outside group). */
function bedroom() {
  const sc = K.indoor({ wall: 0xd8e4ec, floor: 0x9a6a42, window: false });
  sc.children.filter(o => o.isMesh && Math.abs(o.position.z + 4) < .01).forEach(o => sc.remove(o));
  const W = 0xd8e4ec; sc.add(K.box(16.5, 6, .2, W, -6.75, 3, -4), K.box(11.3, 6, .2, W, 9.35, 3, -4), K.box(2.2, 1.4, .2, W, 2.6, .7, -4), K.box(2.2, 2.9, .2, W, 2.6, 4.55, -4));
  const win = new THREE.Group(); win.position.set(2.6, 2.25, -3.92); sc.add(win); sc.win = win;
  const fr = 0xf3ead8; win.add(K.box(2.3, .1, .14, fr, 0, .87, 0), K.box(2.3, .1, .14, fr, 0, -.87, 0), K.box(.1, 1.84, .14, fr, -1.12, 0, 0), K.box(.1, 1.84, .14, fr, 1.12, 0, 0), K.box(.06, 1.7, .1, fr, 0, 0, 0));
  for (let i = -2; i <= 2; i++) win.add(K.box(.03, 1.7, .03, 0x8a8f96, i * .45, 0, .1, { metalness: .6 }));   // grille
  const gl = K.mesh(new THREE.PlaneGeometry(2.14, 1.68), new THREE.MeshStandardMaterial({ color: 0xcfe8f5, transparent: true, opacity: .18, roughness: .05 })); win.add(gl);
  [[-1.55, 0xe07a8a], [1.55, 0xe07a8a]].forEach(([x, c]) => sc.add(K.box(.5, 2.4, .08, c, 2.6 + x, 2.3, -3.8)));
  sc.add(K.box(2.9, .08, .08, 0xb8b0a0, 2.6, 3.5, -3.8));
  const out = new THREE.Group(); sc.add(out); sc.out = out;
  const sky = K.mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: 0xbfe2f7 })); sky.position.set(2.6, 4, -16); out.add(sky);
  [[-1, -9, 0xe9dcc0], [6, -10, 0xf2e6d0]].forEach(([x, z, c]) => out.add(K.box(6, 6, 4, c, x, 1, z)));
  const ob = new THREE.DirectionalLight(0xfff0d8, 1.6); ob.position.set(4, 6, -6); out.add(ob);
  const bd = K.bed(0x3f6fd0); bd.position.set(-.9, 0, -2.75); sc.add(bd); sc.bed = bd;
  const bk = K.box(1.5, .3, 1.35, 0x5f8fe0, -.9, .7, -2.15); sc.add(bk);   // blanket
  sc.add(K.box(.5, .55, .45, 0x8a5a36, .3, .275, -3.6), K.cyl(.12, .16, .05, 0x2a2a30, .3, .58, -3.6, 16), K.cyl(.02, .02, .3, 0x2a2a30, .3, .75, -3.6, 8), K.cyl(.14, .2, .2, 0xffe6b0, .3, .95, -3.6, 16, { emissive: 0xffd890, emissiveIntensity: .5 }));
  const ac = K.cyl(.07, .07, .05, 0xd8333a, .15, .6, -3.5, 16); ac.rotation.x = PI / 2; sc.add(ac);
  sc.add(K.box(1.3, 2.4, .6, 0xa87a4f, -3.4, 1.2, -3.6), K.box(.04, 2.2, .02, 0x6b4a2f, -3.4, 1.2, -3.29));
  const poster = K.fitSign('DIZZO', .8, 1.1, { bg: '#ff7a1a', color: '#ffffff' }); poster.position.set(-1.9, 2.3, -3.88); sc.add(poster);
  sc.add(K.box(2.6, .02, 1.6, 0xc9a07a, .2, .01, -.9));
  const fan = K.ceilingFan(); fan.position.set(0, 5.2, -1.5); sc.add(fan); sc.fan = fan;
  const clk = K.wallClock(7, 0, .25); clk.position.set(.6, 3.3, -3.88); sc.add(clk);
  const sun = new THREE.SpotLight(0xffe0b0, 30, 9, .5, .7, 1.2); sun.position.set(2.6, 2.6, -5); sun.target.position.set(.2, 0, -.5); sc.add(sun, sun.target);
  return sc;
}
/** Kitchen with a tiled back wall (wall at z -4). */
function kitchen() {
  const sc = K.indoor({ wall: 0xe8dcc4, floor: 0xb08a5a });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = 1.0; });
  sc.add(K.box(3.2, .9, .6, 0x8a5a36, .9, .45, -3.6), K.box(3.24, .04, .64, 0xe8e4dc, .9, .92, -3.6, { roughness: .3 }));
  const sk = K.sink(); sk.position.set(-1.1, 0, -3.55); sc.add(sk);
  const fr = K.fridge(); fr.position.set(-2.8, 0, -3.45); sc.add(fr);
  sc.add(K.box(2.6, .7, .35, 0x8a5a36, .4, 2.55, -3.72));
  const st = K.potStove(); st.position.set(1.3, .94, -3.6); sc.add(st);
  const ck = K.riceCooker(.9); ck.position.set(.2, .94, -3.6); sc.add(ck);
  const pl = K.pottedPlant(.7, 4); pl.position.set(2.2, .94, -3.6); sc.add(pl);
  const clk = K.wallClock(7, 30, .25); clk.position.set(-.6, 2.0, -3.88); sc.add(clk);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) sc.add(K.box(.28, .28, .01, (i + j) % 2 ? 0xffffff : 0xdfeef2, -.75 + i * .3, 1.12 + j * .3, -3.89));
  return sc;
}
/** City street (morning shoplots) with a tall block of flats behind the middle shop for wall-climbing geckos. */
function city(o = {}) {
  const sc = morning(Object.assign({ skip: 0 }, o));
  sc.children.filter(c => c.isGroup && Math.abs(c.position.z + 26) < .1).forEach(c => sc.remove(c));
  const fl = K.flats({ floors: 20, w: 14, d: 6, lit: 0 }); fl.position.set(0, 0, -26); sc.add(fl);
  [[-17, -30, 14, 0xc8cfd8], [17, -32, 16, 0xe0d6c4]].forEach(([x, z, f, c]) => { const b = K.flats({ floors: f, w: 12, d: 6, color: c, lit: 0 }); b.position.set(x, 0, z); sc.add(b); });
  return sc;
}
/** KLCC plaza: twin towers at the origin, road in front, trees, cars. */
function klcc({ night = false, trees = true } = {}) {
  const sc = K.outdoor({ skyTop: night ? '#0b1030' : '#5f9fe0', skyBottom: night ? '#3a2f60' : '#ffe2b8', fog: night ? 0x22284a : 0xf0dcc0, fogNear: 60, fogFar: 260, grass: 0x5f9a3a });
  if (night) sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .35; if (o.isDirectionalLight) { o.intensity = .4; o.color.setHex(0x8fa2ff); } });
  const tw = K.twinTowers(1); sc.add(tw); sc.tw = tw;
  if (night) tw.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xbcd4ff); o.material.emissiveIntensity = .25; } });
  sc.add(K.road({ z: 16, along: 'x', length: 300, width: 9 }));
  const sky = K.skyline({ count: 60, w: 260, d: 40, z: -120, hMin: 14, hMax: 40, seed: 8 }); sc.add(sky);
  const kt = K.klTower(1); kt.position.set(-45, 0, -70); sc.add(kt);
  if (trees) for (let i = -6; i <= 6; i++) sc.add(K.tree(i * 6, 10, 1.1, i + 40));
  return sc;
}

// ---------- shots ----------
// 1. Pagi ni kau bangun… — bilik tidur, Dizzo bangun menggeliat
{ const st = at(2.0); K.shot({ dur: 2.0, leftLabel: 'JAM', value: '7:00 AM', status: 'PAGI', statusColor: YELLOW, caption: 'Pagi ni kau bangun…', setup() {
  const scene = bedroom(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.2, 1.6, 2.2], [-.4, 1.55, 1.6], [-.9, 1.15, -2.9]); scene.fan.update && scene.fan.update(t);
    D.reset(g); g.position.set(-.9, -.24, -3.05); const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; D.idle(g, t, 0);
    const y = smooth(ramp(t, .1, .6)) * (1 - ramp(t, 1.6, .4)); armsUp(g, y * .9, t, 0); p.mouth.scale.set(1.1, 1 + y * 2.6, 1); p.head.rotation.x = -.2 * y; p.eyes.forEach(e => e.scale.set(1, lerp(1, .25, y), 1));
  } }; } }); }

// 2. dengar bunyi "cik cik cik"… kuat sampai tingkap bergegar. — tingkap bergegar, mata gergasi di luar
{ const st = at(4.0); K.shot({ dur: 4.0, leftLabel: 'BUNYI', value: t => ['…', 'CIK', 'CIK CIK', 'CIK CIK CIK'][(st + t > 3.22) + (st + t > 2.96) + (st + t > 2.68)], status: 'GEGAR!', statusColor: RED, caption: lines(st, [[0, 'dengar bunyi "cik cik cik"…'], [3.45, 'dengar bunyi "cik cik cik"…<br>kuat sampai tingkap bergegar.']]), setup() {
  const scene = bedroom(), cam = K.camera(46), c = K.cicak(10); scene.add(c);
  c.position.set(2.6, 1.25, -7.6);
  const tg = tags(scene, ['CIK!', 'CIK!', 'CIK!'], .36, '#16161c', '#ffd84a');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.1, 2.0, 1.4], [2.3, 2.1, .5], [2.6, 2.3, -4]);
    const sh = ramp(t, .6, .2) * (st + t > 3.48 ? 1.6 : 1); const j = Math.sin(t * 70) * .025 * sh;
    scene.win.position.x = 2.6 + j; scene.win.rotation.z = Math.sin(t * 53) * .01 * sh; cam.position.x += Math.sin(t * 61) * .01 * sh; cam.position.y += Math.cos(t * 57) * .008 * sh;
    c.update(t, { sway: 2 }); c.head.rotation.y = Math.sin(t * 1.3) * .1; c.blink(t > 2.6 && t < 2.75 ? 1 : 0);
    tg.forEach((m, i) => { const a = [2.68, 2.96, 3.22][i] - st; m.position.set(2.6 + (i - 1) * .5, 2.6 - (i % 2) * .5, -3.3); m.face(cam); m.pop(pop(t, a, .2)); m.rotation.z = (i - 1) * .15; });
  } }; } }); }

// 3. Cicak satu Malaysia dah jadi sebesar dinosaur. — cicak gergasi atas blok flat, orang tunjuk
{ const st = at(3.7); K.shot({ dur: 3.7, value: '?', status: 'SEBESAR DINOSAUR', statusColor: RED, caption: 'Cicak satu Malaysia dah jadi<br>sebesar dinosaur.', setup() {
  const scene = city({ walkers: false }), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  const c = K.cicak(15); WALL(c, -1.5, 9, -22.9); scene.add(c);
  const c2 = K.cicak(12, { seed: 7, color: 0xcdb898 }); WALL(c2, 17, 13, -28.9, true); c2.rotation.z = .4; scene.add(c2);
  const ppl = [[-2.4, .8, PEOPLE[0]], [-1.3, 1.6, PEOPLE[1]], [1.5, 1.2, PEOPLE[2]], [2.6, .5, PEOPLE[3]], [3.6, 1.8, PEOPLE[5]]].map(([x, z, o]) => { const p = K.personHD(o); p.position.set(x, 0, z); p.rotation.y = PI; scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, 1.1, 7.6], [1.0, 1.4, 6.6], [-.6, 8, -20]); scene.tick(t);
    c.update(t, { crawl: .6, look: Math.sin(t) * .2 }); c.position.y = 9 + t * .5; c2.update(t + 1, { crawl: .4 });
    ppl.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.x = -.5; if (i % 2) pointAtViewer(p, 1), p.parts.armR.rotation.x = -2.6; else armsUp(p, .7, t + i, .1); });
    D.reset(g); g.position.set(-1.1, 0, 4.2); g.rotation.y = PI + .5; D.idle(g, t, 0); g.parts.head.rotation.x = -.55; armsUp(g, .5, t, .15);
  } }; } }); }

// 4. dan hari ketujuh nanti, kau akan tahu kenapa dia datang. — siluet cicak gergasi di KLCC malam, "?"
{ const st = at(3.6); K.shot({ dur: 3.6, value: t => String(Math.min(7, 1 + Math.floor(Math.max(0, t - .4) * 2.4))), status: 'KENAPA?', statusColor: YELLOW, caption: lines(st, [[0, 'Dan hari ketujuh nanti…'], [11.4, 'Dan hari ketujuh nanti,<br>kau akan tahu kenapa dia datang.']]), setup() {
  const scene = klcc({ night: true }), cam = K.camera(44);
  const c = K.cicak(13); silhouette(c); WALL(c, -5.2, 24, 3.1); scene.add(c);
  const q = tag(scene, '?', 6, '#ffd84a', '#16161c'); q.position.set(3, 33, 8);
  const cals = [1, 2, 3, 4, 5, 6, 7].map(d => { const cl = K.calendar(d, 'HARI'); cl.scale.setScalar(5); cl.position.set(5.5, 12, 14); scene.add(cl); return cl; });
  const moon = K.moon(3); moon.position.set(20, 70, -60); scene.add(moon);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [6, 6, 62], [5, 10, 54], [-1, 24, 0]);
    c.update(t, { crawl: .3 }); c.position.y = 24 + t * .6;
    cals.forEach(cl => cl.visible = false);
    q.face(cam); q.pop(pop(t, 2.2, .3));
  } }; } }); }

// 5. Jawapan dia paling tak masuk akal. — Dizzo garu kepala, tanda soal
{ const st = at(2.4); K.shot({ dur: 2.4, value: '?', status: 'TAK MASUK AKAL', statusColor: YELLOW, caption: 'Jawapan dia paling<br>tak masuk akal.', setup() {
  const scene = bedroom(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const qs = tags(scene, ['?', '?', '?'], .3, '#ffd84a', '#16161c');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.6, 3.3], [.4, 1.6, 2.8], [.1, 1.5, 0]);
    D.reset(g); g.position.set(.1, 0, 0); g.rotation.y = .15; D.idle(g, t, 0); scratchHead(g, smooth(ramp(t, .1, .3))); g.parts.elbowR.rotation.z += Math.sin(t * 14) * .12; D.brows(g, -.7); g.parts.mouth.scale.set(.7, .6, 1); D.talk(g, st + t);
    qs.forEach((q, i) => { q.position.set([-.65, .75, .55][i], [1.75, 1.85, 2.25][i] + Math.sin(t * 3 + i) * .03, .1); q.face(cam); q.pop(pop(t, .3 + i * .25, .2)); });
  } }; } }); }

// 6. Hari pertama, cicak sebesar kucing kat dinding dapur. — cicak 50 cm di dinding dapur
{ const st = at(3.3); K.shot({ dur: 3.3, value: '1', status: 'SEBESAR KUCING', statusColor: ORANGE, caption: 'Hari pertama, cicak sebesar kucing<br>kat dinding dapur.', setup() {
  const scene = kitchen(), cam = K.camera(42), c = K.cicak(.55); scene.add(c);
  const lab = tag(scene, '50 CM', .32, '#16161c', '#ffd84a');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.7, -.2], [.15, 1.75, -1.0], [-.3, 1.95, -4]);
    WALL(c, -.3 + Math.sin(t * .8) * .05, 1.75 + t * .09, -3.885); c.rotation.z += -.25; c.update(t, { crawl: .7, look: Math.sin(t * 2) * .3 });
    lab.position.set(.2, 1.75 + t * .09, -3.3); lab.face(cam); lab.pop(pop(t, .6, .25));
  } }; } }); }

// 7. Mak kau dah pegang penyapu. — mak bertudung angkat penyapu lidi
{ const st = at(2.2); K.shot({ dur: 2.2, value: '1', status: 'MAK MARAH', statusColor: RED, caption: 'Mak kau dah pegang penyapu.', setup() {
  const scene = kitchen(), cam = K.camera(42), c = K.cicak(.55); scene.add(c);
  const mak = K.personHD({ hijab: 0x2f7a6a, shirt: 0xc2587a, pants: 0x3a3048, skin: SKIN.malay, scale: .92 }); scene.add(mak);
  const br = grip(mak, K.penyapu(1.05), 'R', [0, -.37, .04]);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, 1.5, 1.6], [1.0, 1.5, 1.2], [.1, 1.6, -3]);
    WALL(c, -.9, 2.1, -3.885); c.rotation.z += .3; c.update(t, { crawl: .2, look: -.3 });
    D.reset(mak); mak.position.set(.3, 0, -2.0); mak.rotation.y = -.55; D.idle(mak, t, 0); const p = mak.parts;
    const up = smooth(ramp(t, .2, .4)); p.armR.rotation.z = 2.5 * up; p.armR.rotation.x = -.4 * up; p.elbowR.rotation.z = .5 * up + Math.sin(t * 10) * .15 * up; p.armL.rotation.z = -.5; p.elbowL.rotation.x = -1.2;
    D.brows(mak, 1); p.mouth.scale.set(1.2, 1.8, 1); upright(br, 0, 0); br.rotation.set(0, 0, 0); br.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)));
  } }; } }); }

// 8. Tapi hari ketiga… cicak sebesar bas — cicak berjalan sebelah bas di jalan
{ const st = at(2.4); K.shot({ dur: 2.4, value: '3', status: 'SEBESAR BAS', statusColor: RED, caption: 'Tapi hari ketiga…<br>cicak sebesar bas', setup() {
  const scene = city({ walkers: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const b = K.bus(); b.rotation.y = -PI / 2; scene.add(b);
  const c = K.cicak(10.5); c.rotation.y = -PI / 2; scene.add(c);
  const ppl = [[-2.2, 2.0, PEOPLE[2]], [-.8, 2.4, PEOPLE[1]], [1.6, 1.8, PEOPLE[3]]].map(([x, z, o]) => { const p = K.personHD(o); p.position.set(x, 0, z); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-8.5, 1.7, 5.4], [-8, 1.8, 5.3], [20, 3.2, 5.8]); scene.tick(t);
    b.position.set(22 - t * 5, 0, 7.6); c.position.set(18 - t * 5, 0, 4.4); c.update(t, { crawl: 1.2, look: -.2 });
    ppl.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.rotation.y = PI / 2 + .3; armsUp(p, .6, t + i, .2); D.brows(p, -1); p.parts.mouth.scale.set(1, 2.4, 1); });
    D.reset(g); g.position.set(-5.2, 0, 2.5); g.rotation.y = PI / 2 - .5; D.idle(g, t, 0); armsUp(g, .45, t, .2); D.brows(g, -1); g.parts.mouth.scale.set(1.1, 2.6, 1.2); g.parts.eyes.forEach(e => e.scale.setScalar(1.3));
  } }; } }); }

// 9. panjat KLCC. — cicak gergasi panjat menara berkembar
{ const st = at(1.8); K.shot({ dur: 1.8, value: '3', status: 'PANJAT KLCC', statusColor: RED, caption: 'panjat KLCC.', setup() {
  const scene = klcc(), cam = K.camera(46), c = K.cicak(10.5); scene.add(c);
  const birds = [0, 1, 2, 3].map(i => { const b = K.bird(0x2a2a30, 3); scene.add(b); return b; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [10, 4, 52], [8, 7, 46], [-3, 22, 0]);
    WALL(c, -5.4, 14 + t * 2.4, 3.05); c.update(t, { crawl: 1.3, look: Math.sin(t * 2) * .25 });
    birds.forEach((b, i) => { b.position.set(-12 + t * 9 + i * 2.2, 30 + i * 1.5, 6 + i); b.rotation.y = PI / 2; b.flap(t * 1.4 + i); });
  } }; } }); }

// 10. Ekor dia putus, jatuh atas jalan. — ekor jatuh dan menggeliat atas jalan
{ const st = at(2.5); K.shot({ dur: 2.5, value: '3', status: 'EKOR PUTUS!', statusColor: RED, caption: 'Ekor dia putus,<br>jatuh atas jalan.', setup() {
  const scene = klcc(), cam = K.camera(46), c = K.cicak(10.5); scene.add(c);
  const tail = c.tail; c.remove(tail); const tw = new THREE.Group(); tw.add(tail); tail.position.set(0, 0, 0); tw.scale.setScalar(10.5); scene.add(tw);
  const cars = [[-14, 0xd8333a, 14.3], [12, 0x2f6fd0, 17.8], [-7, 0xe8e8e8, 17.8], [20, 0x2a2a30, 14.3]].map(([x, col, z]) => { const cr = K.car(col); cr.position.set(x, 0, z); cr.rotation.y = x < 0 ? PI / 2 : -PI / 2; scene.add(cr); return cr; });
  const boom = tag(scene, 'BUK!', 2.4, '#ffffff', '#e8333a');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [7, 7.5, 31], [6, 7, 28], [-1, 1.5, 16]);
    WALL(c, -5.4, 20 + t * .5, 3.05); c.update(t, { crawl: .8 });
    const f = clamp(t / .55, 0, 1), y = lerp(30, .6, f * f); tw.position.set(-1, y, 16); tw.rotation.set(0, PI / 2 + .3, f < 1 ? t * 3 : 0);
    c.tailJ.forEach((j, i) => { j.rotation.y = Math.sin(t * (f < 1 ? 4 : 11) - i * .7) * (f < 1 ? .2 : .42); });
    cars.forEach((cr, i) => { cr.rotation.y = (cr.position.x < 0 ? PI / 2 : -PI / 2) + (f >= 1 ? Math.sin(i) * .4 * ramp(t, .6, .3) : 0); });
    boom.position.set(0, 4, 17); boom.face(cam); boom.pop(pop(t, .55, .2) * (1 - ramp(t, 1.6, .3)));
  } }; } }); }

// 11. Jem satu KL. — pandangan atas, kereta tersekat, hon
{ const st = at(2.4); K.shot({ dur: 2.4, value: '3', status: 'JEM!', statusColor: RED, caption: 'Jem satu KL.', setup() {
  const scene = klcc(), cam = K.camera(46);
  const r = K.rng(12), cols = [0xd8333a, 0x2f6fd0, 0xe8e8e8, 0x2a2a30, 0xf2c94c, 0x3aa86b, 0x9aa0a8];
  for (let i = 0; i < 46; i++) { const lane = i % 4, x = -60 + Math.floor(i / 4) * 5.6 + r() * 1.2; if (Math.abs(x) < 4) continue; const cr = K.car(cols[i % 7]); cr.position.set(x, 0, 12.6 + lane * 2.3); cr.rotation.y = lane < 2 ? PI / 2 : -PI / 2; scene.add(cr); }
  const bb = K.bus(); bb.position.set(-9, 0, 19.5); bb.rotation.y = -PI / 2; scene.add(bb);
  const c = K.cicak(10.5); const tail = c.tail; c.remove(tail); const tw = new THREE.Group(); tw.add(tail); tw.scale.setScalar(10.5); tw.position.set(0, .6, 16); tw.rotation.y = PI / 2 + .3; scene.add(tw);
  const hs = tags(scene, ['PON!', 'PIIIN!', 'PON PON!'], 3, '#16161c', '#ffd84a');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [34, 13, 24], [30, 14, 22], [-8, 0, 16]);
    c.tailJ.forEach((j, i) => { j.rotation.y = Math.sin(t * 8 - i * .7) * .3; });
    hs.forEach((h, i) => { h.position.set([14, 4, -6][i], 4 + i * 1.2, [13, 19, 15][i]); h.face(cam); h.pop(pop(t, .2 + i * .45, .2)); });
  } }; } }); }

// 12. Hari kelima, lagi teruk. — langit mendung, orang berpayung pandang atas
{ const st = at(1.8); K.shot({ dur: 1.8, value: '5', status: 'LAGI TERUK', statusColor: RED, caption: 'Hari kelima, lagi teruk.', setup() {
  const scene = city({ walkers: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#5a6070', '#a8a49c'); scene.fog.color.setHex(0x9a9a98); scene.traverse(o => { if (o.isDirectionalLight) o.intensity *= .5; });
  const c = K.cicak(15); WALL(c, 2, 16, -22.9, true); scene.add(c);
  const um = umbrella(0xd8333a); grip(g, um, 'R', [0, -.37, .05]);
  const ppl = [[-.9, .2, PEOPLE[0], 0x2f6fd0], [1.6, -.6, PEOPLE[1], 0x3aa86b], [-.2, -1.4, PEOPLE[4], 0xf2c94c]].map(([x, z, o, uc]) => { const p = K.personHD(o); p.position.set(x, 0, z); p.rotation.y = PI; scene.add(p); p.um = grip(p, umbrella(uc), 'R', [0, -.37, .05]); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.2, 6.6], [.2, 1.3, 5.8], [0, 4, -10]);
    c.update(t, { crawl: .5 }); c.position.y = 16 - t * .6;
    [g, ...ppl].forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.armR.rotation.x = -1.2; p.parts.elbowR.rotation.x = -1.2; p.parts.head.rotation.x = -.45; D.brows(p, -.9); upright(i ? p.um : um, 0, 0); });
    g.position.set(.6, 0, 2.6); g.rotation.y = PI - .4;
  } }; } }); }

// 13. Tahi cicak jatuh dari langit… sebesar sebuah kereta. — tahi gergasi jatuh atas kereta
{ const st = at(3.7); K.shot({ dur: 3.7, value: '5', status: t => t > 1.3 ? 'SPLAT!' : 'AWAS ATAS!', statusColor: RED, caption: 'Tahi cicak jatuh dari langit…<br>sebesar sebuah kereta.', setup() {
  const scene = city({ walkers: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#5a6070', '#a8a49c'); scene.fog.color.setHex(0x9a9a98); scene.traverse(o => { if (o.isDirectionalLight) o.intensity *= .55; });
  const car = K.car(0xe8e8e8); car.position.set(0, 0, 4.6); car.rotation.y = PI / 2; scene.add(car);
  const car2 = K.car(0xd8333a); car2.position.set(-5.2, 0, 4.6); car2.rotation.y = PI / 2; scene.add(car2);
  const pp = K.cicakPoop(2.3); scene.add(pp);
  const r = K.rng(4), bits = Array.from({ length: 16 }, () => { const b = K.ball(.12 + r() * .1, 0x3a2a1e, 0, 0, 0); b.v = [(r() - .5) * 7, 3 + r() * 4, (r() - .5) * 5]; scene.add(b); return b; });
  const sp = tag(scene, 'SPLAT!', 1.4, '#ffffff', '#6b4a2f');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.8, 1.8, 13.5], [1.6, 1.9, 12.5], [0, 1.8, 4.6]);
    const T = 1.25, f = clamp(t / T, 0, 1), sq = ramp(t, T, .15);
    pp.position.set(0, lerp(26, 2.2, f * f) - sq * .5, 4.6); pp.rotation.set(PI / 2 - .3, 0, t * (1 - sq)); pp.scale.set(2.3 * (1 + sq * .3), 2.3 * (1 + sq * .3), 2.3 * (1 - sq * .35));
    car.position.y = -sq * .12 * (1 - ramp(t, T + .2, .3)) ;
    bits.forEach(b => { const u = Math.max(0, t - T); b.visible = u > 0 && u < 1.2; b.position.set(b.v[0] * u, 2 + b.v[1] * u - 9.8 * u * u / 2, 4.6 + b.v[2] * u); });
    sp.position.set(-.6, 3.6, 5.2); sp.face(cam); sp.pop(pop(t, T, .2));
    D.reset(g); g.position.set(1.3, 0, 7.5 + ramp(t, T, .3) * .5); g.rotation.y = -.25; D.idle(g, t, 0); const s = ramp(t, T, .15); armsUp(g, s * .8, t, .15); g.parts.head.rotation.x = -.5 * (1 - s); D.brows(g, -1); g.parts.mouth.scale.set(1.1, 1 + 2.2 * s, 1.2); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .3 * s));
  } }; } }); }

// 14. Dan hari ketujuh… semua cicak turun serentak. — subuh, cicak gergasi turun dari semua bangunan
{ const st = at(4.0); K.shot({ dur: 4.0, value: '7', status: '?', statusColor: YELLOW, caption: lines(st, [[0, 'Dan hari ketujuh…'], [37.7, 'Dan hari ketujuh…<br>semua cicak turun serentak.']]), setup() {
  const scene = city({ dawn: 1, walkers: false }), cam = K.camera(50);
  const cs = [[-2, 20, -22.9, 15], [-17, 15, -26.9, 11], [17, 18, -28.9, 12], [6, 24, -22.9, 10]].map(([x, y, z, s], i) => { const c = K.cicak(s, { seed: i + 2, color: [0xd9c4a2, 0xcdb898, 0xe0ccaa, 0xc8b08c][i] }); c.y0 = y; c.x0 = x; c.z0 = z; scene.add(c); return c; });
  const ppl = Array.from({ length: 9 }, (_, i) => { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .9 })); p.x0 = -6 + i * 1.5; p.z0 = 1 + (i % 3) * .8; scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.5, 11], [0, 2.2, 9.5], [0, 9, -20]); 
    cs.forEach((c, i) => { const go = ramp(t, 1.6, .2); WALL(c, c.x0, c.y0 - go * (t - 1.6) * 3.2, c.z0, true); c.update(t + i, { crawl: .2 + go, look: Math.sin(t + i) * .2 }); });
    ppl.forEach((p, i) => { D.reset(p); const run = ramp(t, 1.9, .2); p.position.set(p.x0 + (i % 2 ? 1 : -1) * run * (t - 1.9) * 2, 0, p.z0 + run * (t - 1.9) * 1.5); p.rotation.y = run ? (i % 2 ? .9 : -.9) : PI; p.baseY = 0; if (run) { K.walk(p, t * 9 + i, 1); armsUp(p, .7, t + i, .3); } else { D.idle(p, t + i, 0); p.parts.head.rotation.x = -.4; } D.brows(p, -1); });
  } }; } }); }

// 15. Rupanya… dia cuma nak makan nyamuk. — lidah panjang tangkap nyamuk
{ const st = at(2.8); K.shot({ dur: 2.8, leftLabel: 'NYAMUK', value: t => t > 1.6 ? 'NGAP!' : '?', status: 'RUPANYA…', statusColor: GREEN, caption: 'Rupanya… dia cuma nak<br>makan nyamuk.', setup() {
  const scene = city({ dawn: 1, walkers: false }), cam = K.camera(42);
  const c = K.cicak(9); WALL(c, -.5, 4.5, -22.9); scene.add(c);
  const mq = [0, 1, 2, 3, 4].map(i => { const m = K.mosquito(i ? 4 : 5); scene.add(m); m.freeze(0); return m; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [3, 3.6, -10.5], [2.6, 3.8, -11.5], [-.4, 8.4, -23]);
    c.update(t, { look: Math.sin(t * 2) * .1 }); c.blink(t > .5 && t < .65 ? 1 : 0);
    const shoot = t < 1.25 ? 0 : t < 1.5 ? (t - 1.25) / .25 : Math.max(0, 1 - (t - 1.5) / .35); c.tongue(shoot, .4);
    c.updateMatrixWorld(true); const tip0 = c.head.localToWorld(V(0, -.016, .17 + .4));
    mq.forEach((m, i) => { m.flap(t + i); if (i === 0) { if (t < 1.5) m.position.set(tip0.x + Math.sin(t * 3) * .5, tip0.y + .2 + Math.sin(t * 6) * .15, tip0.z + 1); else m.position.copy(c.head.localToWorld(V(0, -.016, .17 + .4 * shoot))); m.visible = t < 1.85; m.rotation.set(0, PI, 0); }
      else { m.position.set(-.4 + (i - 2.5) * 1.6 + Math.sin(t * 2 + i) * .4, 11 + Math.cos(t * 3 + i) * .5 + (i % 2) * 1.2, -21); m.rotation.y = Math.sin(t + i) * 2; } });
  } }; } }); }

// 16. Malaysia terus tiada nyamuk. Denggi sifar! — orang ramai bersorak dengan cicak, kiraan kes denggi ke 0
{ const st = at(3.8); K.shot({ dur: 3.8, leftLabel: 'DENGGI', value: t => String(Math.round(lerp(1248, 0, smooth(ramp(t, .3, 2.6))))) + ' KES', status: 'SIFAR!', statusColor: GREEN, caption: lines(st, [[0, 'Malaysia terus tiada nyamuk.'], [45.0, 'Malaysia terus tiada nyamuk.<br>Denggi sifar!']]), setup() {
  const scene = klcc({ trees: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const c = K.cicak(9); c.position.set(-.5, 0, 5.5); c.rotation.y = .25; scene.add(c);
  const crowd = Array.from({ length: 12 }, (_, i) => { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .9 })); p.position.set((i % 2 ? 1 : -1) * (2.2 + (i >> 1) % 3 * 1.1), 0, 9.5 + Math.floor(i / 6) * 1.3); p.rotation.y = (i % 2 ? -1 : 1) * .5; scene.add(p); return p; });
  const tv = K.newsTV('DENGGI: 0 KES', 'BERITA TERKINI', 3.2); tv.position.set(2.4, 5.4, 4); tv.rotation.y = -.3; tv.scale.setScalar(.75); scene.add(tv);
  const r = K.rng(3), conf = Array.from({ length: 50 }, () => { const m = K.box(.12, .02, .08, [0xffd84a, 0xe8333a, 0x2f6fd0, 0x3aa86b][Math.floor(r() * 4)], 0, 0, 0); m.p = [r() * 12 - 6, 6 + r() * 6, 8 + r() * 6, r() * 6]; scene.add(m); return m; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.6, 2.0, 20], [1.4, 2.2, 18.6], [0, 2.4, 7]);
    c.update(t, { look: Math.sin(t * 1.5) * .3 }); c.blink(t > 2.2 && t < 2.35 ? 1 : 0);
    crowd.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); armsUp(p, .8, t + i * .7, .3); p.position.y = Math.max(0, Math.sin(t * 7 + i)) * .12; laugh(p, t + i, .6); });
    D.reset(g); g.position.set(1.0, Math.max(0, Math.sin(t * 6)) * .15, 13.2); g.rotation.y = PI * 0 - .1; D.idle(g, t, 0); armsUp(g, .9, t, .25); laugh(g, t, .8); D.talk(g, st + t);
    conf.forEach(m => { const y = m.p[1] - ((t * 1.6 + m.p[3]) % 8); m.position.set(m.p[0] + Math.sin(t * 2 + m.p[3]) * .3, y, m.p[2]); m.rotation.set(t * 3 + m.p[3], t * 2, 0); });
  } }; } }); }

// 17. Kalau cicak dinosaur masuk rumah kau, kau nak buat apa? Komen kat bawah. — Dizzo dengan penyapu, cicak di dinding
{ const st = at(4.2); K.shot({ dur: 4.2, leftLabel: 'KAU', value: '?', status: 'KOMEN!', statusColor: ORANGE, caption: lines(st, [[0, 'Kalau cicak dinosaur<br>masuk rumah kau,'], [48.0, 'kau nak buat apa?'], [49.6, 'Komen kat bawah.']]), setup() {
  const scene = kitchen(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const c = K.cicak(.55); scene.add(c);
  const br = grip(g, K.penyapu(1.0), 'L', [0, -.37, .04]);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.55, 3.4], [.5, 1.55, 2.8], [-.3, 1.5, -2]);
    WALL(c, -1.35, 2.25 + Math.sin(t) * .03, -3.885); c.rotation.z += .4; c.update(t, { crawl: .15, look: Math.sin(t * 1.4) * .3 });
    D.reset(g); g.position.set(.45, 0, -.6); g.rotation.y = .1; D.idle(g, t, 0); const p = g.parts;
    p.armL.rotation.z = -.35; p.armL.rotation.x = -.6; p.elbowL.rotation.x = -.6; upright(br, 0, .1);
    const pt = ramp(t, 1.4, .4) * (1 - ramp(t, 3.4, .4)); pointAtViewer(g, pt); if (t < 1.4) { p.head.rotation.y = .5; } D.brows(g, -.4); D.talk(g, st + t);
  } }; } }); }

// 18. Follow Dizzo untuk What If seterusnya! Cik… cik… cik… — waktu senja, cicak atas bumbung rumah, Dizzo melambai
{ const st = at(3.6); K.shot({ dur: 3.6, hud: false, caption: lines(st, [[0, 'Follow Dizzo untuk<br>What If seterusnya!'], [52.35, 'Cik… cik… cik…']]), setup() {
  const scene = K.outdoor({ grass: 0x4f8f3a, fogNear: 25, fogFar: 120 }); K.blueHour(scene);
  const cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  scene.add(K.road({ z: 4, along: 'x', length: 200, width: 5 }));
  for (let i = -4; i <= 4; i++) { const h = K.house(i * 7, -4, { wall: [0xe9dcc0, 0xf2e6d0, 0xdfe8e0, 0xf0e0c8][(i + 8) % 4], roof: [0x3f6f8f, 0xb5523b, 0x2f8f5a, 0x7a4fc2][(i + 8) % 4] }); K.litWindows(h); scene.add(h); }
  [[-3.5, 1.2], [3.5, 1.2], [-10.5, 1.2], [10.5, 1.2]].forEach(([x, z]) => { const l = K.lampPost(4.2, 0xffc27a, 6); l.position.set(x, 0, z); scene.add(l); });
  const tw = K.twinTowers(1.1); tw.position.set(-14, 0, -120); scene.add(tw); const kt = K.klTower(.9); kt.position.set(26, 0, -130); scene.add(kt);
  tw.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xbcd4ff); o.material.emissiveIntensity = .3; } });
  const c = K.cicak(5); c.position.set(.4, 4.55, -2.7); c.rotation.set(.5, .15, 0); scene.add(c);
  const cl = new THREE.PointLight(0xffd0a0, 10, 9, 1.4); cl.position.set(1.5, 6.5, 1); scene.add(cl);
  const ff = K.fireflies({ count: 80, w: 14, h: 3, d: 8, center: [0, 0, 1] }); scene.add(ff);
  const moon = K.moon(2); moon.position.set(-20, 40, -80); scene.add(moon);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.25, .15, smooth(k)); cam.position.set(Math.sin(a) * 7.6, lerp(1.6, 2.0, k), Math.cos(a) * 7.6); cam.lookAt(0, 3.0, -2);
    ff.update && ff.update(t);
    c.update(t, { look: Math.sin(t * 1.2) * .25 }); c.blink([52.4, 53.46, 53.96].some(x => Math.abs(st + t - x - .1) < .08) ? 1 : 0);
    D.reset(g); g.position.set(.9, 0, 1.6); g.rotation.y = -.15; D.idle(g, t, .05); D.wave(g, t, ramp(t, .2, .4) * (1 - ramp(t, 3.0, .4))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
