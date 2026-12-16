/* What If: Malaysia blackout seminggu — 9:16, HD Dizzo, 18 shots cut on the voice pauses */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'ELEKTRIK', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', BLUE = '#8fd0ff';

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** put obj in the hand at the end of the given forearm ('R' or 'L'), optionally facing a point */
function hold(g, obj, side = 'R', face) { g.updateMatrixWorld(true); const v = V(0, -.44, .06); g.parts['elbow' + side].localToWorld(v); obj.position.copy(v); if (face) obj.lookAt(face); }
function lie(g, y = .62, z = 1.2) { g.rotation.x = -PI / 2; g.position.set(0, y, z); }
function armsUp(g, a = 1, t = 0, wiggle = 0) { const p = g.parts; p.armL.rotation.z = lerp(-.12, -2.6, a) + Math.sin(t * 9) * wiggle; p.armR.rotation.z = lerp(.12, 2.6, a) - Math.sin(t * 9 + 1) * wiggle; p.elbowL.rotation.z = -.3 * a; p.elbowR.rotation.z = .3 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function sitPose(g, y = -.3) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.position.y = y; }
function sitCross(g, y = -.75) { const p = g.parts; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.legL.rotation.z = -.5; p.legR.rotation.z = .5; p.kneeL.rotation.x = p.kneeR.rotation.x = 2.3; g.position.y = y; }
function laugh(g, t, a = 1) { g.parts.head.rotation.x -= .22 * a; g.parts.torso.rotation.x -= .05 * a + Math.sin(t * 18) * .02 * a; D.brows(g, -.6 * a); }
function holdFront(g, side = 'R', a = 1) { const p = g.parts; p['arm' + side].rotation.x = -1.05 * a; p['arm' + side].rotation.z = (side === 'R' ? .25 : -.25) * a; p['elbow' + side].rotation.x = -.9 * a; }
function lampOff(l) { l.traverse(o => { if (o.isPointLight) o.intensity = 0; if (o.isSprite) o.visible = false; if (o.isMesh && o.material.isMeshBasicMaterial) o.material.color.setHex(0x4a4a50); }); return l; }
function sweat(g) { const drops = [[-.17, .3, .1], [.18, .26, .12], [.05, .4, .17]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.022, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); d.y0 = y; return d; }); return t => drops.forEach((d, i) => { const u = (t * .6 + i * .33) % 1; d.position.y = d.y0 - u * .2; d.material.opacity = .9 * (1 - u); }); }
const glowMat = (m, k) => { m.emissive = m.emissive || new THREE.Color(); m.emissive.setHex(0xffe2b0); m.emissiveIntensity = k; };

// ---------- sets ----------
function nightCity({ lit = 1, stars = .25, hMax = 30, z = -40 } = {}) {
  const sc = K.outdoor({ mood: 'night', fogNear: 40, fogFar: 260, grass: 0x1d2433 });
  sc.background = K.skyGradient('#05081a', '#1a2040');
  const sky = K.skyline({ count: 70, w: 150, d: 50, z, hMin: 5, hMax, seed: 3 }); sc.add(sky); sc.sky = sky;
  const tw = K.twinTowers(.9); tw.position.set(6, 0, -95); sc.add(tw); sc.tw = tw;
  const kt = K.klTower(.85); kt.position.set(-26, 0, -100); sc.add(kt); sc.kt = kt;
  const towerMats = []; [tw, kt].forEach(o => o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); towerMats.push(m.material); } }));
  sc.cityLights = k => { sky.lights(i => k); towerMats.forEach(m => glowMat(m, .9 * k)); };
  sc.cityLights(lit);
  const st = K.starDome({ count: 4000 }); st.fade = stars; sc.add(st); sc.stars = st;
  return sc;
}
function taman({ mood } = {}) {
  const sc = K.outdoor({ mood, skyTop: '#7fb4e6', skyBottom: '#f3e6cc', fogNear: 30, fogFar: 150 });
  sc.add(K.road({ z: -4, along: 'x', length: 120, width: 6 }));
  [[-9, -12, 0x3f6f8f, 0xe9dcc0], [-2.5, -12, 0xb5523b, 0xf0e2c8], [4, -12, 0x4f7a4a, 0xe6d8c0], [10.5, -12, 0x8a5a3a, 0xefe6d6], [-15.5, -12, 0x6a4f8a, 0xe9dcc0]].forEach(([x, z, roof, wall]) => sc.add(K.house(x, z, { roof, wall })));
  [[-6, -8.6, 1.1, 2], [7.2, -8.8, 1.2, 4], [0.8, -9, 1, 6], [-12, -9, 1.2, 8]].forEach(a => sc.add(K.tree(...a)));
  const c1 = K.car(0x2f6fb8); c1.position.set(-4, 0, -8.2); c1.rotation.y = PI / 2; const c2 = K.car(0xd9d9d9); c2.position.set(5.6, 0, -8.4); c2.rotation.y = -PI / 2; sc.add(c1, c2);
  [[-3.4, -7.2], [3.2, -7.2]].forEach(([x, z]) => { const l = lampOff(K.lampPost()); l.position.set(x, 0, z); sc.add(l); });
  const tw = K.twinTowers(.7); tw.position.set(10, 0, -110); sc.add(tw);
  return sc;
}
function nightRoom({ wall = 0x39406a } = {}) {
  const sc = K.indoor({ mood: 'night' });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = .35; if (o.isDirectionalLight) o.intensity = .35; });
  return sc;
}

