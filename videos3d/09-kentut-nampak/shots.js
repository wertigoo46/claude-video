/* What If: Kentut boleh nampak — 9:16, HD Dizzo, 24 shots cut on the voice pauses; no-scroll structure (which colour comes out on day 7).
   Max quality: env light, IK hands, measured seats, soles planted on the real surface every frame (no sinking, no floating). Clean humour: coloured clouds only. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'HARI', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', YELLOW = '#ffd84a', GOLD = '#ffc83a';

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
const PEOPLE = [{ shirt: 0x3f6fd0, skin: SKIN.malay }, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }, { shirt: 0xc23b3b, skin: SKIN.chinese }, { shirt: 0xe0b23a, skin: SKIN.indian }, { shirt: 0x5f6b7a, skin: SKIN.chinese }, { hijab: 0x2f4f7a, shirt: 0xd9668f, skin: SKIN.malay }, { shirt: 0x7a4fc2, skin: SKIN.malay }, { hijab: 0xe8e0d0, shirt: 0x3a8a7a, skin: SKIN.chinese }, { shirt: 0xe07a3a, skin: SKIN.tan }];
const PET = { shirt: 0x4f9a2f, skin: SKIN.malay, pants: 0x2f3440 };   // the petai eater (same man in the office, on day 7 and at the stall)
const COL = { green: 0x7fdc5a, pink: 0xff6ab0, blue: 0x4aa8ff, purple: 0xa070ff, orange: 0xff9a3a, cyan: 0x40e0d0, gold: 0xffc83a, dark: 0x3a3a4a };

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

// ---------- sets ----------
/** LRT carriage (16 m along x), seats both sides, straps; passengers fill it. */
function lrt({ night = false } = {}) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(night ? 0x141a30 : 0x9fc8ea);
  K.lights(sc, night ? { sun: 0x8fa2ff, sunI: .4, sky: 0x8a96c8, ground: 0x3a3a48, hemiI: .9, pos: [2, 5, 9], range: 10 } : { sun: 0xfff0d8, sunI: 2.2, sky: 0xe8f0ff, ground: 0x8a8070, hemiI: 1.0, pos: [3, 5, 10], range: 10 });
  K.envLight(sc, { top: 0xe8f0ff, bottom: 0x5a6068, strength: .35 });
  const car = K.lrtCar({ L: 16, doors: [-4.6, 0, 4.6], night }); sc.add(car); sc.car = car; return sc;
}
/** fill LRT seats with passengers (skip = seat indices left empty). Returns the people. */
function riders(sc, { skip = [], seed = 1, phones = true } = {}) {
  const R = K.rng(seed), out = [];
  sc.car.seats.forEach((s, i) => { if (skip.includes(i)) return; const o = PEOPLE[(i + seed) % PEOPLE.length]; const p = K.personHD(o); sc.add(p); p.seatI = i; p.ph = R() * 6; p.o = o;
    if (phones && R() < .45) { p.phone = K.box(.075, .15, .012, 0x16161c, 0, 0, 0); grip(p, p.phone, 'R', [0, -.4, .06]); }
    out.push(p); });
  return out;
}
function poseRider(p, t) { const s = p.sc || null; D.reset(p); seat(p, p.seat.x, p.seat.z, p.seat.rot); if (p.phone) { lap(p, 1, 'L'); p.parts.armR.rotation.x = -1.0; p.parts.elbowR.rotation.x = -1.15; p.parts.armR.rotation.z = -.15; upright(p.phone, 0, -.5); p.parts.head.rotation.x = .35; } else { lap(p); p.parts.head.rotation.y = Math.sin(t * .5 + p.ph) * .3; } }

