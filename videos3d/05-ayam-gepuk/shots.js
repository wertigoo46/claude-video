/* What If: setiap manusia mesti sarapan ayam gepuk Set D — 9:16, HD Dizzo, 15 shots cut on the voice pauses */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'LEVEL PEDAS', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', YELLOW = '#ffd84a';

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function hold(g, obj, side = 'R', face) { g.updateMatrixWorld(true); const v = V(0, -.44, .06); g.parts['elbow' + side].localToWorld(v); obj.position.copy(v); if (face) obj.lookAt(face); }
function sitPose(g, y = -.36) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.position.y = y; }
function laugh(g, t, a = 1) { g.parts.head.rotation.x -= .22 * a; g.parts.torso.rotation.x -= .05 * a + Math.sin(t * 18) * .02 * a; D.brows(g, -.6 * a); }
function holdFront(g, side = 'R', a = 1) { const p = g.parts; p['arm' + side].rotation.x = -1.05 * a; p['arm' + side].rotation.z = (side === 'R' ? .25 : -.25) * a; p['elbow' + side].rotation.x = -.9 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function armsUp(g, a = 1, t = 0, wiggle = 0) { const p = g.parts; p.armL.rotation.z = lerp(-.12, -2.6, a) + Math.sin(t * 9) * wiggle; p.armR.rotation.z = lerp(.12, 2.6, a) - Math.sin(t * 9 + 1) * wiggle; p.elbowL.rotation.z = -.3 * a; p.elbowR.rotation.z = .3 * a; }
function bellyHold(g, a = 1) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.45 * a; p.armL.rotation.z = .25 * a; p.armR.rotation.z = -.25 * a; p.elbowL.rotation.x = p.elbowR.rotation.x = -1.35 * a; }
function tableArms(g) { const p = g.parts; p.armL.rotation.x = p.armR.rotation.x = -.75; p.elbowL.rotation.x = p.elbowR.rotation.x = -.75; p.armL.rotation.z = -.15; p.armR.rotation.z = .15; }
/** hand to mouth (eating), e in 0..1 */
function eat(g, e, side = 'R') { const p = g.parts; p['arm' + side].rotation.x = lerp(-.75, -1.25, e); p['arm' + side].rotation.z = (side === 'R' ? -1 : 1) * lerp(-.15, .35, e); p['elbow' + side].rotation.x = lerp(-.75, -2.1, e); }
function flex(g, a = 1) { const p = g.parts; p.armL.rotation.z = -1.5 * a; p.armR.rotation.z = 1.5 * a; p.elbowL.rotation.z = -1.9 * a; p.elbowR.rotation.z = 1.9 * a; D.brows(g, .6 * a); }
function sweat(g) { const drops = [[-.17, .3, .1], [.18, .26, .12], [.05, .4, .17]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.022, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); d.y0 = y; return d; }); return t => drops.forEach((d, i) => { const u = (t * .6 + i * .33) % 1; d.position.y = d.y0 - u * .2; d.material.opacity = .9 * (1 - u); }); }
function tag(scene, text, w = .9, color = '#ffd84a', bg = '#16161c') { const m = K.fitSign(text, w, w * .3, { bg, color }); m.renderOrder = 5; scene.add(m); m.face = cam => m.quaternion.copy(cam.quaternion); m.pop = k => m.scale.setScalar(Math.max(.001, k)); return m; }
const SKIN = { malay: 0xc08458, chinese: 0xf0cfae, indian: 0x8a5a3a, tan: 0xd59b72 };
function customer(sc, x, z, side, o, t0 = 0) {
  const p = K.personHD(o); sc.add(p); p.x0 = x; p.z0 = z; p.side = side; p.t0 = t0;
  p.pose = (t, mode = 'eat') => { D.reset(p); sitPose(p, -.36); p.position.x = p.x0; p.position.z = p.z0; p.rotation.y = p.side; D.idle(p, t + p.t0, .05); tableArms(p);
    if (mode === 'eat') eat(p, Math.max(0, Math.sin(t * 2.4 + p.t0 * 1.7)), p.t0 % 2 ? 'L' : 'R');
    if (mode === 'happy') { laugh(p, t + p.t0, .4 + .4 * Math.max(0, Math.sin(t * 2 + p.t0))); eat(p, Math.max(0, Math.sin(t * 2.4 + p.t0 * 1.7))); } };
  return p;
}

