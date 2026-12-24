/* What If: Hujan turun roti canai — 9:16, HD Dizzo, 25 shots cut on the voice pauses; no-scroll structure (what falls from the sky on day 7).
   Max quality: env light, IK hands, soles planted on the real surface every frame. 1Malaysia extras: Malay, Chinese, Indian skin tones; tudung bawal; Chinese/Indian women with neat long free hair. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'HARI', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', YELLOW = '#ffd84a', GOLD = '#ffc83a', DALC = '#ffb836';

// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function handPos(g, side = 'R') { g.updateMatrixWorld(true); return g.parts['elbow' + side].localToWorld(V(0, -.36, .03)); }
function grip(g, obj, side = 'R', off = [0, -.37, .05]) { g.parts['elbow' + side].add(obj); obj.position.set(...off); obj.scale.divideScalar(g.scale.x); return obj; }
const _q = new THREE.Quaternion(), _e = new THREE.Quaternion();
function upright(obj, yaw = 0, tilt = 0) { obj.parent.updateMatrixWorld(true); obj.parent.getWorldQuaternion(_q); _e.setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')); obj.quaternion.copy(_q.invert().multiply(_e)); }
function laugh(g, t, a = 1) { g.parts.head.rotation.x -= .22 * a; g.parts.torso.rotation.x -= .05 * a + Math.sin(t * 18) * .02 * a; D.brows(g, -.6 * a); }
function holdFront(g, side = 'R', a = 1) { const p = g.parts; p['arm' + side].rotation.x = -1.05 * a; p['arm' + side].rotation.z = (side === 'R' ? .25 : -.25) * a; p['elbow' + side].rotation.x = -.9 * a; }
function pointAtViewer(g, a = 1) { const p = g.parts; p.armR.rotation.x = lerp(0, -1.45, a); p.armR.rotation.z = lerp(.12, -.15, a); }
function armsUp(g, a = 1, t = 0, wiggle = 0) { const p = g.parts; p.armL.rotation.z = lerp(-.12, -2.6, a) + Math.sin(t * 9) * wiggle; p.armR.rotation.z = lerp(.12, 2.6, a) - Math.sin(t * 9 + 1) * wiggle; p.elbowL.rotation.z = -.3 * a; p.elbowR.rotation.z = .3 * a; }
function sweat(g) { const drops = [[-.17, .3, .1], [.18, .26, .12], [.05, .4, .17]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.022, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); d.y0 = y; return d; }); return t => drops.forEach((d, i) => { const u = (t * .6 + i * .33) % 1; d.position.y = d.y0 - u * .2; d.material.opacity = .9 * (1 - u); }); }
function tag(scene, text, w = .9, color = '#ffd84a', bg = '#16161c') { const m = K.fitSign(text, w, w * .3, { bg, color }); m.renderOrder = 5; scene.add(m); m.face = cam => m.quaternion.copy(cam.quaternion); m.pop = k => m.scale.setScalar(Math.max(.001, k)); return m; }
const SKIN = { malay: 0xc08458, chinese: 0xf0cfae, indian: 0x8a5a3a, tan: 0xd59b72 };
const PEOPLE = [{ shirt: 0x3f6fd0, skin: SKIN.malay }, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.malay }, { shirt: 0xc23b3b, skin: SKIN.chinese }, { longHair: true, hair: 0x15100c, shirt: 0xd9668f, skin: SKIN.chinese, pants: 0x3a3a48 }, { shirt: 0xe0b23a, skin: SKIN.indian },
  { longHair: true, hair: 0x120c0a, shirt: 0x7a4fc2, skin: SKIN.indian, pants: 0x2f3440 }, { hijab: 0x2f4f7a, shirt: 0xe8e0d0, skin: SKIN.tan }, { shirt: 0x5f6b7a, skin: SKIN.chinese }, { shirt: 0x2f8f5a, skin: SKIN.malay },
  { hijab: 0xe8e0d0, shirt: 0x8a4a6a, skin: SKIN.malay }, { longHair: true, hair: 0x2a1a10, shirt: 0x3aa0a0, skin: SKIN.chinese, pants: 0x4a3a5a }, { shirt: 0xe07a3a, skin: SKIN.indian }];

/** two-bone IK with a natural elbow: put the hand of arm `side` on world point T */
const _m4 = new THREE.Matrix4();
function reach(g, side, T, pole = [0, 0, 0]) {
  const p = g.parts, sh = p['arm' + side], el = p['elbow' + side], m = Math.sign(sh.position.x); g.updateMatrixWorld(true);
  const d = p.torso.worldToLocal(T.clone()).sub(sh.position), a = .38, b = .34, L = clamp(d.length(), .16, a + b - .004), dn = d.clone().normalize();
  const pv = V(m * .7 + pole[0], -1 + pole[1], -.35 + pole[2]); pv.addScaledVector(dn, -pv.dot(dn)).normalize();
  const along = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - along * along));
  const E = dn.clone().multiplyScalar(along).addScaledVector(pv, h), Hh = dn.clone().multiplyScalar(L);
  const u = E.clone().normalize(), f = Hh.clone().sub(E).normalize();
  const z = f.clone().addScaledVector(u, -f.dot(u)); if (z.lengthSq() < 1e-6) z.copy(pv).multiplyScalar(-1); z.normalize();
  const y = u.clone().negate(), x = new THREE.Vector3().crossVectors(y, z);
  _m4.makeBasis(x, y, z); sh.quaternion.setFromRotationMatrix(_m4);
  el.rotation.set(-Math.acos(clamp(f.dot(u), -1, 1)), 0, 0);
}
const headPt = (g, x, y, z) => { g.updateMatrixWorld(true); return g.parts.head.localToWorld(V(x, .24 + y, z)); };
/** point toward a world point with a straight-ish arm */
function pointAt(g, side, P, a = 1) { g.updateMatrixWorld(true); const s = g.parts['arm' + side].getWorldPosition(V(0, 0, 0)); const T = s.clone().addScaledVector(P.clone().sub(s).normalize(), .66 * g.scale.x); reach(g, side, handPos(g, side).lerp(T, a)); }
/** pinch the nose with the right hand */
const pinchNose = (g, a = 1) => reach(g, 'R', handPos(g, 'R').lerp(headPt(g, 0, -.07, .285), a));
/** turn the head (and a bit of the torso) toward a world point */
function lookAtPt(g, P, a = 1) { g.updateMatrixWorld(true); const l = g.worldToLocal(P.clone()); const hy = 1.62; const yaw = clamp(Math.atan2(l.x, l.z), -1.25, 1.25), pitch = clamp(-Math.atan2(l.y - hy, Math.hypot(l.x, l.z)), -.5, .5);
  g.parts.torso.rotation.y += yaw * .3 * a; g.parts.head.rotation.y += yaw * .7 * a; g.parts.head.rotation.x += pitch * a; }
/** world point behind a person's hips (where the cloud comes out) */
const behind = (g, y = .82, z = -.3) => { g.updateMatrixWorld(true); return g.localToWorld(V(0, y, z)); };
/** natural walk: legs swing, the trailing knee bends; the planter keeps the lowest sole on the floor */
function walk9(g, ph, amp = .42) { const p = g.parts, s = Math.sin(ph) * amp; p.legL.rotation.x = s; p.legR.rotation.x = -s; p.kneeL.rotation.x = .5 * Math.max(0, Math.sin(ph - 1.2)); p.kneeR.rotation.x = .5 * Math.max(0, -Math.sin(ph - 1.2)); p.armL.rotation.x = -s * .9; p.armR.rotation.x = s * .9; p.torso.rotation.y = s * .08; }
/** seated pose on a seat whose top is at world y `top` — thighs on the cushion, soles on the floor */
function seat(g, x, z, rot = 0, top = K.SEAT_H) { const p = g.parts, s = g.scale.x; p.legL.rotation.x = p.legR.rotation.x = -1.5; p.kneeL.rotation.x = p.kneeR.rotation.x = 1.5; g.noPlant = true;
  g.position.set(x, Math.max(top - .757 * s - .02, .002 - .429 * s), z); g.rotation.y = rot; }