// 1. Bayangkan malam ni… — ruang tamu, TV, lampu masih menyala
{ const st = at(2.45); K.shot({ dur: 2.45, hud: false, caption: 'Bayangkan malam ni…', setup() {
  const scene = K.indoor({ wall: 0xd9cdb8, floor: 0x8a5a36 }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  scene.background = new THREE.Color(0x2a2a3a);
  const sofa = K.sofa(0x4d5f7a); sofa.position.set(0, 0, -.5); scene.add(sofa);
  const tvL = new THREE.PointLight(0x8fb4ff, 5, 5, 1.5); tvL.position.set(0, 1.2, 2.2); scene.add(tvL);
  const lamp = K.cyl(.2, .28, .45, 0xffe2b0, 1.65, 1.45, -1.2, 24, { emissive: 0xffc070, emissiveIntensity: 1 }); scene.add(lamp, K.cyl(.03, .03, 1.2, 0x2a2a30, 1.65, .6, -1.2, 8));
  const lampL = new THREE.PointLight(0xffc488, 6, 6, 1.4); lampL.position.set(1.65, 1.6, -1); scene.add(lampL);
  const fan = K.standFan(); fan.position.set(-1.6, 0, -1.4); scene.add(fan);
  const ph = K.phone({ battery: 84, wifi: true }); ph.scale.setScalar(.55); scene.add(ph);
  const room = scene.children.filter(o => o.isLight);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.5, 4.2], [.2, 1.45, 3.6], [0, 1.05, -.4]); fan.update(t);
    const fl = t > 1.9 ? (Math.sin(t * 60) > 0 ? .35 : 1) : 1; lampL.intensity = 6 * fl; tvL.intensity = 5 * fl; lamp.material.emissiveIntensity = fl;
    D.reset(g); g.position.set(0, 0, -.35); sitPose(g, -.3); D.idle(g, t, 0); holdFront(g, 'R', 1); hold(g, ph, 'R', cam.position);
    g.parts.head.rotation.x = .25 * (1 - ramp(t, 1.9, .2)); D.brows(g, .6 * ramp(t, 1.9, .2)); D.talk(g, st + t);
  } }; } }); }

// 2. seluruh Malaysia tiba-tiba gelap. — KL dari udara, lampu padam berderet
{ const st = at(2.75); K.shot({ dur: 2.75, value: t => Math.round(100 * (1 - ramp(t, 1.9, .6))) + '%', status: t => t < 2.0 ? 'NORMAL' : 'GELAP', statusColor: RED, sub: 'SELURUH MALAYSIA', caption: 'seluruh Malaysia<br>tiba-tiba gelap.', setup() {
  const scene = nightCity(), cam = K.camera(44);
  for (let i = 0; i < 12; i++) { const h = K.litWindows(K.house(-26 + i * 4.8, -14 - (i % 3) * 4, { roof: [0x3f6f8f, 0xb5523b, 0x4f7a4a][i % 3] })); scene.add(h); }
  const houses = scene.children.slice(-12);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 9, 22], [0, 14, 14], [0, 10, -70]); scene.stars.update(t);
    const off = x => 1 - ramp(t, 1.85 + (x + 75) / 150 * .55, .12);
    scene.sky.lights((i, b) => off(b.x0)); const tk = off(6); scene.tw.traverse(m => { if (m.isMesh) m.material.emissiveIntensity = .9 * tk; }); scene.kt.traverse(m => { if (m.isMesh) m.material.emissiveIntensity = .9 * off(-26); });
    houses.forEach(h => h.children.forEach(c => { if (c.material && c.material.emissive && c.material.emissive.getHex() === 0xffc27a) c.material.emissiveIntensity = 1.4 * off(h.position.x); }));
  } }; } }); }

