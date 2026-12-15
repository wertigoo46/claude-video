/* What If: dunia tanpa nyamuk — 9:16, HD Dizzo, 17 shots cut on the voice pauses */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'NYAMUK', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a';

// ---------- sets ----------
function city() {
  const sc = K.outdoor({ skyTop: '#6fa8e6', skyBottom: '#fde9c4', fog: 0xeadfca, fogNear: 30, fogFar: 170 });
  sc.add(K.road({ z: -9, along: 'x', length: 120 }));
  [[-8, -16, 0x3f6f8f], [0, -18, 0xb5523b], [8, -16, 0x4f7a4a], [-15, -14, 0xa0603a], [15, -15, 0x3f6f8f]].forEach(([x, z, roof]) => sc.add(K.house(x, z, { roof })));
  [[-4, -6, 1.1, 2], [5, -6.5, 1.3, 4], [-10, -8, 1.4, 6], [11, -9, 1.2, 8], [-6, -24, 1.5, 3], [6, -25, 1.4, 5]].forEach(a => sc.add(K.tree(...a)));
  const c1 = K.car(0x2f6fb8); c1.position.set(-3, 0, -9.6); c1.rotation.y = PI / 2; const c2 = K.car(0xc23b3b); c2.position.set(6, 0, -8.4); c2.rotation.y = -PI / 2; sc.add(c1, c2);
  const tw = K.twinTowers(.8); tw.position.set(4, 0, -90); sc.add(tw);
  const kt = K.klTower(.8); kt.position.set(-22, 0, -95); sc.add(kt);
  sc.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === K.SNOW && o.geometry.type === 'CylinderGeometry') o.material.color.setHex(0xc9d2dc); });
  return sc;
}
function kampung({ mood, lit = false } = {}) {
  const sc = K.outdoor({ mood, fogNear: 25, fogFar: 140, grass: 0x5f9a44 });
  const pd = K.paddy({ w: 30, d: 14, rows: 30, per: 70 }); pd.position.set(0, 0, -16); sc.add(pd); sc.paddy = pd;
  sc.houses = [[-5.5, -7, 0x9a6a42], [5, -8.5, 0x8a5a3a], [-13, -10, 0xa87a4a], [13, -11, 0x9a6a42]].map(([x, z, wall], i) => { const h = K.kampungHouse({ wall, lit }); h.position.set(x, 0, z); h.rotation.y = i % 2 ? -.25 : .25; sc.add(h); return h; });
  [[-2.8, -4.5, 1, 1], [2.6, -5, 1.1, 2], [-9, -6, 1.2, 3], [9.5, -6.5, 1, 4], [-17, -9, 1.3, 5], [17, -8, 1.2, 6], [-6, -26, 1.4, 7], [7, -27, 1.3, 8]].forEach(a => sc.add(K.coconutTree(...a)));
  [[-34, -90, 1.8], [-4, -100, 2.2], [30, -92, 1.9]].forEach(([x, z, s]) => sc.add(K.mountain(x, z, s, mood === 'night' ? 0x1c2238 : mood === 'dusk' ? 0x5a5a6a : 0x7f9f8a)));
  return sc;
}
/** Pond / paddy water you can see into: ground lowered, banks on the sides. */
function pond({ mood } = {}) {
  const sc = K.outdoor({ mood, fogNear: 20, fogFar: 120, grass: 0x5f9a44 });
  const gr = sc.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry'); gr.position.y = -.7; gr.material.color.setHex(0x5a4a32);
  const w = K.water(60); w.material.opacity = .55; w.material.color.setHex(0x5f8f86); sc.add(w); sc.water = w;
  sc.add(K.box(60, .85, 40, 0x5f9a44, 0, -.28, -34), K.box(14, .85, 30, 0x5f9a44, -10, -.28, 6), K.box(14, .85, 30, 0x5f9a44, 10, -.28, 6));
  sc.add(K.box(8, .85, .9, 0x6aa04a, 0, -.28, -2.4));
  const pd = K.paddy({ w: 7, d: 5, rows: 14, per: 34 }); pd.position.set(0, -.12, -6); sc.add(pd);
  for (let i = 0; i < 10; i++) { const r = K.cyl(.012, .018, .9 + (i % 3) * .2, 0x7f9a3a, -2.8 + i * .12, .3, -1.5 - (i % 4) * .3, 6); r.rotation.z = (i % 2 ? .1 : -.12); sc.add(r); }
  const h = K.kampungHouse({ wall: 0x9a6a42 }); h.position.set(4.5, .15, -13); h.rotation.y = -.3; sc.add(h);
  [[-5, -11, 1.1, 1], [7.5, -9, 1, 2], [-8.5, -14, 1.2, 3]].forEach(([x, z, s, sd]) => { const c = K.coconutTree(x, z, s, sd); c.position.y = .15; sc.add(c); });
  return sc;
}
function lie(g, y = .62, z = 1.2) { g.rotation.x = -PI / 2; g.position.set(0, y, z); }
function armsUp(g, a = 1, t = 0, wiggle = 0) { const p = g.parts; p.armL.rotation.z = lerp(-.12, -2.6, a) + Math.sin(t * 9) * wiggle; p.armR.rotation.z = lerp(.12, 2.6, a) - Math.sin(t * 9 + 1) * wiggle; p.elbowL.rotation.z = -.3 * a; p.elbowR.rotation.z = .3 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function sitPose(g, y = -.3) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.position.y = y; }
function laugh(g, t, a = 1) { g.parts.head.rotation.x -= .25 * a; g.parts.torso.rotation.x -= .06 * a + Math.sin(t * 18) * .02 * a; D.brows(g, -.6 * a); }
function swarm(sc, n, box, s = .8, seed = 1) {
  const r = K.rng(seed), list = [];
  for (let i = 0; i < n; i++) { const m = K.mosquito(s); m.base = [box[0] + (r() - .5) * box[3], box[1] + (r() - .5) * box[4], box[2] + (r() - .5) * box[5]]; m.ph = r() * 6.28; sc.add(m); list.push(m); }
  list.update = (t, amp = 1) => list.forEach(m => { const [x, y, z] = m.base; m.position.set(x + Math.sin(t * 2.1 + m.ph) * .3 * amp, y + Math.sin(t * 3.3 + m.ph) * .15 * amp, z + Math.cos(t * 1.7 + m.ph) * .25 * amp); m.rotation.y = Math.atan2(Math.cos(t * 2.1 + m.ph), -Math.sin(t * 1.7 + m.ph)); m.flap(t + m.ph); });
  return list;
}
let sparkTex = null;
function sparkle(color = 0xffffff) {
  if (!sparkTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); sparkTex = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); return s;
}