// ---------- sets ----------
/** Bright morning street of shoplots with the twin towers behind. */
function morning({ dawn = 0, warungAt = null } = {}) {
  const sc = K.outdoor({ skyTop: dawn ? '#5a6ab8' : '#6fb2ea', skyBottom: dawn ? '#ffc47a' : '#ffe6c0', fog: dawn ? 0xf0c090 : 0xf0e2c8, fogNear: 30, fogFar: 170, grass: 0x6a6a66 });
  sc.add(K.road({ z: 6, along: 'x', length: 160, width: 6 }), K.box(80, .16, .35, 0xb8b2a6, 0, .08, 2.25));
  [[-6.6, 'KEDAI RUNCIT', '#2f6fd0', 0xe6d6b8], [0, 'KEDAI KOPI', '#b5523b', 0xf0e6d2], [6.6, 'FARMASI', '#2f8f5a', 0xd8e0e6], [-13.2, 'KEDAI GUNTING', '#7a4fc2', 0xe9cfc0], [13.2, 'KEDAI TELEFON', '#3a3a48', 0xe6e0d2]].forEach(([x, s, bg, c], i) => {
    if (warungAt !== null && Math.abs(x - warungAt) < 1) return;
    const o = K.shoplot({ w: 6.4, color: c, sign: s, signBg: bg, shutter: .25, upLit: 0, seed: 50 + i }); o.position.set(x, -.12, -7.5); sc.add(o); });
  const tw = K.twinTowers(.9); tw.position.set(-10, 0, -120); sc.add(tw);
  const kt = K.klTower(.8); kt.position.set(22, 0, -125); sc.add(kt);
  [[-4, 2.8], [4, 2.8], [-10.5, 2.8], [10.5, 2.8]].forEach(([x, z]) => sc.add(K.tree(x, z - .4, .8, x * 3 | 0)));
  const sn = K.sun(4); sn.position.set(dawn ? -30 : 30, dawn ? 6 : 40, -140); sc.add(sn);
  sc.traverse(o => { if (o.isDirectionalLight) { o.color.setHex(dawn ? 0xffc080 : 0xfff0d8); } });
  return sc;
}
/** Warung ayam gepuk with customer tables in front. */
function warungSet({ dawn = 0, tables = true } = {}) {
  const sc = morning({ dawn, warungAt: 0 });
  const w = K.warung({ w: 5.2 }); w.position.set(0, 0, -.6); sc.add(w); sc.warung = w;
  sc.tables = [];
  if (tables) [[-1.5, 1.4], [1.5, 1.4], [-1.5, 3.4], [1.5, 3.4]].forEach(([x, z], i) => {
    const tb = K.mamakTable(); tb.position.set(x, 0, z); sc.add(tb); sc.tables.push(tb);
    [-.58, .58].forEach(dx => { const ch = K.plasticChair([0xd8333a, 0x2f6fd0, 0x3f9a6a, 0xffc23a][i]); ch.position.set(x + dx, 0, z); ch.rotation.y = dx > 0 ? -PI / 2 : PI / 2; sc.add(ch); });
    const st = K.ayamGepukSet(.9, { drink: false }); st.position.set(x - .25, .74, z); sc.add(st); const st2 = K.ayamGepukSet(.9, { drink: false }); st2.position.set(x + .25, .74, z); st2.rotation.y = PI; sc.add(st2);
  });
  return sc;
}
function livingRoom() {
  const sc = K.indoor({ wall: 0xd9cdb8, floor: 0x8a5a36 });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .8; });
  return sc;
}

// 1. Bayangkan, esok ada undang-undang baru. — ruang tamu, berita TV
{ const st = at(2.78); K.shot({ dur: 2.78, leftLabel: 'BERITA', value: 'TERKINI', status: 'UNDANG-UNDANG BARU', statusColor: RED, caption: 'Bayangkan, esok ada<br>undang-undang baru.', setup() {
  const scene = livingRoom(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const sofa = K.sofa(0x4d5f7a); sofa.position.set(0, 0, -.9); sofa.rotation.y = 0; scene.add(sofa);
  const tv = K.newsTV('SARAPAN AYAM GEPUK WAJIB!', 'BERITA TERKINI', 1.5); tv.position.set(-.85, 1.2, .55); tv.rotation.y = .75; scene.add(tv);
  const stand = K.box(1.2, .6, .45, 0x6b4a2f, -.85, .3, .55); stand.rotation.y = .75; scene.add(stand);
  const lamp = K.cyl(.2, .28, .45, 0xffe2b0, 1.5, 1.45, -1.5, 24, { emissive: 0xffc070, emissiveIntensity: .8 }); scene.add(lamp, K.cyl(.03, .03, 1.2, 0x2a2a30, 1.5, .6, -1.5, 8));
  const fan = K.standFan(); fan.position.set(-1.5, 0, -1.6); scene.add(fan);
  const tvL = new THREE.PointLight(0x8fb4ff, 4, 5, 1.5); tvL.position.set(-.8, 1.3, 1.0); scene.add(tvL);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.5, 1.5, 3.9], [1.25, 1.45, 3.3], [-.35, 1.15, -.25]); fan.update(t);
    D.reset(g); g.position.set(0, 0, -.75); sitPose(g, -.3); D.idle(g, t, 0); g.parts.torso.rotation.x = .12 * ramp(t, 1.2, .4); D.brows(g, -.6 * ramp(t, 1.2, .3)); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .2 * ramp(t, 1.3, .3)));
    g.parts.armL.rotation.z = -.3; g.parts.armR.rotation.z = .3; g.parts.head.rotation.y = -.55 + .45 * ramp(t, 1.9, .4); D.talk(g, st + t);
  } }; } }); }