// 3. Blackout. Seminggu. — gelap, muka disuluh lampu telefon
{ const st = at(2.9); K.shot({ dur: 2.9, value: '0%', status: 'BLACKOUT', statusColor: RED, sub: 'HARI 1 / 7', caption: lines(5.2, [[0, 'Blackout.'], [6.05, 'Blackout. Seminggu.']]), setup() {
  const scene = nightRoom(), cam = K.camera(32), g = K.dizzoHD(); scene.add(g);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .15; if (o.isDirectionalLight) o.intensity = .12; });
  const ph = K.phone({ battery: 62, wifi: false }); ph.scale.setScalar(.5); scene.add(ph);
  const torch = new THREE.SpotLight(0xe8f0ff, 14, 5, .7, .6, 1.4); scene.add(torch, torch.target);
  const fill = new THREE.PointLight(0x5f7fff, .8, 4); fill.position.set(-1, 2.5, 1); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.35, 1.9, 2.6], [.25, 1.88, 2.0], [0, 1.85, 0]);
    D.reset(g); D.idle(g, t, .1); holdFront(g, 'R', 1); g.parts.armR.rotation.x = -1.25; hold(g, ph, 'R', V(0, 2.3, 3)); D.brows(g, .7);
    torch.position.copy(ph.position).add(V(0, .05, .05)); torch.target.position.set(0, 2.05, .1); D.talk(g, st + t);
  } }; } }); }

// 4. Hari pertama, semua orang keluar rumah.
{ const st = at(2.65); K.shot({ dur: 2.65, value: '0%', status: 'HARI 1', statusColor: ORANGE, sub: 'TAMAN PERUMAHAN', caption: 'Hari pertama, semua orang<br>keluar rumah.', setup() {
  const scene = taman(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const crowd = K.crowd(8, { seed: 31, spread: 1.25 }); crowd.position.set(-2.2, 0, -5.2); scene.add(crowd);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.8, 6.4], [.3, 1.8, 5.6], [0, 1.5, -2]);
    crowd.children.forEach((pn, i) => { if (pn.z0 === undefined) pn.z0 = pn.position.z; pn.position.z = pn.z0 + Math.min(t, 1.6) * .5; K.walk(pn, t * 6 + i, t < 1.6 ? .35 : 0); pn.parts.head.rotation.y = Math.sin(t * 1.5 + i) * .5; });
    D.reset(g); g.position.set(.2, 0, .5); g.rotation.y = -.2; D.idle(g, t, .3); D.brows(g, .5); g.parts.armL.rotation.z = -.5; g.parts.armR.rotation.z = .5; g.parts.elbowL.rotation.z = -.6; g.parts.elbowR.rotation.z = .6; D.talk(g, st + t);
  } }; } }); }

// 5. Bateri telefon tinggal sepuluh peratus. WiFi mati.
{ const st = at(3.7); K.shot({ dur: 3.7, leftLabel: 'BATERI', value: '10%', status: t => st + t < 12.65 ? 'LOW' : 'TIADA WIFI', statusColor: RED, caption: lines(10.75, [[0, 'Bateri telefon<br>tinggal sepuluh peratus.'], [12.65, 'WiFi mati.']]), setup() {
  const scene = taman(), cam = K.camera(36), g = K.dizzoHD(); scene.add(g);
  const ph = K.phone({ battery: 10, wifi: false }); ph.scale.setScalar(.62); scene.add(ph);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.25, 1.95, 3.0], [.2, 1.9, 2.5], [0, 1.7, 0]);
    D.reset(g); g.position.set(-.2, 0, 0); D.idle(g, t, 0); holdFront(g, 'R', 1); g.parts.armR.rotation.x = -1.2; g.parts.armR.rotation.z = -.05; hold(g, ph, 'R', cam.position);
    ph.position.y += Math.sin(t * 2) * .01; g.parts.head.rotation.x = .2; D.brows(g, .8); D.talk(g, st + t);
  } }; } }); }

// 6. Budak-budak main kat luar, macam zaman dulu.
{ const st = at(2.85); K.shot({ dur: 2.85, value: '0%', status: 'MAIN LUAR', statusColor: GREEN, sub: 'HARI 1', caption: 'Budak-budak main kat luar,<br>macam zaman dulu.', setup() {
  const scene = taman(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const kids = [0xe0b23a, 0x3f9a6a, 0xd9668f, 0x3f6fd0, 0xc23b3b].map((shirt, i) => { const p = K.personHD({ shirt, skin: [0xd59b72, 0xa66a42, 0xe8bf98][i % 3], hair: 0x16110d, longHair: i === 2, hijab: i === 4 ? 0xe9d8c4 : null, scale: .58 }); scene.add(p); return p; });
  const ballM = K.ball(.12, 0xff5a3a); scene.add(ballM);
  const kite = new THREE.Group(); const kd = K.mesh(new THREE.PlaneGeometry(.6, .6), K.mat(0xff7a1a, { side: THREE.DoubleSide })); kd.rotation.z = PI / 4; kite.add(kd, K.box(.02, .7, .02, 0xffffff, 0, -.5, 0)); scene.add(kite);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.6, 6.2], [.3, 1.6, 5.4], [0, 1.3, -1]);
    kids.forEach((p, i) => { const a = t * 1.6 + i * 1.26; D.reset(p); p.position.set(-.3 + Math.sin(a) * 1.3, Math.abs(Math.sin(t * 9 + i)) * .06, -1.6 + Math.cos(a) * .7); p.rotation.y = a + PI / 2; K.walk(p, t * 9 + i, .7); });
    ballM.position.set(Math.sin(t * 2.3) * .9, .12 + Math.abs(Math.sin(t * 5)) * .6, -1.0); kite.position.set(-1.2 + Math.sin(t * .8) * .2, 3.6 + Math.sin(t * 1.3) * .15, -3); kite.rotation.z = Math.sin(t * 1.7) * .2;
    D.reset(g); g.position.set(.5, 0, .6); g.rotation.y = -.4; D.idle(g, t, .1); D.brows(g, -.4); laugh(g, t, .3); D.talk(g, st + t);
  } }; } }); }