// 1. Bayangkan esok pagi… — malam, nyamuk kacau Dizzo atas katil
{ const st = at(2.45); K.shot({ dur: 2.45, hud: false, caption: 'Bayangkan esok pagi…', setup() {
  const scene = K.indoor({ mood: 'night' }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const bed = K.bed(0xff7a1a); bed.scale.z = 1.15; bed.position.set(0, 0, -.05); scene.add(bed);
  const blanket = K.box(1.5, .1, 1.35, 0xf2e6c8, 0, .82, .6); scene.add(blanket);
  scene.add(K.box(.6, .6, .5, 0x6b4a2f, -1.2, .3, -.9));
  const lampL = new THREE.PointLight(0xffb070, 4, 5, 1.6); lampL.position.set(-1.2, 1.2, -.6); scene.add(lampL, K.cyl(.16, .22, .4, 0xffe2b0, -1.2, .8, -.9, 24, { emissive: 0xffb070, emissiveIntensity: .8 }));
  const clock = K.sign('03:00', .8, .3, { bg: '#16161c', color: '#ff5a4a' }); clock.position.set(-1.2, .62, -.64); scene.add(clock);
  const ms = swarm(scene, 6, [0, 1.15, -.7, .9, .4, .5], .45, 3);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.9, 2.5, 3.6], [1.6, 2.35, 3.1], [0, .75, -.2]);
    D.reset(g); lie(g); D.idle(g, t, 0); g.parts.head.rotation.y = Math.sin(t * 3) * .35; D.brows(g, .9);
    g.parts.armR.rotation.z = 1.4 + Math.sin(t * 9) * .6; g.parts.elbowR.rotation.z = .6;   // swatting
    D.talk(g, st + t); ms.update(t);
  } }; } }); }

// 2. semua nyamuk kat dunia ni hilang — bandar KL, nyamuk lenyap satu-satu
{ const st = at(2.7); K.shot({ dur: 2.7, value: t => Math.round(lerp(100, 0, ramp(t, .5, 1.8))) + '%', status: 'HILANG', statusColor: GREEN, sub: 'SELURUH DUNIA', caption: 'semua nyamuk kat dunia ni<br>hilang.', setup() {
  const scene = city(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const ms = swarm(scene, 14, [0, 2.2, 1.6, 2.2, 1.6, 1.4], 1.0, 7);
  const sp = ms.map(() => { const s = sparkle(0xfff2c0); scene.add(s); return s; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 2.0, 6.4], [.1, 2.1, 5.6], [0, 2.3, -2]); ms.update(t);
    ms.forEach((m, i) => { const t0 = .5 + i * .12, v = ramp(t, t0, .18); m.scale.setScalar(Math.max(.001, 1 - v)); m.visible = v < 1; sp[i].position.copy(m.position); const f = clamp((t - t0) / .45); sp[i].material.opacity = f > 0 && f < 1 ? Math.sin(f * PI) : 0; sp[i].scale.setScalar(.2 + f * .5); });
    D.reset(g); g.position.set(0, 0, -.6); D.idle(g, t, .15); g.parts.head.rotation.x = -.2; D.brows(g, -.2 - .5 * ramp(t, 1.5, .4)); D.talk(g, st + t);
  } }; } }); }

