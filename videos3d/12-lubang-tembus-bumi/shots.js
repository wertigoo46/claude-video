/* What If: Apa jadi kalau korek lubang tembus Bumi dari KL — 9:16, HD Dizzo, 24 shots cut on the voice pauses. Open loop: the one thing that stops you coming back (endless KL-Ecuador oscillation).
   Reference-accurate Petronas Towers, Natural Earth globe with to-scale layers, Kola borehole cap, Morona-Santiago rainforest; realistic camera rig. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { ramp, lerp, pop, smooth, clamp } = K;
K.config({ hd: true, leftLabel: 'KEDALAMAN', rightLabel: 'STATUS', prefix: '', capIn: .12, capOut: .2 });
K.cinematic(); K.PRELOAD = K.PRELOAD_EARTH;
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


// =====================================================================================================================
// ep12 — Lubang Tembus Bumi dari KL
// =====================================================================================================================
function camShake(cam, t, a) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.sin(t * 47 + 1) * a; cam.rotation.z += Math.sin(t * 53) * a * .4; }
const RIG = K.rig, E = RIG.ease, SZ = 40, HR = 3;   // dig site centre z, shaft radius
const fmt = n => Math.round(n).toLocaleString('en-US');
/** Dizzo inside a pivot at the hips, for free-fall shots: .d = dizzo, rotate the pivot */
function faller(o = {}) { const p = new THREE.Group(), d = K.dizzoHD(o); d.position.y = -1.0; p.add(d); p.d = d; d.noPlant = true; p.noPlant = true; return p; }
/** free-fall pose: arms up and out (flailing), knees bent back, mouth open; a = flail amount, scream 0..1 */
function fallPose(g, t, a = 1, scream = .6) { const p = g.parts; D.reset(g); g.position.y = -1.0;
  p.armL.rotation.z = -2.2 + Math.sin(t * 7.3) * .35 * a; p.armR.rotation.z = 2.2 - Math.sin(t * 6.1 + 1) * .35 * a; p.armL.rotation.x = Math.sin(t * 5.1) * .3 * a; p.armR.rotation.x = Math.cos(t * 4.7) * .3 * a;
  p.elbowL.rotation.z = -.5 - Math.sin(t * 8) * .3 * a; p.elbowR.rotation.z = .5 + Math.sin(t * 7 + 2) * .3 * a;
  p.legL.rotation.x = -.35 + Math.sin(t * 6) * .25 * a; p.legR.rotation.x = -.15 - Math.sin(t * 5.4) * .25 * a; p.kneeL.rotation.x = .9 + Math.sin(t * 6) * .2; p.kneeR.rotation.x = .7 - Math.sin(t * 5.4) * .2;
  p.mouth.scale.set(1.2, 1 + 3.2 * scream, 1.3); D.brows(g, -.9 * scream); p.eyes.forEach(e => e.scale.setScalar(1 + .3 * scream)); }
/** tunnel scene: black, tunnel walls, warm fill + rim; zone */
function tunnelScene(zone, { heat = 1, r = 1.7 } = {}) { const fc = { soil: 0x1e130c, rock: 0x2a2826, mantle: 0x3a0e04, outer: 0x6a2a06, inner: 0x8a7a5a }[zone]; const scene = new THREE.Scene(); scene.background = new THREE.Color(fc); scene.fog = new THREE.Fog(fc, 5, 30);
  const tu = K.tunnel(r, 220, zone); scene.add(tu); tu.heat(heat);
  const hot = zone !== 'soil' && zone !== 'rock'; scene.add(new THREE.HemisphereLight(hot ? 0xffa060 : 0xcfd8e8, hot ? 0x401000 : 0x2a2018, hot ? 1.1 : .9));
  const key = new THREE.PointLight(hot ? 0xff9a40 : 0xfff0d8, hot ? 16 : 10, 9, 1.4); key.position.set(.8, 1.2, 1.0); scene.add(key);
  const rim = new THREE.PointLight(hot ? 0xffd080 : 0x9fc0ff, hot ? 12 : 6, 8, 1.4); rim.position.set(-1, -1.5, -1); scene.add(rim);
  const top = new THREE.SpotLight(0xfff4e0, 0, 40, .5, .8, 1.2); top.position.set(0, 18, 0); top.target.position.set(0, 0, 0); scene.add(top, top.target);
  scene.tu = tu; scene.key = key; return scene; }