// 7. Malam tu, buat pertama kali… langit KL penuh dengan bintang.
{ const st = at(4.25); K.shot({ dur: 4.25, leftLabel: 'BINTANG', value: t => Math.round(lerp(12, 4500, ramp(t, .8, 2.6))).toLocaleString('en-US'), status: 'LANGIT KL', statusColor: BLUE, sub: 'MALAM 1', caption: lines(17.3, [[0, 'Malam tu,<br>buat pertama kali…'], [19.45, 'langit KL penuh<br>dengan bintang.']]), setup() {
  const scene = nightCity({ lit: 0, stars: 0, hMax: 14, z: -55 }), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#03061a', '#1c2650');
  const back = new THREE.PointLight(0x8fa8ff, 2.5, 6); back.position.set(.5, 3, -1.5); scene.add(back);
  return { scene, camera: cam, update(t, k) {
    const e = smooth(k); cam.position.set(.4, lerp(1.6, 1.3, e), lerp(3.4, 3.0, e)); cam.lookAt(0, lerp(1.9, 9, e), lerp(0, -8, e));
    scene.stars.fade = lerp(.15, 1.1, ramp(t, .6, 2.6)); scene.stars.update(t);
    D.reset(g); g.rotation.y = PI + .25; D.idle(g, t, 0); g.parts.head.rotation.x = -.6 * ramp(t, .3, 1); D.talk(g, st + t);
  } }; } }); }

// 8. Cantik gila weh. — baring atas bumbung, tengok bintang
{ const st = at(2.2); K.shot({ dur: 2.2, leftLabel: 'BINTANG', value: '4,500', status: 'CANTIK', statusColor: GREEN, caption: 'Cantik gila weh.', setup() {
  const scene = nightCity({ lit: 0, stars: 1.1, hMax: 14, z: -55 }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#03061a', '#1c2650');
  scene.add(K.box(6, .3, 6, 0x5a5f6a, 0, .15, 0), K.box(2.2, .04, 2.8, 0xc23b3b, 0, .32, .3));
  const friend = K.personHD({ shirt: 0x3f6fd0, skin: 0xa66a42, hair: 0x16110d }); scene.add(friend);
  const moonL = new THREE.PointLight(0xaec0ff, 3.5, 6, 1.3); moonL.position.set(.6, 2.6, .6); scene.add(moonL);
  const c = K.candle(.25, 1.6); c.position.set(-.85, .32, -.6); scene.add(c);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 3.0, 2.0], [.75, 2.8, 1.75], [-.1, .4, -.4]); scene.stars.update(t); c.update(t);
    D.reset(g); lie(g, .42, 1.3); g.position.x = .32; D.idle(g, t, 0); g.parts.head.rotation.y = .1; laugh(g, t, ramp(t, .2, .3) * .5); g.parts.armL.rotation.z = -.4; D.talk(g, st + t);
    D.reset(friend); lie(friend, .42, 1.25); friend.position.x = -.42; D.idle(friend, t + 3, 0); friend.parts.head.rotation.y = -.3; friend.parts.armR.rotation.z = 2.2;
  } }; } }); }