// 2. Setiap manusia wajib sarapan ayam gepuk Set D! — jalan pagi, set gergasi muncul, orang ramai bersorak
{ const st = at(4.27); K.shot({ dur: 4.27, leftLabel: 'SARAPAN', value: t => st + t < 6.1 ? '?' : 'SET D', status: 'WAJIB', statusColor: RED, sub: 'SEMUA MANUSIA', caption: lines(st, [[0, 'Setiap manusia wajib'], [5.0, 'Setiap manusia wajib sarapan<br>ayam gepuk Set D!']]), setup() {
  const scene = morning(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const big = K.ayamGepukSet(3.6); big.position.set(-.2, 1.0, -.4); big.rotation.x = .6; scene.add(big);
  scene.add(K.cyl(.5, .6, 1.0, 0xc9a06a, -.2, .5, -.6, 16));
  const ban = K.fitSign('WAJIB: AYAM GEPUK SET D', 3.4, .6, { bg: '#c8241a', color: '#ffe14a' }); ban.position.set(0, 3.55, -1.2); scene.add(ban);
  [-1.75, 1.75].forEach(x => scene.add(K.cyl(.05, .05, 3.6, 0xbfc4ca, x, 1.8, -1.2, 8)));
  const crowd = new THREE.Group(); scene.add(crowd); [K.crowd(5, { seed: 61, spread: .8 }), K.crowd(5, { seed: 62, spread: .8 })].forEach((c, i) => { c.position.set(i ? 1.9 : -4.5, 0, i ? .6 : .9); c.children.slice().forEach(pn => { pn.position.add(c.position); crowd.add(pn); }); });
  const confetti = []; for (let i = 0; i < 40; i++) { const c = K.box(.05, .05, .005, [0xffd84a, 0xe8333a, 0x3fa0d8, 0x7fbf4a, 0xff7a1a][i % 5], 0, 0, 0); scene.add(c); confetti.push(c); }
  const r = K.rng(4); confetti.forEach(c => c.o = [r() * 5 - 2.5, r() * 3, r() * 2 - .5, r() * 6]);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.8, 9.4], [0, 2.0, 8.2], [0, 1.5, 0]); big.update(t);
    const tp = 6.1 - st; big.scale.setScalar(3.6 * pop(t, tp - .25, .45)); big.position.y = 1.0 + Math.sin(t * 2) * .05; ban.scale.setScalar(pop(t, tp, .35));
    crowd.children.forEach((pn, i) => { D.reset(pn); pn.rotation.y = (pn.position.x < 0 ? .9 : -.9) + (i % 3 - 1) * .2; K.idle(pn, t + i); if (t > tp) armsUp(pn, ramp(t, tp + i * .03, .25), t + i, .25); pn.position.y = t > tp ? Math.abs(Math.sin(t * 8 + i)) * .1 : 0; });
    confetti.forEach(c => { const [x, y0, z, ph] = c.o; const u = ((t - tp) * .5 + y0 / 3) % 1; c.visible = t > tp; c.position.set(x + Math.sin(t * 2 + ph) * .2, 4 - u * 4, z + 1); c.rotation.set(t * 3 + ph, t * 2, ph); });
    D.reset(g); g.position.set(1.35, 0, 2.3); g.rotation.y = -.45; D.idle(g, t, .05); if (t > tp) armsUp(g, ramp(t, tp, .3), t, .2); else pointAtViewer(g, ramp(t, .2, .3)); laugh(g, t, ramp(t, tp, .3) * .6); D.talk(g, st + t);
  } }; } }); }

// 3. Hari pertama, semua orang happy gila. — warung penuh
{ const st = at(3.83); K.shot({ dur: 3.83, leftLabel: 'RAKYAT MAKAN', value: t => Math.round(lerp(3, 34, ramp(t, .2, 2.5))) + ' JUTA', status: 'HAPPY GILA', statusColor: GREEN, sub: 'HARI 1', caption: 'Hari pertama,<br>semua orang happy gila.', setup() {
  const scene = warungSet(), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  const ppl = [[-2.08, 1.4, PI / 2, { shirt: 0x3f6fd0, skin: SKIN.malay }], [-.92, 1.4, -PI / 2, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }], [.92, 1.4, PI / 2, { shirt: 0xc23b3b, skin: SKIN.chinese }], [-2.08, 3.4, PI / 2, { shirt: 0xe0b23a, skin: SKIN.indian }], [-.92, 3.4, -PI / 2, { shirt: 0x5f6b7a, skin: SKIN.chinese }], [2.08, 3.4, -PI / 2, { hijab: 0x2f4f7a, shirt: 0xd9668f, skin: SKIN.malay }]].map(([x, z, s, o], i) => customer(scene, x, z, s, o, i));
  const cook = K.personHD({ shirt: 0xffffff, skin: SKIN.malay }); cook.position.set(.3, 0, -2.0); scene.add(cook);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 2.4, 9.6], [.2, 2.2, 8.4], [0, 1.4, 1.2]); scene.warung.update(t);
    ppl.forEach(p => p.pose(t, 'happy'));
    D.reset(cook); D.idle(cook, t, 0); cook.parts.armR.rotation.x = -1.0 - Math.abs(Math.sin(t * 7)) * .5; cook.parts.elbowR.rotation.x = -.6;
    D.reset(g); g.position.set(2.0, 0, 1.6); sitPose(g, -.36); g.rotation.y = -PI / 2 + .6; D.idle(g, t, 0); tableArms(g); armsUp(g, ramp(t, .4, .3) * .9, t, .15); laugh(g, t, .8); D.talk(g, st + t);
  } }; } }); }