// 3. Tak ada lagi bunyi "ngiiing" tepi telinga waktu nak tidur. — tidur lena
{ const st = at(3.85); K.shot({ dur: 3.85, value: '0', status: 'SENYAP', statusColor: GREEN, sub: 'TIDUR LENA', caption: 'Tak ada lagi bunyi "ngiiing"<br>tepi telinga waktu nak tidur.', setup() {
  const scene = K.indoor({ mood: 'night' }), cam = K.camera(34), g = K.dizzoHD(); scene.add(g);
  const bed = K.bed(0xff7a1a); bed.scale.z = 1.15; bed.position.set(0, 0, -.05); scene.add(bed);
  scene.add(K.box(1.5, .1, 1.35, 0xf2e6c8, 0, .82, .6));
  const moonL = new THREE.PointLight(0xc8d4ff, 4, 6, 1.4); moonL.position.set(.8, 2.4, .2); scene.add(moonL);
  const zz = ['z', 'z', 'Z'].map((c, i) => { const l = K.label(c, .5 + i * .15, '#cfe0ff'); scene.add(l); return l; });
  const m = K.mosquito(.7); scene.add(m); const sp = sparkle(0xcfe0ff); scene.add(sp);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 2.5, 1.2], [.75, 2.25, .85], [0, .8, -.55]);
    D.reset(g); lie(g); D.idle(g, t, 0); g.parts.eyes.forEach(e => e.scale.y = .1); g.parts.head.rotation.y = .25; g.parts.mouth.scale.set(.7, .6, 1);
    zz.forEach((l, i) => { const u = ((t * .35 + i / 3) % 1); l.position.set(.25 + u * .4, .95 + u * .7, -.75); l.material.opacity = Math.sin(u * PI); });
    const v = ramp(t, 1.4, .25); m.position.set(.25 + Math.sin(t * 5) * .08, 1.0 + Math.sin(t * 7) * .05, -.65); m.flap(t); m.scale.setScalar(Math.max(.001, 1 - v)); m.visible = v < 1;
    sp.position.copy(m.position); const f = clamp((t - 1.4) / .5); sp.material.opacity = f > 0 && f < 1 ? Math.sin(f * PI) : 0; sp.scale.setScalar(.15 + f * .3);
  } }; } }); }

// 4. Aman gila weh! — pagi, bangun regang badan sambil gelak
{ const st = at(2.42); K.shot({ dur: 2.42, value: '0', status: 'AMAN', statusColor: GREEN, sub: 'PAGI', caption: 'Aman gila weh!', setup() {
  const scene = K.indoor({ wall: 0xe6d6b8, floor: 0xa9713f }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const bed = K.bed(0xff7a1a); bed.rotation.y = PI / 2; bed.position.set(.2, 0, -.9); scene.add(bed);
  const sunL = new THREE.PointLight(0xffd59a, 6, 7, 1.4); sunL.position.set(2.6, 2.4, -3); scene.add(sunL);
  const fan = K.standFan(); fan.position.set(-1.1, 0, -1.6); scene.add(fan);
  const plant = new THREE.Group(); plant.add(K.cyl(.18, .14, .35, 0xb5603a, 0, .18, 0, 16)); [0, 1, 2, 3, 4].forEach(i => { const l = K.ball(.16, 0x4f9a3a, Math.cos(i * 1.3) * .12, .5 + (i % 2) * .12, Math.sin(i * 1.3) * .12); l.scale.set(.6, 1.2, .6); plant.add(l); }); plant.position.set(1.4, 0, -1.6); scene.add(plant);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.6, 4.6], [.4, 1.55, 3.9], [.2, 1.25, -.6]); fan.update(t);
    D.reset(g); g.position.set(.2, 0, -.55); sitPose(g, -.22); armsUp(g, smooth(clamp(t / .6)), t, .05); D.idle(g, t, 0);
    laugh(g, t, ramp(t, .6, .3)); D.talk(g, st + t);
  } }; } }); }

// 5. Hari pertama, semua orang bersorak.
{ const st = at(1.98); K.shot({ dur: 1.98, value: '0', status: 'HARI 1', statusColor: GREEN, sub: 'BERSORAK', caption: 'Hari pertama,<br>semua orang bersorak.', setup() {
  const scene = city(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const crowd = K.crowd(8, { seed: 21, spread: 1.15 }); crowd.position.set(-1.9, 0, -2.6); scene.add(crowd);
  const banner = K.sign('BYE NYAMUK!', 2.3, .55, { bg: '#ff7a1a', color: '#ffffff' }); banner.position.set(0, 3.1, -4.2); scene.add(banner);
  [-1.15, 1.15].forEach(x => scene.add(K.cyl(.04, .04, 3.2, 0xd9dde2, x, 1.6, -4.25, 8)));
  const conf = K.snowfall({ count: 260, w: 6, h: 4, d: 4, center: [0, 0, -.5], size: .07, speed: .8, seed: 8 }); conf.material.color.setHex(0xffc23a); scene.add(conf);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.7, 6.2], [0, 1.75, 5.4], [0, 1.7, -1.5]); conf.update(t);
    D.reset(g); g.position.set(.1, 0, .6); D.idle(g, t, 0); armsUp(g, ramp(t, .1, .3), t, .15); laugh(g, t, .6); D.talk(g, st + t);
    crowd.children.forEach((pn, i) => { pn.rotation.y = (i % 3 - 1) * .2; armsUp(pn, .9, t + i, .2); pn.position.y = Math.abs(Math.sin(t * 7 + i)) * .12; });
  } }; } }); }