// 9. Hari kedua, peti ais dah tak sejuk.
{ const st = at(2.7); K.shot({ dur: 2.7, leftLabel: 'PETI AIS', value: t => Math.round(lerp(4, 29, ramp(t, .2, 2))) + '°C', status: 'TAK SEJUK', statusColor: RED, sub: 'HARI 2', caption: 'Hari kedua,<br>peti ais dah tak sejuk.', setup() {
  const scene = K.indoor({ wall: 0xe6e0d2, floor: 0xb8a88a }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const fr = K.fridge(); fr.position.set(-.55, 0, -1.6); scene.add(fr);
  scene.add(K.box(2.4, .9, .65, 0xd8cdb8, 1.4, .45, -2.9), K.box(2.45, .05, .7, 0x6a6a72, 1.4, .92, -2.9));
  const pot = K.cyl(.18, .16, .2, 0x9aa2ab, 1.0, 1.05, -2.9, 20); scene.add(pot);
  const flies = [0, 1, 2].map(i => { const m = K.mosquito(.4); m.children.forEach(c => { if (c.material) c.material = c.material.clone(); }); scene.add(m); return m; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.7, 1.6, 3.6], [.55, 1.55, 3.0], [-.2, 1.15, -1.3]);
    fr.door.rotation.y = -1.8 * ramp(t, .1, .5); fr.puddle.scale.setScalar(.5 + .5 * ramp(t, .3, 2));
    flies.forEach((m, i) => { m.position.set(-.55 + Math.sin(t * 3 + i * 2) * .3, 1.4 + Math.sin(t * 4 + i) * .2, -1.1 + Math.cos(t * 2.5 + i) * .2); m.flap(t); m.visible = t > 1; });
    D.reset(g); g.position.set(.45, 0, -.55); g.rotation.y = -.55; D.idle(g, t, 0); D.brows(g, .9 * ramp(t, .8, .3)); g.parts.head.rotation.x = -.1;
    g.parts.armR.rotation.x = -1.2 * ramp(t, .9, .3); g.parts.elbowR.rotation.x = -1.6 * ramp(t, .9, .3); D.talk(g, st + t);   // pinch nose
  } }; } }); }

// 10. Ais kat kedai habis.
{ const st = at(1.75); K.shot({ dur: 1.75, leftLabel: 'AIS', value: '0', status: 'HABIS', statusColor: RED, sub: 'HARI 2', caption: 'Ais kat kedai habis.', setup() {
  const scene = taman(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const sh = K.shop('KEDAI RUNCIT', { wall: 0xf3e2c0, awning: 0x2f8f5a }); sh.position.set(0, 0, -2.8); scene.add(sh);
  sh.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === K.SNOW) o.material.color.setHex(0xd8c8a8); if (o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 4.4) o.scale.setScalar(.62); });
  const fz = new THREE.Group(); fz.add(K.box(1.3, .9, .7, 0xf4f6f8, 0, .45, 0), K.box(1.2, .04, .6, 0x9fc4dc, 0, .92, 0, { transparent: true, opacity: .5 })); const lab = K.sign('AIS', .7, .25, { bg: '#3fa0d8', color: '#ffffff' }); lab.position.set(0, .55, .36); fz.add(lab); fz.position.set(.9, 0, -1.6); scene.add(fz);
  const sold = K.sign('AIS HABIS!', 1.8, .55, { bg: '#e8333a', color: '#ffffff' }); sold.position.set(.75, 2.05, -1.25); sold.rotation.z = -.08; scene.add(sold);
  const crowd = K.crowd(4, { seed: 44, spread: 1.0 }); crowd.position.set(-2.6, 0, -1.6); scene.add(crowd);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.7, 5.4], [.3, 1.65, 4.8], [.1, 1.35, -1.2]); sold.scale.setScalar(pop(t, .3, .35));
    crowd.children.forEach((pn, i) => { pn.rotation.y = .6; K.idle(pn, t + i); D.brows(pn, .7); });
    D.reset(g); g.position.set(-.2, 0, .1); g.rotation.y = .3; D.idle(g, t, 0); D.brows(g, .9); g.parts.armL.rotation.z = -.6; g.parts.armR.rotation.z = .6; g.parts.elbowL.rotation.z = -.8; g.parts.elbowR.rotation.z = .8; D.talk(g, st + t);
  } }; } }); }

// 11. Tak ada aircond, tidur pun berpeluh.
{ const st = at(3.8); K.shot({ dur: 3.8, leftLabel: 'SUHU BILIK', value: t => Math.round(lerp(31, 34, ramp(t, .3, 2.5))) + '°C', status: 'PANAS', statusColor: RED, sub: 'MALAM 2', caption: 'Tak ada aircond,<br>tidur pun berpeluh.', setup() {
  const scene = nightRoom(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const bed = K.bed(0xff7a1a); bed.rotation.y = PI / 2; bed.position.set(.2, 0, -.9); scene.add(bed);
  const ac = K.aircond(); ac.position.set(.2, 2.7, -3.75); scene.add(ac);
  const c = K.candle(.3, 3); c.position.set(-1.25, .62, -1.2); scene.add(c, K.box(.6, .6, .5, 0x6b4a2f, -1.25, .3, -1.2));
  const fanH = K.handFan(); scene.add(fanH); const sw = sweat(g);
  const warm = new THREE.PointLight(0xffa060, 2.5, 5, 1.5); warm.position.set(.8, 1.8, 1.5); scene.add(warm);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.7, 4.0], [.3, 1.65, 3.4], [.15, 1.4, -.8]); c.update(t); ac.on(0); sw(t);
    D.reset(g); g.position.set(.2, 0, -.55); sitPose(g, -.22); D.idle(g, t, 0); D.brows(g, .8);
    const p = g.parts; p.armR.rotation.x = -1.1; p.armR.rotation.z = .5; p.elbowR.rotation.x = -1.3 + Math.sin(t * 14) * .35;
    hold(g, fanH, 'R'); fanH.rotation.set(0, -.6, Math.sin(t * 14) * .3); g.parts.head.rotation.x = -.12; D.talk(g, st + t);
  } }; } }); }