// 4. Pukul tujuh pagi, nasi panas, ayam rangup, sambal berapi. — close-up set di meja
{ const st = at(4.92); K.shot({ dur: 4.92, value: t => String(st + t < 14.2 ? 1 : Math.min(10, 1 + Math.round(9 * ramp(t, 14.2 - st, .5)))), status: t => st + t < 14.2 ? 'SEDAP' : 'BERAPI!', statusColor: ORANGE, sub: 'PUKUL 7 PAGI', caption: lines(st, [[0, 'Pukul tujuh pagi,'], [12.0, 'nasi panas, ayam rangup,<br>sambal berapi.']]), setup() {
  const scene = warungSet({ tables: false }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const tb = K.mamakTable(); tb.position.set(0, 0, 1.0); scene.add(tb);
  const ch = K.plasticChair(0xd8333a); ch.position.set(0, 0, .45); scene.add(ch);
  const set = K.ayamGepukSet(1.45); set.position.set(0, .74, 1.2); scene.add(set);
  const fl = K.flames(26, { w: .12, h: .55 }); scene.add(fl);
  const ck = K.box(.08, .2, .08, 0xffffff, 0, 0, 0); ck.visible = false; scene.add(ck);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.25, 1.55, 4.3], [.15, 1.5, 3.7], [0, 1.15, 1.0]); set.update(t); scene.warung.update(t);
    const tr = 12.06 - st, tc = 13.14 - st, ts = 14.2 - st, P = set.parts;
    P.rice.scale.setScalar(pop(t, tr, .3)); P.steam.visible = t > tr; P.chicken.scale.setScalar(pop(t, tc, .3)); P.sambal.scale.setScalar(1.1 * pop(t, ts, .3)); P.extras.scale.setScalar(pop(t, .2, .3)); if (P.drink) P.drink.scale.setScalar(pop(t, .3, .3));
    fl.position.copy(P.sambal.position).multiplyScalar(1.45).add(set.position); fl.update(t, ramp(t, ts + .1, .3));
    D.reset(g); g.position.set(0, 0, .4); sitPose(g, -.36); D.idle(g, t, 0); tableArms(g); g.parts.head.rotation.x = .2 - .3 * ramp(t, ts, .2);
    D.brows(g, t < ts ? -.4 : .2); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .25 * ramp(t, ts, .2))); D.talk(g, st + t);
  } }; } }); }

// 5. Tapi pukul lapan… jalan raya sunyi. — jalan kosong
{ const st = at(3.62); K.shot({ dur: 3.62, leftLabel: 'KERETA', value: '0', status: 'SUNYI', statusColor: YELLOW, sub: 'PUKUL 8 PAGI', caption: 'Tapi pukul lapan…<br>jalan raya sunyi.', setup() {
  const scene = morning(), cam = K.camera(46);
  const tw2 = K.twinTowers(1.1); tw2.position.set(120, 0, 2); tw2.rotation.y = PI / 2; scene.add(tw2);
  const tl = K.trafficLight(); tl.position.set(2.4, 0, 6.6); tl.rotation.y = PI / 2; scene.add(tl); tl.set(1);
  const bag = K.box(.2, .25, .02, 0xf2f2f2, 0, .3, 6, { transparent: true, opacity: .8 }); scene.add(bag);
  const birds = [0, 1, 2].map(i => { const b = K.bird(0x2a2a30, 1.4); scene.add(b); return b; });
  const clock = K.wallClock(8, 0, .45); clock.position.set(3.2, 2.6, -.25); scene.add(clock);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-15, 1.5, 6.6], [-12.5, 1.6, 6.4], [6, 1.9, 4.6]);
    bag.position.set(-6 + t * 1.3, .2 + Math.abs(Math.sin(t * 3)) * .5, 6 + Math.sin(t) * .4); bag.rotation.set(t * 2, t * 3, t);
    birds.forEach((b, i) => { b.position.set(-8 + t * 2 + i * .6, 4.2 + i * .3 + Math.sin(t * 2 + i) * .1, 3 - i); b.rotation.y = PI / 2; b.flap(t * 1.3 + i); });
  } }; } }); }

// 6. Sebab semua orang… beratur kat tandas. — barisan panjang
{ const st = at(4.58); K.shot({ dur: 4.58, leftLabel: 'BARISAN', value: t => Math.round(lerp(40, 380, ramp(t, .2, 3.5))) + ' ORANG', status: 'KECEMASAN!', statusColor: RED, caption: lines(st, [[0, 'Sebab semua orang…'], [20.35, 'Sebab semua orang…<br>beratur kat tandas.']]), setup() {
  const scene = morning(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const tb = K.toiletBlock(); tb.position.set(-2.6, 0, 0); scene.add(tb);
  const q = []; const r = K.rng(9);
  for (let i = 0; i < 14; i++) { const p = K.personHD({ shirt: [0x3f6fd0, 0xc23b3b, 0x3f9a6a, 0x7a4fc2, 0xe0b23a, 0x2fa3b0][i % 6], skin: [SKIN.malay, SKIN.chinese, SKIN.indian, SKIN.tan][i % 4], hijab: i % 5 === 2 ? 0xc96a7a : null, hair: 0x16110d }); p.qi = i; scene.add(p); q.push(p); }
  const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    { const e = smooth(k); cam.position.set(lerp(-1.4, .6, e), 1.7, 6.6); cam.lookAt(lerp(-2.0, .2, e), 1.4, .9); } sw(t);
    q.forEach((p, i) => { D.reset(p); const x = -1.4 + i * .62 + (i > 2 ? .7 : 0), z = .9 + (i % 2) * .18; p.position.set(x + Math.sin(t * 9 + i) * .03, 0, z); p.rotation.y = -PI / 2 + .35; p.parts.head.rotation.y = .5; D.idle(p, t + i, 0); bellyHold(p, 1); p.parts.legL.rotation.x = Math.sin(t * 10 + i) * .15; p.parts.legR.rotation.x = -Math.sin(t * 10 + i) * .15; D.brows(p, -.8); });
    D.reset(g); g.position.set(.55, 0, 1.25); g.rotation.y = -.6 + Math.sin(t * 2) * .2; D.idle(g, t, 0); bellyHold(g, 1); g.parts.legL.rotation.x = Math.sin(t * 11) * .2; g.parts.legR.rotation.x = -Math.sin(t * 11) * .2; D.brows(g, -.9); laugh(g, t, ramp(t, 2.6, .3) * .4); D.talk(g, st + t);
  } }; } }); }

// 7. Hari ketiga, harga ayam naik mendadak. — gerai ayam, harga naik
{ const st = at(3.55); K.shot({ dur: 3.55, leftLabel: 'HARGA AYAM', value: t => 'RM' + Math.round(lerp(10, 38, ramp(t, 1.9, 1.2))), status: 'NAIK MENDADAK', statusColor: RED, sub: 'HARI 3', caption: 'Hari ketiga,<br>harga ayam naik mendadak.', setup() {
  const scene = morning(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const cs = K.chickenStall(); cs.position.set(-.3, 0, .4); scene.add(cs);
  const seller = K.personHD({ shirt: 0xffffff, skin: SKIN.indian }); seller.position.set(-.3, 0, -.5); scene.add(seller);
  const arrow = K.upArrow(); arrow.position.set(1.3, 1.2, .6); scene.add(arrow);
  const crowd = K.crowd(4, { seed: 23, spread: .8 }); crowd.position.set(-3.6, 0, .9); scene.add(crowd);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.7, 6.4], [.7, 1.65, 5.6], [.2, 1.45, .7]);
    const n = lerp(10, 38, ramp(t, 1.9, 1.2)); cs.price(n); arrow.scale.setScalar(pop(t, 2.0, .35) * .6); arrow.position.y = 1.2 + ramp(t, 2.0, 1.2) * .6;
    D.reset(seller); D.idle(seller, t, 0); seller.parts.armR.rotation.z = .6 * ramp(t, 1.9, .3); seller.parts.elbowR.rotation.z = 1.2 * ramp(t, 1.9, .3);
    crowd.children.forEach((pn, i) => { D.reset(pn); pn.rotation.y = .7; K.idle(pn, t + i); D.brows(pn, -.8 * ramp(t, 2.0, .3)); });
    D.reset(g); g.position.set(1.0, 0, 1.8); g.rotation.y = -.7; D.idle(g, t, 0); D.brows(g, -.9 * ramp(t, 1.95, .2)); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .3 * ramp(t, 2.0, .2)));
    g.parts.armL.rotation.z = -.6 * ramp(t, 2.0, .2); g.parts.armR.rotation.z = .6 * ramp(t, 2.0, .2); g.parts.elbowL.rotation.z = -.8 * ramp(t, 2.0, .2); g.parts.elbowR.rotation.z = .8 * ramp(t, 2.0, .2); D.talk(g, st + t);
  } }; } }); }

// 8. Peniaga gepuk ayam dari subuh, tangan pun dah lenguh. — warung waktu subuh
{ const st = at(3.05); K.shot({ dur: 3.05, leftLabel: 'GEPUK', value: t => Math.round(lerp(980, 1360, t / 3)).toLocaleString('en-US') + 'x', status: 'TANGAN LENGUH', statusColor: ORANGE, sub: 'SUBUH', caption: 'Peniaga gepuk ayam dari subuh,<br>tangan pun dah lenguh.', setup() {
  const scene = warungSet({ dawn: 1, tables: false }), cam = K.camera(40);
  scene.warung.lesung.visible = false;
  const ls = K.lesung(1.5); ls.position.set(0, 1.03, -.55); scene.add(ls);
  const seller = K.personHD({ shirt: 0xffffff, skin: SKIN.malay, pants: 0x3a3a42 }); seller.parts.torso.add(K.box(.36, .5, .02, 0xff7a1a, 0, .2, .2)); seller.position.set(0, 0, -1.25); scene.add(seller);
  const sw = sweat(seller); const pile = []; for (let i = 0; i < 9; i++) { const c = K.ayamGepuk(1.1); c.position.set(-.9 + (i % 3) * .2, 1.06 + Math.floor(i / 3) * .06, -.7 + (i % 2) * .1); c.rotation.y = i; scene.add(c); pile.push(c); }
  const warm = new THREE.PointLight(0xffb070, 3, 5, 1.5); warm.position.set(.6, 2.0, .8); scene.add(warm);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.75, 3.4], [.45, 1.75, 2.8], [0, 1.45, -.8]); sw(t);
    const hit = Math.abs(Math.sin(t * 6)); ls.pestle.position.y = .22 + (1 - hit) * .25; ls.chicken.scale.y = .9 * (1 - .25 * (hit > .9 ? 1 : 0));
    D.reset(seller); D.idle(seller, t, 0); const p = seller.parts; p.armR.rotation.x = -1.0 - (1 - hit) * .45; p.armR.rotation.z = -.2; p.elbowR.rotation.x = -.7; hold(seller, ls.pestle, 'R'); ls.pestle.position.sub(ls.position).divideScalar(1.5); ls.pestle.position.y -= .3;
    p.armL.rotation.x = -.6 + Math.sin(t * 2) * .05; p.armL.rotation.z = .1; p.head.rotation.x = .25; D.brows(seller, -.9); p.mouth.scale.set(1.2, .6, 1);
  } }; } }); }

// 9. Susu dan air sejuk habis satu Malaysia. — depan kedai, semua minum susu
{ const st = at(3.3); K.shot({ dur: 3.3, leftLabel: 'SUSU', value: t => Math.round(100 * (1 - ramp(t, .3, 2.4))) + '%', status: 'HABIS', statusColor: RED, sub: 'SATU MALAYSIA', caption: 'Susu dan air sejuk<br>habis satu Malaysia.', setup() {
  const scene = morning(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const cb = K.conbini(); cb.position.set(0, -.12, -6.0); scene.add(cb);
  const sold = K.fitSign('SUSU HABIS!', 2.0, .55, { bg: '#e8333a', color: '#ffffff' }); sold.position.set(-.6, 3.0, -2.2); sold.rotation.z = -.06; scene.add(sold);
  const ppl = [[-1.3, .9, { shirt: 0x3f9a6a, skin: SKIN.indian }], [1.35, 1.0, { hijab: 0x6a8f6a, shirt: 0xd9668f, skin: SKIN.tan }], [-.6, -.2, { shirt: 0xc23b3b, skin: SKIN.chinese }]].map(([x, z, o], i) => { const p = K.personHD(o); p.position.set(x, 0, z); scene.add(p); p.milk = K.milkCarton(1.4, [0x3fa0d8, 0xe8333a, 0x7fbf4a][i]); scene.add(p.milk); return p; });
  const mk = K.milkCarton(1.5); scene.add(mk); const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.6, 6.6], [.2, 1.6, 5.6], [0, 1.45, .4]); sold.scale.setScalar(pop(t, 1.4, .35)); sw(t);
    ppl.forEach((p, i) => { D.reset(p); p.rotation.y = [.5, -.5, .1][i]; D.idle(p, t + i, 0); const d = Math.max(0, Math.sin(t * 2 + i)); p.parts.armR.rotation.x = -1.6 - d * .6; p.parts.elbowR.rotation.x = -1.6; p.parts.head.rotation.x = -.35 * d; hold(p, p.milk, 'R'); p.milk.rotation.set(-PI / 2 - .4, 0, 0); });
    D.reset(g); g.position.set(.15, 0, 1.6); D.idle(g, t, 0); const p = g.parts; p.armR.rotation.x = -2.0; p.armR.rotation.z = -.25; p.elbowR.rotation.x = -1.4; hold(g, mk, 'R'); mk.rotation.set(-PI / 2 - .7, 0, 0); p.head.rotation.x = -.45; D.brows(g, -.6);
  } }; } }); }