// 6. Kes denggi kat Malaysia jatuh mendadak. — klinik
{ const st = at(2.35); K.shot({ dur: 2.35, leftLabel: 'KES DENGGI', value: t => Math.round(lerp(100, 3, ramp(t, .2, 1.6))) + '%', status: 'JATUH', statusColor: GREEN, sub: 'MALAYSIA', caption: 'Kes denggi kat Malaysia<br>jatuh mendadak.', setup() {
  const scene = city(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const kl = K.house(0, -4.2, { wall: 0xf4f6f8, roof: 0x3f8f7a, door: 0x9fc4dc }); scene.add(kl);
  const sg = K.sign('KLINIK', 2.2, .55, { bg: '#ffffff', color: '#1f6f5a' }); sg.position.set(.2, 2.65, -1.62); scene.add(sg);
  const cross = new THREE.Group(); cross.add(K.box(.5, .14, .05, 0xe8333a), K.box(.14, .5, .05, 0xe8333a)); cross.position.set(-1.25, 2.65, -1.62); scene.add(cross);
  const board = new THREE.Group(); board.position.set(.75, 0, -.3); scene.add(board);
  board.add(K.box(1.1, .8, .06, 0xffffff, 0, 1.6, 0), K.cyl(.03, .03, 1.2, 0x8a8f96, -.4, .6, -.05, 8), K.cyl(.03, .03, 1.2, 0x8a8f96, .4, .6, -.05, 8));
  const bars = [0, 1, 2, 3].map(i => { const b = K.box(.16, 1, .03, i < 2 ? 0xe8333a : 0x3fae6a, -.33 + i * .22, 1.25, .04); board.add(b); return b; });
  const ar = K.upArrow(0x3fae6a); ar.rotation.z = PI; ar.scale.setScalar(.45); ar.position.set(.75, 2.75, -.2); scene.add(ar);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.7, 6.0], [.2, 1.7, 5.3], [.2, 1.6, -1]);
    const d = ramp(t, .2, 1.6); bars.forEach((b, i) => { const h = lerp(.6, .05, d * (i / 3)) + (i === 0 ? .1 : 0); b.scale.y = h / 1; b.position.y = 1.25 - .3 + h / 2; });
    ar.position.y = 2.75 - ramp(t, .5, 1.2) * .5; ar.scale.setScalar(.45 * pop(t, .4, .35));
    D.reset(g); g.position.set(-.35, 0, .5); g.rotation.y = .35; D.idle(g, t, 0); D.point(g, ramp(t, .3, .3) * .9, .2); g.parts.armR.rotation.y = .6; D.brows(g, -.4); D.talk(g, st + t);
  } }; } }); }

// 7. Ubat nyamuk, losyen, raket elektrik… semua dah tak laku. — kedai runcit
{ const st = at(4.15); K.shot({ dur: 4.15, leftLabel: 'JUALAN', value: t => Math.round(lerp(100, 0, ramp(t, 2.6, 1.0))) + '%', status: 'TAK LAKU', statusColor: RED, sub: 'KEDAI RUNCIT', caption: lines(15.75, [[0, 'Ubat nyamuk, losyen,<br>raket elektrik…'], [18.5, 'semua dah tak laku.']]), setup() {
  const scene = city(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const sh = K.shop('KEDAI RUNCIT', { wall: 0xf3e2c0, awning: 0x2f8f5a }); sh.position.set(0, 0, -2.8); scene.add(sh);
  sh.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === K.SNOW) o.material.color.setHex(0xd8c8a8); });
  sh.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 4.4) o.scale.setScalar(.62); });
  const tb = K.table({ w: 1.7, d: .8, h: .9, color: 0x8a5a32 }); tb.position.set(-.15, 0, -.6); scene.add(tb);
  const coils = [-.75, -.45].map((x, i) => { const c = K.mosquitoCoil(.9); c.position.set(x, .93, -.55 + i * .2); scene.add(c); return c; });
  const box1 = K.box(.35, .28, .22, 0x2f8f5a, -.62, 1.04, -.88); scene.add(box1);
  [[-.2, 0x3fa0d8], [-.02, 0x3fa0d8], [.16, 0xd84f8f]].forEach(([x, c]) => { const l = K.lotion(c, 1); l.position.set(x, .9, -.45); scene.add(l); });
  [.42, .6].forEach((x, i) => { const r = K.racket(i ? 0x3fa0ff : 0xffc21a, 1); r.position.set(x, .92, -.75); r.rotation.set(-.25, 0, -.15 + i * .3); scene.add(r); });
  const sale = K.sign('DISKAUN 90%', 1.9, .5, { bg: '#e8333a', color: '#ffffff' }); sale.position.set(-.35, 2.5, -2.72); sale.rotation.z = .06; scene.add(sale);
  const keeper = K.personHD({ shirt: 0x5f6b7a, pants: 0x2c3a5a, skin: 0xc08458, hair: 0x16110d }); keeper.position.set(-.3, 0, -1.55); scene.add(keeper);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.6, 5.4], [.2, 1.55, 4.7], [.1, 1.45, -.8]); coils.forEach(c => c.update(t));
    sale.scale.setScalar(pop(t, 2.75, .35));
    D.reset(keeper); D.idle(keeper, t, .1); D.brows(keeper, .8 * ramp(t, 2.6, .3)); keeper.parts.head.rotation.x = .2 * ramp(t, 2.6, .4);
    D.reset(g); g.position.set(.6, 0, -.05); g.rotation.y = -.5; D.idle(g, t, 0);
    D.point(g, ramp(t, .2, .3) * (1 - ramp(t, 2.5, .3)), -.3); g.parts.armR.rotation.y = .9 * (1 - ramp(t, 2.5, .3));
    laugh(g, t, ramp(t, 2.8, .3)); D.talk(g, st + t);
  } }; } }); }

// 8. Kat seluruh dunia, lebih enam ratus ribu nyawa … sebab malaria… — globe
{ const st = at(5.2); K.shot({ dur: 5.2, leftLabel: 'NYAWA / TAHUN', value: t => Math.round(lerp(0, 600000, ramp(t, .4, 2.6))).toLocaleString('en-US'), status: 'MALARIA', statusColor: RED, caption: lines(19.9, [[0, 'Kat seluruh dunia,<br>lebih enam ratus ribu nyawa'], [23.15, 'yang hilang setiap tahun<br>sebab malaria…']]), setup() {
  const scene = K.space(), cam = K.camera(40);
  const pl = K.planet({ radius: 2.4, seed: 7, cracks: 0 }); scene.add(pl);
  const r = K.rng(4), dots = [];
  for (let i = 0; i < 46; i++) { const lat = (r() - .5) * 1.0, lon = r() * 2.2 - .4, v = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)).multiplyScalar(2.42); const s = sparkle(0xff3a2a); s.position.copy(v); s.ph = r() * 6.28; pl.add(s); dots.push(s); }
  const mq = K.mosquito(3); mq.position.set(.9, 2.6, 1.2); scene.add(mq);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, .8, 15.5], [0, .5, 13.5], [0, .6, 0]); pl.rotation.y = -.3 + t * .12;
    dots.forEach((s, i) => { s.material.opacity = ramp(t, .3 + i * .05, .3) * (.6 + .4 * Math.sin(t * 4 + s.ph)); s.scale.setScalar(.35); });
    mq.flap(t); mq.position.set(.6 + Math.sin(t * 1.2) * .3, 3.6 + Math.sin(t * 2) * .1, 1.2); mq.rotation.y = -.6 + Math.sin(t) * .3;
  } }; } }); }

// 9. kini selamat. — kampung, keluarga gembira
{ const st = at(1.9); K.shot({ dur: 1.9, leftLabel: 'NYAWA', value: '600,000', status: 'SELAMAT', statusColor: GREEN, caption: 'kini selamat.', setup() {
  const scene = kampung(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const s = K.sun(3); s.position.set(-8, 14, -70); scene.add(s);
  const fam = [K.personHD({ shirt: 0xd9668f, skin: 0xa66a42, hijab: 0xe9d8c4, pants: 0x3a3a42 }), K.personHD({ shirt: 0x3f6fd0, skin: 0xa66a42, hair: 0x16110d }), K.personHD({ shirt: 0xe0b23a, skin: 0xa66a42, hair: 0x16110d, scale: .6 }), K.personHD({ shirt: 0x3f9a6a, skin: 0xa66a42, longHair: true, scale: .55 })];
  [[-1.0, -1.6], [-.35, -1.7], [-.75, -.6], [-.15, -.7]].forEach(([x, z], i) => { fam[i].position.set(x, 0, z); scene.add(fam[i]); });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.5, 5.4], [.1, 1.45, 4.7], [-.2, 1.3, -1]);
    fam.forEach((p, i) => { D.reset(p); D.idle(p, t + i, .1); if (i > 1) { armsUp(p, .9, t + i, .2); p.position.y = Math.abs(Math.sin(t * 7 + i)) * .1; } else { p.parts.armL.rotation.z = -.5; } });
    D.reset(g); g.position.set(.5, 0, .1); g.rotation.y = -.35; D.idle(g, t, 0); D.wave(g, t, ramp(t, .2, .3)); D.brows(g, -.4); D.talk(g, st + t);
  } }; } }); }

// 10. Eh, tapi tunggu. Ada satu benda yang tak ada siapa jangka. — close-up suram
{ const st = at(4.5); K.shot({ dur: 4.5, value: '0', status: 'TUNGGU…', statusColor: ORANGE, caption: lines(27.0, [[0, 'Eh, tapi tunggu.'], [28.3, 'Ada satu benda yang<br>tak ada siapa jangka.']]), setup() {
  const scene = kampung({ mood: 'dusk' }), cam = K.camera(30), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#2a2f4a', '#8a6a6a'); scene.fog.color.setHex(0x6a5a62);
  const rim = new THREE.PointLight(0xff9a5a, 3, 5, 1.5); rim.position.set(-1, 2.5, -1); scene.add(rim);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 2.05, 2.7], [.3, 2.0, 1.7], [0, 1.95, 0]);
    D.reset(g); g.rotation.y = lerp(-.6, .1, ramp(t, .2, .6)); D.idle(g, t, 0); D.brows(g, .3 + .6 * ramp(t, 1.3, .4));
    g.parts.armR.rotation.z = ramp(t, .1, .3) * (1 - ramp(t, 1.2, .3)) * 2.4; g.parts.elbowR.rotation.z = .4 * ramp(t, .1, .3);   // finger up: wait
    D.talk(g, st + t);
  } }; } }); }