// 12. Tapi hari ketiga, ada benda yang lagi teruk dari gelap. — close-up suram, lilin
{ const st = at(4.45); K.shot({ dur: 4.45, value: '0%', status: 'HARI 3', statusColor: ORANGE, sub: 'LAGI TERUK…', caption: lines(32.0, [[0, 'Tapi hari ketiga,'], [34.2, 'ada benda yang lagi teruk<br>dari gelap.']]), setup() {
  const scene = nightRoom(), cam = K.camera(30), g = K.dizzoHD(); scene.add(g);
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .12; if (o.isDirectionalLight) o.intensity = .1; });
  const c = K.candle(.3, 4); scene.add(c);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.45, 2.0, 2.7], [.3, 1.98, 1.8], [0, 1.95, 0]); c.update(t);
    D.reset(g); g.rotation.y = lerp(-.5, .05, ramp(t, .2, .6)); D.idle(g, t, 0); D.brows(g, .3 + .6 * ramp(t, 1.8, .4)); holdFront(g, 'L', 1); hold(g, c, 'L'); c.rotation.set(0, 0, 0); c.position.y -= .05;
    D.talk(g, st + t);
  } }; } }); }

// 13. Air. Rumah flat dan kondo guna pam elektrik.
{ const st = at(3.5); K.shot({ dur: 3.5, leftLabel: 'AIR', value: '?', status: 'PAM ELEKTRIK', statusColor: ORANGE, sub: 'HARI 3', caption: lines(36.45, [[0, 'Air.'], [37.7, 'Rumah flat dan kondo<br>guna pam elektrik.']]), setup() {
  const scene = taman(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const fl = K.flats({ floors: 9, w: 12 }); fl.position.set(0, 0, -9); scene.add(fl);
  const fl2 = K.flats({ floors: 12, w: 10, color: 0xc8d0d8, accent: 0xb5523b }); fl2.position.set(-14, 0, -16); scene.add(fl2);
  const bucket = new THREE.Group(); bucket.add(K.cyl(.16, .12, .26, 0x3f8fd8, 0, -.13, 0, 20)); scene.add(bucket);
  const jug = K.waterJug(); jug.position.set(.85, 0, .4); scene.add(jug);
  return { scene, camera: cam, update(t, k) {
    { const e = smooth(k); cam.position.set(.3, lerp(1.6, 1.2, e), lerp(5.6, 6.4, e)); cam.lookAt(lerp(0, 3, e), lerp(1.7, 9.5, e), lerp(0, -9, e)); }
    D.reset(g); g.position.set(-.15, 0, .5); g.rotation.y = PI + .25 - ramp(t, 1.2, .6) * (PI - .2); D.idle(g, t, 0); g.parts.head.rotation.x = -.4 * (1 - ramp(t, 1.2, .5)); D.brows(g, .7);
    g.parts.armL.rotation.z = -.2; hold(g, bucket, 'L'); D.talk(g, st + t);
  } }; } }); }

// 14. Bila pam mati… paip pun kering.
{ const st = at(3.0); K.shot({ dur: 3.0, leftLabel: 'AIR', value: t => Math.round(100 * (1 - ramp(t, .6, 1.6))) + '%', status: 'PAIP KERING', statusColor: RED, sub: 'HARI 3', caption: 'Bila pam mati…<br>paip pun kering.', setup() {
  const scene = K.indoor({ wall: 0xe6e0d2, floor: 0xb8a88a }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const sk = K.sink(); sk.position.set(0, 0, -.8); scene.add(sk);
  [[-1.3, 0xe8333a], [1.2, 0x3fa0d8]].forEach(([x, c]) => scene.add(K.box(.5, .4, .4, c, x, 1.15, -1.0)));
  scene.add(K.box(3.2, .9, .2, 0xffffff, 0, 1.9, -3.85, { emissive: 0x334455, emissiveIntensity: .1 }));
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.5, 1.9, 2.2], [2.25, 1.85, 1.85], [-.15, 1.3, -.55]);
    const flow = 1 - ramp(t, .6, 1.4); sk.drip(t, flow > .05 ? flow : 0); sk.knob.rotation.y = ramp(t, .3, .4) * 1.2;
    D.reset(g); g.position.set(-.25, 0, -.05); g.rotation.y = PI - .9; D.idle(g, t, 0); g.parts.head.rotation.x = .35; holdFront(g, 'R', 1); g.parts.armR.rotation.x = -.9; D.brows(g, .5 + .4 * ramp(t, 1.6, .3)); D.talk(g, st + t);
  } }; } }); }