/** hands resting on the thighs (seated) */
function lap(g, a = 1, sides = 'LR') { for (const s of sides) { const m = s === 'L' ? -1 : 1; g.updateMatrixWorld(true); const T = g.localToWorld(V(m * .12, .99, .36)); reach(g, s, handPos(g, s).lerp(T, a)); } }
/** puffed red face (holding breath) */
function redFace(g) { const sk = []; g.parts.head.traverse(o => { if (o.isMesh && o.geometry.parameters && o.geometry.parameters.radius === .22) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xff2020); sk.push(o.material); } }); return k => sk.forEach(m => m.emissiveIntensity = .4 * k); }
function bag(g) { const b = K.paperBag(); b.position.y = -.005; g.parts.head.add(b); return b; }
function cheeks(g, o = {}) { const c = K.puffCheeks(o.skin || 0xf0b48a); g.parts.head.add(c); return c; }
function rug(sc, w, d, color, x, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(color, { roughness: .95 })); m.rotation.x = -PI / 2; m.position.set(x, .0015, z); m.receiveShadow = true; sc.add(m); return m; }
function plane(w, h, m, x, y, z, rx = 0, ry = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; return p; }
const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const tileTex = (a, b, n = 8, grout = '#c8d0d4') => { const t = tex(512, 512, x => { const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 7 === 0 ? b : a; x.fillRect(i * s, j * s, s, s); } x.strokeStyle = grout; x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(512, i * s); x.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** a pair of trousers (waist at the origin, legs toward -y), length .95 */
function trousers(c = 0x2a3a5a) { const g = new THREE.Group(); g.add(K.box(.3, .13, .05, c, 0, -.065, 0, { roughness: .85 }), K.box(.3, .02, .052, 0x16161c, 0, -.01, 0)); [-1, 1].forEach(m => { const l = K.box(.14, .82, .045, c, m * .076, -.53, 0, { roughness: .85 }); l.rotation.z = m * .03; g.add(l); }); return g; }

// ---------- ground contact: lowest sole of every standing character sits 2 mm above the real surface under it, every frame ----------
const _rc = new THREE.Raycaster(), _dn = new THREE.Vector3(0, -1, 0), _b = new THREE.Box3(); _rc.camera = new THREE.PerspectiveCamera();
const isChar = o => { for (let a = o; a; a = a.parent) if (a.parts) return true; return false; };
function floorAt(scene, x, z, r = .08) {
  const key = x.toFixed(2) + ',' + z.toFixed(2) + ',' + r, C = scene.userData.fc || (scene.userData.fc = new Map());
  if (C.has(key)) return C.get(key);
  scene.updateMatrixWorld(true); let best = 0;
  for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
    _rc.set(new THREE.Vector3(x + dx, .6, z + dz), _dn); _rc.far = .7;
    for (const h of _rc.intersectObjects(scene.children, true)) {
      const o = h.object, m = o.material; if (!o.isMesh || o.isInstancedMesh || isChar(o) || !o.visible) continue;
      if (m && (m.isMeshBasicMaterial || (m.transparent && m.opacity < .9) || m.depthWrite === false)) continue;
      best = Math.max(best, h.point.y); break; }
  }
  C.set(key, best); return best;
}
function soleMin(o) { let m = Infinity; o.updateMatrixWorld(true); ['kneeL', 'kneeR'].forEach(n => { _b.setFromObject(o.parts[n], true); m = Math.min(m, _b.min.y); }); return m; }
function plantAll(scene) { scene.children.forEach(o => { if (!o.parts || o.noPlant || !o.visible) return; const f = floorAt(scene, o.position.x, o.position.z); o.position.y += f + .002 - soleMin(o) + (o.air || 0); }); }
const plantProp = (scene, o, r = .08) => { o.position.y = floorAt(scene, o.position.x, o.position.z, r); return o; };
{ const SHOT = K.shot; K.shot = def => SHOT(Object.assign({}, def, { setup() { const r = def.setup(); const u = r.update; r.update = (t, k) => { u(t, k); plantAll(r.scene); if (window.DBG9) r.scene.children.forEach((o, i) => { if (!o.parts || !o.visible || o.noPlant) return; const f = floorAt(r.scene, o.position.x, o.position.z), m = soleMin(o); if (Math.abs(m - f - .002) > .004 && !o.air) console.log('dbg ' + (def.caption && typeof def.caption === 'string' ? def.caption.slice(0, 18) : def.dur) + ' char' + i + ' sole ' + m.toFixed(3) + ' floor ' + f.toFixed(3) + (o.noPlant ? ' seated' : '')); }); }; return r; } })); }

// ---------- ep10 helpers ----------
function eat(g, e, side = 'R') { const p = g.parts; p['arm' + side].rotation.x = lerp(-.55, -1.05, e); p['arm' + side].rotation.z = (side === 'R' ? -1 : 1) * lerp(-.12, .3, e); p['elbow' + side].rotation.x = lerp(-.85, -1.85, e); }
function tears(g) { const ds = [-1, 1].map(m => [0, 1, 2].map(i => { const d = K.mesh(new THREE.SphereGeometry(.016, 14, 10), K.mat(0x8fd0ff, { roughness: .02, transparent: true, opacity: .9 })); d.scale.y = 1.4; g.parts.head.add(d); d.m = m; d.i = i; return d; })).flat();
  return t => ds.forEach(d => { const u = (t * 1.4 + d.i / 3) % 1; d.position.set(.085 * d.m + .02 * d.m * u, .19 - u * .26, .205 - u * .02); d.material.opacity = .9 * (1 - u); }); }

/** umbrella with a long stick: canopy clears the head when held at chest height. .open(k) */
function umbrella(color = 0x2f6fd0, stick = 1.15) {
  const g = new THREE.Group(), can = new THREE.Group(); can.position.y = stick; g.add(can);
  const cm = K.mat(color, { side: THREE.DoubleSide, roughness: .5 }); const c = K.mesh(new THREE.ConeGeometry(.62, .3, 8, 1, true), cm); can.add(c);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const rb = K.box(.008, .008, .66, 0x2a2a30, Math.cos(a) * .3, -.02, Math.sin(a) * .3); rb.rotation.y = -a + PI / 2; rb.rotation.x = .44; can.add(rb); }
  can.add(K.cyl(.012, .006, .1, 0x2a2a30, 0, .2, 0, 8));
  g.add(K.cyl(.012, .012, stick + .05, 0x2a2a30, 0, stick / 2, 0, 10), K.cyl(.02, .02, .14, 0x16161c, 0, .02, 0, 12));
  g.open = k => { can.scale.set(lerp(.18, 1, k), lerp(1.6, 1, k), lerp(.18, 1, k)); can.position.y = stick - .12 * (1 - k); }; g.open(1); return g;
}
/** hold an umbrella in the right hand at chest height, canopy above the head */
function holdUmb(g, u, side = 'R') { g.updateMatrixWorld(true); reach(g, side, g.localToWorld(V(side === 'R' ? .2 : -.2, 1.28, .3))); upright(u); }
/** a roti canai held in the hand (flat, facing up) */
function rotiInHand(g, side = 'R', r = .12, seed = 1) { const d = K.rotiDisc(r, seed); grip(g, d, side, [0, -.4, .09]); return d; }
/** straight stick between two world points (thin cylinder) */
function stickBetween(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }

// ---------- sets ----------
/** Taman with moods: grey (overcast), day, storm (dark), golden, night (blue hour). Flat road planes (feet never sink). */
function taman({ mood = 'grey', cars = true } = {}) {
  const sky = { grey: ['#7d8aa0', '#d8dce2', 0xc8ccd2], day: ['#6fb2ea', '#ffe6c0', 0xf0e2c8], storm: ['#1c202c', '#4a4c58', 0x3a3c48], golden: ['#5a78c0', '#ffc890', 0xf0c8a0], night: ['#141d38', '#c98a6a', 0x3a4560] }[mood];
  const sc = K.outdoor({ skyTop: sky[0], skyBottom: sky[1], fog: sky[2], fogNear: mood === 'storm' ? 25 : 40, fogFar: mood === 'storm' ? 140 : 220, grass: 0x6dae4a });
  if (mood === 'night') K.blueHour(sc);
  sc.traverse(o => { if (o.isDirectionalLight) { if (mood === 'grey') { o.intensity = 1.2; o.color.setHex(0xe8eef8); } if (mood === 'storm') { o.intensity = .5; o.color.setHex(0x9aa4c0); } if (mood === 'golden') { o.intensity = 2.4; o.color.setHex(0xffc890); o.position.set(-10, 6, 8); } }
    if (o.isHemisphereLight) { if (mood === 'grey') o.intensity = 1.25; if (mood === 'storm') { o.intensity = .75; o.color.setHex(0x8a94b0); } } });
  K.envLight(sc, mood === 'night' ? { top: 0x2a3a6a, bottom: 0x302830, strength: .2 } : mood === 'storm' ? { top: 0x5a6070, bottom: 0x2a2a30, strength: .2 } : { top: 0xc8d4e8, bottom: 0x6a7a5a, strength: .28 });
  const wet = mood !== 'day' && mood !== 'golden';
  { const fl = (w, d, c, z, y, r = .9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(c, { roughness: r, metalness: r < .5 ? .1 : 0 })); m.rotation.x = -PI / 2; m.position.set(0, y, z); m.receiveShadow = true; sc.add(m); return m; };
    fl(220, 5, 0x3d4046, 2.2, .0012, wet ? .35 : .8); fl(220, 2, 0xc9c2b4, -1.3, .0014, wet ? .5 : .9); fl(220, 2, 0xc9c2b4, 5.7, .0014, wet ? .5 : .9);
    for (let i = -27; i <= 27; i++) { const d = fl(1.6, .16, 0xf2ead6, 2.2, .0016); d.position.x = i * 4 + 2; }
    [-.3, 4.7].forEach(z => fl(220, .12, 0x6a6a66, z, .0015)); }
  const cols = [[0xe9dcc0, 0x3f6f8f], [0xf2e6d0, 0xb5523b], [0xdfe8e0, 0x2f8f5a], [0xf0e0c8, 0x7a4fc2], [0xe6e0d2, 0x3a3a48]];
  for (let i = -6; i <= 6; i++) { const [w, r] = cols[(i + 6) % 5]; const h = K.house(i * 7, -6, { wall: w, roof: r }); if (mood === 'night' || mood === 'storm') K.litWindows(h); sc.add(h);
    const h2 = K.house(i * 7, 11, { wall: cols[(i + 8) % 5][0], roof: cols[(i + 8) % 5][1], rot: PI }); if (mood === 'night' || mood === 'storm') K.litWindows(h2); sc.add(h2);
    [-1, 1].forEach(m => sc.add(K.box(2.2, .9, .1, 0xdad2c0, i * 7 + m * 2.1, .45, -2.6), K.box(.2, 1.1, .2, 0xc8bea8, i * 7 + m * 1.0, .55, -2.6))); }
  for (let i = -6; i <= 6; i++) sc.add(K.tree(i * 7 + 3.5, -1.9, .7, i + 20));
  const poles = [-10.5, -3.5, 3.5, 10.5].map(x => { const p = K.powerPole(7.4); p.position.set(x, 0, -.2); p.rotation.y = PI / 2; sc.add(p); return p; });
  for (let i = 0; i < poles.length - 1; i++) [-.55, 0, .55].forEach(o => sc.add(K.wire(V(poles[i].position.x, poles[i].top, -.2 - o), V(poles[i + 1].position.x, poles[i + 1].top, -.2 - o), .45)));
  sc.cars = []; if (cars) [[-4.4, 0xd9d9d9], [9.6, 0xb5523b], [-11.6, 0x2f6fd0]].forEach(([x, c]) => { const car = K.car(c); car.position.set(x, 0, -1.4); car.rotation.y = PI / 2; car.scale.setScalar(.85); sc.add(car); sc.cars.push(car); });
  const tw = K.twinTowers(1.1); tw.position.set(-6, 0, -130); sc.add(tw); const kt = K.klTower(.9); kt.position.set(30, 0, -140); sc.add(kt); sc.towers = tw;
  if (mood === 'night' || mood === 'storm') tw.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xbcd4ff); o.material.emissiveIntensity = .3; } });
  sc.add(K.skyline({ count: 60, w: 260, d: 40, z: -170, hMin: 10, hMax: 34, seed: 3 }));
  if (mood === 'grey' || mood === 'storm') [[-30, 30, -95, 2.4], [12, 26, -100, 2.0], [40, 34, -110, 2.6], [-8, 38, -80, 2.2]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); c.traverse(o => { if (o.isSprite) { o.material = o.material.clone(); o.material.color.setHex(mood === 'storm' ? 0x4a4e5c : 0xa8aebb); } }); sc.add(c); });
  if (mood === 'day' || mood === 'golden') [[-30, 30, -95, 1.6], [12, 26, -100, 1.3], [40, 34, -110, 1.8]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); sc.add(c); });
  return sc;
}
/** roti canai lying on surfaces: count discs scattered over a rectangle at height y (flat) */
function strewn(sc, n, x0, x1, z0, z1, y = .008, seed = 1) { const R = K.rng(seed); for (let i = 0; i < n; i++) { const d = K.rotiDisc(.15, seed + i); d.position.set(lerp(x0, x1, R()), y + i * .0005, lerp(z0, z1, R())); d.rotation.set((R() - .5) * .08, R() * 6, (R() - .5) * .08); d.castShadow = false; sc.add(d); } }
/** Mamak shop on a flat street; shop floor at y 0. Outside tables on the five-foot way. */
function mamakSet({ lit = 1, shutter = 0, sign = 'MAMAK 24 JAM', rain = false } = {}) {
  const sc = K.outdoor({ skyTop: rain ? '#7d8aa0' : '#6fb2ea', skyBottom: rain ? '#d8dce2' : '#ffe6c0', fog: rain ? 0xc8ccd2 : 0xf0e2c8, fogNear: 30, fogFar: 170, grass: 0x7a776f });
  if (rain) sc.traverse(o => { if (o.isDirectionalLight) o.intensity = 1.2; });
  K.envLight(sc, { top: 0xc8d4e8, bottom: 0x6a6a5a, strength: .28 });
  const fl = (w, d, c, z, y, r = .9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(c, { roughness: r })); m.rotation.x = -PI / 2; m.position.set(0, y, z); m.receiveShadow = true; sc.add(m); return m; };
  fl(160, 7, 0x3d4046, 6.4, .0012, rain ? .35 : .8); fl(160, .8, 0xb8b2a6, 2.5, .0014);
  const m = K.mamakShop({ name: sign, lit, shutter }); m.position.y = -.12; sc.add(m); sc.mamak = m;
  [[-7, 'KEDAI RUNCIT', '#2f6fd0', 0xe6d6b8, 'runcit'], [7, 'KEDAI KAIN', '#7a4fc2', 0xd8e0e6, 'runcit'], [-14, 'FARMASI', '#2f8f5a', 0xf0e0c8, 'runcit']].forEach(([x, s, bg, c, kind], i) => { const o = K.shoplot({ w: 7, color: c, sign: s, signBg: bg, shutter: 0, seed: 70 + i }); K.stockShop(o, kind, i + 4); o.position.set(x, -.12, 0); sc.add(o); });
  const tw = K.twinTowers(.9); tw.position.set(-14, 0, -120); sc.add(tw);
  sc.tables = [[-1.7, 1.05], [1.6, 1.05]].map(([x, z], i) => { const tb = K.mamakTable(); tb.position.set(x, 0, z); sc.add(tb); [-.72, .72].forEach(dx => { const ch = K.plasticChair([0xd8333a, 0x2f6fd0][i]); ch.position.set(x + dx, 0, z); ch.rotation.y = dx > 0 ? -PI / 2 : PI / 2; sc.add(ch); }); return { x, z }; });
  [-5, 5].forEach(x => { const lp = K.lampPost(4.2, 0xffc27a, 2); lp.position.set(x, 0, 2.6); sc.add(lp); });
  const mb = K.motorbike(); mb.position.set(4.2, 0, 3.4); mb.rotation.y = .5; sc.add(mb);
  return sc;
}