// 11. Jentik-jentik dalam longkang dan sawah tu… sebenarnya makanan ikan dan katak.
{ const st = at(5.35); K.shot({ dur: 5.35, leftLabel: 'JENTIK-JENTIK', value: '0', status: 'MAKANAN', statusColor: ORANGE, sub: 'IKAN & KATAK', caption: lines(31.5, [[0, 'Jentik-jentik dalam longkang<br>dan sawah tu…'], [34.4, 'sebenarnya makanan<br>ikan dan katak.']]), setup() {
  const scene = pond(), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const lv = []; for (let i = 0; i < 16; i++) { const l = K.larva(1.4); l.position.set(-.6 + (i % 8) * .15, -.03, .5 - Math.floor(i / 8) * .35 + (i % 3) * .06); l.rotation.y = i; l.ph = i; scene.add(l); lv.push(l); }
  const fishes = [0xff8a3a, 0xe0b23a, 0xc0c8d0, 0xff8a3a, 0xc0c8d0].map((c, i) => { const f = K.fish(c, 1); f.ph = i * 1.3; scene.add(f); return f; });
  const pad = K.cyl(.32, .32, .02, 0x4f8f3a, .4, .01, .65, 24); scene.add(pad); const fr = K.frog(); fr.position.set(.4, .02, .65); fr.rotation.y = -.9; scene.add(fr);
  const tongue = K.box(.02, .01, 1, 0xe8607a, 0, 0, 0); tongue.visible = false; scene.add(tongue);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.9, 3.9], [.05, 1.75, 3.3], [0, .75, -1.1]); scene.water.set(0, t);
    lv.forEach(l => l.wiggle(t + l.ph));
    fishes.forEach((f, i) => { const a = t * .6 + f.ph; f.position.set(Math.sin(a) * .6, -.28 - (i % 2) * .12, .1 + Math.cos(a) * .5); f.rotation.y = a + PI / 2; f.swim(t + i); });
    fr.croak(t); const u = clamp((t - 3.4) / .35); const tip = lv[15].position;
    if (u > 0 && u < 1) { const s = Math.sin(u * PI); tongue.visible = true; const from = new THREE.Vector3(.3, .2, .8), dir = tip.clone().sub(from); tongue.position.copy(from.clone().add(dir.clone().multiplyScalar(s / 2))); tongue.lookAt(tip); tongue.scale.z = dir.length() * s; } else tongue.visible = false;
    lv[15].visible = t < 3.6;
    D.reset(g); g.position.set(-.45, .15, -2.4); g.rotation.y = .3; D.idle(g, t, 0); D.point(g, ramp(t, .3, .3) * .7, -.8); g.parts.armR.rotation.y = .4; D.talk(g, st + t);
  } }; } }); }

// 12. Bila semua hilang, ikan kecil mula berkurang.
{ const st = at(3.0); K.shot({ dur: 3.0, leftLabel: 'IKAN KECIL', value: t => Math.round(lerp(100, 40, ramp(t, .5, 2.0))) + '%', status: 'BERKURANG', statusColor: RED, caption: 'Bila semua hilang,<br>ikan kecil mula berkurang.', setup() {
  const scene = pond({ mood: 'dusk' }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const fishes = []; for (let i = 0; i < 10; i++) { const f = K.fish([0xff8a3a, 0xc0c8d0, 0xe0b23a][i % 3], .9); f.ph = i * .9; scene.add(f); fishes.push(f); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.9, 4.9], [.3, 1.8, 4.3], [0, .9, -1.2]); scene.water.set(0, t);
    fishes.forEach((f, i) => { const a = t * .5 + f.ph; f.position.set(Math.sin(a) * (.5 + i * .07), -.22 - (i % 3) * .08, -.1 + Math.cos(a * 1.3) * .5); f.rotation.y = a + PI / 2; f.swim(t + i); const gone = i > 3 ? ramp(t, .6 + (i - 4) * .3, .3) : 0; f.scale.setScalar(Math.max(.001, .9 * (1 - gone))); f.visible = gone < 1; });
    D.reset(g); g.position.set(.2, .15, -2.4); g.rotation.y = -.3; D.idle(g, t, 0); g.parts.head.rotation.x = .35; D.brows(g, .8); D.talk(g, st + t);
  } }; } }); }

// 13. Burung layang-layang dan kelawar pula hilang satu sumber makanan.
{ const st = at(4.45); K.shot({ dur: 4.45, leftLabel: 'MAKANAN', value: t => Math.round(lerp(100, 55, ramp(t, 1.0, 2.5))) + '%', status: 'LAPAR', statusColor: RED, sub: 'BURUNG & KELAWAR', caption: 'Burung layang-layang dan kelawar<br>pula hilang satu sumber makanan.', setup() {
  const scene = kampung({ mood: 'dusk' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const birds = []; for (let i = 0; i < 7; i++) { const b = K.bird(0x1f2a44, 1.6); b.ph = i * .9; b.r = 1.6 + (i % 3) * .6; b.h = 3.4 + (i % 4) * .4; scene.add(b); birds.push(b); }
  const bats = []; for (let i = 0; i < 6; i++) { const b = K.bat(1.8); b.ph = i * 1.1; b.r = 2.2 + (i % 2) * .8; b.h = 4.4 + (i % 3) * .5; scene.add(b); bats.push(b); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.2, 6.6], [.2, 1.1, 5.8], [0, 3.0, -1]);
    birds.forEach(b => { const a = t * .9 + b.ph; b.position.set(Math.sin(a) * b.r, b.h + Math.sin(a * 2) * .2, -1.5 + Math.cos(a) * b.r * .6); b.rotation.y = a + PI / 2; b.rotation.z = -.4; b.flap(t + b.ph); });
    bats.forEach(b => { const a = -t * .8 + b.ph; b.position.set(Math.sin(a) * b.r, b.h + Math.sin(a * 3) * .25, -2.5 + Math.cos(a) * b.r * .5); b.rotation.y = a - PI / 2; b.flap(t + b.ph); });
    D.reset(g); g.position.set(0, 0, .4); D.idle(g, t, 0); g.parts.head.rotation.x = -.45 + Math.sin(t * .8) * .05; g.parts.head.rotation.y = Math.sin(t * .6) * .4; D.brows(g, .6 + .2 * ramp(t, 3.4, .4));
    g.parts.torso.position.y -= .03 * ramp(t, 3.4, .5); D.talk(g, st + t);   // sigh at the end
  } }; } }); }

// 14. Tapi saintis kata, alam mungkin akan cari pengganti. — sawah pulih, pepatung, saintis
{ const st = at(3.8); K.shot({ dur: 3.8, leftLabel: 'ALAM', value: t => Math.round(lerp(55, 90, ramp(t, 1.4, 2.0))) + '%', status: 'PULIH', statusColor: GREEN, sub: 'KATA SAINTIS', caption: 'Tapi saintis kata, alam mungkin<br>akan cari pengganti.', setup() {
  const scene = pond(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const sci = K.personHD({ shirt: 0xf4f4f4, pants: 0x2c3a5a, skin: 0xe8bf98, hair: 0x4a3324 }); sci.position.set(-.5, .15, -2.4); sci.rotation.y = .35; scene.add(sci);
  const clip = K.box(.24, .32, .02, 0x8a5a32, 0, 0, 0); clip.add(K.box(.2, .26, .005, 0xffffff, 0, -.01, .012)); scene.add(clip);
  const glasses = [-1, 1].map(s => { const r = new THREE.Mesh(new THREE.TorusGeometry(.045, .008, 8, 24), K.mat(0x16161c)); r.position.set(s * .078, .25, .23); sci.parts.head.add(r); return r; });
  const flies = [0x2fa3b0, 0xe8333a, 0x3fae6a].map((c, i) => { const d = K.dragonfly(c, 1.3); d.ph = i * 2; scene.add(d); return d; });
  const fishes = [0xff8a3a, 0xe0b23a, 0xc0c8d0, 0xff8a3a].map((c, i) => { const f = K.fish(c, .9); f.ph = i * 1.5; scene.add(f); return f; });
  const fr = K.frog(); fr.position.set(-.1, .02, .9); fr.rotation.y = .3; scene.add(fr, K.cyl(.3, .3, .02, 0x4f8f3a, -.1, .01, .9, 24));
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.6, 4.4], [.15, 1.55, 3.8], [0, 1.0, -1.2]); scene.water.set(0, t);
    flies.forEach((d, i) => { const a = t * .8 + d.ph; d.position.set(Math.sin(a) * .6, .55 + i * .18 + Math.sin(t * 3 + i) * .08, .2 + Math.cos(a) * .35); d.rotation.y = a + PI / 2; d.flap(t); d.scale.setScalar(pop(t, 1.2 + i * .3, .4) * 1); });
    fishes.forEach((f, i) => { const a = t * .5 + f.ph; f.position.set(Math.sin(a) * .9, -.25, .1 + Math.cos(a) * .4); f.rotation.y = a + PI / 2; f.swim(t + i); f.scale.setScalar(.9 * pop(t, 1.8 + i * .25, .4)); });
    fr.croak(t);
    D.reset(sci); D.idle(sci, t, .05); sci.parts.armL.rotation.x = -1.1; sci.parts.elbowL.rotation.x = -.6; sci.updateMatrixWorld(true);
    sci.parts.armL.getWorldPosition(clip.position); clip.position.add(new THREE.Vector3(.18, -.25, .3)); clip.rotation.set(-.5, .35, 0); D.talk(sci, st + t + 7);
    D.reset(g); g.position.set(.45, .15, -2.4); g.rotation.y = -.35; D.idle(g, t, 0); D.brows(g, -.3); D.talk(g, st + t);
  } }; } }); }

// 15. Dan manusia? Untung paling besar, kan? — malam santai luar rumah, tiada nyamuk
{ const st = at(3.5); K.shot({ dur: 3.5, value: '0', status: 'UNTUNG', statusColor: GREEN, sub: 'MANUSIA', caption: lines(48.1, [[0, 'Dan manusia?'], [49.5, 'Untung paling besar, kan?']]), setup() {
  const scene = kampung({ mood: 'night', lit: true }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const m = K.moon(1.6); m.position.set(-6, 16, -60); scene.add(m);
  const ch = K.chair(0x8a5a32); ch.position.set(0, 0, 0); scene.add(ch);
  const tb = K.table({ w: .6, d: .6, h: .55, color: 0x8a5a32 }); tb.position.set(.75, 0, .1); scene.add(tb, K.mug(.75, .55, .1));
  const warm = new THREE.PointLight(0xffc488, 6, 6, 1.5); warm.position.set(1.2, 2.2, 1.6); scene.add(warm);
  const l = K.lampPost(); l.position.set(-1.6, 0, -1.4); scene.add(l);
  const ff = K.fireflies({ count: 140, w: 10, h: 2.5, d: 8, center: [0, 0, -3] }); scene.add(ff);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.5, 4.2], [.3, 1.45, 3.5], [.1, 1.05, -.2]); ff.update(t);
    D.reset(g); g.position.set(0, 0, .05); sitPose(g, -.22); D.idle(g, t, 0);
    const relax = ramp(t, .2, .5); g.parts.armL.rotation.z = lerp(-.12, -2.7, relax); g.parts.armR.rotation.z = lerp(.12, 2.7, relax); g.parts.elbowL.rotation.z = -2.0 * relax; g.parts.elbowR.rotation.z = 2.0 * relax;   // hands behind head
    laugh(g, t, ramp(t, 1.4, .3)); D.talk(g, st + t);
  } }; } }); }

// 16. Jadi, kau setuju tak nyamuk dihapuskan terus?
{ const st = at(3.7); K.shot({ dur: 3.7, value: '0', status: 'SETUJU?', statusColor: ORANGE, sub: 'KOMEN BAWAH', caption: 'Jadi, kau setuju tak<br>nyamuk dihapuskan terus?', setup() {
  const scene = kampung({ mood: 'dusk' }), cam = K.camera(38), g = K.dizzoHD(); scene.add(g);
  const m = K.mosquito(1.3); m.position.set(-.4, 2.15, .3); scene.add(m);
  const q = K.label('?', 1.4, '#ff7a1a'); q.position.set(-.4, 2.5, .3); scene.add(q);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.8, 4.6], [.2, 1.85, 3.7], [0, 1.75, 0]);
    m.flap(t); m.position.y = 2.15 + Math.sin(t * 3) * .05; m.rotation.y = .9 + Math.sin(t * 2) * .2; q.pop(pop(t, .4, .35));
    D.reset(g); g.position.set(.25, 0, .2); D.idle(g, t, .05); pointAtViewer(g, ramp(t, .5, .35)); g.parts.head.rotation.z = .12; D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 17. Komen bawah, dan follow Dizzo untuk What If seterusnya! — kampung malam, kelip-kelip
{ const st = at(4.4); K.shot({ dur: 4.4, hud: false, caption: 'Komen bawah, dan follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = kampung({ mood: 'night', lit: true }), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#0e1530', '#3a3a5a'); scene.fog.color.setHex(0x232a45); scene.fog.near = 18; scene.fog.far = 110;
  const m = K.moon(2.2); m.position.set(7, 20, -80); scene.add(m);
  const hb = K.kampungHouse({ wall: 0x8a5a3a, lit: true }); hb.position.set(1.6, 0, -10); hb.rotation.y = -.2; scene.add(hb);
  const c1 = K.coconutTree(-2.6, -4.5, 1.05, 11); scene.add(c1);
  [[-1.9, -2.2], [2.3, -3.2], [-3.4, -8.5]].forEach(([x, z], i) => { const l = K.lampPost(); l.position.set(x, 0, z); l.rotation.y = i % 2 ? PI : 0; scene.add(l); });
  const fill = new THREE.PointLight(0xffc488, 5, 7, 1.5); fill.position.set(1.0, 2.4, 2.6); scene.add(fill);
  const far = K.fireflies({ count: 260, w: 22, h: 3, d: 16, center: [0, 0, -9], size: .18, seed: 2 }); scene.add(far);
  const near = K.fireflies({ count: 50, w: 4, h: 2.4, d: 2.5, center: [0, .3, 1.8], size: .07, seed: 6 }); scene.add(near);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.3, .18, smooth(k)), r = lerp(6.6, 5.6, smooth(k));
    cam.position.set(Math.sin(a) * r, lerp(1.45, 1.7, k), .3 + Math.cos(a) * r); cam.lookAt(0, 1.75, -2);
    far.update(t); near.update(t);
    D.reset(g); g.position.set(-.2, 0, .35); g.rotation.y = .1; D.idle(g, t, .05);
    D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.4, .5))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