// 15. Tapi jiran-jiran mula masak sama-sama, kongsi air, kongsi lilin.
{ const st = at(4.4); K.shot({ dur: 4.4, leftLabel: 'JIRAN', value: t => String(Math.round(lerp(2, 12, ramp(t, .2, 2.5)))), status: 'GOTONG-ROYONG', statusColor: GREEN, sub: 'MALAM 3', caption: lines(42.95, [[0, 'Tapi jiran-jiran mula<br>masak sama-sama,'], [45.5, 'kongsi air,<br>kongsi lilin.']]), setup() {
  const scene = nightCity({ lit: 0, stars: .8 }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const fl = K.flats({ floors: 8, w: 12, lit: .35 }); fl.position.set(0, 0, -6); scene.add(fl);
  const tb = K.table({ w: 1.8, d: .8, h: .75, color: 0x8a5a32 }); tb.position.set(.2, 0, -1.6); scene.add(tb);
  const pot = K.potStove(); pot.position.set(.2, .75, -1.6); scene.add(pot);
  const candles = [[-.55, -1.4], [.9, -1.35], [-1.3, -.6], [1.4, -.4]].map(([x, z], i) => { const c = K.candle(.26, 2.2); c.position.set(x, i < 2 ? .75 : 0, z); scene.add(c); return c; });
  const jugs = [[-1.1, -1.5], [1.2, -1.7]].map(([x, z]) => { const j = K.waterJug(); j.position.set(x, 0, z); scene.add(j); return j; });
  const crowd = K.crowd(6, { seed: 52, spread: .95 }); crowd.position.set(-1.3, 0, -2.6); scene.add(crowd);
  const jg = K.waterJug(0x2fa3b0); jg.scale.setScalar(.8); scene.add(jg);
  const warm = new THREE.PointLight(0xffb060, 4, 6, 1.4); warm.position.set(.2, 2.2, -.2); scene.add(warm);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.9, 4.6], [.3, 1.85, 3.9], [.1, 1.25, -1.6]); pot.update(t); candles.forEach(c => c.update(t)); scene.stars.update(t);
    crowd.children.forEach((pn, i) => { K.idle(pn, t + i); pn.rotation.y = (i % 2 ? .3 : -.2); pn.parts.armR.rotation.x = i === 2 ? -1.0 + Math.sin(t * 3) * .3 : 0; });
    D.reset(g); g.position.set(-.35, 0, -.4); g.rotation.y = .35; D.idle(g, t, 0); holdFront(g, 'L', 1); hold(g, jg, 'L'); jg.position.y -= .3; D.brows(g, -.3); D.talk(g, st + t);
  } }; } }); }

// 16. Rupanya, gelap buat kita lagi rapat. — duduk bulat bawah cahaya lilin
{ const st = at(3.05); K.shot({ dur: 3.05, leftLabel: 'JIRAN', value: '12', status: 'LAGI RAPAT', statusColor: GREEN, caption: 'Rupanya, gelap buat kita<br>lagi rapat.', setup() {
  const scene = nightCity({ lit: 0, stars: 1 }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  scene.add(K.box(4, .03, 3, 0x7a4a8a, 0, .015, -.6));
  const cs = [[0, -.6], [-.35, -.35], [.4, -.4]].map(([x, z]) => { const c = K.candle(.22, 2); c.position.set(x, .03, z); scene.add(c); return c; });
  const ppl = [[-1.05, -1.2, .5, 0xd9668f, 0xe9d8c4], [-.1, -1.55, 0, 0x3f9a6a, null], [.95, -1.25, -.5, 0xe0b23a, null], [-1.2, -.1, 1.1, 0x5f6b7a, null]].map(([x, z, ry, shirt, hijab], i) => { const p = K.personHD({ shirt, skin: [0xd59b72, 0xa66a42, 0xc08458, 0xe8bf98][i], hair: 0x16110d, hijab }); p.position.set(x, 0, z); p.rotation.y = ry; p.ry = ry; scene.add(p); return p; });
  const warm = new THREE.PointLight(0xffb060, 3, 5, 1.4); warm.position.set(0, 1.4, .6); scene.add(warm);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.15, .15, smooth(k)); cam.position.set(Math.sin(a) * 3.6, 1.45, -.5 + Math.cos(a) * 3.6); cam.lookAt(0, .75, -.7);
    cs.forEach(c => c.update(t)); scene.stars.update(t);
    ppl.forEach((p, i) => { D.reset(p); sitCross(p, -.62); p.rotation.y = p.ry; D.idle(p, t + i, .05); laugh(p, t + i, .5 + .5 * Math.max(0, Math.sin(t * 2 + i))); D.talk(p, st + t + i * 3); });
    D.reset(g); g.position.set(.3, 0, .25); g.rotation.y = -.25; sitCross(g, -.62); D.idle(g, t, 0); laugh(g, t, ramp(t, .2, .3)); D.talk(g, st + t);
  } }; } }); }