/** Taman (ep8) with dawn / night moods; flat road planes so feet never sink. */
function taman({ dawn = false, night = false, cars = true } = {}) {
  const sc = K.outdoor({ skyTop: night ? '#141d38' : dawn ? '#3f5aa8' : '#6fb2ea', skyBottom: night ? '#c98a6a' : dawn ? '#ffb468' : '#ffe6c0', fog: night ? 0x3a4560 : dawn ? 0xf0b080 : 0xf0e2c8, fogNear: 40, fogFar: 220, grass: 0x6dae4a });
  if (night) K.blueHour(sc);
  if (dawn) sc.traverse(o => { if (o.isDirectionalLight) { o.color.setHex(0xffb070); o.intensity = 2.6; o.position.set(-14, 5, 8); } if (o.isHemisphereLight) { o.color.setHex(0xffd0a0); o.groundColor.setHex(0x5a4a6a); o.intensity = 1.0; } });
  K.envLight(sc, night ? { top: 0x2a3a6a, bottom: 0x302830, strength: .2 } : dawn ? { top: 0xffc890, bottom: 0x5a4a5a, strength: .25 } : { top: 0xbcd8ff, bottom: 0x6a8a4a, strength: .25 });
  { const fl = (w, d, c, z, y, r = .9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(c, { roughness: r })); m.rotation.x = -PI / 2; m.position.set(0, y, z); m.receiveShadow = true; sc.add(m); return m; };
    fl(220, 5, 0x3d4046, 2.2, .0012, .8); fl(220, 2, 0xc9c2b4, -1.3, .0014); fl(220, 2, 0xc9c2b4, 5.7, .0014);
    for (let i = -27; i <= 27; i++) { const d = fl(1.6, .16, 0xf2ead6, 2.2, .0016); d.position.x = i * 4 + 2; }
    [-.3, 4.7].forEach(z => fl(220, .12, 0x6a6a66, z, .0015)); }
  const cols = [[0xe9dcc0, 0x3f6f8f], [0xf2e6d0, 0xb5523b], [0xdfe8e0, 0x2f8f5a], [0xf0e0c8, 0x7a4fc2], [0xe6e0d2, 0x3a3a48]];
  for (let i = -6; i <= 6; i++) { const [w, r] = cols[(i + 6) % 5]; const h = K.house(i * 7, -6, { wall: w, roof: r }); if (night) K.litWindows(h); sc.add(h);
    const h2 = K.house(i * 7, 11, { wall: cols[(i + 8) % 5][0], roof: cols[(i + 8) % 5][1], rot: PI }); if (night) K.litWindows(h2); sc.add(h2);
    [-1, 1].forEach(m => sc.add(K.box(2.2, .9, .1, 0xdad2c0, i * 7 + m * 2.1, .45, -2.6), K.box(.2, 1.1, .2, 0xc8bea8, i * 7 + m * 1.0, .55, -2.6)));
  }
  for (let i = -6; i <= 6; i++) sc.add(K.tree(i * 7 + 3.5, -1.9, .7, i + 20));
  const poles = [-10.5, -3.5, 3.5, 10.5].map(x => { const p = K.powerPole(7.4); p.position.set(x, 0, -.2); p.rotation.y = PI / 2; sc.add(p); return p; });
  for (let i = 0; i < poles.length - 1; i++) [-.55, 0, .55].forEach(o => sc.add(K.wire(V(poles[i].position.x, poles[i].top, -.2 - o), V(poles[i + 1].position.x, poles[i + 1].top, -.2 - o), .45)));
  if (cars) [[-4.4, 0xd9d9d9], [9.6, 0xb5523b], [-11.6, 0x2f6fd0]].forEach(([x, c]) => { const car = K.car(c); car.position.set(x, 0, -1.4); car.rotation.y = PI / 2; car.scale.setScalar(.85); sc.add(car); });
  const tw = K.twinTowers(1.1); tw.position.set(-6, 0, -130); sc.add(tw); const kt = K.klTower(.9); kt.position.set(30, 0, -140); sc.add(kt);
  if (night) tw.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xbcd4ff); o.material.emissiveIntensity = .3; } });
  sc.add(K.skyline({ count: 60, w: 260, d: 40, z: -170, hMin: 10, hMax: 34, seed: 3 }));
  if (!night) [[-30, 30, -95, 1.6], [12, 26, -100, 1.3], [40, 34, -110, 1.8]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); if (dawn) c.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setHex(0xffc8a0); } }); sc.add(c); });
  if (dawn) { const sun = K.sun(5); sun.position.set(-40, 9, -120); sc.add(sun); }
  return sc;
}
/** Living room: sofa, TV with the news, rug, shelf, plant, window, ceiling fan, wall calendar. */
function livingRoom({ night = false, headline = 'KENTUT BOLEH NAMPAK!' } = {}) {
  const sc = K.indoor({ wall: night ? 0x4a4f78 : 0xe6dcc6, floor: 0x8a5a36, mood: night ? 'night' : undefined });
  if (night) sc.traverse(o => { if (o.isDirectionalLight) o.intensity = .5; });
  K.envLight(sc, { top: night ? 0x3a4a7a : 0xfff0d8, bottom: 0x5a3a22, strength: .25 });
  rug(sc, 3.2, 2.2, 0xb5523b, 0, -.6); rug(sc, 2.8, 1.8, 0xe0b080, 0, -.6).position.y = .0018;
  const sofa = K.sofa(0x4d5f7a); sofa.position.set(-.3, 0, -3.2); sc.add(sofa);
  [[-1.0, 0xffd84a], [.4, 0xe8333a]].forEach(([x, c]) => { const cu = K.box(.4, .36, .14, c, x, .72, -3.5); cu.rotation.x = -.2; sc.add(cu); });
  const stand = K.box(1.5, .55, .45, 0x6b4a2f, 1.9, .275, -1.0); stand.rotation.y = -1.2; sc.add(stand);
  const tv = K.newsTV(headline, 'BERITA TERKINI', 1.6); tv.position.set(1.9, 1.2, -1.0); tv.rotation.y = -1.2; sc.add(tv); sc.tv = tv;
  const ct = K.table({ w: 1.0, d: .55, h: .42, color: 0x6b4a2f }); ct.position.set(-.3, 0, -2.2); sc.add(ct);
  sc.add(K.cyl(.05, .045, .1, 0xffffff, -.5, .47, -2.15, 20), K.box(.32, .01, .24, 0xf2efe6, -.1, .425, -2.25));
  const sh = K.box(1.2, 1.8, .35, 0x7a5a3a, -3.2, .9, -3.8); sc.add(sh); for (let i = 0; i < 3; i++) sc.add(K.box(1.1, .03, .3, 0x5a3a22, -3.2, .5 + i * .5, -3.75));
  [[-3.5, .62, 0xc23b3b], [-3.3, .62, 0x2f6fd0], [-3.0, 1.12, 0x2f8f5a], [-2.9, 1.62, 0xe0b23a]].forEach(([x, y, c]) => sc.add(K.box(.12, .22, .2, c, x, y, -3.75)));
  const pp = K.pottedPlant(1.1, 4); pp.position.set(-2.2, 0, -3.5); sc.add(pp);
  const fan = K.ceilingFan ? K.ceilingFan() : null; if (fan) { fan.position.set(0, 3.4, -1.4); sc.add(fan); sc.fan = fan; }
  const cal = K.calendar(7, 'HARI'); cal.position.set(-5.88, 1.9, -1.4); cal.rotation.y = PI / 2; sc.add(cal); sc.cal = cal;
  const ring = K.mesh(new THREE.TorusGeometry(.16, .012, 10, 40), new THREE.MeshBasicMaterial({ color: 0xe8333a })); ring.position.set(-5.865, 1.84, -1.4); ring.rotation.y = PI / 2; sc.add(ring); sc.ring = ring;
  const lamp = new THREE.PointLight(0xffc27a, night ? 3 : 1, 6, 1.5); lamp.position.set(-2.6, 1.8, -2.8); sc.add(lamp);
  sc.add(K.cyl(.02, .02, 1.5, 0x2a2a30, -2.6, .75, -2.8, 12), K.cyl(.18, .12, .25, 0xfff0d0, -2.6, 1.6, -2.8, 24, { emissive: 0xffd8a0, emissiveIntensity: night ? 1 : .3 }));
  [[-1.2, 2.5, 0x7fb2d8], [.4, 2.6, 0xd8a070]].forEach(([x, y, c]) => sc.add(K.box(.8, .55, .04, 0x5a3a22, x, y, -3.88), K.box(.7, .45, .01, c, x, y, -3.85)));
  return sc;
}
/** Office floor with cubicles and a city view. Desks: front edges at z dz, workers sit at z dz + .45 facing -z. */
function office() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xcfe0f0); sc.fog = new THREE.Fog(0xcfe0f0, 14, 40);
  K.lights(sc, { sun: 0xfff4e0, sunI: 1.6, sky: 0xffffff, ground: 0x7a8088, hemiI: 1.2, pos: [-4, 7, -6], range: 9 });
  K.envLight(sc, { top: 0xffffff, bottom: 0x6a7078, strength: .35 });
  const ct = tex(256, 256, (x) => { x.fillStyle = '#5c6672'; x.fillRect(0, 0, 256, 256); const R = K.rng(4); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${R() > .5 ? 255 : 0},${R() > .5 ? 255 : 0},255,.05)`; x.fillRect(R() * 256, R() * 256, 2, 2); } }); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(10, 10);
  sc.add(plane(24, 24, new THREE.MeshStandardMaterial({ map: ct, roughness: .95 }), 0, 0, 0, -PI / 2));
  sc.add(plane(24, 24, K.mat(0xf4f4f2), 0, 3.1, 0, PI / 2));
  for (let x = -6; x <= 6; x += 2.4) for (let z = -4; z <= 4; z += 2.4) sc.add(K.box(1.2, .03, .3, 0xffffff, x, 3.08, z, { emissive: 0xffffff, emissiveIntensity: 1.1 }));
  // window wall at z -4.2 with a KL view
  const view = tex(2048, 512, (x) => { const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#7fb6e8'); gr.addColorStop(1, '#e8eef2'); x.fillStyle = gr; x.fillRect(0, 0, 2048, 512); const R = K.rng(9);
    for (let i = 0; i < 60; i++) { const w = 50 + R() * 110, h = 100 + R() * 300, px = R() * 2048; x.fillStyle = `hsl(${205 + R() * 20},${12 + R() * 10}%,${55 + R() * 22}%)`; x.fillRect(px, 512 - h, w, h); }
    x.fillStyle = '#b8c4d0'; [[900, 40, 380], [990, 40, 380]].forEach(([px, w, h]) => { x.fillRect(px, 512 - h, w, h); x.beginPath(); x.moveTo(px, 512 - h); x.lineTo(px + w / 2, 512 - h - 70); x.lineTo(px + w, 512 - h); x.fill(); }); x.fillRect(955, 512 - 250, 70, 10); });
  const vw = new THREE.Mesh(new THREE.PlaneGeometry(26, 6.5), new THREE.MeshBasicMaterial({ map: view, fog: false })); vw.position.set(0, 2.2, -7); sc.add(vw);
  sc.add(K.box(24, .7, .2, 0xe8e6e0, 0, .35, -4.2), K.box(24, .3, .2, 0xe8e6e0, 0, 2.95, -4.2)); for (let x = -12; x <= 12; x += 1.6) sc.add(K.box(.08, 2.1, .12, 0x8a9098, x, 1.75, -4.2, { metalness: .5 }));
  sc.add(plane(24, 2.1, new THREE.MeshStandardMaterial({ color: 0xcfe0ee, transparent: true, opacity: .15, roughness: .05, depthWrite: false }), 0, 1.75, -4.15));
  sc.add(K.box(.2, 3.1, 24, 0xe8e6e0, -6.5, 1.55, 0)); const lg = K.fitSign('DIZZO SDN BHD', 1.8, .4, { bg: '#16161c', color: '#ff7a1a' }); lg.position.set(-6.38, 2.2, .5); lg.rotation.y = PI / 2; sc.add(lg);
  sc.desks = [];
  [[-2.6, -2.2], [-1.0, -2.2], [.6, -2.2], [2.2, -2.2], [-2.6, -.3], [-1.0, -.3], [.6, -.3], [2.2, -.3]].forEach(([x, z], i) => { const d = K.officeDesk({ w: 1.5, seed: i + 2, part: [0x6a8aa8, 0x8a9a6a][i % 2] }); d.position.set(x, 0, z); sc.add(d); sc.desks.push({ x, z }); });
  [[-4.6, 2.6], [4.6, 2.6]].forEach(([x, z], i) => { const p = K.pottedPlant(1.3, i + 6); p.position.set(x, 0, z); sc.add(p); });
  const wc = K.waterJug ? K.waterJug() : null; if (wc) { wc.position.set(4.2, 0, -3.6); sc.add(wc); }
  const clk = K.wallClock ? K.wallClock() : null; if (clk) { clk.position.set(-6.38, 2.6, -2); clk.rotation.y = PI / 2; sc.add(clk); }
  return sc;
}
/** Classroom: students (scale .8) at desks facing the whiteboard at z +3. */
function classroom() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xdfe8d8);
  K.lights(sc, { sun: 0xfff0d8, sunI: 1.8, sky: 0xffffff, ground: 0x8a8070, hemiI: 1.2, pos: [-6, 6, 2], range: 8 });
  K.envLight(sc, { top: 0xffffff, bottom: 0x7a7060, strength: .3 });
  const ft = tileTex('#d8d2c4', '#c8c0b0', 10, '#b8b0a0'); ft.repeat.set(3, 3); sc.add(plane(12, 12, new THREE.MeshStandardMaterial({ map: ft, roughness: .6 }), 0, 0, 0, -PI / 2));
  sc.add(plane(12, 12, K.mat(0xf4f4f0), 0, 3.2, 0, PI / 2));
  const wall = 0xcfe3c8; sc.add(K.box(12, 3.2, .2, wall, 0, 1.6, 3.4), K.box(12, 3.2, .2, wall, 0, 1.6, -4), K.box(.2, 3.2, 8, wall, 4, 1.6, 0));
  // left wall with louvre windows (light comes in)
  sc.add(K.box(.2, .9, 8, wall, -4, .45, 0), K.box(.2, .5, 8, wall, -4, 2.95, 0)); for (let z = -3.8; z <= 3.4; z += 1.2) sc.add(K.box(.22, 1.8, .12, 0xf2efe6, -4, 1.8, z));
  for (let z = -3.2; z <= 3; z += 1.2) for (let i = 0; i < 8; i++) { const l = K.box(.02, .2, 1.05, 0xe8f4ff, -4, .98 + i * .22, z, { transparent: true, opacity: .5 }); l.rotation.z = .5; sc.add(l); }
  const out = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), new THREE.MeshBasicMaterial({ map: tex(512, 256, (x) => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8cc4ee'); gr.addColorStop(.6, '#e8f0e0'); gr.addColorStop(.61, '#6dae4a'); gr.addColorStop(1, '#4f8a3a'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); }), fog: false })); out.position.set(-6, 1.8, 0); out.rotation.y = PI / 2; sc.add(out);
  // whiteboard, flag, clock, fan, notice board
  sc.add(K.box(3.2, 1.2, .05, 0xf8f8f8, .4, 1.75, 3.28, { roughness: .15 }), K.box(3.3, .06, .1, 0x8a9098, .4, 1.13, 3.25));
  const wt = K.fitSign('DIAM. JANGAN BERNAFAS.', 2.6, .35, { bg: '#f8f8f8', color: '#2a3a8a' }); wt.position.set(.4, 1.95, 3.25); wt.rotation.y = PI; sc.add(wt);
  { const ft = new THREE.CanvasTexture(K.flagCanvas()); ft.colorSpace = THREE.SRGBColorSpace; const fl = new THREE.Mesh(new THREE.PlaneGeometry(.9, .45), new THREE.MeshStandardMaterial({ map: ft, roughness: .8 })); fl.position.set(-1.9, 2.55, 3.29); fl.rotation.y = PI; sc.add(fl); }
  const tdk = K.table({ w: 1.2, d: .6, h: .76, color: 0x8a5a32 }); tdk.position.set(-2.4, 0, 2.5); sc.add(tdk);
  sc.add(K.box(.3, .04, .22, 0xe8333a, -2.5, .78, 2.5), K.cyl(.04, .04, .1, 0x2f6fd0, -2.1, .81, 2.4, 16));
  const f = K.ceilingFan ? K.ceilingFan() : null; if (f) { f.position.set(0, 3.2, -.5); sc.add(f); sc.fan = f; }
  const nb = K.box(1.6, 1.0, .04, 0xb08a5a, 3.88, 1.8, -1.5); nb.rotation.y = -PI / 2; sc.add(nb); [[0, 0xffd84a], [1, 0x7fb2d8], [2, 0xff9ab0]].forEach(([i, c]) => { const n = K.box(.3, .36, .01, c, 3.85, 1.85 + (i % 2) * .1, -2.0 + i * .5); n.rotation.y = -PI / 2; sc.add(n); });
  return sc;
}
/** Lift car scene (camera inside). */
function lift() { const sc = new THREE.Scene(); sc.background = new THREE.Color(0xd8d0c0); K.lights(sc, { sun: 0xffffff, sunI: .4, sky: 0xfff6e8, ground: 0x5a5a60, hemiI: 1.0, pos: [0, 6, 2], range: 3 }); K.envLight(sc, { top: 0xffffff, bottom: 0x404048, strength: .5 }); const l = K.liftCar({ floorNo: '12', open: true }); sc.add(l); sc.lift = l; return sc; }
/** Shop interior: trouser racks along the walls, counter, banner. `stock` = trousers per rack. */
function shop9({ stock = 0 } = {}) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0xe8e2d6);
  K.lights(sc, { sun: 0xfff0d8, sunI: 1.4, sky: 0xffffff, ground: 0x8a7a6a, hemiI: 1.2, pos: [3, 6, 5], range: 7 });
  K.envLight(sc, { top: 0xffffff, bottom: 0x6a5a4a, strength: .35 });
  const ft = tileTex('#efe8dc', '#e2d8c8', 8, '#cfc4b0'); ft.repeat.set(3, 3); sc.add(plane(12, 12, new THREE.MeshStandardMaterial({ map: ft, roughness: .35, metalness: .05 }), 0, 0, 0, -PI / 2));
  sc.add(plane(12, 12, K.mat(0xf6f4f0), 0, 3.3, 0, PI / 2)); for (let x = -3; x <= 3; x += 2) sc.add(K.box(1.2, .03, .2, 0xffffff, x, 3.28, -1, { emissive: 0xffffff, emissiveIntensity: 1.2 }));
  sc.add(K.box(12, 3.3, .2, 0xf2ede4, 0, 1.65, -3), K.box(.2, 3.3, 8, 0xf2ede4, -3.6, 1.65, 0), K.box(.2, 3.3, 8, 0xf2ede4, 3.6, 1.65, 0));
  const bn = K.fitSign('SELUAR ANTI-ASAP', 3.4, .5, { bg: '#ff7a1a', color: '#ffffff' }); bn.position.set(0, 2.75, -2.89); sc.add(bn);
  const sub = K.fitSign('100% TAK NAMPAK', 1.8, .26, { bg: '#16161c', color: '#ffd84a' }); sub.position.set(0, 2.38, -2.89); sc.add(sub);
  sc.racks = [-1.9, 0, 1.9].map((x, i) => { const r = K.trouserRack(stock, { w: 1.6 }); r.position.set(x, 0, -2.45); sc.add(r); return r; });
  [-1, 1].forEach(m => { const r = K.trouserRack(stock ? Math.max(0, stock - 2) : 0, { w: 1.8 }); r.position.set(m * 3.1, 0, -.6); r.rotation.y = -m * PI / 2; sc.add(r); });
  const cn = K.box(1.6, 1.0, .6, 0x8a5a32, 2.4, .5, 1.4); sc.add(cn, K.box(1.7, .04, .7, 0xe8e2d6, 2.4, 1.02, 1.4), K.box(.32, .2, .26, 0x2a2a30, 2.1, 1.14, 1.4), K.box(.28, .02, .2, 0x3aa08a, 2.1, 1.25, 1.38));
  if (!stock) [-1.9, 0, 1.9].forEach(x => { const hs = K.fitSign('HABIS STOK', .9, .26, { bg: '#e8333a', color: '#ffffff' }); hs.position.set(x, 1.95, -2.4); hs.rotation.z = -.12; sc.add(hs); });
  const mir = K.box(.7, 1.8, .03, 0xd8e4ee, -3.48, 1.1, 1.2, { metalness: 1, roughness: .05 }); mir.rotation.y = PI / 2; sc.add(mir);
  return sc;
}
/** Street of shoplots (day) for the queue and the petai stall; flat road planes. */
function street9({ dawn = false } = {}) {
  const sc = K.outdoor({ skyTop: dawn ? '#4a64b0' : '#6fb2ea', skyBottom: dawn ? '#ffc078' : '#ffe8c8', fog: 0xf0e2c8, fogNear: 40, fogFar: 200 });
  K.envLight(sc, { top: 0xbcd8ff, bottom: 0x6a6a5a, strength: .25 });
  const fl = (w, d, c, z, y, r = .9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(c, { roughness: r })); m.rotation.x = -PI / 2; m.position.set(0, y, z); m.receiveShadow = true; sc.add(m); return m; };
  fl(200, 7, 0x3d4046, 7, .0012, .8); fl(200, 1.4, 0xc9c2b4, 2.75, .0014); for (let i = -25; i <= 25; i++) { const d = fl(1.6, .16, 0xf2ead6, 7, .0016); d.position.x = i * 4; }
  const lots = [['SELUAR ANTI-ASAP', 'STOK TERHAD!', '#ff7a1a', 'runcit'], ['KEDAI RUNCIT', 'AH HOCK', '#2f6fd0', 'runcit'], ['KEDAI KOPI', 'SELAMAT DATANG', '#1f7a3a', 'kopi'], ['FARMASI', 'UBAT ANGIN', '#e8333a', 'runcit'], ['KEDAI GUNTING', 'RAMBUT', '#7a4fc2', 'runcit']];
  sc.lots = [-12, -6, 0, 6, 12].map((x, i) => { const [s, sb, bg, kind] = lots[(i + 3) % 5]; const l = K.shoplot({ w: 6, sign: s, signSub: sb, signBg: bg, shutter: 0, upLit: .3, seed: i + 2, color: [0xe9dcc0, 0xf2e6d0, 0xdfe8e0, 0xf0e0c8, 0xe6e0d2][i] }); l.position.set(x, 0, 0); sc.add(l); K.stockShop(l, kind, i + 1); return l; });
  [-9, -3, 3, 9].forEach(x => { const lp = K.lampPost(4.2, 0xffc27a, 2); lp.position.set(x, 0, 3.2); sc.add(lp); });
  [[-15, 0xd9d9d9], [16, 0xb5523b]].forEach(([x, c]) => { const car = K.car(c); car.position.set(x, 0, 4.4); car.rotation.y = PI / 2; car.scale.setScalar(.85); sc.add(car); });
  const mb = K.motorbike ? K.motorbike() : null; if (mb) { mb.position.set(-4.2, 0, 3.0); mb.rotation.y = .4; sc.add(mb); }
  const tw = K.twinTowers(1.1); tw.position.set(20, 0, -120); sc.add(tw); const kt = K.klTower(.9); kt.position.set(-30, 0, -130); sc.add(kt);
  sc.add(K.skyline({ count: 60, w: 260, d: 40, z: -160, hMin: 10, hMax: 34, seed: 5 }));
  [[-30, 30, -95, 1.6], [12, 26, -100, 1.3]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 4); c.position.set(x, y, z); sc.add(c); });
  return sc;
}
/** Petai stall: table, petai bunches, canopy, price sign. Origin on the floor at the table centre; seller side at -z. */
function petaiStall(price = 'RM100 SEBIJI') {
  const g = new THREE.Group(); const t = K.table({ w: 2.4, d: 1.0, h: .85, color: 0x8a5a32 }); g.add(t);
  g.add(K.box(2.45, .02, 1.05, 0x2f8f5a, 0, .86, 0));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const b = K.petaiBunch(1.0, i * 3 + j); b.position.set(-.85 + i * .57, .87, -.22 + j * .42); b.rotation.y = (i + j) % 2 ? .3 : -.2; g.add(b); }
  [-1.15, 1.15].forEach(x => [-.45, .45].forEach(z => g.add(K.cyl(.03, .03, 2.4, 0x8a8f96, x, 1.2, z, 10, { metalness: .6 }))));
  const roof = K.box(2.8, .06, 1.6, 0xe8333a, 0, 2.42, 0); g.add(roof); for (let i = 0; i < 7; i++) g.add(K.box(.4, .3, .02, i % 2 ? 0xffffff : 0xe8333a, -1.2 + i * .4, 2.27, .8));
  const s1 = K.fitSign('PETAI', 1.2, .3, { bg: '#2f8f5a', color: '#ffffff' }); s1.position.set(0, 2.68, .78); g.add(s1);
  const s2 = K.fitSign(price, 1.4, .32, { bg: '#ffd84a', color: '#e8333a' }); s2.position.set(0, 2.06, .82); g.add(s2); g.priceSign = s2;
  return g;
}
/** dark mystery stage: pedestal, light beam, dust sparkles */
function stage() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x07080e); sc.fog = new THREE.Fog(0x07080e, 6, 16);
  sc.add(new THREE.HemisphereLight(0x3a4060, 0x07080e, .5)); const sp = new THREE.SpotLight(0xfff0d0, 60, 12, .45, .5, 1.5); sp.position.set(0, 6, .5); sp.target.position.set(0, 1, 0); sp.castShadow = true; sc.add(sp, sp.target);
  K.envLight(sc, { top: 0x404860, bottom: 0x07080e, strength: .2 });
  sc.add(plane(40, 40, K.mat(0x14161e, { roughness: .4, metalness: .2 }), 0, 0, 0, -PI / 2));
  const pd = K.pedestal(1, .6); sc.add(pd); const lb = K.lightBeam(6, 1.2); sc.add(lb);
  const dust = K.sparkles({ count: 60, w: 2.4, h: 4, d: 2.4, size: .04, color: 0xfff0c0 }); dust.position.set(0, 2, 0); sc.add(dust); sc.dust = dust; return sc;
}

// ---------- shots ----------
// 1. Dalam LRT penuh… — gerabak sesak, kamera masuk menyusuri lorong
{ const st = at(2.1); K.shot({ dur: 2.1, leftLabel: 'LRT', value: 'PENUH', status: 'SESAK', statusColor: YELLOW, caption: 'Dalam LRT penuh…', setup() {
  const scene = lrt(), cam = K.camera(50), car = scene.car;
  const di = car.seats.findIndex(s => s.side < 0 && Math.abs(s.x - 2.25) < .5);
  const ps = riders(scene, { skip: [di], seed: 2 }); const g = K.dizzoHD(); scene.add(g);
  const standers = [[-.15, .5, -PI / 2], [.2, -.45, PI / 2], [4.5, .5, -PI / 2], [-2.4, .1, -PI / 2], [1.5, -.12, PI / 2]].map(([x, z, r], i) => { const p = K.personHD(PEOPLE[(i + 4) % PEOPLE.length]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.z0 = z; return p; });
  return { scene, camera: cam, update(t, k) {
    car.update(t); K.dolly(cam, k, [-7.5, 1.6, -.38], [-6.4, 1.58, -.32], [3, 1.2, .1]);
    ps.forEach(p => { p.seat = car.seats[p.seatI]; poseRider(p, t); });
    D.reset(g); seat(g, car.seats[di].x, car.seats[di].z, car.seats[di].rot); lap(g);
    standers.forEach((p, i) => { D.reset(p); const sway = Math.sin(t * 1.6 + i) * .04; p.parts.torso.rotation.z = sway; const z = p.z0, strapZ = Math.sign(z) * .62, sx = p.position.x;
      reach(p, z > 0 ? (p.rotation.y < 0 ? 'L' : 'R') : (p.rotation.y < 0 ? 'R' : 'L'), V(sx + .05, 1.75, strapZ)); });
  } }; } }); }

// 2. tiba-tiba keluar asap hijau. — Dizzo duduk, kepulan hijau naik di sebelahnya
{ const st = at(2.15); K.shot({ dur: 2.15, leftLabel: 'WARNA', value: t => st + t > 3.3 ? 'HIJAU' : '?', status: 'ALAMAK', statusColor: RED, caption: 'tiba-tiba keluar asap hijau.', setup() {
  const scene = lrt(), cam = K.camera(46), car = scene.car;
  const di = car.seats.findIndex(s => s.side < 0 && Math.abs(s.x - 2.25) < .5), ds = car.seats[di];
  const ps = riders(scene, { skip: [di], seed: 2 }); const g = K.dizzoHD(); scene.add(g);
  const pf = K.puff(COL.green, { size: .34, seed: 3 }); scene.add(pf);
  return { scene, camera: cam, update(t, k) {
    car.update(t); K.dolly(cam, k, [ds.x + 1.45, 1.4, .4], [ds.x + 1.2, 1.36, .3], [ds.x - .15, 1.12, -1.05]);
    ps.forEach(p => { p.seat = car.seats[p.seatI]; poseRider(p, t); });
    D.reset(g); seat(g, ds.x, ds.z, ds.rot); lap(g); const p = g.parts;
    const e = smooth(ramp(t, .9, .9)); pf.position.set(ds.x + .45, lerp(.55, 1.0, e), ds.z + .12); pf.update(t, e, 1);
    const look = smooth(ramp(t, 1.3, .35)); p.head.rotation.y = .55 * look * Math.sin(t * 5); p.eyes.forEach(ey => ey.position.x += 0); D.brows(g, .5 * look); p.mouth.scale.set(.55, .55 + .4 * look, 1);
  } }; } }); }

// 3. Semua orang pandang kau! — POV Dizzo: semua penumpang toleh serentak
{ const st = at(2.05); K.shot({ dur: 2.05, leftLabel: 'WARNA', value: 'HIJAU', status: 'SEMUA PANDANG', statusColor: RED, caption: 'Semua orang pandang kau!', setup() {
  const scene = lrt(), cam = K.camera(68), car = scene.car;
  const di = car.seats.findIndex(s => s.side < 0 && Math.abs(s.x - 2.25) < .5), ds = car.seats[di];
  const ps = riders(scene, { skip: [di], seed: 2, phones: false });
  const st2 = [[1.2, .12, -PI / 2], [3.4, .1, PI / 2]].map(([x, z, r], i) => { const p = K.personHD(PEOPLE[(i + 6) % PEOPLE.length]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); return p; });
  const pf = K.puff(COL.green, { size: .45, seed: 3 }); scene.add(pf);
  return { scene, camera: cam, update(t, k) {
    car.update(t); K.dolly(cam, k, [ds.x, 1.28, ds.z - .12], [ds.x, 1.28, ds.z + .02], [ds.x, 1.2, 1.3]);
    const turn = smooth(ramp(t, .15, .45));
    ps.forEach((p, i) => { p.seat = car.seats[p.seatI]; poseRider(p, t); p.parts.head.rotation.y = 0; lookAtPt(p, cam.position, turn * (1 - .15 * (i % 3))); D.brows(p, .7 * turn); p.parts.eyes.forEach(e => e.scale.setScalar(lerp(1, 1.25, turn))); });
    st2.forEach((p, i) => { D.reset(p); reach(p, i ? 'L' : 'R', V(p.position.x + (i ? -.05 : .05), 1.75, .62)); lookAtPt(p, cam.position, turn); D.brows(p, .8 * turn); });
    pf.position.set(ds.x - .62, .7, ds.z + .45); pf.update(t + 2, 1, .8);
  } }; } }); }

// 4. Mulai hari ni, kentut boleh nampak. — berita TV, Dizzo terkejut
{ const st = at(3.15); K.shot({ dur: 3.15, leftLabel: 'BERITA', value: 'TERKINI', status: 'KENTUT NAMPAK', statusColor: ORANGE, caption: 'Mulai hari ni,<br>kentut boleh nampak.', setup() {
  const scene = livingRoom(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const rm = K.box(.05, .02, .16, 0x2a2a30, 0, 0, 0); grip(g, rm, 'R', [0, -.4, .06]);
  const mak = K.personHD(PEOPLE[5]); mak.position.set(-1.3, 0, -1.4); mak.rotation.y = .9; scene.add(mak);
  const pf = K.puff(COL.pink, { size: .26, seed: 6 }); scene.add(pf);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.9, 1.6, 2.9], [-1.6, 1.55, 2.3], [.75, 1.2, -1.0]);
    D.reset(g); g.position.set(.1, 0, -.9); g.rotation.y = 1.0; D.idle(g, t, 0); const p = g.parts;
    const jolt = smooth(ramp(t, 1.7, .25)); holdFront(g, 'R', .8); p.armR.rotation.x -= .3 * jolt; upright(rm, 0, -.3);
    p.armL.rotation.z = -.4 * jolt; p.elbowL.rotation.x = -.5 * jolt; D.brows(g, -1 * jolt); p.eyes.forEach(e => e.scale.setScalar(lerp(1, 1.35, jolt))); p.mouth.scale.set(1.1, 1 + 2.2 * jolt, 1.2); p.torso.rotation.x = -.08 * jolt;
    D.reset(mak); D.idle(mak, t, 0); const e = smooth(ramp(t, 2.0, .6)); pf.position.copy(behind(mak)); pf.update(t, e, 1); mak.parts.armL.rotation.x = -1.6 * e; mak.parts.elbowL.rotation.x = -1.2 * e; D.brows(mak, .6 * e); mak.parts.head.rotation.y = -.6 * e;
    if (scene.fan) scene.fan.rotation.y = t * 6;
  } }; } }); }

// 5. Setiap orang, warna lain. — taman, jiran-jiran dengan kepulan warna masing-masing
{ const st = at(2.25); K.shot({ dur: 2.25, leftLabel: 'WARNA', value: t => ['PINK', 'BIRU', 'UNGU', 'OREN', 'CYAN'][Math.min(4, Math.floor(t / .45))], status: 'LAIN-LAIN', statusColor: ORANGE, caption: 'Setiap orang, warna lain.', setup() {
  const scene = taman(), cam = K.camera(44);
  const cs = [COL.pink, COL.blue, COL.purple, COL.orange, COL.cyan];
  const nb = cs.map((c, i) => { const p = K.personHD(PEOPLE[i + 1]); p.position.set(-2.3 + i * 1.15, 0, -1.0 + (i % 2) * .4); scene.add(p); p.pf = K.puff(c, { size: .36, seed: i + 2 }); scene.add(p.pf); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.3, 1.6, 7.0], [.9, 1.55, 6.6], [0, 1.2, -.8]);
    nb.forEach((p, i) => { D.reset(p); p.rotation.y = .25 * (i % 2 ? -1 : 1); D.idle(p, t + i, 0); const e = smooth(ramp(t, .1 + i * .35, .5)); p.pf.position.copy(p.localToWorld(V(i % 2 ? -.42 : .42, .85, -.25))); p.pf.update(t + i, e, 1);
      if (i % 2) { reach(p, 'L', headPt(p, -.1, .02, .24)); reach(p, 'R', headPt(p, .1, .02, .24)); } else { p.parts.head.rotation.y = -.8 * e; D.brows(p, .7 * e); p.parts.armL.rotation.x = .4 * e; } });
  } }; } }); }

// 6. Dan hari ketujuh nanti… — kalendar HARI 7 berbulat merah, malam, Dizzo cuak
{ const st = at(1.5); K.shot({ dur: 1.5, value: '7', status: 'MISTERI', statusColor: YELLOW, caption: 'Dan hari ketujuh nanti…', setup() {
  const scene = livingRoom({ night: true }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g); const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-4.1, 1.75, -.2], [-4.6, 1.82, -.7], [-5.9, 1.82, -1.4]);
    D.reset(g); g.position.set(-4.8, 0, -.3); g.rotation.y = -2.3; D.idle(g, t, 0); g.parts.head.rotation.y = 0; D.brows(g, .7); sw(t);
    scene.ring.scale.setScalar(.6 + .4 * smooth(ramp(t, .2, .5)));
  } }; } }); }

// 7. keluar satu warna yang tak siapa sangka. — pentas gelap: kepulan misteri atas pedestal, "?"
{ const st = at(3.2); K.shot({ dur: 3.2, leftLabel: 'WARNA', value: '?', status: 'TAK DISANGKA', statusColor: YELLOW, caption: 'keluar satu warna<br>yang tak siapa sangka.', setup() {
  const scene = stage(), cam = K.camera(42);
  const pf = K.puff(0x3a2a5a, { size: .55, seed: 9, glow: .3, lines: 3 }); pf.position.set(0, 1.12, 0); scene.add(pf);
  const q = tag(scene, '?', .42, '#ffd84a', '#16161c');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.9, 4.6], [0, 1.65, 3.0], [0, 1.45, 0]);
    pf.rotation.y = t * .4; pf.update(t, 1, 1); scene.dust.update(t);
    q.position.set(0, 2.55, 0); q.face(cam); q.pop(pop(t, .6, .3));
  } }; } }); }

// 8. Hari pertama, satu Malaysia malu. — taman pagi, orang berjalan bertutup beg kertas
{ const st = at(2.85); K.shot({ dur: 2.85, value: '1', status: 'MALU', statusColor: ORANGE, caption: 'Hari pertama,<br>satu Malaysia malu.', setup() {
  const scene = taman(), cam = K.camera(44);
  const ws = [[PEOPLE[0], -2.4, -.6, 1], [PEOPLE[2], 2.2, -1.2, -1], [PEOPLE[4], -1.0, -1.7, 1], [PEOPLE[6], 1.2, -.45, -1], [PEOPLE[8], -3.4, -1.35, 1]].map(([o, x, z, dir], i) => { const p = K.personHD(o); p.x0 = x; p.z0 = z; p.dir = dir; scene.add(p); bag(p); return p; });
  const g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.75, 5.6], [.35, 1.7, 4.9], [0, 1.5, -.8]);
    ws.forEach((p, i) => { D.reset(p); p.position.set(p.x0 + p.dir * t * .8, 0, p.z0); p.rotation.y = p.dir > 0 ? PI / 2 : -PI / 2; walk9(p, t * 6 + i); });
    D.reset(g); g.position.set(.45, 0, .5); g.rotation.y = -.2; const e = smooth(ramp(t, .2, .5)); reach(g, 'L', headPt(g, -.08, .0, .25)); reach(g, 'R', headPt(g, .08, .0, .25)); g.parts.head.rotation.x = .25 * e; g.parts.torso.rotation.x = .08 * e; D.brows(g, .6);
  } }; } }); }

// 9. Lif senyap, — CCTV lif: empat orang kaku tahan nafas, nombor tingkat naik
{ const st = at(1.25); K.shot({ dur: 1.25, leftLabel: 'TINGKAT', value: t => String(12 + Math.floor(t * 3)), status: 'SENYAP', statusColor: YELLOW, caption: 'Lif senyap,', setup() {
  const scene = lift(), cam = K.camera(58);
  const ps = [[PEOPLE[2], -.45, .25], [PEOPLE[3], .45, .28], [PEOPLE[1], -.15, -.45], [PEOPLE[0], .5, -.48]].map(([o, x, z]) => { const p = K.personHD(o); p.position.set(x, 0, z); scene.add(p); cheeks(p, o); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.15, 1.6, 3.4], [.1, 1.58, 3.0], [0, 1.25, -.2]);
    ps.forEach((p, i) => { D.reset(p); p.parts.armL.rotation.z = -.04; p.parts.armR.rotation.z = .04; p.parts.eyes.forEach(e => { e.position.x += 0; }); p.parts.head.rotation.y = Math.sin(t * 3 + i * 2) * .35 * (i % 2 ? 1 : -1); D.brows(p, .5); });
  } }; } }); }

// 10. kelas senyap, — kelas: murid duduk tegak, pipi kembung, cikgu pun sama
{ const st = at(0.8); K.shot({ dur: 0.8, leftLabel: 'KELAS', value: '5 BESTARI', status: 'SENYAP', statusColor: YELLOW, caption: 'kelas senyap,', setup() {
  const scene = classroom(), cam = K.camera(50), s = .8, sh = .328 * s + .004;
  const kids = []; [-1.3, 0, 1.3].forEach((x, ci) => [.9, -.5, -1.9].forEach((z, ri) => { const d = K.schoolDesk({ seat: sh }); d.position.set(x, 0, z); scene.add(d); const i = ci * 3 + ri;
    const o = i % 3 === 1 ? { hijab: 0xffffff, shirt: 0x2f6fd0, skin: [SKIN.malay, SKIN.tan][i % 2], scale: s, pants: 0x2f6fd0 } : { shirt: 0xffffff, skin: [SKIN.malay, SKIN.chinese, SKIN.indian][i % 3], scale: s, pants: 0x2f4a3a };
    const p = K.personHD(o); scene.add(p); cheeks(p, o); p.sx = x; p.sz = z; kids.push(p); }));
  const cg = K.personHD({ hijab: 0x7a4fc2, shirt: 0xd9668f, skin: SKIN.malay }); cg.position.set(-1.8, 0, 2.3); cg.rotation.y = PI - .4; scene.add(cg); cheeks(cg, {});
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.8, 1.75, 2.7], [1.7, 1.7, 2.5], [-.2, .75, -.6]);
    kids.forEach((p, i) => { D.reset(p); seat(p, p.sx, p.sz, 0, sh); lap(p); p.parts.eyes.forEach(e => e.scale.setScalar(1.2)); p.parts.head.rotation.y = Math.sin(t * 4 + i) * .2; });
    D.reset(cg); D.brows(cg, .5); cg.parts.armL.rotation.x = -.3; cg.parts.elbowL.rotation.x = -1.2;
    if (scene.fan) scene.fan.rotation.y = t * 7;
  } }; } }); }

// 11. semua tahan nafas. — Dizzo dalam LRT, pipi kembung, muka makin merah, berpeluh
{ const st = at(1.35); K.shot({ dur: 1.35, leftLabel: 'NAFAS', value: t => 'TAHAN ' + (20 + Math.floor(t * 8)) + 's', status: 'TAHAN NAFAS', statusColor: RED, caption: 'semua tahan nafas.', setup() {
  const scene = lrt(), cam = K.camera(40), car = scene.car;
  const di = car.seats.findIndex(s => s.side < 0 && Math.abs(s.x - 2.25) < .5), ds = car.seats[di];
  const ps = riders(scene, { skip: [di], seed: 2, phones: false }); ps.forEach(p => cheeks(p, p.o));
  const g = K.dizzoHD(); scene.add(g); cheeks(g, { skin: 0xf0b48a }); const red = redFace(g), sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    car.update(t); K.dolly(cam, k, [ds.x + .45, 1.42, .05], [ds.x + .32, 1.4, -.15], [ds.x, 1.3, -1.05]);
    ps.forEach(p => { p.seat = car.seats[p.seatI]; poseRider(p, t); });
    D.reset(g); seat(g, ds.x, ds.z, ds.rot); lap(g); red(.3 + .7 * smooth(t / 1.3)); sw(t); g.parts.eyes.forEach(e => e.scale.setScalar(1.25 + .05 * Math.sin(t * 20))); D.brows(g, .8); g.parts.torso.rotation.x = -.05;
  } }; } }); }

// 12. Tapi hari ketiga… asap tu melekat kat baju. — pejabat: lelaki baju hijau masuk, kepulan melekat di bajunya
{ const st = at(2.9); K.shot({ dur: 2.9, value: '3', status: 'MELEKAT', statusColor: GREEN, caption: lines(st, [[0, 'Tapi hari ketiga…'], [23.85, 'asap tu melekat kat baju.']]), setup() {
  const scene = office(), cam = K.camera(46);
  const pet = K.personHD(PET); scene.add(pet); const cl = [K.puff(COL.green, { size: .28, seed: 2, lines: 2 }), K.puff(COL.green, { size: .22, seed: 5, lines: 0 }), K.puff(COL.green, { size: .18, seed: 7, lines: 0 })]; cl.forEach(c => scene.add(c));
  const ws = scene.desks.slice(4).map((d, i) => { const p = K.personHD(PEOPLE[i + 2]); scene.add(p); p.d = d; return p; });
  const back = scene.desks.slice(0, 4).map((d, i) => { if (i === 1) return null; const p = K.personHD(PEOPLE[(i + 5) % 9]); scene.add(p); p.d = d; return p; }).filter(Boolean);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.1, 1.6, 3.9], [1.7, 1.55, 3.4], [-1.4, 1.15, .6]);
    D.reset(pet); const x = lerp(-3.9, -1.0, smooth(clamp(t / 2.7))); pet.position.set(x, 0, 1.05); pet.rotation.y = PI / 2 - .35; walk9(pet, t * 6.5);
    pet.updateMatrixWorld(true); cl[0].position.copy(pet.parts.torso.localToWorld(V(0, .45, 0))); cl[1].position.copy(pet.localToWorld(V(-.15, 1.25, -.25))); cl[2].position.copy(pet.localToWorld(V(.12, .95, -.5)));
    cl.forEach((c, i) => c.update(t + i, smooth(ramp(t, .1 + i * .15, .5)), .9));
    ws.forEach((p, i) => { D.reset(p); seat(p, p.d.x, p.d.z + .45, PI); const e = smooth(ramp(t, 1.0 + i * .15, .4)); p.parts.torso.rotation.y = .5 * e; p.parts.head.rotation.y = .7 * e; lap(p, 1, 'L'); if (e > .01) pinchNose(p, e); else lap(p, 1, 'R'); D.brows(p, .7 * e); });
    back.forEach((p, i) => { D.reset(p); seat(p, p.d.x, p.d.z + .45, PI); lap(p); });
  } }; } }); }

// 13. Satu pejabat tahu siapa makan petai. — dia duduk pegang pinggan sambal petai, rakan sekerja tunjuk
{ const st = at(2.7); K.shot({ dur: 2.7, value: '3', status: 'KANTOI', statusColor: RED, caption: 'Satu pejabat tahu<br>siapa makan petai.', setup() {
  const scene = office(), cam = K.camera(44);
  const pet = K.personHD(PET); scene.add(pet); const ch = K.officeChair(); ch.position.set(.6, 0, .15); scene.add(ch);
  const pl = K.sambalPetai(1.0); grip(pet, pl, 'L', [0, -.4, .06]); const pf = K.puff(COL.green, { size: .3, seed: 4 }); scene.add(pf);
  const acc = [[PEOPLE[2], -.4, 1.0, 2.2], [PEOPLE[1], 1.6, .95, -2.2]].map(([o, x, z, r]) => { const p = K.personHD(o); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.55, 3.6], [.65, 1.4, 2.9], [.6, 1.0, .1]);
    D.reset(pet); seat(pet, .6, .15, 0); lap(pet, 1, 'R'); holdFront(pet, 'L', .75); pet.parts.elbowL.rotation.x = -1.2; upright(pl); D.brows(pet, .6); pet.parts.head.rotation.y = Math.sin(t * 3) * .4; pet.parts.mouth.scale.set(.7, .5, 1);
    pf.position.set(.6, .95, -.25); pf.update(t, 1, .85);
    const e = smooth(ramp(t, .25, .45)); acc.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; lookAtPt(p, V(.6, 1.2, .2), 1); pointAt(p, i ? 'L' : 'R', V(.6, 1.0, .25), e); D.brows(p, .6 * e); });
  } }; } }); }

// 14. Hari kelima, lagi teruk. — barisan panjang depan kedai SELUAR ANTI-ASAP
{ const st = at(1.85); K.shot({ dur: 1.85, value: '5', status: 'LAGI TERUK', statusColor: RED, caption: 'Hari kelima, lagi teruk.', setup() {
  const scene = street9(), cam = K.camera(44);
  const q = []; for (let i = 0; i < 11; i++) { const p = K.personHD(PEOPLE[i % 9]); p.position.set(-1.6 + i * .78, 0, i < 3 ? 1.2 : 2.55); p.rotation.y = -PI / 2; scene.add(p); q.push(p); }
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [5.4, 1.8, 9.0], [4.2, 1.75, 8.2], [.4, 2.35, 1.4]);
    q.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = Math.sin(t * 1.3 + i) * .4; if (i % 3 === 0) { p.parts.armR.rotation.x = -.3; p.parts.elbowR.rotation.x = -1.3; } });
  } }; } }); }

// 15. Seluar anti-asap habis stok… — dalam kedai: rak kosong, Dizzo dan makcik berebut seluar terakhir
{ const st = at(2.35); K.shot({ dur: 2.35, leftLabel: 'STOK', value: t => String(Math.max(1, Math.round(lerp(9, 1, smooth(t / 1.4))))), status: 'HABIS STOK', statusColor: RED, caption: 'Seluar anti-asap<br>habis stok…', setup() {
  const scene = shop9({ stock: 0 }), cam = K.camera(46), g = K.dizzoHD(), mk = K.personHD(PEOPLE[5]); scene.add(g, mk);
  const tr = trousers(0x2a3a5a); scene.add(tr);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.15, 1.5, 4.4], [.1, 1.45, 3.8], [0, 1.2, -.3]);
    const pull = Math.sin(t * 7) * .06;
    D.reset(g); g.position.set(-.85 + pull, 0, -.2); g.rotation.y = PI / 2; g.parts.torso.rotation.x = -.18; D.brows(g, -.7); g.parts.mouth.scale.set(1, 1.6, 1);
    D.reset(mk); mk.position.set(.85 + pull, 0, -.2); mk.rotation.y = -PI / 2; mk.parts.torso.rotation.x = -.18; D.brows(mk, -.8);
    tr.rotation.set(0, 0, PI / 2); tr.position.set(-.48 + pull, 1.12, -.2);
    tr.updateMatrixWorld(true); const wa = tr.localToWorld(V(0, -.04, 0)), le = tr.localToWorld(V(0, -.9, 0));
    reach(g, 'L', wa.clone().add(V(0, 0, -.07))); reach(g, 'R', wa.clone().add(V(0, 0, .07))); reach(mk, 'L', le.clone().add(V(0, 0, .07))); reach(mk, 'R', le.clone().add(V(0, 0, -.07)));
  } }; } }); }

// 16. harga naik sepuluh kali ganda. — tanda harga RM29 dipangkah, RM290 muncul; Dizzo tergamam
{ const st = at(2.55); K.shot({ dur: 2.55, leftLabel: 'HARGA', value: t => 'RM' + Math.round(lerp(29, 290, smooth(ramp(t, .5, 1.3)))), status: 'NAIK 10X', statusColor: RED, caption: 'harga naik<br>sepuluh kali ganda.', setup() {
  const scene = shop9({ stock: 0 }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const tr = trousers(0x2a3a5a); grip(g, tr, 'L', [0, -.36, .05]);
  const old = K.fitSign('RM29', .34, .16, { bg: '#ffffff', color: '#16161c' }), nu = K.fitSign('RM290', .42, .19, { bg: '#e8333a', color: '#ffffff' }); scene.add(old, nu);
  const strike = K.box(.36, .02, .005, 0xe8333a, 0, 0, 0); scene.add(strike);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.6, 2.9], [.45, 1.55, 2.4], [.1, 1.4, -.35]);
    D.reset(g); g.position.set(-.15, 0, -.35); g.rotation.y = .5; holdFront(g, 'L', .95); g.parts.elbowL.rotation.x = -1.15; upright(tr, .5);
    const e = smooth(ramp(t, .6, .3)); D.brows(g, -1 * e); g.parts.eyes.forEach(x => x.scale.setScalar(lerp(1, 1.4, e))); g.parts.mouth.scale.set(1.1, 1 + 2.4 * e, 1.2); reach(g, 'R', handPos(g, 'R').lerp(headPt(g, .28, -.1, .04), e));
    const P = V(.52, 1.9, -.3); old.position.copy(P); old.quaternion.copy(cam.quaternion); strike.position.copy(P).add(V(0, 0, .01)); strike.quaternion.copy(cam.quaternion); strike.scale.x = Math.max(.001, smooth(ramp(t, .35, .25)));
    nu.position.copy(P).add(V(0, -.22, .02)); nu.quaternion.copy(cam.quaternion); nu.scale.setScalar(Math.max(.001, pop(t, .7, .35)));
  } }; } }); }

// 17. Dan hari ketujuh… — taman waktu subuh, matahari naik, sunyi
{ const st = at(1.65); K.shot({ dur: 1.65, value: '7', status: 'WARNA ?', statusColor: YELLOW, caption: 'Dan hari ketujuh…', setup() {
  const scene = taman({ dawn: true }), cam = K.camera(46); const sp = K.sparkles({ count: 70, w: 10, h: 3, d: 4, size: .07, color: 0xffd890 }); sp.position.set(0, 1.5, 0); scene.add(sp);
  return { scene, camera: cam, update(t, k) { const e = smooth(k); cam.position.set(lerp(2.0, 1.4, e), lerp(2.0, 6.5, e), lerp(5.0, 4.0, e)); cam.lookAt(-40, lerp(6, 9, e), -120); sp.update(t); } }; } }); }

// 18. keluar asap warna emas. — orang ramai, kepulan EMAS berkilau naik dari seorang lelaki
{ const st = at(2.6); K.shot({ dur: 2.6, leftLabel: 'WARNA', value: t => st + t > 37.7 ? 'EMAS' : '?', status: 'TAK SANGKA', statusColor: GOLD, caption: 'keluar asap warna emas.', setup() {
  const scene = taman({ dawn: true }), cam = K.camera(44);
  const pet = K.personHD(PET); pet.position.set(0, 0, -.9); scene.add(pet);
  const gp = K.puff(COL.gold, { size: .5, seed: 11, glow: 1.0 }); scene.add(gp); const sp = K.sparkles({ count: 80, w: 1.6, h: 1.6, d: 1.2, size: .09, color: 0xfff0a0 }); scene.add(sp);
  const lb = K.lightBeam(6, 1.0, 0xffe090); scene.add(lb); const gl = new THREE.PointLight(0xffc040, 0, 6, 1.5); scene.add(gl);
  const crowd = [[-1.6, -.4, .9], [1.7, -.3, -.9], [-1.0, .8, 2.4], [1.1, .9, -2.4], [-2.4, -1.4, 1.2], [2.5, -1.2, -1.3]].map(([x, z, r], i) => { const p = K.personHD(PEOPLE[i + 1]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.4, 4.6], [.4, 1.55, 3.6], [0, 1.45, -.9]);
    D.reset(pet); pet.rotation.y = PI / 2 - .3; D.idle(pet, t, 0); const e = smooth(ramp(t, .8, .9)); pet.parts.head.rotation.y = -.9 * e; pet.parts.head.rotation.x = -.2 * e; D.brows(pet, -.7 * e);
    const b = behind(pet, .85, -.4); gp.position.copy(b).add(V(0, .45 * e, 0)); gp.update(t, e, 1); gp.rotation.y = t * .5; sp.position.copy(gp.position); sp.update(t); sp.visible = e > .05;
    lb.position.set(b.x, 0, b.z); lb.set(e); gl.position.copy(gp.position); gl.intensity = 6 * e;
    crowd.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; lookAtPt(p, gp.position, 1); const a = smooth(ramp(t, 1.0 + i * .08, .4)); D.brows(p, -.8 * a); p.parts.mouth.scale.set(1, 1 + 1.8 * a, 1); if (i % 2) armsUp(p, a * .6, t, .05); else { p.parts.armL.rotation.x = -.6 * a; p.parts.elbowL.rotation.x = -1.4 * a; } });
  } }; } }); }

// 19. Rupanya… yang makan petai… — lelaki baju hijau di pagar, cium seikat petai, senyum bangga
{ const st = at(2.2); K.shot({ dur: 2.2, leftLabel: 'WARNA', value: 'EMAS', status: 'PETAI?!', statusColor: GREEN, caption: 'Rupanya…<br>yang makan petai…', setup() {
  const scene = taman({ dawn: true }), cam = K.camera(38);
  const pet = K.personHD(PET); pet.position.set(0, 0, -1.1); scene.add(pet); const pb = K.petaiBunch(.9, 3); grip(pet, pb, 'R', [0, -.42, .05]);
  const sp = K.sparkles({ count: 40, w: .8, h: .5, d: .4, size: .06, color: 0xfff0a0 }); scene.add(sp);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.7, 1.55, 1.3], [.45, 1.6, .8], [0, 1.45, -1.1]);
    D.reset(pet); pet.rotation.y = .2; D.idle(pet, t, 0); pet.parts.head.rotation.y = .1; const e = smooth(ramp(t, .2, .6));
    reach(pet, 'R', handPos(pet, 'R').lerp(headPt(pet, .1, -.26, .4), e)); upright(pb, 1.2, 0); D.brows(pet, -.5 * e); pet.parts.eyes.forEach(x => x.scale.y = lerp(1, .5, e)); pet.parts.mouth.scale.set(1.4, .6, 1);
    sp.position.copy(headPt(pet, .05, -.1, .4)); sp.update(t);
  } }; } }); }

// 20. kentut emas! — kepulan emas meletup di belakangnya; Dizzo depan ternganga
{ const st = at(1.45); K.shot({ dur: 1.45, leftLabel: 'WARNA', value: 'EMAS', status: 'KENTUT EMAS', statusColor: GOLD, caption: 'kentut emas!', setup() {
  const scene = taman({ dawn: true }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const pet = K.personHD(PET); pet.position.set(.45, 0, -1.7); scene.add(pet); const pb = K.petaiBunch(.9, 3); grip(pet, pb, 'R', [0, -.42, .05]);
  const gp = K.puff(COL.gold, { size: .6, seed: 12, glow: 1.1 }); scene.add(gp); const sp = K.sparkles({ count: 90, w: 2.2, h: 2, d: 1.4, size: .1, color: 0xfff0a0 }); scene.add(sp); const gl = new THREE.PointLight(0xffc040, 0, 7, 1.4); scene.add(gl);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.25, 1.55, 2.8], [-.2, 1.52, 2.35], [-.15, 1.4, -1.4]);
    D.reset(pet); pet.rotation.y = -.5; D.idle(pet, t, 0); armsUp(pet, .6, t, .05); upright(pb, 0, 0); laugh(pet, t, .8);
    const e = pop(t, .05, .35); const b = behind(pet, .9, -.45); gp.position.copy(b).add(V(0, .3, 0)); gp.update(t, Math.min(1.15, e * 1.15), 1); sp.position.copy(gp.position); sp.update(t); gl.position.copy(gp.position); gl.intensity = 8 * e;
    D.reset(g); g.position.set(-.85, 0, -1.0); g.rotation.y = PI / 2 - .55; D.idle(g, t, 0); g.parts.head.rotation.y = 0; lookAtPt(g, V(.45, 1.7, -1.7), .9); D.brows(g, -1); g.parts.eyes.forEach(x => x.scale.setScalar(1.4)); g.parts.mouth.scale.set(1.2, 3.4, 1.2); reach(g, 'L', headPt(g, -.17, -.06, .16)); reach(g, 'R', headPt(g, .17, -.06, .16));
  } }; } }); }

// 21. Petai terus jadi seratus ringgit sebiji! — gerai petai, harga RM100, orang ramai berebut dengan duit
{ const st = at(2.35); K.shot({ dur: 2.35, leftLabel: 'PETAI', value: t => 'RM' + Math.round(lerp(5, 100, smooth(ramp(t, .2, 1.4)))), status: 'SEBIJI', statusColor: YELLOW, caption: 'Petai terus jadi<br>seratus ringgit sebiji!', setup() {
  const scene = street9(), cam = K.camera(44);
  const stall = petaiStall('RM100 SEBIJI'); stall.position.set(0, 0, 2.9); scene.add(stall);
  const seller = K.personHD(PEOPLE[7]); seller.position.set(.4, 0, 2.0); scene.add(seller); const cash = K.cashStack(10, 3); grip(seller, cash, 'R', [0, -.42, .06]);
  const buyers = [[-1.0, 4.0, PI - .2], [.2, 4.1, PI], [1.3, 4.0, PI + .2], [-.4, 4.85, PI], [.9, 4.9, PI + .1], [2.3, 4.6, PI + .5], [-2.0, 4.6, PI - .5]].map(([x, z, r], i) => { const p = K.personHD(PEOPLE[i % 9]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.cash = K.cashStack(4, i + 5); grip(p, p.cash, 'R', [0, -.42, .06]); return p; });
  const g = K.dizzoHD(); g.position.set(-1.75, 0, 3.7); g.rotation.y = PI - .7; scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.1, 2.7, 9.6], [.8, 2.55, 8.8], [0, 1.75, 2.9]);
    D.reset(seller); seller.rotation.y = 0; D.idle(seller, t, 0); holdFront(seller, 'R', .9); seller.parts.armR.rotation.z = -.3 + Math.sin(t * 10) * .25; upright(cash, 0, 1.2); laugh(seller, t, .6);
    buyers.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; const a = .7 + .3 * Math.sin(t * 6 + i); p.parts.armR.rotation.x = -2.3 * a; p.parts.armR.rotation.z = .15; p.parts.elbowR.rotation.x = -.3; upright(p.cash, 0, 1.4); D.brows(p, -.5); });
    D.reset(g); D.idle(g, t, 0); g.parts.head.rotation.y = 0; D.brows(g, -.9); g.parts.mouth.scale.set(1, 2.4, 1); g.parts.eyes.forEach(x => x.scale.setScalar(1.3));
  } }; } }); }

// 22. Kalau kentut kau ada warna, agak-agak warna apa? — Dizzo tanya penonton, kepulan warna-warni berlegar
{ const st = at(3.05); K.shot({ dur: 3.05, leftLabel: 'WARNA KAU', value: '?', status: 'KOMEN', statusColor: ORANGE, caption: 'Kalau kentut kau ada warna,<br>agak-agak warna apa?', setup() {
  const scene = livingRoom({ headline: 'WARNA KENTUT KAU?' }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  const cs = [COL.green, COL.pink, COL.blue, COL.purple, COL.orange, COL.gold]; const pfs = cs.map((c, i) => { const p = K.puff(c, { size: .16, seed: i + 20, lines: 2, glow: c === COL.gold ? .9 : .35 }); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.1, 1.5, 2.2], [0, 1.48, 1.7], [0, 1.3, -.8]);
    D.reset(g); g.position.set(0, 0, -.8); g.rotation.y = 0; D.idle(g, t, .05); g.parts.head.rotation.y = 0; D.talk(g, st + t);
    pointAtViewer(g, smooth(ramp(t, .2, .4)) * (1 - smooth(ramp(t, 1.6, .3)))); const sc2 = smooth(ramp(t, 1.7, .4)); if (sc2 > 0) { reach(g, 'R', handPos(g, 'R').lerp(headPt(g, .16, .2, .05), sc2)); } D.brows(g, -.3 + .6 * sc2);
    pfs.forEach((p, i) => { const a = t * .9 + i / pfs.length * PI * 2; p.position.set(Math.sin(a) * .85, 1.2 + .35 * Math.sin(a * 2 + i), -.8 + Math.cos(a) * .55); p.update(t + i, smooth(ramp(t, .1 + i * .1, .4)), 1); });
    if (scene.fan) scene.fan.rotation.y = t * 6;
  } }; } }); }

// 23. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — taman blue hour, kepulan warna terapung ke langit macam tanglung, Dizzo melambai
{ const st = at(3.35); K.shot({ dur: 3.35, hud: false, caption: lines(st, [[0, 'Komen kat bawah.'], [49.4, 'Follow Dizzo untuk<br>What If seterusnya!']]), setup() {
  const scene = taman({ night: true }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  [[-3.5, .9], [3.5, .9], [-10.5, .9], [10.5, .9]].forEach(([x, z]) => { const l = K.lampPost(4.2, 0xffc27a, 6); l.position.set(x, 0, z); scene.add(l); });
  const ff = K.fireflies({ count: 90, w: 12, h: 2.5, d: 5, center: [0, 0, 0] }); scene.add(ff);
  const moon = K.moon(2); moon.position.set(-18, 34, -70); scene.add(moon);
  const R = K.rng(8), cs = [COL.green, COL.pink, COL.blue, COL.purple, COL.orange, COL.cyan, COL.gold];
  const lan = Array.from({ length: 16 }, (_, i) => { const p = K.puff(cs[i % cs.length], { size: .22 + R() * .2, seed: i + 30, lines: 0, glow: .9 }); p.x0 = (R() - .5) * 3.6 + .3; p.z0 = -1.6 - R() * 3; p.y0 = 1.3 + R() * 2.4; p.sp = .25 + R() * .25; scene.add(p); return p; });
  const nb = [[-6.3, PEOPLE[1]], [7.4, PEOPLE[2]]].map(([x, o], i) => { const p = K.personHD(o); p.position.set(x, 0, -.9); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)); cam.position.set(.3 + Math.sin(a) * 3.3, lerp(1.3, 1.5, k), -.6 + Math.cos(a) * 3.3); cam.lookAt(.3, lerp(1.6, 2.0, k), -1.6);
    ff.update && ff.update(t);
    lan.forEach((p, i) => { p.position.set(p.x0 + Math.sin(t * .6 + i) * .2, p.y0 + t * p.sp, p.z0); p.update(t + i, 1, .95); });
    nb.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.rotation.y = i ? -.5 : .5; p.parts.head.rotation.x = -.35; });
    D.reset(g); g.position.set(.3, 0, -.6); g.rotation.y = -.1; D.idle(g, t, .05); D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 2.9, .4))); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }

// 24. Eh… siapa dalam LRT ni… — LRT malam, Dizzo hidu, curiga, kepulan hijau samar muncul (gelung ke shot 1)
{ const st = at(1.6); K.shot({ dur: 1.6, hud: false, caption: 'Eh… siapa<br>dalam LRT ni…', setup() {
  const scene = lrt({ night: true }), cam = K.camera(46), car = scene.car;
  const di = car.seats.findIndex(s => s.side < 0 && Math.abs(s.x - 2.25) < .5), ds = car.seats[di];
  const ps = riders(scene, { skip: [di], seed: 3 }); const g = K.dizzoHD(); scene.add(g);
  const pf = K.puff(COL.green, { size: .3, seed: 3 }); scene.add(pf);
  return { scene, camera: cam, update(t, k) {
    car.update(t + 5); K.dolly(cam, k, [ds.x + 1.2, 1.36, .3], [ds.x + 1.45, 1.4, .4], [ds.x - .15, 1.12, -1.05]);
    ps.forEach(p => { p.seat = car.seats[p.seatI]; poseRider(p, t); });
    D.reset(g); seat(g, ds.x, ds.z, ds.rot); lap(g); const p = g.parts; p.head.rotation.y = .6 * Math.sin(t * 2.2); p.head.rotation.x = -.1; D.brows(g, .6); p.eyes.forEach(e => e.scale.y = .55); p.mouth.scale.set(.5, .5, 1);
    const e = smooth(ramp(t, 1.0, .6)); pf.position.set(ds.x + .45, .6, ds.z + .12); pf.update(t, e * .55, .65);
  } }; } }); }