// ---------- shots ----------
// 1. Kau buka payung… — taman mendung, Dizzo buka payung
{ const st = at(1.65); K.shot({ dur: 1.65, leftLabel: 'CUACA', value: 'MENDUNG', status: 'HUJAN?', statusColor: YELLOW, caption: 'Kau buka payung…', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const u = umbrella(0x2f6fd0); grip(g, u, 'R', [0, -.4, .05]); const rr = K.rotiRain({ count: 60, w: 16, d: 10, h: 12, center: [0, 0, -3] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.6, 3.4], [.1, 1.62, 2.9], [0, 1.65, -.9]); rr.update(t + 3, .25);
    D.reset(g); g.position.set(0, 0, -.9); D.idle(g, t, 0); g.parts.head.rotation.y = 0; holdUmb(g, u); u.open(smooth(ramp(t, .35, .9))); g.parts.head.rotation.x = -.25 * smooth(ramp(t, .9, .5)); D.brows(g, .3);
  } }; } }); }

// 2. tapi yang jatuh atas kepala, — dari bawah: sekeping roti canai melayang turun tepat ke arah Dizzo
{ const st = at(1.75); K.shot({ dur: 1.75, leftLabel: 'HUJAN', value: '?', status: 'ATAS KEPALA', statusColor: RED, caption: 'tapi yang jatuh atas kepala,', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  const u = umbrella(0x2f6fd0); grip(g, u, 'R', [0, -.4, .05]); const rr = K.rotiRain({ count: 120, w: 14, d: 10, h: 14, center: [0, 0, -2] }); scene.add(rr);
  const one = K.rotiDisc(.2, 7); scene.add(one);
  return { scene, camera: cam, update(t, k) {
    D.reset(g); g.position.set(0, 0, -.9); D.idle(g, t, 0); g.parts.head.rotation.y = 0; holdUmb(g, u); u.rotateX(-.5); u.rotateZ(-.25); g.parts.head.rotation.x = -.45; D.brows(g, -.4); g.parts.mouth.scale.set(1, 1 + 1.2 * clamp((t - 1) / .5), 1.1);
    K.dolly(cam, k, [.55, .95, 1.1], [.5, .95, .9], [-.05, 2.6, -1.0]); rr.update(t + 4, .5);
    const e = clamp(t / 1.75); one.position.set(-.05 + .3 * (1 - e), lerp(6.5, 2.35, e * e * .9 + e * .1), -.75); one.rotation.set(Math.sin(t * 4) * .5, t * 3, .3);
  } }; } }); }

// 3. roti canai panas! — roti terjuntai atas kepala Dizzo, berwap
{ const st = at(1.75); K.shot({ dur: 1.75, leftLabel: 'HUJAN', value: 'ROTI CANAI', status: 'PANAS!', statusColor: ORANGE, caption: 'roti canai panas!', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g);
  const u = umbrella(0x2f6fd0); grip(g, u, 'R', [0, -.4, .05]); const dr = K.rotiDrape(); g.parts.head.add(dr); const sm = K.steam(5); sm.scale.setScalar(1.6); scene.add(sm);
  const rr = K.rotiRain({ count: 80, w: 12, d: 8, h: 12, center: [0, 0, -3] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.35, 1.95, 1.6], [.28, 1.92, 1.25], [0, 1.85, -.9]); rr.update(t + 6, .5);
    D.reset(g); g.position.set(0, 0, -.9); D.idle(g, t, 0); g.parts.head.rotation.y = 0; const p = g.parts;
    holdUmb(g, u); u.rotation.z = -.5 * smooth(ramp(t, .1, .3)); dr.position.y = .5 * (1 - smooth(ramp(t, 0, .22))); dr.rotation.y = t * .1;
    const j = smooth(ramp(t, .2, .2)); D.brows(g, -1 * j); p.eyes.forEach(e => e.scale.setScalar(lerp(1, 1.35, j))); p.mouth.scale.set(1.1, 1 + 2.4 * j, 1.2); p.head.rotation.x = -.1 * j;
    reach(g, 'L', handPos(g, 'L').lerp(headPt(g, -.29, -.05, .05), j));
    g.updateMatrixWorld(true); sm.position.copy(p.head.localToWorld(V(0, .55, 0))); sm.update(t); sm.visible = t > .25;
  } }; } }); }

// 4. Satu Malaysia hujan roti canai. — kren naik atas taman: hujan roti lebat, orang berpayung, roti bertimbun atas kereta, KLCC
{ const st = at(2.6); K.shot({ dur: 2.6, leftLabel: 'ROTI JATUH', value: t => (1.2 + t * 3.4).toFixed(1) + ' JUTA', status: 'SATU MALAYSIA', statusColor: ORANGE, caption: 'Satu Malaysia<br>hujan roti canai.', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(46);
  const rr = K.rotiRain({ count: 520, w: 30, d: 20, h: 16, speed: 3, center: [0, 0, -1] }); scene.add(rr);
  scene.cars.forEach((c, i) => { for (let j = 0; j < 9; j++) { const d = K.rotiDisc(.16, i * 10 + j); d.position.set((j % 3 - 1) * .4, 1.43 + Math.floor(j / 3) * .012, (Math.floor(j / 3) - 1) * .5 - .2); d.rotation.set((j % 2) * .1, j, .05); c.add(d); } });
  strewn(scene, 60, -9, 9, -1.2, 4.6, .002, 5);
  const ps = [[0, -.9, 0xe8333a], [2.0, -1.1, 0xffd84a], [-2.2, -.8, 0x2f8f5a], [4.2, -.9, 0x7a4fc2], [-4.8, 1.5, 0xff7a1a]].map(([x, z, c], i) => { const p = K.personHD(PEOPLE[[0, 3, 4, 5, 2][i]]); p.position.set(x, 0, z); scene.add(p); p.u = umbrella(c); grip(p, p.u, 'R', [0, -.4, .05]); return p; });
  return { scene, camera: cam, update(t, k) {
    const e = smooth(k); cam.position.set(lerp(1.2, 3.5, e), lerp(1.6, 10, e), lerp(5.5, 12.5, e)); cam.lookAt(lerp(.5, 0, e), lerp(1.7, .5, e), lerp(-1, -6, e)); rr.update(t, 1);
    ps.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); holdUmb(p, p.u); p.parts.head.rotation.x = -.35; });
  } }; } }); }

// 5. Dan hari ketujuh nanti… — awan ribut gelap berkumpul atas KLCC
{ const st = at(1.45); K.shot({ dur: 1.45, value: '7', status: 'MISTERI', statusColor: YELLOW, caption: 'Dan hari ketujuh nanti…', setup() {
  const scene = taman({ mood: 'storm', cars: false }), cam = K.camera(40);
  const sc1 = K.stormCloud(60, 3); sc1.position.set(-6, 78, -135); scene.add(sc1); const sc2 = K.stormCloud(40, 8); sc2.position.set(30, 60, -120); scene.add(sc2);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [2, 8.2, 6.5], [1.6, 9.2, 5.6], [-4, 26, -120]); sc1.rotation.y = t * .05; sc1.update(t, Math.max(0, Math.sin(t * 7)) * (t > .8 && t < 1.05 ? 1 : 0)); } }; } }); }

// 6. langit turunkan benda lain. — bawah awan ribut, cahaya berkelip di dalam, "?"
{ const st = at(1.5); K.shot({ dur: 1.5, leftLabel: 'HUJAN', value: '?', status: 'BENDA LAIN', statusColor: YELLOW, caption: 'langit turunkan benda lain.', setup() {
  const scene = taman({ mood: 'storm', cars: false }), cam = K.camera(50);
  const sc1 = K.stormCloud(22, 5); sc1.position.set(0, 15, -30); scene.add(sc1); const q = tag(scene, '?', 2.2, '#ffd84a', '#16161c');
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [0, 1.6, 3.5], [0, 1.6, 3.2], [0, 7, -10]); sc1.rotation.y = t * .12; sc1.update(t, .25 + .2 * Math.sin(t * 13) * Math.sin(t * 5));
    q.position.set(0, 7.6, -9); q.face(cam); q.pop(pop(t, .35, .3)); } }; } }); }