// 17. Jadi, kalau blackout seminggu, benda pertama kau cari apa?
{ const st = at(4.05); K.shot({ dur: 4.05, value: '0%', status: 'KAU CARI APA?', statusColor: ORANGE, sub: 'KOMEN BAWAH', caption: 'Jadi, kalau blackout seminggu,<br>benda pertama kau cari apa?', setup() {
  const scene = nightCity({ lit: 0, stars: 1 }), cam = K.camera(38), g = K.dizzoHD(); scene.add(g);
  const c = K.candle(.28, 3.5); scene.add(c);
  const items = [K.phone({ battery: 3, wifi: false }), K.waterJug(), K.handFan()]; items[0].scale.setScalar(.6); items[1].scale.setScalar(.7); scene.add(...items);
  const q = K.label('?', 1.2, '#ff7a1a'); q.position.set(-.25, 2.5, .5); scene.add(q);
  const fill = new THREE.PointLight(0x8fa8ff, 1.5, 5); fill.position.set(-1.5, 2.5, 2); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.85, 4.4], [.2, 1.85, 3.6], [0, 1.7, 0]); c.update(t); scene.stars.update(t); q.pop(pop(t, .6, .35));
    items.forEach((o, i) => { const a = t * .9 + i * 2.09; o.position.set(-.25 + Math.cos(a) * .15, 2.05 + Math.sin(a) * .12, .5 + Math.sin(a) * .1); o.rotation.y = a; o.scale.setScalar([.5, .55, .7][i] * pop(t, .9 + i * .15, .35)); });
    D.reset(g); g.position.set(.25, 0, .2); D.idle(g, t, .05); pointAtViewer(g, ramp(t, .4, .35)); holdFront(g, 'L', 1); g.parts.armL.rotation.x = -.7; hold(g, c, 'L'); c.rotation.set(0, 0, 0); c.position.y -= .05;
    g.parts.head.rotation.z = .12; D.brows(g, -.5); D.talk(g, st + t);
  } }; } }); }

// 18. Komen bawah, dan follow Dizzo untuk What If seterusnya! — atas bumbung, bandar gelap, langit penuh bintang
{ const st = at(4.05); K.shot({ dur: 4.05, hud: false, caption: 'Komen bawah, dan follow Dizzo<br>untuk What If seterusnya!', setup() {
  const scene = nightCity({ lit: 0, stars: 1.25, hMax: 16, z: -60 }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  scene.background = K.skyGradient('#03061a', '#22285a');
  scene.sky.lights((i, b) => (i % 7 === 0 ? .18 : 0));   // a few windows lit by candles
  scene.add(K.box(8, .3, 6, 0x4a4f5a, 0, -.15, 0), K.box(8, .7, .15, 0x5a5f6a, 0, .2, -3));
  const lights = [[-1.6, .55], [1.7, .1], [-2.6, -1.8], [2.4, -2.2], [0.6, -2.5]].map(([x, z]) => { const c = K.candle(.24, 2.2); c.position.set(x, 0, z); scene.add(c); return c; });
  const ln = K.candle(.26, 3.4); scene.add(ln);
  const ff = K.fireflies({ count: 60, w: 5, h: 2.4, d: 3, center: [0, .3, 0], size: .06, seed: 12, color: [1, .8, .5] }); scene.add(ff);
  const fill = new THREE.PointLight(0xffc488, 3.5, 6, 1.5); fill.position.set(1.0, 2.2, 2.4); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.32, .14, smooth(k)), r = lerp(6.4, 5.5, smooth(k));
    cam.position.set(Math.sin(a) * r, lerp(1.25, 1.45, k), .3 + Math.cos(a) * r); cam.lookAt(0, 2.5, -2);
    scene.stars.update(t); lights.forEach(c => c.update(t)); ln.update(t); ff.update(t);
    D.reset(g); g.position.set(-.2, 0, .35); g.rotation.y = .1; D.idle(g, t, .05); holdFront(g, 'L', .8); hold(g, ln, 'L'); ln.rotation.set(0, 0, 0); ln.position.y -= .05;
    D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.3, .5))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }
