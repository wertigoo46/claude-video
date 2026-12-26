/* What If: Hujan turun king crab hidup — 9:16, HD Dizzo, 24 shots cut on the voice pauses; no-scroll structure (what falls on day 7: the mother crab).
   Max detail: king crab modelled from reference photos, detailed terrace houses with real roof tiles, 1Malaysia cast, soles planted every frame. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'HARI', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
K.cinematic();
let T0 = 0; const at = d => { const s = T0; T0 += d; return s; };
const lines = (st, list) => t => { let c = list[0][1]; list.forEach(([a, x]) => { if (st + t >= a) c = x; }); return c; };
const GREEN = '#7fe08a', RED = '#ff5a4a', ORANGE = '#ff7a1a', YELLOW = '#ffd84a', GOLD = '#ffc83a', CRABRED = '#ff6a4a';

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
function floorAt(scene, x, z, r = .08, y0 = 0) {
  y0 = Math.max(0, Math.round(y0 * 4) / 4); const key = x.toFixed(2) + ',' + z.toFixed(2) + ',' + r + ',' + y0, C = scene.userData.fc || (scene.userData.fc = new Map());
  if (C.has(key)) return C.get(key);
  scene.updateMatrixWorld(true); let best = 0;
  for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
    _rc.set(new THREE.Vector3(x + dx, y0 + .6, z + dz), _dn); _rc.far = y0 + .7;
    for (const h of _rc.intersectObjects(scene.children, true)) {
      const o = h.object, m = o.material; if (!o.isMesh || o.isInstancedMesh || isChar(o) || !o.visible) continue;
      if (m && (m.isMeshBasicMaterial || (m.transparent && m.opacity < .9) || m.depthWrite === false)) continue;
      best = Math.max(best, h.point.y); break; }
  }
  C.set(key, best); return best;
}
function soleMin(o) { let m = Infinity; o.updateMatrixWorld(true); ['kneeL', 'kneeR'].forEach(n => { _b.setFromObject(o.parts[n], true); m = Math.min(m, _b.min.y); }); return m; }
function plantAll(scene) { scene.children.forEach(o => { if (!o.parts || o.noPlant || !o.visible) return; const sm = soleMin(o), f = floorAt(scene, o.position.x, o.position.z, .08, sm); o.position.y += f + .002 - sm + (o.air || 0); }); }
const plantProp = (scene, o, r = .08) => { o.position.y = floorAt(scene, o.position.x, o.position.z, r); return o; };
{ const SHOT = K.shot; K.shot = def => SHOT(Object.assign({}, def, { setup() { const r = def.setup(); const u = r.update; r.update = (t, k) => { u(t, k); if (r.scene.tick) r.scene.tick(t, r.camera); plantAll(r.scene); if (window.DBG9) r.scene.children.forEach((o, i) => { if (!o.parts || !o.visible || o.noPlant) return; const f = floorAt(r.scene, o.position.x, o.position.z), m = soleMin(o); if (Math.abs(m - f - .002) > .004 && !o.air) console.log('dbg ' + (def.caption && typeof def.caption === 'string' ? def.caption.slice(0, 18) : def.dur) + ' char' + i + ' sole ' + m.toFixed(3) + ' floor ' + f.toFixed(3) + (o.noPlant ? ' seated' : '')); }); }; return r; } })); }

// ---------- ep10 helpers ----------
function eat(g, e, side = 'R') { const p = g.parts; p['arm' + side].rotation.x = lerp(-.55, -1.05, e); p['arm' + side].rotation.z = (side === 'R' ? -1 : 1) * lerp(-.12, .3, e); p['elbow' + side].rotation.x = lerp(-.85, -1.85, e); }
function tears(g) { const ds = [-1, 1].map(m => [0, 1, 2].map(i => { const d = K.mesh(new THREE.SphereGeometry(.016, 14, 10), K.mat(0x8fd0ff, { roughness: .02, transparent: true, opacity: .9 })); d.scale.y = 1.4; g.parts.head.add(d); d.m = m; d.i = i; return d; })).flat();
  return t => ds.forEach(d => { const u = (t * 1.4 + d.i / 3) % 1; d.position.set(.085 * d.m + .02 * d.m * u, .19 - u * .26, .205 - u * .02); d.material.opacity = .9 * (1 - u); }); }

/** straight stick between two world points (thin cylinder) */
function stickBetween(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }

// ---------- ep11 helpers ----------
const R0 = K.rng(11);
/** falling crabs over an area (instanced): flailing, spinning; k = share visible */
function crabRain(n, { w = 16, d = 12, h = 16, speed = 6, cx = 0, cz = 0, s = 1, seed = 3 } = {}) { const R = K.rng(seed);
  const items = Array.from({ length: n }, () => ({ x: cx + (R() - .5) * w, z: cz + (R() - .5) * d, ph0: R() * h, sp: .8 + R() * .5, rx: R() * 6, rz: R() * 6, s: s * (.8 + R() * .4), flail: 1, to: R() * 9 }));
  const sw = K.crabSwarm(items); sw.rain = (t, k = 1) => sw.update(t, (i, it) => { it.y = h - ((t * speed * it.sp + it.ph0) % h); it.hide = i / n >= k; it.rx = Math.sin(t * 1.7 + i) * .9; it.rz = Math.cos(t * 1.3 + i * 2) * .9; it.ry = t * (1 + i % 3) + i; });
  sw.rain(0); return sw; }
/** crabs walking on the ground in a box, wrapping around; dir along x (side-walk) */
function crabWalk(n, { x0 = -8, x1 = 8, z0 = -1, z1 = 1, s = 1, speed = .6, seed = 5, y = 0, raise = 0, dir = 0 } = {}) { const R = K.rng(seed), L = x1 - x0;
  const items = Array.from({ length: n }, () => ({ bx: R() * L, z: z0 + R() * (z1 - z0), ry: (R() - .5) * .8 + ((dir ? dir > 0 : R() > .5) ? 0 : Math.PI), s: s * (.75 + R() * .5), walk: 1, ph: R() * 6, raise: R() < raise ? 1 : 0, y, sp: .6 + R() * .8 }));
  const sw = K.crabSwarm(items); sw.go = t => sw.update(t, (i, it) => { const dir = Math.cos(it.ry) > 0 ? 1 : -1; it.x = x0 + ((it.bx + t * speed * it.sp * dir) % L + L) % L; it.ph = t * 9 * it.sp + i; });
  sw.go(0); return sw; }
/** crab hero standing on the ground: origin at the feet */
function crab(scene, s, x, z, ry = 0, y = 0) { const c = K.kingCrab(s); c.position.set(x, y, z); c.rotation.y = ry; scene.add(c); return c; }
/** dark ground shadow (giant crab overhead) */
function bigShadow(scene, r = 14) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .02; m.scale.set(1.6, 1, 1); scene.add(m); return m; }
function camShake(cam, t, a) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.sin(t * 47 + 1) * a; cam.rotation.z += Math.sin(t * 53) * a * .4; }
/** handheld periuk (pot) + senduk */
function periuk() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.15, 0], [.16, .01], [.16, .16], [.168, .168]].map(([a, b]) => new THREE.Vector2(a, b)), 40), new THREE.MeshPhysicalMaterial({ color: 0xd8dde2, metalness: .85, roughness: .22, side: THREE.DoubleSide, clearcoat: .5 })));
  [-1, 1].forEach(m => g.add(K.box(.06, .02, .04, 0x2a2a30, m * .19, .13, 0))); return g; }

// ---------- sets ----------
/** Taman street: our terrace row at z = 0 facing +z (porches z -5.5..0), road z 1.2..8, opposite row facing -z at z = 15. Moods: day, grey, dusk, storm, night. */
function taman11({ mood = 'day', cars = [0, 0xc0c4ca, 0, 0x2f4f7a], lit, far = true, opp = true } = {}) {
  const sky = { golden: ['#4f8fdc', '#ffd9a8', 0xf2d8b8], drama: ['#2e3a58', '#e8b088', 0xb8a090], day: ['#5fa8ea', '#ffe8c8', 0xf2e6d0], grey: ['#7d8aa0', '#dfe2e6', 0xcfd3d8], dusk: ['#3a4a8a', '#ffb070', 0xe8a880], storm: ['#1a1e2c', '#4a4c5a', 0x3a3c48], night: ['#101a38', '#b8806a', 0x2a3450] }[mood];
  const sc = K.outdoor({ skyTop: sky[0], skyBottom: sky[1], fog: sky[2], fogNear: 50, fogFar: mood === 'storm' ? 220 : 420, grass: 0x5f9e44 });
  const L = lit !== undefined ? lit : (mood === 'night' || mood === 'dusk' || mood === 'storm') ? 1 : 0;
  sc.traverse(o => { if (o.isDirectionalLight) { o.shadow && o.shadow.mapSize && o.shadow.mapSize.set(4096, 4096); if (mood === 'grey') { o.intensity = 1.6; o.color.setHex(0xdfe6f2); o.position.set(-8, 14, 10); } if (mood === 'golden' || mood === 'drama') { o.intensity = 2.7; o.color.setHex(0xffcf98); o.position.set(-15, 9, 13); } if (mood === 'dusk') { o.intensity = 2.2; o.color.setHex(0xffb880); o.position.set(-12, 6, 9); } if (mood === 'storm') { o.intensity = .8; o.color.setHex(0xaab4d0); } if (mood === 'night') { o.intensity = .45; o.color.setHex(0x8aa0d8); } }
    if (o.isHemisphereLight) { if (mood === 'grey') o.intensity = 1.0; if (mood === 'golden' || mood === 'drama') { o.intensity = .85; o.color.setHex(0xbcd4ff); } if (mood === 'storm') o.intensity = 1.0; if (mood === 'night') { o.intensity = .55; o.color.setHex(0x4a5a8a); } } });
  K.envLight(sc, mood === 'golden' || mood === 'drama' ? { top: 0x9ab8e8, bottom: 0x8a6a50, strength: .32 } : mood === 'night' ? { top: 0x2a3a6a, bottom: 0x302830, strength: .22 } : mood === 'storm' ? { top: 0x5a6070, bottom: 0x2a2a30, strength: .2 } : mood === 'dusk' ? { top: 0xffb890, bottom: 0x4a3a5a, strength: .3 } : { top: 0xc8d8f0, bottom: 0x6a7a5a, strength: .3 });
  const wet = mood === 'grey' || mood === 'storm' || mood === 'night' || mood === 'drama';
  const asph = K.texMat(K.noiseTex('asph', '#4a4c52', 26, 5000, 512, 4), 40, 2, { roughness: wet ? .45 : .9, color: wet ? 0xb8bcc4 : 0xffffff }), conc = K.texMat(K.noiseTex('conc', '#b8b4aa', 18, 600, 256, 3), 60, 1, { roughness: .9 });
  const fl = (w, d, m, z, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -PI / 2; p.position.set(0, y, z); p.receiveShadow = true; sc.add(p); return p; };
  fl(220, 6.8, asph, 4.6, .0012); fl(220, 1.0, conc, .7, .0014); fl(220, 1.0, conc, 8.5, .0014);
  for (let i = -27; i <= 27; i++) { const d = fl(1.6, .14, K.mat(0xf2ead6, { roughness: .6 }), 4.6, .0016); d.position.x = i * 4 + 1; }
  [1.22, 7.98].forEach(z => { const k = K.box(220, .12, .1, 0xc8c2b4, 0, .06, z); sc.add(k); }); for (let x = -40; x <= 40; x += .5) [.7, 8.5].forEach(z => sc.add(K.box(.04, .003, .9, 0x8a867c, x, .0018, z)));
  const rowA = K.terraceRow({ n: 6, cars, lit: L, seed: 7 }); sc.add(rowA); sc.row = rowA;
  [-1, 1].forEach(m => { const r = K.terraceRow({ n: 3, lit: L, seed: 9 + m, cars: [0x8a1e1e, 0, 0xe8e8e8] }); r.position.x = m * (6 * 6.4 / 2 + 3 * 6.4 / 2 + 1.5); sc.add(r); });
  const rowB = K.terraceRow({ n: 7, lit: L, seed: 4, cars: [0, 0x2a2a2e, 0, 0, 0xb5523b, 0, 0] }); rowB.position.z = 12.6; rowB.rotation.y = PI; rowB.visible = opp; sc.add(rowB); sc.rowB = rowB;
  const poles = [-12.8, -3.2, 6.4, 16].map(x => { const p = K.powerPole(7.4); p.position.set(x, 0, 1.05); p.rotation.y = PI / 2; sc.add(p); return p; });
  for (let i = 0; i < poles.length - 1; i++) [-.55, 0, .55].forEach(o => sc.add(K.wire(V(poles[i].position.x, poles[i].top, 1.05 - o), V(poles[i + 1].position.x, poles[i + 1].top, 1.05 - o), .45)));
  sc.lamps = [-8, 3.2, 12.8].map(x => { const l = K.lampPost(5.2, 0xffd8a0, L ? 5 : 0); l.position.set(x, 0, 8.3); l.rotation.y = PI; sc.add(l); return l; });
  [-17, -6.5, 8.5, 19].forEach((x, i) => { const t = K.leafyTree(.95 + (i % 2) * .15, i % 3); t.position.set(x, 0, 11.0); t.rotation.y = i * 1.7; sc.add(t); }); [-12, 4, 14].forEach((x, i) => { const pp = K.pottedPlant(1.4, i + 50); pp.position.set(x, 0, 10.2); sc.add(pp); });
  if (far) { const tw = K.petronas(.9, { lit: L }); tw.position.set(-25, 0, -260); sc.add(tw); sc.towers = tw; const kt = K.klTower(1.1); kt.position.set(40, 0, -280); sc.add(kt); sc.add(K.skyline({ count: 70, w: 320, d: 60, z: -240, hMin: 14, hMax: 44, seed: 3 })); }
  if (mood === 'day' || mood === 'dusk' || mood === 'golden') [[-40, 42, -150, 2.4], [20, 36, -160, 2], [60, 46, -170, 2.6]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); if (mood === 'dusk') c.traverse(o => { if (o.isSprite) { o.material = o.material.clone(); o.material.color.setHex(0xffc0a0); } }); sc.add(c); });
  if (mood === 'grey' || mood === 'storm' || mood === 'drama') { const st = K.stormCloud(120, 5, mood === 'storm' ? 0x3a3e4c : mood === 'drama' ? 0x4a4c5e : 0x9aa2b0); st.position.set(0, 90, -160); sc.add(st); sc.storm = st; }
  if (mood === 'night') { const mn = K.moon(3); mn.position.set(-30, 50, -120); sc.add(mn); }
  // life: lawn verge, bougainvillea + bushes at fences, ampaian, tong sampah, motosikal, piring satelit, papan tanda, burung
  if (!window.NOGRASS) sc.add(K.grassField(90, 3.4, { cx: 0, cz: 10.75, density: 70, h: .13, colors: [0x3f6f26, 0x4a7f2c, 0x568a32, 0x36621f], max: 30000 }));
  const life = []; const R7 = K.rng(17);
  rowA.units.forEach((u, i) => { const hasCar = !!cars[i];
    const b = K.bush(.75 + R7() * .2, i, i % 2 === 0); b.position.set(2.55, 0, -.45); u.add(b); const b2 = K.bush(.6, i + 5, false); b2.position.set(-2.75, 0, -.4); u.add(b2);
    if (i % 2 === 1 || !hasCar) { const cl = K.clothesline(1.9, i + 3); cl.rotation.y = PI / 2; cl.position.set(-2.75, 0, -3.3); u.add(cl); life.push(cl); }
    const bin = K.wheelieBin(i % 3 ? 0x2f7a3a : 0x3a5a8a); bin.position.set(2.85, 0, .55); bin.rotation.y = .2; u.add(bin);
    if (!hasCar) { const mb = K.motorbike([0xd8333a, 0x2a2a2e, 0x2f6fd0][i % 3], false); mb.position.set(-.9, 0, -2.8); mb.rotation.y = .5; u.add(mb); }
    if (i % 2 === 0) { const sd = K.satDish(1.1); sd.position.set(-1.8, rowA.roofAt(-7.2) + .05, -7.2); sd.rotation.y = .3; u.add(sd); } });
  const sign = K.streetSign('JALAN MERPATI 2', 'TAMAN BUKIT INDAH'); sign.position.set(-14.5, 0, 1.0); sign.rotation.y = .5; sc.add(sign);
  const flk = K.birdFlock(9, { center: [-10, 14, -18], spread: [16, 4, 8], speed: 3, dir: [1, 0, .1], s: .35 }); sc.add(flk); life.push(flk);
  const perched = []; for (let i = 0; i < 7; i++) { const bd = K.bird(0x2a2a30, .5); const seg = i > 3 ? 2 : 0, x0 = poles[seg].position.x, x = x0 + 1.6 + (i % 4) * 1.5, u = (x - x0) / 9.6; bd.position.set(x, poles[seg].top - .45 * Math.sin(u * PI) + .035, 1.05); bd.rotation.y = i % 2 ? .3 : -.3; sc.add(bd); perched.push(bd); }
  const motes = K.dustMotes(sc, { count: 420, w: 9, h: 5, d: 10, size: .03, color: mood === 'night' || mood === 'storm' ? 0xc8d4ff : 0xfff0d0, opacity: mood === 'day' || mood === 'dusk' ? .6 : .35 });
  sc.tick = (t, cam) => { K.windTime(t); life.forEach(o => o.update && o.update(t)); motes.update(t, cam); };
  return sc;
}
/** Shoplot street for the seafood shop: seafood shop at x 0 (front z 0, interior toward -z), neighbour shoplots, five-foot way, road toward +z */
function shopStreet() { const sc = K.outdoor({ skyTop: '#7d8aa0', skyBottom: '#dfe2e6', fog: 0xcfd3d8, fogNear: 40, fogFar: 300, grass: 0x5f9e44 });
  sc.traverse(o => { if (o.isDirectionalLight) { o.intensity = 1.3; o.color.setHex(0xe8eef8); o.shadow && o.shadow.mapSize && o.shadow.mapSize.set(4096, 4096); } if (o.isHemisphereLight) o.intensity = 1.2; }); K.envLight(sc, { top: 0xc8d8f0, bottom: 0x6a6a6a, strength: .32 });
  const asph = K.texMat(K.noiseTex('asph', '#4a4c52', 26, 5000, 512, 4), 40, 2, { roughness: .45, color: 0xb8bcc4 }); const rd = new THREE.Mesh(new THREE.PlaneGeometry(200, 10), asph); rd.rotation.x = -PI / 2; rd.position.set(0, .0012, 7); rd.receiveShadow = true; sc.add(rd);
  sc.add(K.box(200, .15, 1.8, 0xb8b4aa, 0, .075, 1.0)); const shop = K.seafoodShop({ crabs: 6 }); sc.add(shop); sc.shop = shop;
  [[-8.2, 'KEDAI RUNCIT', '#2f6fd0', 1], [8.2, 'FARMASI', '#2fa84a', 0], [-16.4, 'KEDAI EMAS', '#c89a1a', 1], [16.4, 'KEDAI GUNTING', '#6a3a8a', 1]].forEach(([x, n, c, sh], i) => { const l = K.shoplot({ w: 8, sign: n, signBg: c, shutter: sh, seed: i + 20 }); l.position.x = x; sc.add(l); });
  const it = new THREE.PointLight(0xfff2e0, 6, 10, 1.4); it.position.set(0, 3, -2.5); sc.add(it); const it2 = new THREE.PointLight(0xd8f0ff, 4, 6, 1.6); it2.position.set(0, 1.6, -4.4); sc.add(it2);
  [-12, 0, 12].forEach((x, i) => { const p = K.powerPole(7.4); p.position.set(x, 0, 2.1); p.rotation.y = PI / 2; sc.add(p); });
  return sc; }
/** porch helpers: x of unit i of row A */
const UX = i => (i - 2.5) * 6.4;

// ---------- shots ----------
// 1. Tak, tak, tak… atas bumbung… — bumbung genting rapat, kaki ketam mengetuk (misteri)
{ const st = at(1.7); K.shot({ dur: 1.7, leftLabel: 'BUNYI', value: '?', status: 'ATAS BUMBUNG', statusColor: YELLOW, caption: 'Tak, tak, tak…<br>atas bumbung…', setup() {
  const scene = taman11({ mood: 'drama' }), cam = K.camera(40), r = scene.row; const z = -9.2, c = crab(scene, 1.3, .3, z, .3, r.roofAt(z)); c.rotation.set(r.roofAng, .3, 0, 'XYZ');
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [-1.4, r.roofAt(-6.8) + .55, -6.8], [-1.2, r.roofAt(-7.0) + .5, -7.1], [.25, r.roofAt(z) + .3, z]); c.update(t, { walk: .55, ph: t * 7 }); } }; } }); }

// 2. Rupanya king crab hidup jatuh dari langit! — Dizzo di anjung dongak, hujan ketam
{ const st = at(3.3); K.shot({ dur: 3.3, leftLabel: 'HUJAN', value: 'KING CRAB', status: 'HIDUP!', statusColor: CRABRED, caption: 'Rupanya king crab hidup<br>jatuh dari langit!', setup() {
  const scene = taman11({ mood: 'drama' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const rn = crabRain(40, { w: 14, d: 6, h: 16, cx: 0, cz: 1, speed: 5 }); scene.add(rn);
  const one = crab(scene, 1.1, .9, 4.0, -.5); const ground = crabWalk(8, { x0: -7, x1: 7, z0: 2.5, z1: 7, seed: 7 }); scene.add(ground);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.05, 8.4], [.4, 1.1, 7.8], [.2, 2.0, 2.4]); rn.rain(t + 2, 1); ground.go(t);
    D.reset(g); g.position.set(-.4, 0, 2.6); D.idle(g, t, 0); g.parts.head.rotation.y = 0; g.parts.head.rotation.x = -.45; const j = smooth(ramp(t, .2, .4)); D.brows(g, -.9 * j); g.parts.mouth.scale.set(1.1, 1 + 2.2 * j, 1.2); g.parts.eyes.forEach(e => e.scale.setScalar(1 + .35 * j)); armsUp(g, .45 * j, t, .05);
    const e = clamp((t - .4) / 1.3); one.position.set(.9, lerp(9, 0, e * e), 4.0); one.rotation.set((1 - e) * Math.sin(t * 5) * 1.2, -.5 + (1 - e) * t * 3, (1 - e) * .8); one.update(t, e < 1 ? { flail: 1 } : { raise: 1, snap: 1 });
  } }; } }); }

// 3. Satu Malaysia hujan ketam raksasa. — kren naik atas taman, ketam turun lebat, KLCC
{ const st = at(2.8); K.shot({ dur: 2.8, leftLabel: 'KETAM JATUH', value: t => (2.1 + t * 4.2).toFixed(1) + ' JUTA', status: 'SATU MALAYSIA', statusColor: CRABRED, caption: 'Satu Malaysia<br>hujan ketam raksasa.', setup() {
  const scene = taman11({ mood: 'drama' }), cam = K.camera(46);
  const rn = crabRain(110, { w: 34, d: 22, h: 22, cx: 0, cz: 2, speed: 6, seed: 4 }); scene.add(rn); const gw = crabWalk(26, { x0: -16, x1: 16, z0: 1.6, z1: 7.6, seed: 9 }); scene.add(gw);
  const ps = [[-2.5, 3.2, 1], [1.8, 4.0, 4], [4.4, 3.0, 3], [-5.2, 5.8, 6]].map(([x, z, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) { const e = smooth(k); cam.position.set(lerp(1.5, 4, e), lerp(1.7, 13, e), lerp(12, 22, e)); cam.lookAt(lerp(0, 0, e), lerp(2, 1, e), lerp(2, -6, e)); rn.rain(t, 1); gw.go(t);
    ps.forEach((p, i) => { D.reset(p); p.rotation.y = i % 2 ? .6 : -.6; walk9(p, t * 11 + i, .5); p.position.x += (i % 2 ? .02 : -.02); armsUp(p, .6, t + i, .2); }); } }; } }); }

// 4. Dan hari ketujuh nanti… ada benda lagi besar jatuh. — awan ribut atas KL, sepit raksasa muncul dari awan
{ const st = at(3.6); K.shot({ dur: 3.6, value: '7', status: 'LAGI BESAR', statusColor: YELLOW, caption: lines(st, [[0, 'Dan hari ketujuh nanti…'], [9.2, 'Dan hari ketujuh nanti…<br>ada benda lagi besar jatuh.']]), setup() {
  const scene = taman11({ mood: 'storm', cars: [] }), cam = K.camera(42); const mom = K.kingCrab(70); mom.position.set(12, 70, -165); mom.rotation.set(.9, -.6, .3); scene.add(mom);
  const st2 = K.stormCloud(110, 9, 0x2e3240); st2.position.set(40, 150, -290); scene.add(st2); scene.fog.near = 120; scene.fog.far = 900;
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [3, 10.5, 12], [2.6, 11, 10.5], [8, 52, -165]); mom.update(t, { raise: 1, wave: .5 }); mom.position.y = 78 - 16 * smooth(ramp(t, 1.2, 2)); scene.storm.update(t, t > 2.6 && t < 2.75 ? 1 : 0); st2.update(t, t > 2.6 && t < 2.75 ? .8 : 0); } }; } }); }

// 5. Yang tu, semua orang lari. — orang ramai lari ke arah kamera, bayang gergasi lalu
{ const st = at(2.5); K.shot({ dur: 2.5, value: '7', status: 'LARI!', statusColor: RED, caption: 'Yang tu,<br>semua orang lari.', setup() {
  const scene = taman11({ mood: 'storm', cars: [] }), cam = K.camera(46); const sh = bigShadow(scene, 16);
  const ps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const p = K.personHD(PEOPLE[i % PEOPLE.length]); scene.add(p); p.o = [(i % 5 - 2) * 1.3 + (i > 4 ? .6 : 0), 2.6 + (i > 4 ? -2.2 : 0) - (i % 3) * .5, .9 + (i % 4) * .12]; return p; });
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [.4, 1.5, 11.8], [.3, 1.55, 11.2], [0, 1.3, 3]); sh.position.set(0, .02, lerp(-14, 12, k)); sh.material.opacity = .55;
    ps.forEach((p, i) => { D.reset(p); const [x, z0, sp] = p.o; p.position.set(x, 0, z0 + t * 2.4 * sp + .8); p.rotation.y = 0; walk9(p, t * 14 * sp + i, .75); p.parts.torso.rotation.x = .18; armsUp(p, .35, t * 3 + i, .3); D.brows(p, .9); p.parts.mouth.scale.set(1, 2, 1.1); }); } }; } }); }

// 6. Hari pertama, semua orang gembira. — jiran 1Malaysia angkat ketam ke udara
{ const st = at(2.5); K.shot({ dur: 2.5, value: '1', status: 'GEMBIRA', statusColor: GREEN, caption: 'Hari pertama,<br>semua orang gembira.', setup() {
  const scene = taman11({ mood: 'day' }), cam = K.camera(42);
  const ps = [[-1.9, 3.6, 2], [-.6, 3.2, 3], [.7, 3.4, 4], [2.0, 3.7, 1], [3.1, 4.4, 5]].map(([x, z, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); scene.add(p); p.o = PEOPLE[i]; p.c = K.kingCrab(.55); scene.add(p.c); return p; });
  const gw = crabWalk(10, { x0: -8, x1: 8, z0: 5.2, z1: 7.6, s: .8, seed: 3 }); scene.add(gw);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [-.6, 1.5, 9.6], [.2, 1.55, 8.8], [.2, 1.5, 3.4]); gw.go(t);
    ps.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; laugh(p, t + i, .8); p.updateMatrixWorld(true); const P = p.localToWorld(V(0, 2.3 + .06 * Math.sin(t * 5 + i), .16));
      reach(p, 'L', P.clone().add(V(-.2, -.05, 0))); reach(p, 'R', P.clone().add(V(.2, -.05, 0))); p.c.position.copy(P).add(V(0, -.1, 0)); p.c.rotation.set(0, Math.sin(t * 2 + i) * .3, 0); p.c.update(t + i, { flail: .5, raise: .5 }); p.air = Math.max(0, Math.sin(t * 7 + i)) * .08; }); } }; } }); }

// 7. Ketam seekor ribu ringgit, free! — Dizzo dakap ketam besar, tanda harga RM1,000 dipangkah, cop FREE
{ const st = at(3.1); K.shot({ dur: 3.1, leftLabel: 'HARGA', value: t => t < 1.9 ? 'RM 1,000' : 'RM 0', status: t => t < 1.9 ? 'SEEKOR' : 'FREE!', statusColor: GREEN, caption: lines(st, [[0, 'Ketam seekor<br>ribu ringgit,'], [18.5, 'Ketam seekor<br>ribu ringgit, free!']]), setup() {
  const scene = taman11({ mood: 'day' }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g); const c = K.kingCrab(.85); scene.add(c);
  const tagP = tag(scene, 'RM 1,000', .52, '#16161c', '#ffe14a'), cross = K.box(.6, .05, .02, 0xff2a2a, 0, 0, 0, { emissive: 0xff2020, emissiveIntensity: .6 }); scene.add(cross); const fr = tag(scene, 'FREE!', .46, '#ffffff', '#2fa84a');
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [.3, 1.55, 6.0], [.2, 1.55, 5.3], [0, 1.6, 2.2]);
    D.reset(g); g.position.set(0, 0, 2.2); D.idle(g, t, 0); g.parts.head.rotation.y = 0; laugh(g, t, .5); D.talk(g, st + t); g.updateMatrixWorld(true); const P = g.localToWorld(V(0, 1.18, .42));
    c.position.copy(P).add(V(0, -.23, 0)); c.rotation.set(0, 0, 0); c.update(t, { flail: .35, raise: .6 }); reach(g, 'L', P.clone().add(V(-.28, .02, -.05))); reach(g, 'R', P.clone().add(V(.28, .02, -.05)));
    tagP.position.set(.44, 1.92, 2.62); tagP.face(cam); tagP.pop(.62 * pop(t, .2, .3)); cross.position.copy(tagP.position).add(V(0, 0, .02)); cross.quaternion.copy(tagP.quaternion); cross.rotateZ(.2); cross.visible = t > 1.85; cross.scale.set(.62 * clamp((t - 1.85) / .15), .62, .62);
    fr.position.set(-.44, 2.02, 2.66); fr.face(cam); fr.rotateZ(-.15); fr.pop(.62 * pop(t, 2.0, .25)); } }; } }); }

// 8. Satu taman buat steamboat. — meja panjang di jalan, lampu lip lap, steamboat, jiran makan ketam
{ const st = at(1.8); K.shot({ dur: 1.8, value: '1', status: 'STEAMBOAT', statusColor: GREEN, caption: 'Satu taman buat steamboat.', setup() {
  const scene = taman11({ mood: 'dusk' }), cam = K.camera(44); const tb = K.partyTable(6.5, { pots: 3 }); tb.position.set(0, 0, 4.6); scene.add(tb);
  [-3.2, 0, 3.2].forEach((x, i) => scene.add(K.bulbString(V(x - 3.2, 3.6, 1.1), V(x + 3.2, 3.6, 8.2), { n: 14, sag: .5, lights: 1, i: 1.4 })));
  const ps = [[-2.6, 4.0, 0, 3], [-1.2, 4.0, 0, 6], [.4, 4.0, 0, 2], [1.9, 4.0, 0, 9], [-2.0, 5.2, PI, 5], [-.4, 5.2, PI, 0], [1.2, 5.2, PI, 10], [2.7, 5.2, PI, 4]].map(([x, z, r, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); p.rotation.y = r; scene.add(p); p.o = PEOPLE[i]; return p; });
  const g = K.dizzoHD(); g.position.set(3.5, 0, 4.0); g.rotation.y = -.4; scene.add(g); const leg = K.cyl(.016, .013, .2, 0xc8361e, 0, 0, 0, 10); grip(g, leg, 'R', [0, -.37, .05]);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [5.2, 2.6, 9.4], [4.2, 2.4, 8.6], [0, .9, 4.4]); tb.update(t);
    ps.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.y = 0; if (i % 3 === 0) eat(p, .55 + .4 * Math.max(0, Math.sin(t * 4 + i))); else holdFront(p, 'R', .6); laugh(p, t + i, .4); });
    D.reset(g); D.idle(g, t, 0); g.parts.head.rotation.y = 0; eat(g, .6 + .4 * Math.max(0, Math.sin(t * 5))); upright(leg, 0, -1.2); laugh(g, t, .5); } }; } }); }

// 9. Tapi hari ketiga… — ketam di depan pintu, sepit terangkat (sudut rendah)
{ const st = at(1.55); K.shot({ dur: 1.55, value: '3', status: 'MULA GARANG', statusColor: ORANGE, caption: 'Tapi hari ketiga…', setup() {
  const scene = taman11({ mood: 'golden' }), cam = K.camera(42); const x0 = UX(2) + 6.4 * .26; const c = crab(scene, 1.25, x0, -4.2, 0);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [x0 + .5, .28, -1.6], [x0 + .35, .3, -2.0], [x0, .55, -4.3]); c.update(t, { raise: smooth(ramp(t, .2, .6)), pinch: .2 }); } }; } }); }

// 10. ketam mula menyepit. — sepit menyepit ke arah kamera
{ const st = at(1.45); K.shot({ dur: 1.45, value: '3', status: 'MENYEPIT!', statusColor: RED, caption: 'ketam mula menyepit.', setup() {
  const scene = taman11({ mood: 'golden' }), cam = K.camera(40); const x0 = UX(2); const c = crab(scene, 1.4, x0, -3.4, 0);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [x0 + .2, .62, -2.0], [x0 + .15, .6, -2.25], [x0, .55, -3.3]); c.update(t, { raise: 1, snap: 1, wave: .6 }); } }; } }); }

// 11. Selipar putus, — selipar tergunting dua di rak kasut, sepit di sebelah
{ const st = at(1.0); K.shot({ dur: 1.0, value: '3', status: 'SELIPAR PUTUS', statusColor: RED, caption: 'Selipar putus,', setup() {
  const scene = taman11({ mood: 'golden' }), cam = K.camera(36); const x0 = UX(1) + 1.2; const sl = K.selipar(0x2f6fd0, { cut: true, s: 1.25 }); sl.position.set(x0, .004, -3.6); sl.rotation.y = .4; scene.add(sl);
  const ok = K.selipar(0x2f6fd0, { s: 1.25 }); ok.position.set(x0 - .35, .004, -3.75); ok.rotation.y = .1; scene.add(ok); const c = crab(scene, 1.0, x0 + .55, -4.2, -.6);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [x0 - .6, .75, -2.25], [x0 - .5, .7, -2.45], [x0 + .2, .05, -3.85]); c.update(t, { raise: .4, snap: 1 }); const e = smooth(ramp(t, 0, .25)); sl.children[0].position.x = .01 + .05 * e; sl.children[1].position.x = -.01 - .05 * e; } }; } }); }

// 12. tayar pancit, — kereta merah di tepi jalan, ketam sepit tayar depan, tayar kempis
{ const st = at(.9); K.shot({ dur: .9, value: '3', status: 'TAYAR PANCIT', statusColor: RED, caption: 'tayar pancit,', setup() {
  const scene = taman11({ mood: 'golden' }), cam = K.camera(44), car = K.sedan(0xb8282a); car.position.set(-1.5, 0, 2.5); car.rotation.y = PI / 2; scene.add(car); car.updateMatrixWorld(true);
  let W = null; car.wheels.forEach(wh => { const p = wh.getWorldPosition(V(0, 0, 0)); if (p.z > 2.5 && (!W || p.x > W.x)) W = p; }); const c = crab(scene, .95, W.x + .1, W.z + .62, PI);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [W.x + 1.7, .95, W.z + 3.1], [W.x + 1.5, .9, W.z + 2.8], [W.x - .25, .42, W.z]); c.update(t, { raise: .5, pinch: 1 }); car.flat(smooth(ramp(t, .1, .6))); } }; } }); }

// 13. makcik kena kejar keliling rumah. — makcik bertudung lari keliling kereta di depan rumah, ketam mengejar
{ const st = at(2.2); K.shot({ dur: 2.2, value: '3', status: 'KENA KEJAR!', statusColor: RED, caption: 'makcik kena kejar<br>keliling rumah.', setup() {
  const scene = taman11({ mood: window.DBGM || 'golden' }), cam = K.camera(58); const mk = K.personHD({ hijab: 0x6a8f6a, shirt: 0x8a4a6a, skin: SKIN.malay, longSleeves: true }); scene.add(mk); const c = crab(scene, .9, 0, 0, 0);
  const cx = -3.0, cz = 4.3, car = K.sedan(0xe8e8ea); car.position.set(cx, 0, cz); car.rotation.y = PI / 2; scene.add(car); if (window.DBGR) { const hits = []; const rc = new THREE.Raycaster(V(cx + 2.5, 5, 3), V(0, -1, 0)); scene.updateMatrixWorld(true); (() => { const ms = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh) ms.push(o); }); return rc.intersectObjects(ms, false); })().slice(0, 5).forEach(h => hits.push(h.object.type + ':' + (h.object.material && h.object.material.color ? h.object.material.color.getHexString() : '') + '@' + h.point.y.toFixed(4) + ' ' + (h.object.geometry && h.object.geometry.type))); console.log('dbg HITS ' + hits.join(' | ')); }
  return { scene, camera: cam, post: window.NOPOST ? null : undefined, update(t, k) {
    const a = t * 1.9 + 1.2, rx = 3.1, rz = 1.85; D.reset(mk); mk.position.set(cx + Math.cos(a) * rx, 0, cz + Math.sin(a) * rz); mk.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz); walk9(mk, t * 15, .8); armsUp(mk, .6, t * 4, .35); D.brows(mk, .9); mk.parts.mouth.scale.set(1.1, 2.2, 1.1);
    const b = a - .8; c.position.set(cx + Math.cos(b) * (rx + .1), 0, cz + Math.sin(b) * (rz + .1)); c.rotation.y = Math.atan2(-Math.sin(b) * rx, Math.cos(b) * rz) - PI / 2; c.update(t, { walk: 1, ph: t * 16, raise: 1, snap: 1 });
    const lx = cx + (mk.position.x - cx) * .55; K.dolly(cam, k, [lx + .8, 7.0, 10.4], [lx + .5, 6.7, 10.0], [lx, .4, cz - .6]); } }; } }); }

// 14. Hari kelima, lagi teruk. — jalan penuh ketam berjalan
{ const st = at(2.45); K.shot({ dur: 2.45, value: '5', status: 'LAGI TERUK', statusColor: RED, caption: 'Hari kelima, lagi teruk.', setup() {
  const scene = taman11({ mood: 'grey' }), cam = K.camera(44); const gw = crabWalk(110, { x0: -18, x1: 18, z0: 1.5, z1: 8, s: 1, seed: 21, speed: .5 }); scene.add(gw); const gp = crabWalk(24, { x0: -18, x1: 18, z0: -1, z1: -.3, s: .8, seed: 22 }); scene.add(gp);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [-8, 1.7, 10.4], [-6.6, 1.75, 10], [2, .4, 4]); gw.go(t); gp.go(t); } }; } }); }

// 15. Ketam penuh jalan. — sudut tinggi: jalan merah dengan ketam, kereta tersangkut, pemandu tekan hon
{ const st = at(1.45); K.shot({ dur: 1.45, value: '5', status: 'JALAN SESAK', statusColor: RED, caption: 'Ketam penuh jalan.', setup() {
  const scene = taman11({ mood: 'grey' }), cam = K.camera(46); const gw = crabWalk(180, { x0: -20, x1: 20, z0: 1.4, z1: 8.1, s: .95, seed: 31, speed: .4 }); scene.add(gw);
  const cars = [[-4, 3.2, 0xe8e8e8], [3.5, 6.2, 0x2f6fd0]].map(([x, z, c]) => { const s = K.sedan(c); s.position.set(x, 0, z); s.rotation.y = PI / 2; scene.add(s); return s; });
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [2, 12, 15], [1.4, 11.4, 13.6], [0, 0, 3.8]); gw.go(t); } }; } }); }

// 16. Tauke seafood menangis. Tak ada siapa nak beli. — kedai seafood kosong, harga dipangkah, tauke menangis
{ const st = at(3.6); K.shot({ dur: 3.6, leftLabel: 'PELANGGAN', value: '0', status: 'HARGA JATUH', statusColor: RED, caption: lines(st, [[0, 'Tauke seafood menangis.'], [34.1, 'Tauke seafood menangis.<br>Tak ada siapa nak beli.']]), setup() {
  const scene = shopStreet(), cam = K.camera(42), shop = scene.shop;
  const tk = K.personHD({ shirt: 0xf2f2ee, skin: SKIN.chinese, pants: 0x3a3a48 }); tk.position.set(-.6, 0, -2.2); scene.add(tk); const tr = tears(tk); const apron = K.box(.42, .55, .02, 0x2f4f7a, 0, 0, 0); tk.parts.torso.add(apron); apron.position.set(0, .2, .2);
  const gw = crabWalk(30, { x0: -10, x1: 10, z0: 2.2, z1: 11, seed: 41 }); scene.add(gw);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [1.4, 1.65, 3.6], [1.0, 1.62, 2.8], [-.5, 1.4, -2.6]); shop.update(t); gw.go(t);
    D.reset(tk); D.idle(tk, t, 0); tk.parts.head.rotation.y = 0; tk.parts.head.rotation.x = .25; D.brows(tk, .95); tk.parts.mouth.scale.set(1.2, .5 + .5 * Math.abs(Math.sin(t * 7)), 1); tr(t); reach(tk, 'R', headPt(tk, .1, -.02, .25)); tk.parts.torso.rotation.x += Math.sin(t * 9) * .02; } }; } }); }

// 17. Dan hari ketujuh, tanah bergegar. — jalan gelap, tanah bergegar, ketam bertempiaran, lampu bergoyang
{ const st = at(2.55); K.shot({ dur: 2.55, value: '7', status: 'GEMPA?', statusColor: YELLOW, caption: 'Dan hari ketujuh,<br>tanah bergegar.', setup() {
  const scene = taman11({ mood: 'storm' }), cam = K.camera(44); const gw = crabWalk(40, { x0: -14, x1: 14, z0: 1.5, z1: 8, seed: 51, speed: 2.2 }); scene.add(gw);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [7, 1.5, 6.6], [6, 1.5, 6.3], [-4, 1.3, 3]); gw.go(t); const a = .03 * smooth(ramp(t, .6, .5)); camShake(cam, t, a); scene.lamps.forEach((l, i) => l.rotation.z = Math.sin(t * 13 + i) * a * 2); scene.storm.update(t, 0); } }; } }); }

// 18. Yang jatuh… — Dizzo dongak, bayang gergasi menutup
{ const st = at(1.25); K.shot({ dur: 1.25, leftLabel: 'YANG JATUH', value: '?', status: 'BESAR GILA', statusColor: YELLOW, caption: 'Yang jatuh…', setup() {
  const scene = taman11({ mood: 'storm' }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g); const sh = bigShadow(scene, 10);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [.5, .9, 6.2], [.4, .85, 5.8], [0, 2.2, 3]); D.reset(g); g.position.set(0, 0, 3.6); D.idle(g, t, 0); g.parts.head.rotation.y = 0; g.parts.head.rotation.x = -.55; D.brows(g, -1); g.parts.eyes.forEach(e => e.scale.setScalar(1.4)); g.parts.mouth.scale.set(1, 2.6, 1.2);
    sh.position.set(0, .02, 3.6); sh.material.opacity = .6 * smooth(ramp(t, .1, .9)); sh.scale.setScalar(lerp(.6, 1.6, k)); } }; } }); }

// 19. mak ketam! — ketam gergasi mendarat di Taman KLCC, debu, burung terbang, kilat
{ const st = at(1.8); K.shot({ dur: 1.8, leftLabel: 'YANG JATUH', value: 'MAK KETAM', status: 'GERGASI!', statusColor: CRABRED, caption: 'mak ketam!', setup() {
  const scene = K.outdoor({ skyTop: '#161a28', skyBottom: '#6a5a62', fog: 0x4a4a58, fogNear: 120, fogFar: 1100, grass: 0x4a6a3a }); K.envLight(scene, { top: 0x6a7080, bottom: 0x2a2a30, strength: .3 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 1.1; o.color.setHex(0xb8c0d8); o.position.set(-30, 60, 40); } if (o.isHemisphereLight) o.intensity = .9; });
  const park = K.klccPark(scene, { mood: 'storm', grassNear: [30, 66], grassDensity: 110, grassH: .14 }); const stc = K.stormCloud(260, 5, 0x2a2e3a); stc.position.set(0, 230, -320); scene.add(stc);
  const mom = K.kingCrab(100); mom.position.set(62, 0, -150); mom.rotation.y = -.6; scene.add(mom);
  const dust = [0, 1, 2, 3].map(i => { const d = K.dustCloud(14 + i * 3, i + 3, 0x9a8a7a); d.position.set(70 + (i - 1.5) * 30, 0, -135 + (i % 2) * 14); scene.add(d); return d; });
  const birds = K.birdFlock(60, { center: [30, 40, -60], spread: [80, 18, 40], speed: 14, dir: [-1, .1, .6], s: .9 }); scene.add(birds);
  const heli = K.helicopter(0x2a4a8a); heli.position.set(-30, 70, -40); heli.rotation.y = .6; scene.add(heli);
  const motes = K.dustMotes(scene, { count: 700, w: 14, h: 8, d: 16, size: .05, color: 0xd8c8b0, opacity: .55 }); const cam = K.camera(46); cam.near = .3; cam.far = 2600; cam.updateProjectionMatrix();
  return { scene, camera: cam, cine: { focus: 120, aperture: .12, rays: .2, flare: .45, bloom: .7, grade: { shadows: [.45, .5, .58], highlights: [.52, .5, .48] } }, update(t, k) {
    K.dolly(cam, k, [10, 3, 62], [9, 3.4, 57], [22, 46, -150]); park.update(t); birds.update(t); heli.update(t); heli.position.x = -30 + t * 4;
    const e = clamp(t / .45); mom.position.y = lerp(160, 0, e * e); mom.update(t, e < 1 ? { flail: 1 } : { raise: 1, wave: .4 });
    camShake(cam, t, t > .45 ? .35 * Math.max(0, 1 - (t - .45) * 1.4) : 0); dust.forEach((d, i) => d.update(t, smooth(ramp(t, .42 + i * .03, .9)), .85 * (1 - .4 * ramp(t, 1.3, .5)))); motes.update(t, cam);
    const fl = (t > .48 && t < .58) || (t > 1.2 && t < 1.26) ? 1 : 0; stc.update(t, fl); scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .9 + fl * 1.6; });
  } }; } }); }
function cam0() { return K.camera(46); }

// 20. Sebesar KLCC! — perbandingan saiz dari taman, matahari terbenam di belakang, kilauan lensa, helikopter
{ const st = at(2.0); K.shot({ dur: 2.0, leftLabel: 'SAIZ', value: t => Math.round(lerp(120, 452, smooth(clamp(t / 1.2)))) + ' M', status: 'SEBESAR KLCC', statusColor: CRABRED, caption: 'Sebesar KLCC!', setup() {
  const scene = K.outdoor({ skyTop: '#2a3a72', skyBottom: '#ffb070', fog: 0xe0a888, fogNear: 160, fogFar: 1300, grass: 0x4a6a3a }); K.envLight(scene, { top: 0xffc8a0, bottom: 0x3a3048, strength: .35 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.4; o.color.setHex(0xffb878); o.position.set(-40, 22, -60); } if (o.isHemisphereLight) { o.intensity = 1.1; o.color.setHex(0xffd0b0); } });
  const park = K.klccPark(scene, { mood: 'dusk', grassNear: [96, 136], grassDensity: 120, grassH: .13 }); const sun = K.hdrSun(scene, new THREE.Vector3(-150, 240, -900), { r: 16 });
  [[-200, 160, -500, 5], [120, 200, -560, 6], [320, 150, -520, 4]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 4); c.position.set(x, y, z); c.traverse(o => { if (o.isSprite) { o.material = o.material.clone(); o.material.color.setHex(0xffb898); } }); scene.add(c); });
  const mom = K.kingCrab(100); mom.position.set(62, 0, -150); mom.rotation.y = -.5; scene.add(mom); const cam = K.camera(48); cam.near = .3; cam.far = 2600; cam.updateProjectionMatrix();
  const birds = K.birdFlock(40, { center: [-40, 60, -120], spread: [70, 20, 30], speed: 10, dir: [-1, .1, .3], s: 1.1 }); scene.add(birds);
  const heli = K.helicopter(0xd8d8dc, { light: false }); heli.position.set(20, 85, -60); heli.rotation.y = -.4; scene.add(heli); const motes = K.dustMotes(scene, { count: 500, w: 10, h: 6, d: 12, size: .035, color: 0xffe0b0 });
  return { scene, camera: cam, cine: { sun: new THREE.Vector3(-150, 240, -900), flare: .4, rays: .35, star: .45, bloom: .55, aperture: .12, focus: 260, grade: { shadows: [.46, .48, .56], highlights: [.56, .5, .44] } }, update(t, k) {
    K.dolly(cam, k, [5, 2.2, 132], [6, 2.6, 120], [14, 50, -150]); park.update(t); mom.update(t, { raise: .5, wave: .3 }); birds.update(t); heli.update(t); motes.update(t, cam); } }; } }); }

// 21. Rupanya dia datang nak ambil anak-anak dia balik. — sepit gergasi turun ke jalan, anak ketam naik, senja emosi
{ const st = at(3.4); K.shot({ dur: 3.4, leftLabel: 'MAK KETAM', value: 'DATANG', status: 'AMBIL ANAK', statusColor: GOLD, caption: 'Rupanya dia datang…<br>nak ambil anak-anak dia balik.', setup() {
  const scene = taman11({ mood: 'dusk', cars: [0, 0xc0c4ca, 0, 0x2f4f7a] }), cam = K.camera(44); const mom = K.kingCrab(60); mom.position.set(-8, 0, -95); mom.rotation.y = .2; scene.add(mom);
  const kids = crabWalk(30, { x0: -12, x1: 12, z0: 2, z1: 7.5, s: .9, seed: 61, speed: .5 }); scene.add(kids);
  const ps = [[3.6, 0, 2], [4.5, .3, 5], [-4.2, -.2, 9]].map(([x, z, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z + 7.6); p.rotation.y = PI; scene.add(p); return p; });
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [1.5, 4.2, 11.4], [1.2, 4.6, 10.8], [-4, 14, -60]); mom.update(t, { raise: .2, ph: t * 2, walk: .2 }); kids.go(t * .8);
    ps.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); p.parts.head.rotation.x = -.35; D.brows(p, .4); }); } }; } }); }

// 22. Kalau king crab ketuk pintu rumah kau, kau masak ke kau lari? — ketam ketuk pintu, Dizzo buka pintu pegang periuk
{ const st = at(3.6); K.shot({ dur: 3.6, leftLabel: 'KAU PILIH', value: t => t < 2.4 ? '?' : 'MASAK / LARI', status: 'KOMEN', statusColor: ORANGE, caption: lines(st, [[0, 'Kalau king crab ketuk<br>pintu rumah kau,'], [49.3, 'kau masak<br>ke kau lari?']]), setup() {
  const scene = taman11({ mood: 'day' }), cam = K.camera(42), g = K.dizzoHD(); scene.add(g); const x0 = UX(2) + 6.4 * .26, F = -5.5;
  const door = new THREE.Group(); door.position.set(x0 - .475, 0, F + .12); scene.add(door); const dl = K.box(.95, 2.15, .06, 0x6b4226, .475, 1.08, 0, { roughness: .5 }); door.add(dl); [.6, 1.5].forEach(y => door.add(K.box(.7, .6, .02, 0x5a361e, .475, y, .04)));
  const mat_ = K.box(.9, .015, .55, 0x8a6a3a, x0, .011, F + .6); scene.add(mat_); const c = crab(scene, 1.0, x0 + .1, F + 1.6, PI); const pot = periuk(); grip(g, pot, 'L', [0, -.4, .1]); const ld = K.cyl(.012, .012, .32, 0xb8bec4, 0, 0, 0, 8, { metalness: .8 }); grip(g, ld, 'R', [0, -.37, .05]);
  return { scene, camera: cam, update(t, k) { K.dolly(cam, k, [x0 - .8, 1.35, F + 4.7], [x0 - .6, 1.35, F + 4.3], [x0 + .05, 1.15, F + .6]); const o = smooth(ramp(t, .9, .5)); door.rotation.y = -1.7 * o;
    c.update(t, { raise: 1, wave: t < .9 ? 1 : .2, pinch: .1 }); D.reset(g); g.position.set(x0, 0, F + .45 - .0); g.visible = o > .05; D.idle(g, t, 0); g.parts.head.rotation.x = .35; g.parts.head.rotation.y = 0; D.talk(g, st + t); holdFront(g, 'L', .8); upright(pot); holdFront(g, 'R', .5); upright(ld, 0, .4); D.brows(g, t < 2.4 ? -.8 : .5); } }; } }); }

// 23. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — pantai blue hour: mak ketam berjalan ke laut, anak-anak di pasir, Dizzo melambai di jeti
{ const st = at(3.6); K.shot({ dur: 3.6, hud: false, caption: lines(st, [[0, 'Komen kat bawah.'], [51.7, 'Follow Dizzo untuk<br>What If seterusnya!']]), setup() {
  const scene = K.outdoor({ skyTop: '#141d40', skyBottom: '#e0907a', fog: 0x6a6a8a, fogNear: 80, fogFar: 700, grass: 0xd8c090 }); K.blueHour(scene); K.envLight(scene, { top: 0x3a4a7a, bottom: 0x5a4a5a, strength: .25 });
  scene.fog.near = 60; scene.fog.far = 420; const b = K.beachSet(scene, { night: true }); const mom = K.kingCrab(34); mom.position.set(-14, -4, -115); mom.rotation.y = .4; scene.add(mom); const moon = K.moon(4); moon.position.set(30, 40, -200); scene.add(moon);
  const kids = crabWalk(22, { x0: -2, x1: 12, z0: -1.2, z1: 1.5, s: .7, seed: 71, speed: .4 }); scene.add(kids); const ff = K.fireflies({ count: 60, w: 14, h: 3, d: 6, center: [2, 0, 2] }); scene.add(ff);
  const g = K.dizzoHD(); scene.add(g);
  const cam = K.camera(46); return { scene, camera: cam, cine: { bloom: .32, threshold: 1.6, flare: .25 }, update(t, k) { const a = lerp(-.3, .12, smooth(k)); cam.position.set(6 + Math.sin(a) * 6, lerp(2.2, 2.6, k), -1 + Math.cos(a) * 6); cam.lookAt(5.4, 1.6, -6);
    b.update(t); mom.update(t, { walk: .6, ph: t * 3 }); mom.position.z = -115 - t * 1.2; kids.go(t); ff.update && ff.update(t);
    D.reset(g); g.position.set(6, .65, -4.5); g.rotation.y = -.2; D.idle(g, t, .05); D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.1, .4))); D.brows(g, -.35); D.talk(g, st + t); } }; } }); }

// 24. Eh… bunyi apa tu atas bumbung? — kembali ke bumbung, malam, kaki ketam mengetuk (gelung ke shot 1)
{ const st = at(2.3); K.shot({ dur: 2.3, hud: false, caption: lines(st, [[0, 'Eh…'], [55.0, 'Eh…<br>bunyi apa tu atas bumbung?']]), setup() {
  const scene = taman11({ mood: 'night' }), cam = K.camera(40), r = scene.row; const z = -9.2, c = crab(scene, 1.3, .3, z, .3, r.roofAt(z)); c.rotation.set(r.roofAng, .3, 0, 'XYZ');
  const c2 = crab(scene, 1.1, -1.6, -10.2, -.6, r.roofAt(-10.2)); c2.rotation.set(r.roofAng, -.6, 0, 'XYZ');
  return { scene, camera: cam, update(t, k) { const lt = new THREE.PointLight(0xffc890, 6, 8, 1.4); lt.position.set(-1, r.roofAt(-7) + 2, -6.5); scene.add(lt); K.dolly(cam, k, [-1.2, r.roofAt(-7.0) + .5, -7.1], [-1.4, r.roofAt(-6.8) + .55, -6.8], [.25, r.roofAt(z) + .3, z]); c.update(t, { walk: .55, ph: t * 7 }); c2.update(t, { walk: .4, ph: t * 6 + 1 }); } }; } }); }