// 7. Yang tu, paling tak masuk akal. — Dizzo di pagar rumah tengok langit, garu kepala
{ const st = at(2.65); K.shot({ dur: 2.65, leftLabel: 'HUJAN', value: '?', status: 'TAK MASUK AKAL', statusColor: YELLOW, caption: 'Yang tu,<br>paling tak masuk akal.', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const u = umbrella(0x2f6fd0); u.open(0); scene.add(u); const rr = K.rotiRain({ count: 70, w: 12, d: 8, h: 12, center: [0, 0, -2] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, 1.45, 1.9], [.9, 1.5, 1.4], [0, 1.75, -2.2]); rr.update(t + 9, .35);
    D.reset(g); g.position.set(0, 0, -2.2); g.rotation.y = .2; D.idle(g, t, 0); g.parts.head.rotation.y = .2; g.parts.head.rotation.x = -.45; D.brows(g, .7);
    reach(g, 'R', headPt(g, .2, .22, .02)); g.parts.elbowR.rotation.x += Math.sin(t * 12) * .05;
    u.position.set(.95, 0, -2.45); u.rotation.set(0, 0, -.16);
  } }; } }); }

// 8. Hari pertama, semua orang gembira. — jiran 1Malaysia ketawa, tangan ke langit
{ const st = at(2.25); K.shot({ dur: 2.25, value: '1', status: 'GEMBIRA', statusColor: GREEN, caption: 'Hari pertama,<br>semua orang gembira.', setup() {
  const scene = taman({ mood: 'day' }), cam = K.camera(44);
  const rr = K.rotiRain({ count: 160, w: 16, d: 10, h: 12, speed: 2.2, center: [0, 0, -.5] }); scene.add(rr);
  const ps = [[-1.6, -.9, 2], [-.5, -1.3, 3], [.6, -.8, 4], [1.7, -1.2, 5], [-2.7, -1.4, 1], [2.8, -.7, 0]].map(([x, z, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); scene.add(p); p.o = PEOPLE[i]; return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.4, 1.5, 4.6], [.3, 1.55, 4.0], [0, 1.35, -1]); rr.update(t, .8);
    ps.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; laugh(p, t + i, .8); if (p.o.hijab) { holdFront(p, 'R', .5); holdFront(p, 'L', .5); } else armsUp(p, .85, t + i, .12); p.air = !p.o.hijab && i % 2 ? Math.max(0, Math.sin(t * 7 + i)) * .1 : 0; });
  } }; } }); }

// 9. Tadah pakai pinggan, makan free, — pak cik Cina dan wanita India tadah pinggan, roti mendarat; makcik dan Dizzo makan
{ const st = at(2.1); K.shot({ dur: 2.1, value: '1', status: 'MAKAN FREE', statusColor: GREEN, caption: 'Tadah pakai pinggan,<br>makan free,', setup() {
  const scene = taman({ mood: 'day' }), cam = K.camera(42);
  const a = K.personHD(PEOPLE[2]); a.position.set(-.55, 0, -1.0); scene.add(a); const b = K.personHD(PEOPLE[5]); b.position.set(.55, 0, -1.15); scene.add(b);
  const pa = K.steelPlate(.17), pb = K.steelPlate(.17); scene.add(pa, pb); const ra = K.rotiDisc(.14, 2), rb = K.rotiDisc(.14, 4); scene.add(ra, rb);
  const g = K.dizzoHD(); g.position.set(1.5, 0, -.5); g.rotation.y = -.5; scene.add(g); const rg = rotiInHand(g, 'R', .11, 3);
  const mk = K.personHD(PEOPLE[1]); mk.position.set(-1.6, 0, -.7); mk.rotation.y = .5; scene.add(mk); const rm = rotiInHand(mk, 'R', .1, 6);
  const rr = K.rotiRain({ count: 90, w: 12, d: 8, h: 12, speed: 2.2, center: [0, 0, -2.5] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.55, 3.6], [.05, 1.6, 3.1], [0, 1.6, -1]); rr.update(t, .6);
    [[a, pa, ra, .0], [b, pb, rb, .35]].forEach(([p, pl, r, d]) => { D.reset(p); D.idle(p, t, 0); p.parts.head.rotation.y = 0; p.updateMatrixWorld(true); const P = p.localToWorld(V(0, 1.3, .44)); pl.position.copy(P); pl.rotation.set(0, 0, 0);
      reach(p, 'L', P.clone().add(V(-.15, -.01, 0))); reach(p, 'R', P.clone().add(V(.15, -.01, 0))); p.parts.head.rotation.x = -.4; laugh(p, t, .5);
      const e = clamp((t - d) / 1.1); r.position.copy(P).add(V(0, .035 + 4 * (1 - e) * (1 - e), 0)); r.rotation.set((1 - e) * Math.sin(t * 5) * .8, t * 2 * (1 - e), 0); });
    D.reset(g); D.idle(g, t, 0); g.parts.head.rotation.y = 0; eat(g, .55 + .45 * Math.max(0, Math.sin(t * 5))); upright(rg, 0, -.9); laugh(g, t, .4);
    D.reset(mk); D.idle(mk, t, 0); mk.parts.head.rotation.y = 0; eat(mk, .5 + .4 * Math.max(0, Math.sin(t * 4 + 1))); upright(rm, 0, -.9);
  } }; } }); }

// 10. siap bungkus bawa balik. — wanita Cina dan wanita bertudung jalan balik bawa beg plastik dan mangkuk tingkat
{ const st = at(1.3); K.shot({ dur: 1.3, value: '1', status: 'BUNGKUS', statusColor: GREEN, caption: 'siap bungkus bawa balik.', setup() {
  const scene = taman({ mood: 'day' }), cam = K.camera(44);
  const w1 = K.personHD(PEOPLE[3]); scene.add(w1); const w2 = K.personHD(PEOPLE[9]); scene.add(w2); const w3 = K.personHD(PEOPLE[11]); scene.add(w3);
  const b1 = K.plasticBag(), b2 = K.plasticBag(0xffe8e8), tf = K.tiffin(1.1), b3 = K.plasticBag(); grip(w1, b1, 'R', [0, -.42, .03]); grip(w1, b2, 'L', [0, -.42, .03]); grip(w2, tf, 'R', [0, -.42, .03]); grip(w3, b3, 'L', [0, -.42, .03]);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.8, 1.45, 4.2], [.6, 1.45, 3.7], [0, 1.25, 0]);
    [[w1, -.4, .3], [w2, .55, .0], [w3, 1.6, -.5]].forEach(([p, x, z], i) => { D.reset(p); p.position.set(x - .6 + t * .55, 0, z + .5 * t); p.rotation.y = .7; walk9(p, t * 6 + i, .32); p.parts.head.rotation.y = -.4; laugh(p, t, .3); p.parts.armL.rotation.x *= .4; p.parts.armR.rotation.x *= .4; if (p === w2) { p.parts.armL.rotation.x = .05; p.parts.armR.rotation.x = -.1; } });
    [b1, b2, tf, b3].forEach(o => upright(o));
  } }; } }); }

// 11. Tapi hari ketiga… — jalan berkilat minyak, roti bersepah
{ const st = at(1.7); K.shot({ dur: 1.7, value: '3', status: 'BERMINYAK', statusColor: ORANGE, caption: 'Tapi hari ketiga…', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(44);
  const R = K.rng(4); for (let i = 0; i < 14; i++) { const o = K.oilPatch(.6 + R() * .9, i + 3); o.position.set(-8 + i * 1.3 + R() * .6, .0017, .6 + R() * 3.4); scene.add(o); }
  strewn(scene, 90, -9, 9, -.2, 4.6, .002, 7); const rr = K.rotiRain({ count: 80, w: 14, d: 8, h: 12, center: [0, 0, 1] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [-4.5, .45, 2.3], [-3.2, .5, 2.4], [6, .2, 2.1]); rr.update(t + 2, .4); } }; } }); }

// 12. jalan licin berminyak, — lelaki India tergelincir atas tompok minyak, jiran terkejut
{ const st = at(2.25); K.shot({ dur: 2.25, value: '3', status: 'LICIN', statusColor: RED, caption: 'jalan licin berminyak,', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(44);
  const o1 = K.oilPatch(1.1, 5); o1.position.set(.2, .0017, 1.4); scene.add(o1); strewn(scene, 50, -5, 5, -.2, 4.4, .002, 9);
  const man = K.personHD(PEOPLE[4]); scene.add(man); const w = K.personHD(PEOPLE[6]); w.position.set(-1.6, 0, -.8); w.rotation.y = .6; scene.add(w); const c = K.personHD(PEOPLE[7]); c.position.set(1.9, 0, -.9); c.rotation.y = -.6; scene.add(c);
  const rr = K.rotiRain({ count: 70, w: 12, d: 8, h: 12, center: [0, 0, 0] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.5, 6.8], [.4, 1.5, 6.1], [0, 1.0, 1.2]); rr.update(t + 5, .4);
    D.reset(man); const s = smooth(ramp(t, .35, .5)); man.position.set(lerp(-.6, .25, smooth(clamp(t / .9))), 0, 1.4); man.rotation.y = PI / 2; if (t < .5) walk9(man, t * 7, .35);
    const p = man.parts; p.legR.rotation.x = lerp(p.legR.rotation.x, -1.25, s); p.legL.rotation.x = lerp(p.legL.rotation.x, .25, s); p.kneeR.rotation.x = lerp(p.kneeR.rotation.x, .1, s); p.torso.rotation.x = -.35 * s; armsUp(man, .7 * s, t, .25 * s); D.brows(man, -1 * s); p.mouth.scale.set(1, 1 + 2.4 * s, 1.2); p.eyes.forEach(e => e.scale.setScalar(1 + .35 * s));
    [w, c].forEach((q, i) => { D.reset(q); D.idle(q, t + i, 0); q.parts.head.rotation.y = 0; lookAtPt(q, V(.2, 1.2, 1.4), 1); const a = smooth(ramp(t, .6, .3)); D.brows(q, -.8 * a); q.parts.mouth.scale.set(1, 1 + 1.6 * a, 1); });
    q2(c, t); function q2(q) { const a = smooth(ramp(t, .6, .3)); reach(q, 'R', handPos(q, 'R').lerp(headPt(q, .1, -.12, .27), a)); }
  } }; } }); }

// 13. kereta tergelincir, — kereta berpusing atas jalan penuh roti
{ const st = at(1.45); K.shot({ dur: 1.45, value: '3', status: 'TERGELINCIR', statusColor: RED, caption: 'kereta tergelincir,', setup() {
  const scene = taman({ mood: 'grey', cars: false }), cam = K.camera(44);
  strewn(scene, 120, -10, 10, -.2, 4.6, .002, 11); const R = K.rng(6); for (let i = 0; i < 8; i++) { const o = K.oilPatch(.8 + R() * .8, i + 9); o.position.set(-6 + i * 1.7, .0017, 1 + R() * 2.6); scene.add(o); }
  const car = K.car(0xe8333a); car.scale.setScalar(.85); scene.add(car); for (let j = 0; j < 6; j++) { const d = K.rotiDisc(.16, j + 40); d.position.set((j % 2 - .5) * .5, 1.43 + j * .012, (Math.floor(j / 2) - 1) * .5); d.rotation.y = j; car.add(d); }
  const fly = Array.from({ length: 6 }, (_, i) => { const d = K.rotiDisc(.15, i + 60); scene.add(d); return d; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.6, 2.7, 7.6], [-.3, 2.6, 7.2], [.2, .4, 2.0]);
    const e = t / 1.45; car.position.set(lerp(-3.4, 2.4, smooth(e)), 0, 2.2 + Math.sin(e * 3) * .5); car.rotation.y = PI / 2 + e * 4.2;
    fly.forEach((d, i) => { const u = (t * 1.6 + i / 6) % 1; d.position.set(car.position.x + Math.cos(i * 2 + t) * (.6 + u * 1.4), .3 + u * 1.2 - u * u * 1.3, car.position.z + Math.sin(i * 2 + t) * (.6 + u * 1.4)); d.rotation.set(t * 6 + i, t * 4, t * 5); });
  } }; } }); }

// 14. longkang tersumbat roti. — longkang penuh roti, air melimpah, pekerja majlis cucuk dengan galah
{ const st = at(2.0); K.shot({ dur: 2.0, value: '3', status: 'TERSUMBAT', statusColor: RED, caption: 'longkang tersumbat roti.', setup() {
  const scene = taman({ mood: 'grey', cars: false }), cam = K.camera(42);
  const lk = K.longkang(8, { clog: 1 }); lk.position.set(0, 0, -.85); scene.add(lk);
  const wk = K.personHD({ shirt: 0xff8a1a, skin: SKIN.indian, pants: 0x2f3440 }); wk.position.set(.7, 0, -1.65); scene.add(wk);
  const hat = K.mesh(new THREE.SphereGeometry(.25, 32, 16, 0, PI * 2, 0, PI / 2), K.mat(0xffd84a, { roughness: .4 })); hat.position.set(0, .38, -.01); hat.scale.set(1.02, .75, 1.05); wk.parts.head.add(hat);
  const pole = K.cyl(.018, .018, 1, 0x8a6a3a, 0, 0, 0, 10); scene.add(pole);
  const rr = K.rotiRain({ count: 60, w: 12, d: 8, h: 12, center: [0, 0, 0] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-2.3, 1.75, 3.3], [-1.9, 1.7, 2.9], [.3, .78, -1.0]); lk.update(t); rr.update(t + 7, .35);
    D.reset(wk); D.idle(wk, t, 0); wk.parts.head.rotation.y = 0; wk.parts.head.rotation.x = .35; wk.parts.torso.rotation.x = .15; const poke = Math.sin(t * 6) * .12;
    const tip = V(.2 + poke, .3, -.85), top = V(.62, 1.35, -1.38); stickBetween(pole, tip, top.clone().addScaledVector(top.clone().sub(tip).normalize(), .25)); const dir = top.clone().sub(tip).normalize();
    reach(wk, 'R', top.clone().addScaledVector(dir, -.05)); reach(wk, 'L', top.clone().addScaledVector(dir, -.42)); D.brows(wk, .6);
  } }; } }); }

// 15. Hari kelima, lagi teruk. — mamak dari luar: meja kosong ditimbus roti, hujan roti berterusan
{ const st = at(2.45); K.shot({ dur: 2.45, value: '5', status: 'LAGI TERUK', statusColor: RED, caption: 'Hari kelima, lagi teruk.', setup() {
  const scene = mamakSet({ rain: true }), cam = K.camera(44);
  scene.tables.forEach(({ x, z }, i) => { for (let j = 0; j < 7; j++) { const d = K.rotiDisc(.16, i * 9 + j); d.position.set(x + (j % 3 - 1) * .3, .74 + Math.floor(j / 3) * .016, z + (j % 2 - .5) * .3); d.rotation.y = j; scene.add(d); } });
  strewn(scene, 70, -6, 6, 2.1, 7, .002, 13); strewn(scene, 26, -3.2, 3.2, .1, 2.0, .022, 15);
  const rr = K.rotiRain({ count: 200, w: 14, d: 8, h: 12, center: [0, 0, 4] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [2.2, 1.8, 8.6], [1.6, 1.75, 7.6], [0, 1.9, 0]); rr.update(t, .9); scene.mamak.update(t); } }; } }); }

// 16. Mamak tak ada pelanggan… — dalam kedai: tauke mamak lap meja seorang diri, kipas berpusing
{ const st = at(1.6); K.shot({ dur: 1.6, leftLabel: 'PELANGGAN', value: '0', status: 'KOSONG', statusColor: RED, caption: 'Mamak tak ada pelanggan…', setup() {
  const scene = mamakSet({ rain: true }), cam = K.camera(46);
  const bos = K.personHD({ shirt: 0xf2f2ee, skin: SKIN.indian, pants: 0x3a3a48 }); bos.position.set(1.2, 0, -3.12); scene.add(bos);
  const cloth = K.box(.16, .015, .12, 0xe8e0c0, 0, 0, 0); scene.add(cloth);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.5, 1.6, .9], [-.2, 1.55, .45], [1.15, 1.15, -2.8]); scene.mamak.update(t);
    D.reset(bos); bos.parts.torso.rotation.x = .3; bos.parts.head.rotation.x = .2; D.brows(bos, .6); const P = V(1.2 + Math.sin(t * 3) * .22, .765, -2.5); cloth.position.copy(P); reach(bos, 'R', P.clone().add(V(0, .04, 0))); reach(bos, 'L', V(.85, .8, -2.65));
  } }; } }); }

// 17. Tukang tebar roti menangis tengok langit. — tukang roti di stesen roti, menangis tengok hujan roti di luar
{ const st = at(3.05); K.shot({ dur: 3.05, value: '5', status: 'MENANGIS', statusColor: RED, caption: 'Tukang tebar roti<br>menangis tengok langit.', setup() {
  const scene = mamakSet({ rain: true }), cam = K.camera(40);
  const tk = K.personHD({ shirt: 0xffffff, skin: SKIN.indian, pants: 0x2f3440 }); tk.position.set(-2.5, 0, -1.6); scene.add(tk); const tr = tears(tk);
  const cap = K.mesh(new THREE.CylinderGeometry(.2, .22, .14, 32), K.mat(0xffffff, { roughness: .6 }), 0, .45, -.02); tk.parts.head.add(cap);
  const dough = K.rotiDisc(.14, 3); scene.add(dough);
  const rr = K.rotiRain({ count: 140, w: 10, d: 4, h: 10, center: [-1, 0, 4.2] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.3, 1.65, 2.4], [-1.6, 1.68, 1.6], [-2.5, 1.65, -1.6]); rr.update(t, .8); scene.mamak.update(t);
    D.reset(tk); tk.rotation.y = .2; tk.parts.head.rotation.x = -.35; tk.parts.head.rotation.y = .25; D.brows(tk, .9); tk.parts.mouth.scale.set(1.2, .5 + .4 * Math.abs(Math.sin(t * 6)), 1); tr(t);
    const P = V(-2.55, .985, -.9); dough.position.copy(P); reach(tk, 'R', P.clone().add(V(.12, .04, 0))); reach(tk, 'L', P.clone().add(V(-.12, .04, 0))); tk.parts.torso.rotation.x += Math.sin(t * 9) * .02;
  } }; } }); }

// 18. Dan hari ketujuh… — taman ribut, jalan sunyi, langit gelap
{ const st = at(1.85); K.shot({ dur: 1.85, value: '7', status: 'HUJAN ?', statusColor: YELLOW, caption: 'Dan hari ketujuh…', setup() {
  const scene = taman({ mood: 'storm' }), cam = K.camera(46); strewn(scene, 40, -8, 8, -.2, 4.6, .002, 17);
  const s1 = K.stormCloud(10, 4); s1.position.set(0, 20, -20); scene.add(s1);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [5, 1.3, 3.0], [3.8, 1.35, 2.8], [-6, 2.2, 1]); s1.update(t, t > 1.2 && t < 1.35 ? .8 : 0); } }; } }); }

// 19. langit gelap… yang turun… — Dizzo tengok langit, kamera naik ke awan, kilat, titisan pertama
{ const st = at(3.0); K.shot({ dur: 3.0, leftLabel: 'HUJAN', value: '?', status: 'LANGIT GELAP', statusColor: YELLOW, caption: lines(st, [[0, 'langit gelap…'], [36.4, 'langit gelap…<br>yang turun…']]), setup() {
  const scene = taman({ mood: 'storm' }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g); const u = umbrella(0x2f6fd0); u.open(0); grip(g, u, 'L', [0, -.4, .05]);
  const s1 = K.stormCloud(22, 6); s1.position.set(0, 14, -28); scene.add(s1);
  const drop = K.mesh(new THREE.SphereGeometry(.07, 20, 14), new THREE.MeshStandardMaterial({ color: K.DAL, roughness: .1 })); drop.scale.y = 1.6; scene.add(drop);
  return { scene, camera: cam, update(t, k) {
    const e = smooth(k); cam.position.set(.6, lerp(1.4, 1.15, e), lerp(2.2, 1.9, e)); cam.lookAt(0, lerp(1.8, 4.6, e), lerp(-.8, -6, e));
    D.reset(g); g.position.set(0, 0, -.8); D.idle(g, t, 0); g.parts.head.rotation.y = 0; g.parts.head.rotation.x = -.5; D.brows(g, .5); upright(u, 0, 0);
    s1.rotation.y = t * .08; s1.update(t, t > 1.6 && t < 1.8 ? 1 : (t > 2.0 && t < 2.08 ? .6 : 0)); const d = clamp((t - 2.2) / .8); drop.position.set(.3, lerp(9, 3.4, d), -3); drop.visible = d > 0;
  } }; } }); }

// 20. Kuah dal! — hujan kuah dal lebat, lopak kuning membesar, Dizzo nganga tadah
{ const st = at(1.4); K.shot({ dur: 1.4, leftLabel: 'HUJAN', value: 'KUAH DAL', status: 'TAK SANGKA', statusColor: DALC, caption: 'Kuah dal!', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const dr = K.dalRain({ count: 420, w: 12, d: 8, h: 10, center: [0, 0, 0] }); scene.add(dr);
  const pds = [[0, -.5, .9], [-1.6, .3, .7], [1.8, .1, .8], [.6, 1.6, 1.1], [-2.4, -1.1, .6]].map(([x, z, r], i) => { const p = K.dalPuddle(r, i + 2); p.position.set(x, .0018, z); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.7, 3.0], [.2, 1.8, 2.2], [0, 1.6, -.8]); dr.update(t, 1); pds.forEach((p, i) => p.grow(smooth(ramp(t, i * .08, 1.1))));
    D.reset(g); g.position.set(0, 0, -.8); D.idle(g, t, 0); g.parts.head.rotation.y = 0; g.parts.head.rotation.x = -.35; armsUp(g, .7, t, .1); D.brows(g, -.9); g.parts.mouth.scale.set(1.3, 3.2, 1.3); g.parts.eyes.forEach(e => e.scale.setScalar(1.4));
  } }; } }); }

// 21. Satu Malaysia terus cicah! — periuk besar di tengah taman penuh dal, jiran cicah roti
{ const st = at(2.15); K.shot({ dur: 2.15, leftLabel: 'HUJAN', value: 'KUAH DAL', status: 'CICAH!', statusColor: GREEN, caption: 'Satu Malaysia terus cicah!', setup() {
  const scene = taman({ mood: 'golden' }), cam = K.camera(44);
  const tb = K.table({ w: 1.4, d: .9, h: .72, color: 0x8a5a32 }); tb.position.set(0, 0, -1.0); scene.add(tb);
  const pot = new THREE.Group(); pot.add(K.cyl(.36, .32, .42, 0xd8dde2, 0, .21, 0, 48, { metalness: .85, roughness: .2 }), K.cyl(.36, .36, .01, K.DAL, 0, .4, 0, 48, { roughness: .08 })); [-1, 1].forEach(m => pot.add(K.box(.12, .04, .05, 0xb8bec6, m * .42, .34, 0, { metalness: .8 }))); pot.position.set(0, .72, -1.0); scene.add(pot);
  const dr = K.dalRain({ count: 160, w: 10, d: 6, h: 9, speed: 7, center: [0, 0, -1] }); scene.add(dr);
  [[-2.2, .4, .9], [2.0, .6, .8], [.5, 1.8, 1.0]].forEach(([x, z, r], i) => { const p = K.dalPuddle(r, i + 7); p.position.set(x, .0018, z); scene.add(p); });
  const ps = [[-.95, -1.05, PI / 2, 2], [.95, -1.1, -PI / 2, 5], [-.5, -1.75, .3, 0], [.55, -1.8, -.3, 10], [-1.2, -.45, PI - .9, 4], [1.2, -.5, PI + .9, 9]].map(([x, z, r, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.o = PEOPLE[i]; p.rt = rotiInHand(p, 'R', .1, i + 1); return p; });
  const g = K.dizzoHD(); g.position.set(1.9, 0, .2); g.rotation.y = -.7; scene.add(g); const rg = rotiInHand(g, 'R', .11, 2);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.8, 3.2, 3.3], [.5, 3.0, 2.8], [0, .95, -1.1]); dr.update(t, .5);
    ps.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; const dip = Math.max(0, Math.sin(t * 4 + i * 1.3)); const rim = V(Math.sin(i * 1.7) * .22, 1.16, -1.0 + Math.cos(i * 1.7) * .16); const mouth = headPt(p, .06, -.14, .3);
      reach(p, 'R', p.o.hijab ? handPos(p, 'R').lerp(rim, .0) : rim.clone().lerp(mouth, 1 - dip)); if (p.o.hijab) { holdFront(p, 'R', .6); } upright(p.rt, 0, -.3); laugh(p, t + i, .5); });
    D.reset(g); D.idle(g, t, 0); g.parts.head.rotation.y = 0; eat(g, .6 + .4 * Math.max(0, Math.sin(t * 5))); upright(rg, 0, -.9); laugh(g, t, .6);
  } }; } }); }

// 22. Mamak buka balik… jual teh tarik je. — mamak dibuka, tauke tarik teh di depan, papan "TEH TARIK JE"
{ const st = at(2.65); K.shot({ dur: 2.65, leftLabel: 'MAMAK', value: 'BUKA', status: 'TEH TARIK JE', statusColor: ORANGE, caption: 'Mamak buka balik…<br>jual teh tarik je.', setup() {
  const scene = mamakSet({ sign: 'TEH TARIK JE' }), cam = K.camera(44);
  [[-1.6, 1.0, .8, 2], [1.7, 1.6, .7, 3], [2.8, 3.4, 1.0, 5]].forEach(([x, z, r, i]) => { const p = K.dalPuddle(r, i); p.position.set(x, .0018, z + 2); scene.add(p); });
  const tk = K.personHD({ shirt: 0xffffff, skin: SKIN.indian, pants: 0x2f3440 }); tk.position.set(0, 0, 1.35); scene.add(tk);
  const m1 = K.tehTarik(1.3), m2 = K.tehTarik(1.3); scene.add(m1, m2); const sm = K.liquidStream(K.TEA, { r: .016 }); scene.add(sm);
  const cs = [[-1.7, 1.75, PI, 3], [1.6, 1.8, PI, 0], [-2.4, 1.05, PI / 2, 4], [2.3, 1.05, -PI / 2, 1]].map(([x, z, r, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.rt = rotiInHand(p, 'R', .1, i + 3); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 2.1, 7.0], [.45, 2.0, 6.2], [0, 2.35, 1.0]); scene.mamak.update(t);
    D.reset(tk); D.idle(tk, t, 0); tk.parts.head.rotation.y = 0; const hiP = V(-.12, 1.85 + Math.sin(t * 4) * .05, 1.68), loP = V(.08, 1.02, 1.66); reach(tk, 'L', hiP); reach(tk, 'R', loP); laugh(tk, t, .4);
    m1.position.copy(hiP).add(V(0, -.02, .02)); m1.rotation.z = -1.1; m2.position.copy(loP).add(V(0, -.05, .02)); sm.set(hiP.clone().add(V(.06, -.02, .04)), loP.clone().add(V(0, .03, .03)), 1, t);
    cs.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; lookAtPt(p, V(0, 1.7, 1.4), .6); holdFront(p, 'R', .8); upright(p.rt, 0, -.6); });
  } }; } }); }

// 23. Kalau langit boleh turunkan satu makanan, kau nak apa? — Dizzo tadah pinggan ke langit, tanya penonton
{ const st = at(3.05); K.shot({ dur: 3.05, leftLabel: 'KAU NAK', value: '?', status: 'KOMEN', statusColor: ORANGE, caption: 'Kalau langit boleh turunkan<br>satu makanan, kau nak apa?', setup() {
  const scene = taman({ mood: 'golden' }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g); const pl = K.steelPlate(.18); scene.add(pl);
  const rr = K.rotiRain({ count: 50, w: 10, d: 6, h: 10, speed: 1.6, center: [0, 0, -3] }); scene.add(rr); const p1 = K.dalPuddle(.8, 3); p1.position.set(-.9, .0018, .2); scene.add(p1);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.7, 3.2], [0, 1.65, 2.7], [0, 1.75, -.8]); rr.update(t, .5);
    D.reset(g); g.position.set(0, 0, -.8); D.idle(g, t, .05); g.parts.head.rotation.y = 0; D.talk(g, st + t);
    const up = 1 - smooth(ramp(t, 1.5, .4)); g.updateMatrixWorld(true); const P = g.localToWorld(V(-.3, 2.2, .25)); pl.position.copy(P); pl.visible = up > .05; pl.scale.setScalar(Math.max(.001, up));
    reach(g, 'L', handPos(g, 'L').lerp(P.clone().add(V(0, -.03, 0)), up)); g.parts.head.rotation.x = -.3 * up;
    pointAtViewer(g, smooth(ramp(t, 1.6, .4))); D.brows(g, -.3 + .5 * (1 - up));
  } }; } }); }

// 24. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — taman blue hour lepas hujan: jalan berkilat, lampu jalan, roti turun perlahan macam salji, Dizzo melambai
{ const st = at(3.55); K.shot({ dur: 3.55, hud: false, caption: lines(st, [[0, 'Komen kat bawah.'], [48.8, 'Follow Dizzo untuk<br>What If seterusnya!']]), setup() {
  const scene = taman({ mood: 'night' }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g); const u = umbrella(0x2f6fd0); grip(g, u, 'L', [0, -.4, .05]);
  [[-3.5, .9], [3.5, .9], [-10.5, .9], [10.5, .9]].forEach(([x, z]) => { const l = K.lampPost(4.2, 0xffc27a, 6); l.position.set(x, 0, z); scene.add(l); });
  const ff = K.fireflies({ count: 70, w: 12, h: 2.5, d: 5, center: [0, 0, 0] }); scene.add(ff); const moon = K.moon(2); moon.position.set(-18, 34, -70); scene.add(moon);
  const rr = K.rotiRain({ count: 90, w: 10, d: 6, h: 8, speed: .7, r: .12, center: [.3, 0, -1.5] }); scene.add(rr);
  [[-1.8, .5, .9], [2.2, 1.6, 1.2], [-.4, 2.8, 1.0]].forEach(([x, z, r], i) => { const p = K.dalPuddle(r, i + 11, 0x5a6a8a); p.material.metalness = .6; p.material.roughness = .03; p.position.set(x, .0018, z); scene.add(p); });
  const nb = [[-6.3, PEOPLE[1]], [7.4, PEOPLE[3]]].map(([x, o]) => { const p = K.personHD(o); p.position.set(x, 0, -.9); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)); cam.position.set(.3 + Math.sin(a) * 4.0, lerp(1.4, 1.65, k), -.6 + Math.cos(a) * 4.0); cam.lookAt(.3, lerp(1.6, 1.9, k), -1.6);
    ff.update && ff.update(t); rr.update(t, 1);
    nb.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.rotation.y = i ? -.5 : .5; });
    D.reset(g); g.position.set(.3, 0, -.6); g.rotation.y = -.1; D.idle(g, t, .05); holdUmb(g, u, 'L'); D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.1, .4))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }

// 25. Eh… mendung lagi… — Dizzo berpayung pandang langit, awan berkumpul (gelung ke shot 1)
{ const st = at(1.5); K.shot({ dur: 1.5, hud: false, caption: 'Eh… mendung lagi…', setup() {
  const scene = taman({ mood: 'grey' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g); const u = umbrella(0x2f6fd0); grip(g, u, 'R', [0, -.4, .05]);
  const rr = K.rotiRain({ count: 40, w: 16, d: 10, h: 12, center: [0, 0, -3] }); scene.add(rr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.62, 2.9], [.2, 1.6, 3.4], [0, 1.65, -.9]); rr.update(t + 1, .2);
    D.reset(g); g.position.set(0, 0, -.9); D.idle(g, t, 0); holdUmb(g, u); g.parts.head.rotation.y = .3 * Math.sin(t * 2); g.parts.head.rotation.x = -.4; D.brows(g, .5); g.parts.eyes.forEach(e => e.scale.y = .7); g.parts.mouth.scale.set(.6, .6, 1);
  } }; } }); }