// 10. Tapi tunggu… hari ketujuh, ada benda pelik jadi. — kalendar HARI 7, suspens
{ const st = at(5.1); K.shot({ dur: 5.1, leftLabel: 'HARI', value: '7', status: 'PELIK…', statusColor: YELLOW, caption: lines(st, [[0, 'Tapi tunggu…'], [35.8, 'hari ketujuh,<br>ada benda pelik jadi.']]), setup() {
  const scene = K.indoor({ mood: 'night' }), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .3; if (o.isDirectionalLight) o.intensity = .25; });
  const cal = K.calendar(7, 'HARI'); cal.scale.setScalar(1.6); cal.position.set(-.9, 2.25, -3.8); scene.add(cal);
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
  const ppl = [[-2.08, 1.4, PI / 2, { shirt: 0x3f6fd0, skin: SKIN.malay }], [-.92, 1.4, -PI / 2, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }], [.92, 1.4, PI / 2, { shirt: 0xc23b3b, skin: SKIN.chinese }], [-2.08, 3.4, PI / 2, { shirt: 0xe0b23a, skin: SKIN.indian }]].map(([x, z, s, o], i) => customer(scene, x, z, s, o, i));
  const chs = ppl.map(() => { const c = K.chili(1.3); scene.add(c); return c; });
  const ch = K.chili(1.6); scene.add(ch);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.6, 1.6, 4.9], [2.4, 1.55, 4.1], [1.5, 1.2, 1.4]); scene.warung.update(t);
    ppl.forEach((p, i) => { p.pose(t, 'eat'); hold(p, chs[i], p.t0 % 2 ? 'L' : 'R'); });
    D.reset(g); g.position.set(2.08, 0, 1.4); sitPose(g, -.36); g.rotation.y = -PI / 2 + .9; D.idle(g, t, 0); tableArms(g); eat(g, Math.max(0, Math.sin(t * 2.2)), 'R'); hold(g, ch, 'R'); ch.rotation.set(0, 0, -.6);
    D.brows(g, 0); g.parts.eyes.forEach(e => e.scale.set(1, .55, 1)); g.parts.mouth.scale.set(1.3, .5, 1); D.talk(g, st + t);
  } }; } }); }

// 12. Lidah rakyat Malaysia dah naik level. — LEVEL UP, aura api
{ const st = at(2.8); K.shot({ dur: 2.8, leftLabel: 'LEVEL LIDAH', value: t => String(Math.round(lerp(10, 99, ramp(t, .3, 1.6)))), status: 'LEVEL UP!', statusColor: GREEN, caption: 'Lidah rakyat Malaysia<br>dah naik level.', setup() {
  const scene = morning(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const aura = K.flames(60, { w: .9, h: 2.6, color: 0xff7a1a, seed: 9 }); aura.position.set(0, 0, 1.3); scene.add(aura);
  const lv = tag(scene, 'LEVEL UP!', .9, '#16161c', '#ffd84a'); lv.position.set(0, 2.5, 1.6);
  const chs = []; for (let i = 0; i < 8; i++) { const c = K.chili(1.6); scene.add(c); chs.push(c); }
  const flag = K.flag ? K.flag() : null; if (flag) { flag.position.set(-1.6, 0, -.2); scene.add(flag); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.3, 5.6], [0, 1.4, 4.7], [0, 1.65, 1.3]); aura.update(t, ramp(t, .2, .4)); lv.face(cam); lv.pop(pop(t, .6, .35));
    chs.forEach((c, i) => { const a = t * 1.4 + i * PI / 4; c.position.set(Math.cos(a) * .9, 1.3 + Math.sin(a * 2) * .2, 1.3 + Math.sin(a) * .5); c.rotation.set(a, a * 2, 0); c.scale.setScalar(1.6 * pop(t, .3 + i * .05, .3)); });
    D.reset(g); g.position.set(0, 0, 1.3); D.idle(g, t, 0); flex(g, ramp(t, .25, .35)); g.parts.mouth.scale.set(1.4, 1.2, 1.1); g.position.y = Math.abs(Math.sin(t * 6)) * .03; D.talk(g, st + t);
  } }; } }); }

// 13. Dan sekarang, sarapan biasa rasa… kosong. — kopitiam, roti bakar, muka kosong
{ const st = at(5.2); K.shot({ dur: 5.2, leftLabel: 'RASA', value: t => Math.round(100 * (1 - ramp(t, 2.3, 1.8))) + '%', status: 'KOSONG', statusColor: '#bfc4ca', sub: 'ROTI BAKAR', caption: lines(st, [[0, 'Dan sekarang,'], [46.5, 'sarapan biasa rasa…<br>kosong.']]), setup() {
  const scene = morning(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#9aa8b8', '#d8d4cc');
  const tb = K.table({ w: 1.1, d: .8, h: .74, color: 0xf2f0ec }); tb.position.set(0, 0, 1.6); scene.add(tb);
  const ch = K.plasticChair(0x2f6fd0); ch.position.set(0, 0, 1.05); scene.add(ch);
  const ks = K.kopitiamSet(1.4); ks.position.set(0, .74, 1.8); scene.add(ks);
  const toast = K.box(.2, .03, .16, 0xd9a050, 0, 0, 0); scene.add(toast);
  const flyM = K.mosquito ? K.mosquito(.5) : null; if (flyM) scene.add(flyM);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.45, 4.2], [.2, 1.42, 3.6], [0, 1.1, 1.4]);
    D.reset(g); g.position.set(0, 0, 1.0); sitPose(g, -.36); D.idle(g, t, 0); tableArms(g); const ch2 = Math.max(0, Math.sin(t * 1.6)); eat(g, ch2, 'R'); hold(g, toast, 'R'); toast.rotation.set(.3, .2, 1.2);
    D.brows(g, 0); g.parts.eyes.forEach(e => e.scale.set(1, lerp(1, .45, ramp(t, 2.2, .6)), 1)); g.parts.mouth.scale.set(1.2, .4 + ch2 * .5, 1); g.parts.head.rotation.z = .08 * ramp(t, 3, .5);
    if (flyM) { flyM.position.set(.3 + Math.sin(t * 3) * .25, 1.9 + Math.sin(t * 4) * .1, 1.2 + Math.cos(t * 2.5) * .2); flyM.flap(t); }
    D.talk(g, st + t);
  } }; } }); }