/** KLCC park + dig site; moods: golden, dusk, blue */
function klSite(mood = 'golden', { people = true } = {}) {
  const M = { golden: ['#3f78c8', '#ffcf98', 0xf0c8a0, 0xffc890, 2.7, [-60, 34, 70]], dusk: ['#2a3a72', '#ffb070', 0xe0a888, 0xffb070, 2.2, [-60, 20, -40]], blue: ['#0f1a3e', '#d8806a', 0x3a3a5a, 0x9ab0ff, .7, [40, 40, 40]] }[mood];
  const scene = K.outdoor({ skyTop: M[0], skyBottom: M[1], fog: M[2], fogNear: 160, fogFar: mood === 'blue' ? 900 : 1500, grass: 0x4a7a32 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = M[4]; o.color.setHex(M[3]); o.position.set(...M[5]); o.shadow.mapSize.set(4096, 4096); const c = o.shadow.camera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.far = 200; o.target.position.set(0, 0, SZ); }
    if (o.isHemisphereLight) { o.intensity = mood === 'blue' ? .55 : .95; o.color.setHex(mood === 'blue' ? 0x4a5a9a : 0xbcd4ff); } });
  K.envLight(scene, mood === 'blue' ? { top: 0x2a3a6a, bottom: 0x302830, strength: .25 } : { top: 0x9ab8e8, bottom: 0x8a6a50, strength: .35 });
  const park = K.klccPark(scene, { mood: mood === 'blue' ? 'night' : 'dusk', grassNear: [-6, 66], grassDensity: 95, grassH: .16, grassSkip: (x, z) => Math.hypot(x, z - SZ) < HR + 7 || (Math.abs(x) < 13 && Math.abs(z - SZ) < 13) });
  const site = K.digSite(HR, { lights: mood === 'blue' ? 1 : 0 }); site.position.set(0, 0, SZ); scene.add(site); scene.site = site; K.cutGround(scene, [[0, SZ, HR + .02]]);
  if (mood === 'golden' || mood === 'dusk') { [[-220, 150, -520, 5], [140, 190, -600, 6], [340, 140, -540, 4]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 4); c.position.set(x, y, z); c.traverse(o => { if (o.isSprite) { o.material = o.material.clone(); o.material.color.setHex(mood === 'dusk' ? 0xffb898 : 0xffe8d0); } }); scene.add(c); }); }
  if (mood === 'blue') { const mn = K.moon(5); mn.position.set(80, 140, -500); scene.add(mn); }
  const life = []; const birds = K.birdFlock(16, { center: [-30, 40, -60], spread: [50, 12, 20], speed: 7, dir: [1, .05, .2], s: .9 }); scene.add(birds); life.push(birds);
  if (people) { // onlookers behind the barriers + site workers (1Malaysia cast)
    const W = [[-5.6, SZ + 6.2, .3, 0], [-3.9, SZ + 6.8, -.2, 2], [4.2, SZ + 6.4, .4, 4], [6.0, SZ + 7.0, -.3, 5], [-7.4, SZ + 7.2, .5, 9], [7.8, SZ + 6.2, -.6, 10]].map(([x, z, ry, i]) => { const p = K.personHD(PEOPLE[i]); p.position.set(x, 0, z); p.rotation.y = PI + ry; scene.add(p); return p; });
    const wk = [[HR + 2.4, SZ - 1.0, -1.9, 0xf2c81a, { shirt: 0x3a5a8a, skin: SKIN.indian }], [-HR - 2.6, SZ - 1.8, 1.8, 0xf4f4f0, { shirt: 0x6a6a72, skin: SKIN.malay }], [-HR - 1.2, SZ - 4.6, .6, 0x2f6fd0, { shirt: 0x8a5a3a, skin: SKIN.chinese }]].map(([x, z, ry, hc, o]) => { const p = K.personHD(o); K.workerKit(p, hc); p.position.set(x, 0, z); p.rotation.y = ry; scene.add(p); return p; });
    scene.crowd = W; scene.workers = wk; }
  const motes = K.dustMotes(scene, { count: 520, w: 12, h: 6, d: 14, size: .032, color: mood === 'blue' ? 0xc8d4ff : 0xffe6c0, opacity: mood === 'blue' ? .35 : .6 });
  scene.tick = (t, cam) => { K.windTime(t); park.update && park.update(t); life.forEach(o => o.update && o.update(t)); motes.update(t, cam);
    (scene.crowd || []).forEach((p, i) => { D.reset(p); D.idle(p, t + i * .7, .15); p.parts.head.rotation.x = .12; if (i % 3 === 0) { p.parts.armR.rotation.x = -1.2; p.parts.elbowR.rotation.x = -1.4; } });
    (scene.workers || []).forEach((p, i) => { D.reset(p); D.idle(p, t + i, .1); if (i === 0) { p.parts.armR.rotation.x = -.9; p.parts.armR.rotation.z = -.3; } }); };
  scene.sun = mood === 'blue' ? null : K.hdrSun(scene, V(...M[5]).normalize().multiplyScalar(1900), { r: 18 });
  return scene; }
function amazon() { const sc = K.amazonSet(); K.cutGround(sc, [[0, 0, 1.6]]); return sc; }
function bigCam(fov) { const c = K.camera(fov); c.near = .1; c.far = 2600; c.updateProjectionMatrix(); return c; }
/** space scene with a cut Earth (KL at the top) and a starfield */
function spaceScene({ cut = true, klUp = true, hl = .5 } = {}) { const scene = new THREE.Scene(); scene.background = new THREE.Color(0x01020a);
  const st = K.starDome ? K.starDome() : null; if (st) scene.add(st);
  scene.add(new THREE.AmbientLight(0x2a3450, .5)); const sun = new THREE.DirectionalLight(0xfff4e8, 3.2); sun.position.set(-4, 2.5, 5); scene.add(sun);
  const e = K.earth(1, { klUp, cut, hl }); scene.add(e); scene.earth = e;
  const kl = e.pin(...K.KL, 0xffd84a, .07), ec = e.pin(...K.ECUADOR, 0x7fe08a, .07); scene.pins = [kl, ec];
  return scene; }
/** glowing Dizzo marker (head icon) for the Earth diagram */
function marker(color = 0xff7a1a) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.035, 24, 16), new THREE.MeshBasicMaterial({ color, toneMapped: false })));
  const halo = new THREE.Mesh(new THREE.RingGeometry(.05, .065, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, toneMapped: false, side: THREE.DoubleSide })); g.add(halo); g.halo = halo; return g; }

// ---------- shots ----------
// 1. Eh, eh, aku terjun dalam lubang — tapak korek KLCC, Dizzo lari dan terjun, kamera handheld rendah
{ const st = at(2.08); K.shot({ dur: 2.08, leftLabel: 'KEDALAMAN', value: '0 KM', status: 'TERJUN!', statusColor: ORANGE, caption: 'Eh, eh… aku terjun<br>dalam lubang', setup() {
  const scene = klSite('golden'), cam = bigCam(46), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, cine: { sun: scene.sun.position, flare: .35, star: .5, rays: .35, threshold: 1.1, aperture: .1 }, update(t, k) {
    const run = clamp(t / 1.05), jump = clamp((t - 1.05) / .9);
    D.reset(g); g.rotation.y = PI; g.position.set(.2, 0, SZ + HR + 2.4 - run * 2.0);
    if (t < 1.05) { walk9(g, t * 14, .7); g.parts.torso.rotation.x = .18; }
    else { g.air = 1; g.noPlant = true; const y = .26 + 1.6 * jump - 4.6 * jump * jump; g.position.set(.2, y, SZ + HR + .4 - jump * 2.3); g.parts.legL.rotation.x = -.8; g.parts.legR.rotation.x = .2; g.parts.kneeL.rotation.x = 1.1; g.parts.kneeR.rotation.x = .5; armsUp(g, .9, t, .3); g.parts.torso.rotation.x = .25; }
    D.brows(g, -.6); g.parts.mouth.scale.set(1.1, 1 + 2.4 * smooth(clamp(t / .6)), 1.2); g.parts.head.rotation.x = -.15;
    RIG.move(cam, k, [5.2, 3.0, SZ + 12.5], [4.0, 2.6, SZ + 10.6], [0, 1.6, SZ - 1], [0, .8, SZ + .5], E.out); RIG.handheld(cam, t, .03, 2);
  } }; } }); }

// 2. yang tembus terus ke hujung dunia — pandangan atas ke dalam lubang, Dizzo hilang dalam gelap, titik cahaya jauh
{ const st = at(2.10); K.shot({ dur: 2.10, leftLabel: 'KEDALAMAN', value: t => (t * .25).toFixed(2) + ' KM', status: 'HUJUNG DUNIA?', statusColor: YELLOW, caption: 'yang tembus terus<br>ke hujung dunia.', setup() {
  const scene = klSite('golden', { people: false }), cam = bigCam(50), f = faller(); scene.add(f);
  const pin = new THREE.Mesh(new THREE.CircleGeometry(.35, 32), new THREE.MeshBasicMaterial({ color: 0xffe8b0, toneMapped: false })); pin.rotation.x = -PI / 2; pin.position.set(0, -17.5, SZ); scene.add(pin);
  return { scene, camera: cam, cine: { bloom: .7, threshold: 1.0, flare: .2, star: 0, rays: 0, aperture: .25 }, update(t, k) {
    const d = 1 + t * t * 3.2; f.position.set(.2 * Math.sin(t), -d, SZ + .3); f.rotation.set(-.4 + t * .2, t * .8, .3); fallPose(f.d, t, 1, .9); pin.material.color.setScalar(.6 + .4 * Math.sin(t * 6) ** 2);
    cam.position.set(.3, 7.5 - k * 1.2, SZ + 1.4); cam.lookAt(0, -8, SZ); cam.rotateZ(k * .6); cam.userData.focus = 7.5 + d; RIG.handheld(cam, t, .015, 5);
  } }; } }); }

// 3. Dari KL, terus ke sebelah Bumi — Bumi dari angkasa, pin KL di atas, keratan terbuka, garisan terowong tumbuh ke Ecuador
{ const st = at(2.02); K.shot({ dur: 2.02, leftLabel: 'JARAK', value: t => fmt(12742 * smooth(clamp((t - .3) / 1.4))) + ' KM', status: 'KL ➜ ECUADOR', statusColor: GREEN, caption: 'Dari KL, terus<br>ke sebelah Bumi.', setup() {
  const scene = spaceScene(), cam = K.camera(30), e = scene.earth; const bm = K.beam(V(0, 1.02, 0), V(0, -1.02, 0), 0xffd84a, .008); scene.add(bm);
  return { scene, camera: cam, cine: { bloom: .6, threshold: 1.1, flare: .25, star: 0, rays: 0 }, update(t, k) { e.update(t); bm.set(smooth(clamp((t - .3) / 1.4)));
    RIG.orbit(cam, k, [0, 0, 0], .2, .78, 9.6, 8.2, 2.2, 1.6, [0, 0, 0]); RIG.handheld(cam, t, .004, 3); } }; } }); }

// 4. Dan bila sampai hujung nanti — kamera turun ke Ecuador di bawah, tanda soal berdenyut
{ const st = at(1.80); K.shot({ dur: 1.80, leftLabel: 'DESTINASI', value: '?', status: 'MISTERI', statusColor: YELLOW, caption: 'Dan bila sampai<br>hujung nanti,', setup() {
  const scene = spaceScene(), cam = K.camera(30), e = scene.earth; const bm = K.beam(V(0, 1.02, 0), V(0, -1.02, 0), 0xffd84a, .008); scene.add(bm);
  const q = tag(scene, '?', .32, '#ffd84a', '#16161c'); q.position.set(.25, -1.05, .55);
  return { scene, camera: cam, cine: { bloom: .65, threshold: 1.1, flare: .2, star: 0, rays: 0, aperture: .15 }, update(t, k) { e.update(t);
    RIG.move(cam, k, [4.2, .2, 4.2], [2.9, -1.0, 3.1], [0, -.4, 0], [0, -1.0, 0]); RIG.handheld(cam, t, .004, 4); q.face(cam); q.pop(pop(t, .25, .4) * (1 + .08 * Math.sin(t * 9))); } }; } }); }

// 5. ada satu benda yang buat kau takkan boleh balik — Dizzo jatuh dalam terowong tanah, kamera bawah menghadap muka risau
{ const st = at(3.10); K.shot({ dur: 3.10, leftLabel: 'KEDALAMAN', value: t => (1 + t * 1.6).toFixed(1) + ' KM', status: 'TAK BOLEH BALIK?', statusColor: RED, caption: lines(st, [[0, 'ada satu benda…'], [9.0, 'ada satu benda yang buat kau<br>takkan boleh balik.']]), setup() {
  const scene = tunnelScene('soil'), cam = K.camera(52), f = faller(); scene.add(f);
  return { scene, camera: cam, cine: { bloom: .4, threshold: 1.2, flare: .15, star: 0, rays: 0, aperture: .12 }, update(t, k) { scene.tu.scroll(t * 40); scene.tu.streaks(t, 40, .8);
    f.position.set(0, 0, 0); f.rotation.set(PI / 2 - .25, 0, Math.sin(t * .9) * .15); fallPose(f.d, t, .6, .35); f.d.parts.head.rotation.x = .5; D.brows(f.d, .7);
    cam.position.set(.25, -3.2 + k * .6, .5); cam.lookAt(0, 0, 0); cam.userData.focus = 3; RIG.handheld(cam, t, .03, 6); } }; } }); }

// 6. 12 km pertama dah pecah rekod — melintasi gelang 12 KM dalam granit
{ const st = at(2.47); K.shot({ dur: 2.47, leftLabel: 'KEDALAMAN', value: t => (10.8 + t * 1.0).toFixed(1) + ' KM', status: 'PECAH REKOD!', statusColor: GOLD, caption: '12 km pertama,<br>dah pecah rekod', setup() {
  const scene = tunnelScene('rock'), cam = K.camera(56), f = faller(); scene.add(f); const ring = K.depthRing(1.62, '12 KM · REKOD DUNIA'); scene.add(ring);
  return { scene, camera: cam, cine: { bloom: .6, threshold: 1.0, flare: .3, star: 0, rays: 0 }, update(t, k) { scene.tu.scroll(t * 45); scene.tu.streaks(t, 45);
    ring.position.y = -7 + t * 3.4; ring.sign.quaternion.copy(cam.quaternion);
    f.position.set(.2, 0, 0); f.rotation.set(.2, t * .5, .25); fallPose(f.d, t, 1, .5);
    cam.position.set(1.15, 2.9, 1.15); cam.lookAt(0, -1.4, 0); cam.userData.focus = 3.3; RIG.handheld(cam, t, .025, 7); } }; } }); }

// 7. lubang paling dalam manusia pernah korek — Telaga Kola di Rusia: penutup besi berkarat dikimpal, tundra bersalji, bangunan terbiar
{ const st = at(2.15); K.shot({ dur: 2.15, leftLabel: 'REKOD MANUSIA', value: '12,262 M', status: 'TELAGA KOLA', statusColor: YELLOW, caption: 'lubang paling dalam<br>manusia pernah korek.', setup() {
  const scene = K.outdoor({ skyTop: '#8a98aa', skyBottom: '#e8e8ea', fog: 0xdfe2e6, fogNear: 20, fogFar: 160, grass: 0xf2f4f6 }); K.envLight(scene, { top: 0xd8e0ea, bottom: 0x9aa0a8, strength: .4 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 1.5; o.color.setHex(0xe8eef8); o.position.set(-6, 8, 6); } if (o.isHemisphereLight) o.intensity = 1.2; });
  const snowM = K.texMat(K.noiseTex('snow12', '#eef2f6', 8, 4000, 512, 3), 30, 30, { roughness: .8 }); const sn = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), snowM); sn.rotation.x = -PI / 2; sn.position.y = .003; sn.receiveShadow = true; scene.add(sn);
  const cap = K.kolaCap(); scene.add(cap);
  for (let i = 0; i < 24; i++) { const R = K.rng(i + 5); const d = K.lumpy(.5 + R() * 1.2, { seg: 16, amp: .3, freq: 2, seed: i, color: 0xf4f6f8, sy: .35, rough: .8, flatBottom: true }); const a = R() * 6.28, rr = 3 + R() * 14; d.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); scene.add(d); }
  // ruined drill hall: concrete frame, broken panels, rusty pipes
  const ru = new THREE.Group(); ru.position.set(-6, 0, -9); ru.rotation.y = .4; scene.add(ru); const cm = 0x9a968e;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) ru.add(K.box(.4, 7, .4, cm, i * 3.2, 3.5, j * 6)); ru.add(K.box(13.2, .5, 6.6, cm, 6.4, 7.2, 3)); [[1, 2, 0], [2, 1, 6], [3, 2, 0]].forEach(([i, h, z]) => ru.add(K.box(3, h * 1.6, .2, 0x8a8278, i * 3.2 + 1.6, h * .8, z)));
  ru.add(K.box(.3, 18, .3, 0x6a3a22, 14, 9, 3)); for (let y = 2; y < 18; y += 2.4) ru.add(K.box(2.2, .12, .12, 0x6a3a22, 14, y, 3));
  const sf = K.snowfall ? K.snowfall({ count: 900, w: 20, h: 10, d: 20 }) : null; if (sf) scene.add(sf);
  const cam = K.camera(40); return { scene, camera: cam, cine: { bloom: .35, threshold: 1.3, flare: .1, star: 0, rays: 0, aperture: .18, grade: { shadows: [.0, .02, .05], highlights: [.02, .02, .0] } }, update(t, k) {
    if (sf && sf.update) sf.update(t); RIG.move(cam, k, [2.4, 1.3, 3.6], [1.2, .85, 2.0], [0, .35, 0], [0, .3, 0]); RIG.handheld(cam, t, .012, 8); } }; } }); }

// 8. Ha ha, tapi baru — Dizzo ketawa sambil jatuh
{ const st = at(1.55); K.shot({ dur: 1.55, leftLabel: 'KEDALAMAN', value: '14 KM', status: 'HAHAHA', statusColor: GOLD, caption: 'Ha ha, tapi baru…', setup() {
  const scene = tunnelScene('rock', { r: 2.9 }), cam = K.camera(60), f = faller(); scene.add(f);
  return { scene, camera: cam, cine: { bloom: .4, threshold: 1.2, flare: .15, star: 0, rays: 0, aperture: .15 }, update(t, k) { scene.tu.scroll(t * 50); scene.tu.streaks(t, 50, .7);
    f.position.set(0, 0, 0); f.rotation.set(.15, -.4, .1 + Math.sin(t * 3) * .05); fallPose(f.d, t, .5, 0); laugh(f.d, t, 1); D.talk(f.d, st + t); f.d.parts.eyes.forEach(e => e.scale.y = .25);
    RIG.move(cam, k, [1.95, .5, 1.95], [1.8, .45, 1.8], [0, .25, 0]); RIG.handheld(cam, t, .02, 9); } }; } }); }

// 9. kosong perpuluhan 2% je — keratan Bumi: garisan kecil 0.2% di bahagian atas, kamera tarik keluar tunjuk betapa kecil
{ const st = at(2.15); K.shot({ dur: 2.15, leftLabel: 'PERJALANAN', value: '0.2%', status: 'BARU SIKIT', statusColor: YELLOW, caption: 'kosong perpuluhan<br>2% je.', setup() {
  const scene = spaceScene({ hl: .2 }), cam = K.camera(30), e = scene.earth; const bm = K.beam(V(0, 1.0, 0), V(0, 1.0 - .2 * 2 / 100 * 6, 0), 0xff4a3a, .006); scene.add(bm);   // 0.2% of 12,742 km (scaled x6 so it is visible)
  const ghost = K.beam(V(0, 1.0, 0), V(0, -1.0, 0), 0xffffff, .0025); ghost.children[0].material.opacity = .25; scene.add(ghost); const t0 = tag(scene, '12 KM', .22, '#ff6a5a'); t0.position.set(.12, .9, .18);
  return { scene, camera: cam, cine: { bloom: .55, threshold: 1.1, flare: .15, star: 0, rays: 0 }, update(t, k) { e.update(t); t0.face(cam); t0.pop(pop(t, .1, .35));
    const q = E.inOut(k); cam.position.set(lerp(.9, 5.6, q), lerp(1.2, 1.6, q), lerp(.9, 5.6, q)); cam.lookAt(0, lerp(.9, .1, q), 0); RIG.handheld(cam, t, .003, 10); } }; } }); }

// 10. Tapi 5 minit kemudian — kamera bawah, Dizzo meluncur dari atas, batuan berubah gelap
{ const st = at(1.80); K.shot({ dur: 1.80, leftLabel: 'MASA', value: t => '5:0' + Math.min(9, Math.floor(t * 4)), status: '441 KM', statusColor: YELLOW, caption: 'Tapi 5 minit kemudian,', setup() {
  const scene = tunnelScene('rock'), cam = K.camera(60), f = faller(); scene.add(f);
  return { scene, camera: cam, cine: { bloom: .45, threshold: 1.2, flare: .2, star: 0, rays: 0 }, update(t, k) { scene.tu.scroll(t * 90); scene.tu.streaks(t, 90);
    f.position.set(0, lerp(4, .4, E.out(k)), 0); f.rotation.set(PI / 2 - .35, 0, t * .4); fallPose(f.d, t, .8, .5);
    cam.position.set(.4, -3, .6); cam.lookAt(0, 1, 0); cam.userData.focus = 3.5; RIG.handheld(cam, t, .04, 11); RIG.impact(cam, t, .1, .05, 3); } }; } }); }

// 11. badan kau dah laju macam roket — pose superman, garis laju tebal, gegar
{ const st = at(1.95); K.shot({ dur: 1.95, leftLabel: 'LAJU', value: t => fmt(lerp(9000, 10600, clamp(t / 1.6))) + ' KM/J', status: 'MACAM ROKET!', statusColor: ORANGE, caption: 'badan kau dah laju<br>macam roket.', setup() {
  const scene = tunnelScene('rock'), cam = K.camera(64), f = faller(); scene.add(f); const trail = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(trail);
  return { scene, camera: cam, cine: { bloom: .7, threshold: 1.0, flare: .3, star: 0, rays: 0 }, update(t, k) { scene.tu.scroll(t * 160); scene.tu.streaks(t, 160, 1.4);
    D.reset(f.d); f.d.position.y = -1; f.rotation.set(PI, 0, Math.sin(t * 20) * .03); const p = f.d.parts; p.armL.rotation.z = -3.0; p.armR.rotation.z = 3.0; p.legL.rotation.x = .05; p.legR.rotation.x = -.05; p.mouth.scale.set(1.2, 3.6, 1.3); D.brows(f.d, -1);
    trail.position.set(0, 2.2, 0); trail.material.opacity = .25 + .12 * Math.sin(t * 30);
    cam.position.set(1.0, -2.6, 1.0); cam.lookAt(0, .1, 0); cam.userData.focus = 2.9; RIG.handheld(cam, t, .05, 12); camShake(cam, t, .012); } }; } }); }

// 12. Ha. Masuk teras Bumi — dinding bertukar mantel berapi, mulut terowong bercahaya di bawah
{ const st = at(1.80); K.shot({ dur: 1.80, leftLabel: 'KEDALAMAN', value: t => fmt(2700 + t * 110) + ' KM', status: 'TERAS BUMI', statusColor: ORANGE, caption: 'Ha. Masuk teras Bumi,', setup() {
  const scene = tunnelScene('mantle'), cam = K.camera(58), f = faller(); scene.add(f);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.4, .8), toneMapped: false })); glow.rotation.x = -PI / 2; scene.add(glow);
  return { scene, camera: cam, cine: { bloom: .8, threshold: 1.0, flare: .35, star: 0, rays: .4, sun: V(0, -30, 0) }, update(t, k) { scene.tu.scroll(t * 70); scene.tu.streaks(t, 70, .9); scene.tu.heat(.7 + k * .6);
    glow.position.y = lerp(-26, -6, k);
    f.position.set(0, 0, 0); f.rotation.set(-PI / 2 + .3, 0, t * .3); fallPose(f.d, t, .6, .7);
    cam.position.set(.1, 2.6, .5); cam.lookAt(0, -3, 0); cam.userData.focus = 2.7; RIG.handheld(cam, t, .025, 13); } }; } }); }

// 13. suhu 5500 darjah — teras luar cecair besi, Dizzo berpeluh, haba berkilau
{ const st = at(2.30); K.shot({ dur: 2.30, leftLabel: 'SUHU', value: t => fmt(lerp(4200, 5500, E.out(clamp(t / 1.6)))) + '°C', status: 'PANAS GILA!', statusColor: RED, caption: 'suhu 5500 darjah,', setup() {
  const scene = tunnelScene('outer', { r: 2.9 }), cam = K.camera(60), f = faller(); scene.add(f); const sw = sweat(f.d); const th = null;
  if (th) { th.scale.setScalar(.28); th.set(40); scene.add(th); }
  return { scene, camera: cam, cine: { bloom: .5, threshold: 1.4, flare: .15, star: 0, rays: 0, aperture: .12, exposure: .8 }, update(t, k) { scene.tu.scroll(t * 60); scene.tu.streaks(t, 60, .6);
    f.position.set(0, 0, 0); f.rotation.set(.1, .3, .05); fallPose(f.d, t, .4, .25); f.d.parts.head.rotation.x = .1; D.brows(f.d, .9); sw(t); f.d.parts.mouth.scale.set(1.3, 2.4, 1.3);
    if (th) { th.position.set(.75, .35, .4); th.rotation.set(0, -.6, Math.sin(t * 2) * .1); }
    RIG.move(cam, k, [1.95, .55, 1.95], [1.8, .5, 1.85], [.1, .25, 0]); RIG.handheld(cam, t, .02, 14); } }; } }); }

// 14. panas macam permukaan matahari — Matahari vs teras Bumi, sama 5,500°C
{ const st = at(1.80); K.shot({ dur: 1.80, leftLabel: 'SUHU', value: '5,500°C', status: 'SAMA PANAS!', statusColor: ORANGE, caption: 'panas macam<br>permukaan matahari.', setup() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a); const st_ = K.starDome ? K.starDome() : null; if (st_) scene.add(st_);
  const sun = K.sunBall(.95); sun.position.set(-.05, 1.05, 0); scene.add(sun);
  const core = K.earth(.95, { klUp: true, cut: true, clouds: false, atmo: true, hl: 0 }); core.position.set(0, 0, 0); scene.add(core);
  scene.add(new THREE.AmbientLight(0x404a60, .6)); const dl = new THREE.DirectionalLight(0xffffff, 2.5); dl.position.set(-2, 3, 4); scene.add(dl);
  const a = tag(scene, 'MATAHARI 5,500°C', .9, '#ffd84a'), b = tag(scene, 'TERAS BUMI 5,500°C', .9, '#ff8a3a');
  const cam = K.camera(34); return { scene, camera: cam, cine: { bloom: .5, threshold: 1.3, flare: .2, star: 0, rays: 0 }, update(t, k) { sun.update(t);
    core.position.set(.15, -1.2, 0); core.rotation.y = -.78 + t * .05; a.position.set(-.05, 2.3, .3); b.position.set(.15, -2.55, .3); a.face(cam); b.face(cam); a.pop(pop(t, .1, .35)); b.pop(pop(t, .35, .35));
    RIG.move(cam, k, [0, -.1, 15.5], [0, -.1, 14.2], [0, -.1, 0]); RIG.handheld(cam, t, .006, 15); } }; } }); }

// 15. Di tengah-tengah Bumi — keratan Bumi, penanda Dizzo sampai pusat, kamera tolak masuk
{ const st = at(2.40); K.shot({ dur: 2.40, leftLabel: 'KEDALAMAN', value: '6,371 KM', status: 'TENGAH BUMI', statusColor: YELLOW, caption: 'Di tengah-tengah Bumi,', setup() {
  const scene = spaceScene({ hl: .2 }), cam = K.camera(32), e = scene.earth; const bm = K.beam(V(0, 1.02, 0), V(0, -1.02, 0), 0xffd84a, .006); scene.add(bm); const m = marker(); scene.add(m);
  const trail = K.beam(V(0, 1.0, 0), V(0, 0, 0), 0xff7a1a, .012); scene.add(trail);
  return { scene, camera: cam, cine: { bloom: .65, threshold: 1.1, flare: .2, star: 0, rays: 0, aperture: .1 }, update(t, k) { e.update(t); const y = lerp(.35, 0, E.out(clamp(t / 1.4))); m.position.set(.02, y, .02); m.halo.quaternion.copy(cam.quaternion); m.halo.scale.setScalar(1 + .3 * Math.sin(t * 8));
    RIG.move(cam, k, [5.8, 1.4, 5.8], [2.6, .4, 2.6], [0, .1, 0], [0, 0, 0]); RIG.handheld(cam, t, .003, 16); } }; } }); }

// 16. laju kau lebih 28,000 km sejam — teras dalam putih membara, Dizzo menjerit, laju maksimum
{ const st = at(2.40); K.shot({ dur: 2.40, leftLabel: 'LAJU', value: t => fmt(lerp(24000, 28400, E.out(clamp(t / 1.6)))) + ' KM/J', status: 'MAKSIMUM!', statusColor: RED, caption: 'laju kau lebih<br>28,000 km sejam.', setup() {
  const scene = tunnelScene('inner', { heat: .8 }), cam = K.camera(66), f = faller(); scene.add(f);
  return { scene, camera: cam, cine: { bloom: .45, threshold: 1.6, flare: .15, star: 0, rays: 0, exposure: .75 }, update(t, k) { scene.tu.scroll(t * 220); scene.tu.streaks(t, 220, 1.6);
    f.position.set(0, 0, 0); f.rotation.set(-PI / 2 + .2, 0, t * 1.2); fallPose(f.d, t * 1.6, 1, 1);
    cam.position.set(.3, 2.8, .9); cam.lookAt(0, 0, 0); cam.userData.focus = 2.9; RIG.handheld(cam, t, .06, 17); camShake(cam, t, .02); } }; } }); }

// 17. 38 minit lepas tu, kau terkeluar — terowong tanah lagi, cahaya di hujung atas, Dizzo naik perlahan
{ const st = at(2.35); K.shot({ dur: 2.35, leftLabel: 'MASA', value: t => t < 1.1 ? '38:00' : '38:0' + Math.min(9, Math.floor((t - 1.1) * 5)), status: 'HAMPIR SAMPAI', statusColor: GREEN, caption: '38 minit lepas tu,<br>kau terkeluar', setup() {
  const scene = tunnelScene('soil'), cam = K.camera(54), f = faller(); scene.add(f);
  const sky = new THREE.Mesh(new THREE.CircleGeometry(1.7, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.8, 2.2), toneMapped: false })); sky.rotation.x = PI / 2; scene.add(sky); scene.key.color.setHex(0xe8fff0);
  return { scene, camera: cam, cine: { bloom: .8, threshold: 1.0, flare: .4, star: 0, rays: .5, sun: V(0, 40, 0) }, update(t, k) { const sp = lerp(30, 4, E.out(k)); scene.tu.scroll(t * sp * .9); scene.tu.streaks(t, sp, lerp(.8, .1, k));
    sky.position.y = lerp(24, 6, E.inOut(k)); f.position.set(0, 0, 0); f.rotation.set(0, t * .3, .1); fallPose(f.d, t, lerp(.6, .2, k), .2); f.d.parts.head.rotation.x = -.5; armsUp(f.d, .8, t, .1);
    cam.position.set(.4, -2.6, 1.1); cam.lookAt(0, 1.2, 0); cam.userData.focus = 2.8; RIG.handheld(cam, t, .02, 18); } }; } }); }

// 18. dalam hutan Ecuador — Dizzo meletup keluar dari lubang di hutan Amazon, tukan terkejut, kabus
{ const st = at(2.19); K.shot({ dur: 2.19, leftLabel: 'LOKASI', value: 'ECUADOR', status: 'SAMPAI!', statusColor: GREEN, caption: 'dalam hutan Ecuador.', setup() {
  const scene = amazon(), cam = bigCam(46), g = K.dizzoHD(); scene.add(g); g.noPlant = true; const dust = K.dustCloud(1.2, 5, 0x7a5a3a); dust.position.set(0, 0, 0); scene.add(dust);
  const sun = K.hdrSun(scene, V(-600, 900, -1000), { r: 14 });
  return { scene, camera: cam, cine: { sun: sun.position, flare: .35, star: .4, rays: .55, bloom: .55, threshold: 1.1, aperture: .1, grade: { shadows: [-.01, .03, .02], highlights: [.03, .02, -.01] } }, update(t, k) {
    const u = clamp(t / 1.3), y = -1.8 + 4.2 * (1 - (1 - u) * (1 - u)); D.reset(g); g.position.set(0, y, 0); g.rotation.y = .3 + t * 2.4 * (1 - u); armsUp(g, 1, t, .4); g.parts.mouth.scale.set(1.2, 3.2, 1.2); D.brows(g, -.9); g.parts.legL.rotation.x = -.4; g.parts.kneeL.rotation.x = .8;
    dust.update(t, clamp(t / .8), 1 - clamp((t - 1.2) / 1)); scene.toucan.rotation.y = .7 + Math.sin(t * 6) * .3 * clamp(t * 2); scene.toucan.position.y = 2.55 + Math.max(0, Math.sin(t * 10)) * .05;
    RIG.move(cam, k, [2.8, .55, 6.8], [2.2, .9, 5.9], [0, 2.1, 0], [0, 2.4, 0], E.out); RIG.handheld(cam, t, .035, 19); RIG.impact(cam, t, .15, .08, 4); } }; } }); }

// 19. Tapi masalahnya, kau berhenti di situ sekejap je — Dizzo terapung kaku di puncak, masa seakan berhenti, tukan merenung
{ const st = at(2.81); K.shot({ dur: 2.81, leftLabel: 'LAJU', value: '0 KM/J', status: 'BERHENTI…', statusColor: YELLOW, caption: lines(st, [[0, 'Tapi masalahnya,'], [39.6, 'kau berhenti di situ<br>sekejap je.']]), setup() {
  const scene = amazon(), cam = bigCam(38), g = K.dizzoHD(); scene.add(g); g.noPlant = true; const sun = K.hdrSun(scene, V(-600, 900, -1000), { r: 14 });
  return { scene, camera: cam, cine: { sun: sun.position, flare: .3, star: .35, rays: .5, bloom: .5, threshold: 1.1, aperture: .2 }, update(t, k) {
    D.reset(g); g.position.set(0, 2.4 + Math.sin(t * 1.2) * .03, 0); g.rotation.y = .4; D.idle(g, t, 0); armsUp(g, .35, t, 0); g.parts.legL.rotation.x = -.2; g.parts.kneeL.rotation.x = .4; D.talk(g, st + t); D.brows(g, t < 1.2 ? -.5 : .6); g.parts.head.rotation.y = t < 1.2 ? -.5 + t * .4 : .3; g.parts.head.rotation.x = .25;
    scene.toucan.rotation.y = 1.1; RIG.orbit(cam, k, [0, 3.2, 0], .1, .55, 4.6, 4.0, 2.9, 3.2, [0, 3.35, 0]); RIG.handheld(cam, t, .012, 20); } }; } }); }

// 20. Lepas tu kau jatuh balik ke KL — jatuh balik ke dalam lubang, kamera atas lubang
{ const st = at(2.15); K.shot({ dur: 2.15, leftLabel: 'ARAH', value: 'BALIK KL', status: 'JATUH LAGI!', statusColor: RED, caption: 'Lepas tu, kau jatuh<br>balik ke KL.', setup() {
  const scene = amazon(), cam = bigCam(50), f = faller(); scene.add(f);
  return { scene, camera: cam, cine: { flare: .2, star: 0, rays: .3, bloom: .5, threshold: 1.1, aperture: .15 }, update(t, k) {
    const d = 3.0 - t * t * 2.3; f.position.set(0, d + 1.0, 0); f.rotation.set(.2, t, .1); fallPose(f.d, t, 1, 1); f.d.parts.head.rotation.x = -.6;
    cam.position.set(.6, 5.4 + k * .4, 2.2); cam.lookAt(0, -1, 0); cam.userData.focus = 5; RIG.handheld(cam, t, .025, 21); } }; } }); }

// 21. Ulang alik selama-lamanya — keratan Bumi, penanda berulang-alik KL ⇄ Ecuador dengan jejak, kaunter
{ const st = at(2.35); K.shot({ dur: 2.35, leftLabel: 'ULANG-ALIK', value: t => '×' + (1 + Math.floor(t * 3.2)), status: 'SELAMA-LAMANYA', statusColor: ORANGE, caption: 'Ulang-alik…<br>selama-lamanya.', setup() {
  const scene = spaceScene({ hl: .6 }), cam = K.camera(30), e = scene.earth; const bm = K.beam(V(0, 1.02, 0), V(0, -1.02, 0), 0xffd84a, .006); scene.add(bm);
  const ms = [0, 1, 2, 3, 4].map(i => { const m = marker(i ? 0xff9a4a : 0xff7a1a); m.scale.setScalar(i ? .7 - i * .1 : 1); m.children[0].material = m.children[0].material.clone(); m.children[0].material.transparent = true; m.children[0].material.opacity = i ? .5 - i * .08 : 1; if (i) m.halo.visible = false; scene.add(m); return m; });
  return { scene, camera: cam, cine: { bloom: .7, threshold: 1.05, flare: .2, star: 0, rays: 0 }, update(t, k) { e.update(t); ms.forEach((m, i) => { const ph = (t - i * .035) * 5.0; m.position.set(.02, Math.cos(ph), .02); m.halo.quaternion.copy(cam.quaternion); });
    RIG.orbit(cam, k, [0, 0, 0], .55, 1.05, 8.6, 8.0, 1.2, 1.6, [0, 0, 0]); RIG.handheld(cam, t, .003, 22); } }; } }); }

// 22. Hei, kalau lubang ini wujud, kau berani terjun tak? — Dizzo di tepi lubang KLCC, tunjuk ke lubang, tanya penonton
{ const st = at(2.80); K.shot({ dur: 2.80, leftLabel: 'KAU BERANI?', value: t => t < 2.0 ? '?' : 'YA / TAK', status: 'KOMEN', statusColor: ORANGE, caption: lines(st, [[0, 'Hei, kalau lubang ini wujud,'], [47.4, 'kau berani terjun tak?']]), setup() {
  const scene = klSite('golden'), cam = bigCam(40), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, cine: { sun: scene.sun.position, flare: .35, star: .5, rays: .35, threshold: 1.1, aperture: .22 }, update(t, k) {
    D.reset(g); g.position.set(-1.6, 0, SZ + HR + 1.35); g.rotation.y = .35; D.idle(g, t, .05); D.talk(g, st + t); D.brows(g, t < 2.0 ? .5 : -.4);
    if (t < 1.7) pointAt(g, 'R', V(0, -1, SZ), smooth(ramp(t, .2, .4))); else pointAtViewer(g, smooth(ramp(t, 1.8, .35)));
    g.parts.head.rotation.y = t < 1.4 ? .5 : 0; g.parts.head.rotation.x = t < 1.4 ? .3 : 0;
    RIG.move(cam, k, [1.4, 1.6, SZ + 10.8], [.6, 1.5, SZ + 9.6], [-.9, 1.3, SZ + 3], [-1.2, 1.35, SZ + 3.6]); RIG.handheld(cam, t, .015, 23); } }; } }); }

// 23. Komen kat bawah. Follow Dizzo untuk What If seterusnya. — blue hour KLCC, mahkota menara bercahaya, lampu tapak, Dizzo melambai; kren naik
{ const st = at(3.55); K.shot({ dur: 3.55, hud: false, caption: lines(st, [[0, 'Komen kat bawah.'], [49.6, 'Follow Dizzo untuk<br>What If seterusnya.']]), setup() {
  const scene = klSite('blue'), cam = bigCam(44), g = K.dizzoHD(); scene.add(g); const fill = new THREE.PointLight(0xffd8b0, 14, 9, 1.6); fill.position.set(1.6, 2.2, SZ + 8.2); scene.add(fill); const ff = K.fireflies ? K.fireflies({ count: 50, w: 14, h: 2.5, d: 8, center: [0, 0, SZ + 6] }) : null; if (ff) scene.add(ff);
  return { scene, camera: cam, cine: { bloom: .35, threshold: 1.5, flare: .25, star: .2, rays: 0, aperture: .08 }, update(t, k) { ff && ff.update && ff.update(t);
    D.reset(g); g.position.set(.4, 0, SZ + 5.4); g.rotation.y = .1; D.idle(g, t, .05); D.wave(g, t, ramp(t, .25, .4) * (1 - ramp(t, 3.2, .3))); D.talk(g, st + t); D.brows(g, -.3);
    const q = E.inOut(k); cam.position.set(lerp(1.4, .7, q), lerp(1.0, 1.35, q), lerp(SZ + 9.4, SZ + 8.7, q)); cam.lookAt(lerp(.2, 0, q), lerp(6.5, 9.6, q), SZ - 34); cam.userData.focus = 3.4; RIG.handheld(cam, t, .008, 24); } }; } }); }

// 24. Eh, aku jatuh lagi ke ni? — Dizzo terpacul keluar dari lubang KL (balik dari Ecuador), terkejut, mula jatuh semula (gelung ke shot 1)
{ const st = at(2.40); K.shot({ dur: 2.40, hud: false, caption: lines(st, [[0, 'Eh…'], [52.5, 'Eh, aku jatuh lagi<br>ke ni?']]), setup() {
  const scene = klSite('golden'), cam = bigCam(44), g = K.dizzoHD(); scene.add(g); g.noPlant = true;
  return { scene, camera: cam, cine: { sun: scene.sun.position, flare: .35, star: .5, rays: .35, threshold: 1.1, aperture: .12 }, update(t, k) {
    const u = clamp(t / 1.1), y = t < 1.1 ? -2.4 + 5.0 * (1 - (1 - u) * (1 - u)) : 2.6 - (t - 1.1) * (t - 1.1) * 3.2; D.reset(g); g.position.set(0, y, SZ); g.rotation.y = .2 + Math.sin(t * 1.5) * .4; armsUp(g, .8, t, .3); D.talk(g, st + t); D.brows(g, -.7); g.parts.head.rotation.x = t > 1.3 ? .5 : -.2; g.parts.legL.rotation.x = -.3; g.parts.kneeL.rotation.x = .7;
    RIG.move(cam, k, [1.6, 1.0, SZ + 8.0], [1.2, 1.6, SZ + 7.0], [0, 2.4, SZ], [0, 1.6, SZ]); RIG.handheld(cam, t, .03, 25); } }; } }); }