// 14. Kalau kau kena makan ayam gepuk tiap pagi, kau pilih sambal level berapa? — mangkuk sambal level
{ const st = at(4.25); K.shot({ dur: 4.25, leftLabel: 'SAMBAL', value: '?', status: 'LEVEL BERAPA?', statusColor: ORANGE, sub: 'KOMEN BAWAH', caption: lines(st, [[0, 'Kalau kau kena makan<br>ayam gepuk tiap pagi,'], [52.7, 'kau pilih sambal<br>level berapa?']]), setup() {
  const scene = warungSet(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g); scene.warung.banner.visible = false;
  const lv = [[1, 0xe8642a], [3, 0xd8401a], [5, 0xc8241a], [10, 0x8a0a0a]].map(([n, c], i) => { const gr = new THREE.Group(); gr.add(K.cyl(.13, .09, .1, 0xf2efe6, 0, .05, 0, 16), K.cyl(.12, .12, .01, c, 0, .1, 0, 16)); scene.add(gr); gr.tg = tag(scene, 'LEVEL ' + n, .5, n === 10 ? '#ffffff' : '#ffd84a', n === 10 ? '#c8241a' : '#16161c'); gr.fl = K.flames(10, { w: .08, h: .3 + i * .1 }); scene.add(gr.fl); return gr; });
  const q = K.label('?', 1.0, '#ff7a1a'); q.position.set(-.5, 2.8, 2.9); scene.add(q);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.85, 8.4], [.2, 1.85, 7.6], [0, 1.65, 2.7]); scene.warung.update(t); q.pop(pop(t, .5, .35));
    lv.forEach((o, i) => { const a = -PI * .85 + i * PI * .57 + Math.sin(t * .8) * .1, s = pop(t, .3 + i * .18, .35); o.position.set(Math.cos(a) * .78, 1.35 + Math.sin(t * 2 + i) * .06 + (i % 2) * .25, 2.85 + Math.sin(a) * .3); o.scale.setScalar(1.6 * s); o.rotation.x = .3;
      o.tg.position.copy(o.position).add(V(0, .38, 0)); o.tg.face(cam); o.tg.pop(s); o.fl.position.copy(o.position).add(V(0, .15, 0)); o.fl.update(t, s * (.3 + i * .23)); });
    D.reset(g); g.position.set(0, 0, 2.6); D.idle(g, t, .05); pointAtViewer(g, ramp(t, .3, .35)); g.parts.head.rotation.z = .1; D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 15. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — warung pagi keemasan, Dizzo lambai
{ const st = at(4.05); K.shot({ dur: 4.05, hud: false, caption: 'Komen kat bawah. Follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = warungSet({ dawn: 1 }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const ppl = [[-2.08, 1.4, PI / 2, { shirt: 0x3f6fd0, skin: SKIN.malay }], [-.92, 1.4, -PI / 2, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }], [.92, 1.4, PI / 2, { shirt: 0xc23b3b, skin: SKIN.chinese }], [-2.08, 3.4, PI / 2, { shirt: 0xe0b23a, skin: SKIN.indian }], [2.08, 3.4, -PI / 2, { shirt: 0x7a4fc2, skin: SKIN.malay }]].map(([x, z, s, o], i) => customer(scene, x, z, s, o, i));
  const set = K.ayamGepukSet(1.1, { drink: false }); scene.add(set);
  const sms = scene.tables.map(tb => { const s = K.steam(4); s.position.set(tb.position.x, .92, tb.position.z); scene.add(s); return s; });
  const birds = [0, 1, 2, 3].map(i => { const b = K.bird(0x2a2a30, 1.2); scene.add(b); return b; });
  const fill = new THREE.PointLight(0xffc488, 3.5, 6, 1.5); fill.position.set(.8, 2.4, 5.2); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)), r = lerp(10.2, 8.9, smooth(k));
    cam.position.set(Math.sin(a) * r, lerp(1.5, 1.85, k), 2.6 + Math.cos(a) * r); cam.lookAt(0, 2.2, 1.4);
    scene.warung.update(t); sms.forEach(s => s.update(t)); set.update(t); ppl.forEach(p => p.pose(t, 'happy'));
    birds.forEach((b, i) => { b.position.set(-5 + t * 1.6 + i * .8, 5 + i * .35 + Math.sin(t * 2 + i) * .1, -1 - i); b.rotation.y = PI / 2; b.flap(t * 1.3 + i); });
    D.reset(g); g.position.set(-.1, 0, 2.6); g.rotation.y = .1; D.idle(g, t, .05); holdFront(g, 'L', .9); hold(g, set, 'L'); set.rotation.set(0, 0, 0); set.position.y -= .05;
    D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.4, .5))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
