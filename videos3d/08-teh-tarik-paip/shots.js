/* What If: Paip rumah keluar teh tarik — 9:16, HD Dizzo, 21 shots cut on the voice pauses; no-scroll structure (what comes out of the bathroom tap on day 7). Max quality: env light, IK hands, measured layouts (no clipping, feet on the floor). */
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
const PEOPLE = [{ shirt: 0x3f6fd0, skin: SKIN.malay }, { hijab: 0xc96a7a, shirt: 0x2fa3b0, skin: SKIN.tan }, { shirt: 0xc23b3b, skin: SKIN.chinese }, { shirt: 0xe0b23a, skin: SKIN.indian }, { shirt: 0x5f6b7a, skin: SKIN.chinese }, { hijab: 0x2f4f7a, shirt: 0xd9668f, skin: SKIN.malay }, { shirt: 0x7a4fc2, skin: SKIN.malay }];

// ---------- ep8 helpers ----------
const TEA = K.TEA;
/** two-bone IK with a natural elbow: put the hand of arm `side` on world point T (elbow swings out, down and back) */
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
const head = g => { g.updateMatrixWorld(true); return g.parts.head.localToWorld(V(0, .24, 0)); };
/** point in head space (skull centre origin; x toward the arm side for side L = -x) → world */
const headPt = (g, x, y, z) => { g.updateMatrixWorld(true); return g.parts.head.localToWorld(V(x, .24 + y, z)); };
/** flat floor decal (rug, mat): a plane just above the floor so feet (min y .002) never sink */
function rug(sc, w, d, color, x, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(color, { roughness: .95 })); m.rotation.x = -PI / 2; m.position.set(x, .0015, z); m.receiveShadow = true; sc.add(m); return m; }
function tears(g) { const ds = [-1, 1].map(m => [0, 1, 2].map(i => { const d = K.mesh(new THREE.SphereGeometry(.016, 14, 10), K.mat(0x8fd0ff, { roughness: .02, transparent: true, opacity: .9 })); d.scale.y = 1.4; g.parts.head.add(d); d.m = m; d.i = i; return d; })).flat();
  return t => ds.forEach(d => { const u = (t * 1.4 + d.i / 3) % 1; d.position.set(.085 * d.m + .02 * d.m * u, .19 - u * .26, .205 - u * .02); d.material.opacity = .9 * (1 - u); }); }
function towel(g, c = 0xe8504a) { const tw = K.mesh(new THREE.TorusGeometry(.1, .035, 14, 40), K.mat(c, { roughness: .9 }), 0, .63, .0); tw.rotation.x = PI / 2; tw.scale.set(1.25, 1.05, 1); g.parts.torso.add(tw); return tw; }
const tileTex = (a, b, n = 8, grout = '#c8d0d4') => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 7 === 0 ? b : a; x.fillRect(i * s, j * s, s, s); } x.strokeStyle = grout; x.lineWidth = 4; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(512, i * s); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
function plane(w, h, m, x, y, z, rx = 0, ry = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; return p; }
function holdIn(g, obj, side = 'R') { return grip(g, obj, side, [0, -.4, .03]); }


// ---------- ground contact: every standing character is planted on the real surface under its feet ----------
const _rc = new THREE.Raycaster(), _dn = new THREE.Vector3(0, -1, 0); _rc.camera = new THREE.PerspectiveCamera();
const isChar = o => { for (let a = o; a; a = a.parent) if (a.parts) return true; return false; };
/** top of the solid surface under (x, z), sampled over a small footprint (max), from knee height down */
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
/** raise every character in the scene onto the surface under it (call after its pose for the frame) */
function plantAll(scene) { scene.children.forEach(o => { if (o.parts && !o.noPlant) o.position.y += floorAt(scene, o.position.x, o.position.z); }); }
const plantProp = (scene, o, r = .08) => { o.position.y = floorAt(scene, o.position.x, o.position.z, r); return o; };
{ const SHOT = K.shot; K.shot = def => SHOT(Object.assign({}, def, { setup() { const r = def.setup(); const u = r.update; r.update = (t, k) => { u(t, k); plantAll(r.scene); }; return r; } })); }

// ---------- sets ----------
/** Bathroom: tiled walls (back z -2.05, left x -1.6, right x 1.9), basin at (0,0,-1.7), mirror, shower at x 1.2, window right. */
function bathroom({ night = false } = {}) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(night ? 0x0d1224 : 0xdfe8ec);
  K.lights(sc, night ? { sun: 0x8fa8ff, sunI: .6, sky: 0x4a5a90, ground: 0x1a2030, hemiI: .45, pos: [5, 4, 2], range: 5 } : { sun: 0xfff0d8, sunI: 1.5, sky: 0xf2f6ff, ground: 0xb0a090, hemiI: .9, pos: [6, 5, 1], range: 5 });
  K.envLight(sc, night ? { top: 0x2a3a6a, bottom: 0x101420, strength: .25 } : { strength: .3 });
  const wt = tileTex('#f4f7f8', '#cfe6ee', 10), ft = tileTex('#8fa4ad', '#7a909a', 16, '#5e7078');
  const wm = t => new THREE.MeshStandardMaterial({ map: t, roughness: .25, metalness: 0 });
  const tb = wt.clone(); tb.repeat.set(3.5, 2.7); tb.needsUpdate = true; const tl = wt.clone(); tl.repeat.set(4, 2.7); tl.needsUpdate = true;
  sc.add(plane(4.1, 2.7, wm(tb), .45, 1.35, -2.05), plane(4, 2.7, wm(tl), -1.6, 1.35, 0, 0, PI / 2), plane(4, 2.7, wm(tl), 2.5, 1.35, 0, 0, -PI / 2));
  const fl = ft.clone(); fl.repeat.set(4.1, 4); fl.needsUpdate = true; sc.add(plane(4.1, 4, wm(fl), .45, 0, 0, -PI / 2));
  sc.add(plane(4.1, 4, new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: .8 }), .45, 2.7, 0, PI / 2));
  sc.add(K.box(4.1, .12, .02, 0x6aa0b8, .45, 1.05, -2.04), K.box(.02, .12, 4, 0x6aa0b8, -1.59, 1.05, 0), K.box(.02, .12, 4, 0x6aa0b8, 2.49, 1.05, 0));   // tile border
  const bs = K.basin(); bs.position.set(0, 0, -1.7); sc.add(bs); sc.basin = bs;
  const mr = new THREE.Mesh(new THREE.PlaneGeometry(.7, .8), new THREE.MeshStandardMaterial({ color: 0xc8d8e0, metalness: 1, roughness: .04 })); mr.position.set(0, 1.62, -2.03); sc.add(mr, K.box(.76, .86, .02, 0xd8c4a0, 0, 1.62, -2.045));
  sc.add(K.box(.6, .03, .12, 0xf4f4f2, 0, 1.17, -1.99));   // shelf under the mirror
  const cup = K.cyl(.035, .03, .1, 0x7fd0ff, .2, 1.235, -1.99, 24, { roughness: .2 }); sc.add(cup);
  const tb2 = K.toothbrush(0xe8333a); tb2.position.set(.21, 1.29, -1.99); tb2.rotation.z = -.2; sc.add(tb2);
  const tp = K.toothpaste(); tp.position.set(-.18, 1.21, -1.99); sc.add(tp);
  const soap = K.box(.08, .03, .045, 0xffd0e0, .17, 1.015, -1.97, { roughness: .3 }); sc.add(soap);
  const sh = K.showerHead(2.64); sh.position.set(1.85, 0, -2.05); sc.add(sh); sc.shower = sh;
  const wh = K.waterHeater(); wh.position.set(2.18, 1.7, -2.0); sc.add(wh);
  const bg = K.baldiGayung(); bg.position.set(2.15, 0, -1.25); sc.add(bg);
  sc.add(K.cyl(.05, .05, .006, 0x7a8288, 1.8, .004, -1.45, 24, { metalness: .7, roughness: .3 }));   // floor drain
  // towel rail on the left wall
  sc.add(K.cyl(.012, .012, .7, 0xdde2e6, -1.55, 1.45, -1.2, 16, { metalness: .9, roughness: .15 })); sc.children[sc.children.length - 1].rotation.x = PI / 2;
  sc.add(K.box(.04, .55, .45, 0x3a8fd0, -1.55, 1.2, -1.2, { roughness: .9 }), K.box(.045, .05, .45, 0xffffff, -1.55, 1.05, -1.2, { roughness: .9 }));
  const pl = K.pottedPlant(.6, 9); pl.position.set(-1.3, 0, -1.85); sc.add(pl);
  // window high on the right wall with sun beam
  sc.add(K.box(.04, .55, .8, night ? 0x2a3a6a : 0xf6f2e0, 2.48, 2.1, -.6, { emissive: night ? 0x3a4a8a : 0xfff4d8, emissiveIntensity: night ? .5 : 1 }), K.box(.06, .62, .87, 0xf4f4f2, 2.49, 2.1, -.6));
  const sun = new THREE.SpotLight(night ? 0x8fa8ff : 0xffe2b0, night ? 6 : 14, 6, .55, .7, 1.2); sun.position.set(2.45, 2.1, -.6); sun.target.position.set(.4, .6, -1.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sc.add(sun, sun.target);
  const lamp = new THREE.PointLight(night ? 0x6a7ab0 : 0xfff2e0, night ? .8 : 2, 6, 1.5); lamp.position.set(0, 2.5, -.6); sc.add(lamp);
  sc.add(K.cyl(.16, .16, .03, 0xffffff, 0, 2.685, -.6, 32, { emissive: 0xffffff, emissiveIntensity: night ? .1 : .8 }));
  return sc;
}
/** Hallway with the bathroom door in the back wall (door at z -2.95, wall at -3.05). */
function hallway({ dawn = false } = {}) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1a1620);
  K.lights(sc, { sun: dawn ? 0xffc890 : 0x8a90c0, sunI: dawn ? .9 : .45, sky: dawn ? 0x8a7aa0 : 0x3a3a60, ground: 0x2a2018, hemiI: dawn ? .55 : .35, pos: [3, 4, 4], range: 5 });
  K.envLight(sc, { top: 0x6a6a90, bottom: 0x2a2018, strength: .2 });
  const wall = new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: .8 }), wood = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: .55 });
  sc.add(plane(5, 2.8, wall, 0, 1.4, -3.05), plane(6, 2.8, wall, -1.6, 1.4, 0, 0, PI / 2), plane(6, 2.8, wall, 1.9, 1.4, 0, 0, -PI / 2), plane(5, 6, wood, 0, 0, 0, -PI / 2), plane(5, 6, new THREE.MeshStandardMaterial({ color: 0xece6da }), 0, 2.8, 0, PI / 2));
  sc.add(K.box(5, .1, .02, 0x6a4a2f, 0, .05, -3.04), K.box(.02, .1, 6, 0x6a4a2f, -1.59, .05, 0), K.box(.02, .1, 6, 0x6a4a2f, 1.89, .05, 0));
  const d = K.bathDoor(); d.position.set(0, 0, -2.95); sc.add(d); sc.door = d;
  rug(sc, 1, 3, 0x8a2f3a, 0, -1.2);
  [[-1.58, 1.6, -1.6, 0xd8a050], [-1.58, 1.65, -.6, 0x5a8ab0], [1.88, 1.6, -1.8, 0x7aa05a]].forEach(([x, y, z, c], i) => { const f = K.box(.03, .4, .5, 0x3a2a1e, x, y, z); const pc = K.box(.035, .32, .42, c, x + (x < 0 ? .01 : -.01), y, z, { roughness: .6 }); sc.add(f, pc); });
  sc.add(K.box(.35, .75, .8, 0x6a4a2f, 1.7, .375, -1.0)); const pp = K.pottedPlant(.6, 3, 0xe8336a); pp.position.set(1.7, .75, -1.0); sc.add(pp);
  const cl = K.wallClock(7, 0, .2); cl.position.set(-1.0, 2.2, -3.04); sc.add(cl);
  const lp = new THREE.PointLight(dawn ? 0xffd8a0 : 0xffc880, dawn ? 1.2 : .7, 5, 1.6); lp.position.set(0, 2.6, -1); sc.add(lp);
  return sc;
}
/** Kitchen: sink counter on the back wall (z -4), window, fridge, island. sc.sink (K.sink at x 0). */
function kitchen8() {
  const sc = K.indoor({ wall: 0xefe4cc, floor: 0xa8784c }); K.envLight(sc, { strength: .25 });
  sc.traverse(o => { if (o.isHemisphereLight) o.intensity = 1.0; });
  const sk = K.sink(); sk.position.set(0, 0, -3.6); sc.add(sk); sc.sink = sk;
  sc.add(K.box(2.4, .9, .6, 0x8a5a36, 2.0, .45, -3.6), K.box(2.44, .04, .64, 0xe8e4dc, 2.0, .92, -3.6, { roughness: .3 }), K.box(1.6, .9, .6, 0x8a5a36, -1.6, .45, -3.6), K.box(1.64, .04, .64, 0xe8e4dc, -1.6, .92, -3.6, { roughness: .3 }));
  const fr = K.fridge(); fr.position.set(-3.0, 0, -3.45); sc.add(fr);
  sc.add(K.box(3.7, .7, .35, 0x8a5a36, -.55, 2.55, -3.72));
  const st = K.potStove(); st.position.set(2.2, .94, -3.6); sc.add(st);
  const rc = K.riceCooker(.9); rc.position.set(-1.5, .94, -3.6); sc.add(rc);
  const kt = K.cyl(.1, .12, .22, 0xc9ced4, 1.4, 1.05, -3.6, 20, { metalness: .6, roughness: .3 }); sc.add(kt);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) sc.add(K.box(.28, .28, .01, (i + j) % 2 ? 0xffffff : 0xdfeef2, -2.25 + i * .3, 1.12 + j * .3, -3.89));
  const clk = K.wallClock(7, 30, .25); clk.position.set(-.9, 2.0, -3.88); sc.add(clk);
  return sc;
}
/** Terrace-house street (taman): two rows of houses, road along x at z 2.2, poles, cars, KL skyline. */
function taman({ dusk = false, night = false, cars = true } = {}) {
  const sc = K.outdoor({ skyTop: night ? '#141d38' : '#6fb2ea', skyBottom: night ? '#c98a6a' : '#ffe6c0', fog: night ? 0x3a4560 : 0xf0e2c8, fogNear: 40, fogFar: 220, grass: 0x6dae4a });
  if (night) K.blueHour(sc);
  K.envLight(sc, night ? { top: 0x2a3a6a, bottom: 0x302830, strength: .2 } : { top: 0xbcd8ff, bottom: 0x6a8a4a, strength: .25 });
  { const fl = (w, d, c, z, y, r = .9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), K.mat(c, { roughness: r })); m.rotation.x = -PI / 2; m.position.set(0, y, z); m.receiveShadow = true; sc.add(m); return m; };
    fl(220, 5, 0x3d4046, 2.2, .0012, .8); fl(220, 2, 0xc9c2b4, -1.3, .0014); fl(220, 2, 0xc9c2b4, 5.7, .0014);
    for (let i = -27; i <= 27; i++) { const d = fl(1.6, .16, 0xf2ead6, 2.2, .0016); d.position.x = i * 4 + 2; }
    [-.3, 4.7].forEach(z => { const g = fl(220, .12, 0x6a6a66, z, .0015); }); }   // flat taman road: asphalt, concrete verges, dashes, drain lines
  const cols = [[0xe9dcc0, 0x3f6f8f], [0xf2e6d0, 0xb5523b], [0xdfe8e0, 0x2f8f5a], [0xf0e0c8, 0x7a4fc2], [0xe6e0d2, 0x3a3a48]];
  sc.houses = [];
  for (let i = -6; i <= 6; i++) { const [w, r] = cols[(i + 6) % 5]; const h = K.house(i * 7, -6, { wall: w, roof: r }); if (night) K.litWindows(h); sc.add(h); sc.houses.push(h);
    const h2 = K.house(i * 7, 11, { wall: cols[(i + 8) % 5][0], roof: cols[(i + 8) % 5][1], rot: PI }); if (night) K.litWindows(h2); sc.add(h2);
    [-1, 1].forEach(m => sc.add(K.box(2.2, .9, .1, 0xdad2c0, i * 7 + m * 2.1, .45, -2.6), K.box(.2, 1.1, .2, 0xc8bea8, i * 7 + m * 1.0, .55, -2.6)));   // front wall with a gate opening
  }
  for (let i = -6; i <= 6; i++) sc.add(K.tree(i * 7 + 3.5, -1.9, .7, i + 20));
  const poles = [-10.5, -3.5, 3.5, 10.5].map(x => { const p = K.powerPole(7.4); p.position.set(x, 0, -.2); p.rotation.y = PI / 2; sc.add(p); return p; });
  for (let i = 0; i < poles.length - 1; i++) [-.55, 0, .55].forEach(o => sc.add(K.wire(V(poles[i].position.x, poles[i].top, -.2 - o), V(poles[i + 1].position.x, poles[i + 1].top, -.2 - o), .45)));
  if (cars) [[-4.4, 0xd9d9d9], [9.6, 0xb5523b], [-11.6, 0x2f6fd0]].forEach(([x, c]) => { const car = K.car(c); car.position.set(x, 0, -1.4); car.rotation.y = PI / 2; car.scale.setScalar(.85); sc.add(car); });
  const tw = K.twinTowers(1.1); tw.position.set(-6, 0, -130); sc.add(tw); const kt = K.klTower(.9); kt.position.set(30, 0, -140); sc.add(kt);
  if (night) tw.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xbcd4ff); o.material.emissiveIntensity = .3; } });
  sc.add(K.skyline({ count: 60, w: 260, d: 40, z: -170, hMin: 10, hMax: 34, seed: 3 }));
  if (!night) [[-30, 30, -95, 1.6], [12, 26, -100, 1.3], [40, 34, -110, 1.8]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 2); c.position.set(x, y, z); sc.add(c); });
  return sc;
}
/** Bedroom (from ep7) with a real window opening; bed at (-.9, 0, -2.75). */
function bedroom() {
  const sc = K.indoor({ wall: 0xd8e4ec, floor: 0x9a6a42, window: false }); K.envLight(sc, { strength: .25 });
  sc.children.filter(o => o.isMesh && Math.abs(o.position.z + 4) < .01).forEach(o => sc.remove(o));
  const W = 0xd8e4ec; sc.add(K.box(16.5, 6, .2, W, -6.75, 3, -4), K.box(11.3, 6, .2, W, 9.35, 3, -4), K.box(2.2, 1.4, .2, W, 2.6, .7, -4), K.box(2.2, 2.9, .2, W, 2.6, 4.55, -4));
  const win = new THREE.Group(); win.position.set(2.6, 2.25, -3.92); sc.add(win);
  const fr = 0xf3ead8; win.add(K.box(2.3, .1, .14, fr, 0, .87, 0), K.box(2.3, .1, .14, fr, 0, -.87, 0), K.box(.1, 1.84, .14, fr, -1.12, 0, 0), K.box(.1, 1.84, .14, fr, 1.12, 0, 0), K.box(.06, 1.7, .1, fr, 0, 0, 0));
  const sky = K.mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: 0xbfe2f7 })); sky.position.set(2.6, 4, -16); sc.add(sky);
  [[-1, -9, 0xe9dcc0], [6, -10, 0xf2e6d0]].forEach(([x, z, c]) => sc.add(K.box(6, 6, 4, c, x, 1, z)));
  [[-1.55, 0xe07a8a], [1.55, 0xe07a8a]].forEach(([x, c]) => sc.add(K.box(.5, 2.4, .08, c, 2.6 + x, 2.3, -3.8)));
  const bd = K.bed(0x3f6fd0); bd.position.set(-.9, 0, -2.75); sc.add(bd);
  sc.add(K.box(.5, .55, .45, 0x8a5a36, .3, .275, -3.6), K.cyl(.14, .2, .2, 0xffe6b0, .3, .65, -3.6, 16, { emissive: 0xffd890, emissiveIntensity: .5 }));
  sc.add(K.box(1.3, 2.4, .6, 0xa87a4f, -3.4, 1.2, -3.6));
  const poster = K.fitSign('DIZZO', .8, 1.1, { bg: '#ff7a1a', color: '#ffffff' }); poster.position.set(-1.9, 2.3, -3.88); sc.add(poster);
  rug(sc, 2.6, 1.6, 0xc9a07a, .2, -.9);
  const sun = new THREE.SpotLight(0xffe0b0, 30, 9, .5, .7, 1.2); sun.position.set(2.6, 2.6, -5); sun.target.position.set(.2, 0, -.5); sc.add(sun, sun.target);
  return sc;
}

// ---------- shots ----------
// 1. Kau buka paip nak gosok gigi… — bilik air pagi, Dizzo mengantuk, berus gigi di tangan kiri, tangan kanan buka paip
{ const st = at(2.3); K.shot({ dur: 2.3, leftLabel: 'JAM', value: '7:00 AM', status: 'NGANTUK', statusColor: YELLOW, caption: 'Kau buka paip nak gosok gigi…', setup() {
  const scene = bathroom(), cam = K.camera(48), g = K.dizzoHD(); scene.add(g);
  const tb = K.toothbrush(); tb.rotation.x = PI; holdIn(g, tb, 'L');
  const bs = scene.basin;
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.3, 1.72, -1.5], [2.2, 1.68, -1.68], [-.05, 1.3, -1.4]);
    D.reset(g); g.position.set(-.05, 0, -1.18); g.rotation.y = PI; const p = g.parts; D.idle(g, t, 0);
    const lean = smooth(ramp(t, .7, .6)) * .38; p.torso.rotation.x = lean; p.head.rotation.x = .05; p.eyes.forEach(e => e.scale.y = .32);
    p.mouth.scale.set(1, 1 + 1.4 * Math.max(0, Math.sin(clamp((t - .05) / .7) * PI)), 1);
    p.armL.rotation.x = -.35; p.armL.rotation.z = -.12; p.elbowL.rotation.x = -1.35;
    const turn = smooth(ramp(t, 1.65, .4)); bs.lever.rotation.y = -.9 * turn;
    bs.updateMatrixWorld(true); const tip = bs.lever.localToWorld(V(0, .015, .1));
    const rr = smooth(ramp(t, .8, .7)); if (rr > 0) { const hp = handPos(g, 'R'); reach(g, 'R', hp.lerp(tip.add(V(0, .03, 0)), rr)); }
  } }; } }); }

// 2. yang keluar, teh tarik! — paip keluar teh tarik, Dizzo terkejut
{ const st = at(2.7); K.shot({ dur: 2.7, leftLabel: 'PAIP', value: t => st + t > 3.06 ? 'TEH TARIK' : '?', status: 'HAH?!', statusColor: RED, caption: 'yang keluar, teh tarik!', setup() {
  const scene = bathroom(), cam = K.camera(50), g = K.dizzoHD(); scene.add(g);
  const tb = K.toothbrush(); tb.rotation.x = PI; holdIn(g, tb, 'L');
  const bs = scene.basin, sm = K.liquidStream(), fm = K.foam(.25), spl = K.splash(), stm = K.steam(7); scene.add(sm, fm, spl, stm); stm.scale.setScalar(2.2);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.0, 1.6, -1.82], [1.9, 1.58, -1.8], [-.1, 1.4, -1.45]);
    const on = smooth(ramp(t, .55, .15)), fill = smooth(ramp(t, .7, 2.2)) * .55; bs.lever.rotation.y = -.9; bs.fill(fill);
    bs.updateMatrixWorld(true); const a = bs.localToWorld(bs.spout.clone()), y = bs.liquid.getWorldPosition(V(0, 0, 0)).y, b = V(a.x, fill > .01 ? y : .745, a.z);
    sm.set(a, b, on, t); spl.position.copy(b); spl.update(t, on); fm.position.set(0, y, -1.7); fm.scale.set(1, 1, .78); fm.update(t, smooth(ramp(t, 1.0, 1.2)) * .9); stm.position.set(0, y, -1.7); stm.update(t); stm.visible = on > .1;
    D.reset(g); g.position.set(-.05, 0, -1.18); g.rotation.y = PI; const p = g.parts; D.idle(g, t, 0);
    const jolt = smooth(ramp(t, .65, .2)); p.torso.rotation.x = .3 - .38 * jolt; p.head.rotation.x = -.15 * jolt;
    p.armL.rotation.x = -.35 + .2 * jolt; p.armL.rotation.z = -.12 - .45 * jolt; p.elbowL.rotation.x = -1.35 + .6 * jolt; p.armR.rotation.z = .4 * jolt; p.armR.rotation.x = -.3 * jolt; p.elbowR.rotation.x = -.6 * jolt;
    D.brows(g, -1 * jolt); p.eyes.forEach(e => e.scale.setScalar(lerp(1, 1.35, jolt))); p.mouth.scale.set(1.1, 1 + 2.6 * jolt, 1.2);
  } }; } }); }

// 3. Panas, berbuih. — makro buih + wap
{ const st = at(2.0); K.shot({ dur: 2.0, leftLabel: 'SUHU', value: t => Math.round(lerp(60, 85, smooth(t / 1.6))) + '°C', status: 'PANAS, BERBUIH', statusColor: ORANGE, caption: 'Panas, berbuih.', setup() {
  const scene = bathroom(), cam = K.camera(38);
  const bs = scene.basin, sm = K.liquidStream(), fm = K.foam(.26, 320), spl = K.splash(), stm = K.steam(9); scene.add(sm, fm, spl, stm); stm.scale.setScalar(2.6);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.3, -1.05], [.42, 1.22, -1.18], [-.02, .9, -1.72]);
    const fill = .55 + .15 * smooth(t / 2); bs.lever.rotation.y = -.9; bs.fill(fill);
    bs.updateMatrixWorld(true); const a = bs.localToWorld(bs.spout.clone()), y = bs.liquid.getWorldPosition(V(0, 0, 0)).y, b = V(a.x, y, a.z);
    sm.set(a, b, 1, t + 2); spl.position.copy(b); spl.update(t + 2, 1); fm.position.set(0, y, -1.7); fm.scale.set(1, 1, .78); fm.update(t + 2, .95); stm.position.set(0, y, -1.7); stm.update(t + 2);
  } }; } }); }

// 4. Satu Malaysia sama. — taman perumahan, jiran-jiran dengan cawan teh tarik, kamera naik
{ const st = at(1.9); K.shot({ dur: 1.9, leftLabel: 'RUMAH', value: t => Math.round(lerp(1, 9, smooth(t / 1.7))) + ' JUTA', status: 'SATU MALAYSIA', statusColor: ORANGE, caption: 'Satu Malaysia sama.', setup() {
  const scene = taman(), cam = K.camera(46);
  const nb = [[-7, PEOPLE[0]], [0, PEOPLE[1]], [7, PEOPLE[2]], [-14, PEOPLE[3]], [14, PEOPLE[5]]].map(([x, o], i) => { const p = K.personHD(o); p.position.set(x + (i % 2 ? .6 : -.6), 0, -.95); scene.add(p); p.mug = K.tehTarik(1.2); holdIn(p, p.mug, 'R'); return p; });
  const gt = K.liquidStream(TEA, { r: .02 }), pail = K.baldiGayung(0xf2c94c, 0x2f8fd8); pail.position.set(2.2, 0, -2.05); scene.add(gt, pail);
  const tap = K.cyl(.025, .025, 1.0, 0xdde2e6, 2.2, .5, -2.4, 16, { metalness: .8, roughness: .16 }); scene.add(tap, K.box(.05, .05, .24, 0xdde2e6, 2.2, .98, -2.3, { metalness: .8, roughness: .16 }), K.cyl(.02, .018, .05, 0xdde2e6, 2.2, .94, -2.2, 16, { metalness: .8, roughness: .16 }));
  plantProp(scene, pail, .18); const pfm = K.foam(.15, 120); pfm.position.set(2.2, pail.position.y + .271, -2.05); scene.add(pfm);
  return { scene, camera: cam, update(t, k) {
    const e = smooth(ramp(t, .2, 1.7)); cam.position.set(lerp(1.7, 0, e), lerp(1.2, 7.5, e), lerp(.6, 12, e)); cam.lookAt(lerp(2.1, 0, e), lerp(.55, 1.5, e), lerp(-2.1, -4, e));
    gt.set(V(2.2, .915, -2.2), V(2.2, pail.position.y + .28, -2.1), 1, t); pfm.update(t, 1);
    nb.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); holdFront(p, 'R', .9); p.parts.elbowR.rotation.x = -1.4; upright(p.mug); laugh(p, t + i, .5); });
  } }; } }); }

// 5. Dan hari ketujuh nanti, paip bilik air pulak keluar benda lain. — pintu bilik air tertutup, cahaya bocor, "?"
{ const st = at(4.0); K.shot({ dur: 4.0, value: '?', status: 'MISTERI', statusColor: YELLOW, caption: lines(st, [[0, 'Dan hari ketujuh nanti…'], [10.6, 'paip bilik air pulak<br>keluar benda lain.']]), setup() {
  const scene = hallway(), cam = K.camera(42);
  const q = tag(scene, '?', .42, '#ffd84a', '#16161c'); q.position.set(0, 2.42, -2.85);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.45, 1.6], [0, 1.4, .6], [0, 1.25, -3]);
    scene.door.leak(.7 + .3 * Math.sin(t * 9) * Math.sin(t * 3.3)); scene.door.hinge.rotation.y = Math.sin(t * 23) * .006 * ramp(t, 2.2, .3);
    q.face(cam); q.pop(pop(t, 1.2, .3));
  } }; } }); }

// 6. Yang tu, paling tak dijangka. — Dizzo nak pegang tombol pintu, ragu-ragu
{ const st = at(2.85); K.shot({ dur: 2.85, value: '?', status: 'TAK DIJANGKA', statusColor: YELLOW, caption: 'Yang tu, paling tak dijangka.', setup() {
  const scene = hallway(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.35, 1.56, 2.3], [-.25, 1.52, 1.85], [.5, 1.25, -2.6]);
    scene.door.leak(.75 + .25 * Math.sin(t * 7)); 
    D.reset(g); g.position.set(1.02, 0, -2.42); g.rotation.y = -.5; const p = g.parts; D.idle(g, t, 0);
    scene.door.updateMatrixWorld(true); const knob = scene.door.hinge.localToWorld(V(.9, 1.0, .1));
    const r = smooth(ramp(t, .2, .6)) * (1 - smooth(ramp(t, 1.7, .4))) * .92 + smooth(ramp(t, 1.7, .4)) * .4; reach(g, 'L', handPos(g, 'L').lerp(knob, r));
    p.head.rotation.y = .15; D.brows(g, -.8); p.eyes.forEach(e => e.scale.setScalar(1.15)); p.mouth.scale.set(.8, .7, 1); D.talk(g, st + t);
  } }; } }); }

// 7. Hari pertama, semua orang suka. — dapur, paip singki keluar teh tarik ke dalam cawan, keluarga gembira
{ const st = at(2.7); K.shot({ dur: 2.7, value: '1', status: 'SERONOK', statusColor: GREEN, caption: 'Hari pertama, semua orang suka.', setup() {
  const scene = kitchen8(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const mak = K.personHD({ hijab: 0x2f7a6a, shirt: 0xc2587a, pants: 0x3a3048, skin: SKIN.malay, scale: .92 }); scene.add(mak);
  const kid = K.personHD({ shirt: 0xf2c94c, skin: SKIN.malay, scale: .62 }); scene.add(kid);
  const jug = K.tehTarik(1.6); jug.position.set(0, .926, -3.63); scene.add(jug);
  const sm = K.liquidStream(TEA, { r: .012 }); scene.add(sm);
  const mg = K.tehTarik(1.2), mm = K.tehTarik(1.2), km = K.tehTarik(1.0); holdIn(g, mg, 'R'); holdIn(mak, mm, 'R'); holdIn(kid, km, 'L');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.8, 2.1], [.15, 1.75, 1.7], [0, 1.2, -3.0]);
    scene.sink.updateMatrixWorld(true); sm.set(scene.sink.localToWorld(V(0, 1.245, -.03)), V(0, .926 + .163 * 1.6, -3.63), 1, t); scene.sink.knob.rotation.y = .6;
    D.reset(g); g.position.set(.75, 0, -2.4); g.rotation.y = -.35; D.idle(g, t, 0); const cheers = smooth(ramp(t, .5, .4)); g.parts.armR.rotation.x = -1.5 * cheers - .4; g.parts.armR.rotation.z = .2; g.parts.elbowR.rotation.x = -.5; upright(mg); laugh(g, t, .8); D.talk(g, st + t);
    D.reset(mak); mak.position.set(-.8, 0, -2.5); mak.rotation.y = .4; D.idle(mak, t + 1, 0); holdFront(mak, 'R', .9); mak.parts.elbowR.rotation.x = -1.3; upright(mm); laugh(mak, t + 1, .6);
    D.reset(kid); kid.position.set(-.05, 0, -2.1); kid.rotation.y = .1; D.idle(kid, t + 2, 0); kid.position.y = Math.max(0, Math.sin(t * 7)) * .08; holdFront(kid, 'L', 1); kid.parts.elbowL.rotation.x = -1.4; upright(km); armsUp(kid, 0); kid.parts.armR.rotation.z = 2.75 + Math.sin(t * 9) * .15; laugh(kid, t + 2, 1);
  } }; } }); }

// 8. Mandi pun bau teh tarik. — pancuran teh tarik, Dizzo bertuala
{ const st = at(1.5); K.shot({ dur: 1.5, value: '1', status: 'WANGI TEH', statusColor: ORANGE, caption: 'Mandi pun bau teh tarik.', setup() {
  const scene = bathroom(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g); towel(g);
  const ss = [0, 1, 2, 3, 4, 5].map(() => { const s = K.liquidStream(TEA, { r: .011 }); scene.add(s); return s; });
  const pud = K.teaPuddle(); pud.scale.setScalar(.6); pud.position.set(1.8, 0, -1.45); scene.add(pud);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.55, 1.72, 1.15], [.65, 1.7, .85], [1.7, 1.55, -1.6]);
    D.reset(g); g.position.set(1.8, 0, -1.42); g.rotation.y = -.25; const p = g.parts; D.idle(g, t, 0); p.head.rotation.x = -.35; p.eyes.forEach(e => e.scale.y = .25); laugh(g, t, .7);
    p.armL.rotation.z = -.5; p.armL.rotation.x = -.9; p.elbowL.rotation.x = -1.6; p.armR.rotation.z = .5; p.armR.rotation.x = -.9; p.elbowR.rotation.x = -1.6;
    scene.shower.updateMatrixWorld(true); const h = scene.shower.localToWorld(scene.shower.head.clone()), hc = head(g);
    ss.forEach((s, i) => { const a = (i / 6) * PI * 2, src = h.clone().add(V(Math.cos(a) * .05, 0, Math.sin(a) * .05)); const dir = src.clone().sub(hc).normalize(); s.set(src, hc.clone().addScaledVector(dir, .3), 1, t + i); });
  } }; } }); }

// 9. Mamak sampai tutup kedai. — shutter mamak turun, tukang teh sedih
{ const st = at(1.95); K.shot({ dur: 1.95, value: '1', status: 'MAMAK TUTUP', statusColor: RED, caption: 'Mamak sampai tutup kedai.', setup() {
  const scene = K.outdoor({ skyTop: '#6fb2ea', skyBottom: '#ffe6c0', fog: 0xf0e2c8, fogNear: 30, fogFar: 170, grass: 0x7a776f }), cam = K.camera(44);
  K.envLight(scene, { strength: .22 });
  scene.add(K.road({ z: 6, along: 'x', length: 160, width: 6 }), K.box(80, .16, .35, 0xb8b2a6, 0, .08, 2.25));
  const m = K.mamakShop({ shutter: 0 }); scene.add(m);
  [[-7, 'KEDAI RUNCIT', '#2f6fd0'], [7, 'FARMASI', '#2f8f5a']].forEach(([x, s, bg], i) => { const o = K.shoplot({ w: 7, sign: s, signBg: bg, shutter: 0, seed: 9 + i }); K.stockShop(o, i ? 'farmasi' : 'runcit', i + 3); o.position.set(x, -.12, 0); scene.add(o); });
  const tt = tag(scene, 'TUTUP', 1.1, '#ffffff', '#e8333a');
  const man = K.personHD({ shirt: 0xffffff, pants: 0x2a2a30, skin: SKIN.indian, scale: .94 }); scene.add(man);
  const sign = K.fitSign('TUTUP SELAMANYA', .7, .25, { bg: '#16161c', color: '#ffd84a' }); holdIn(man, sign, 'R');
  const chs = [[-1.8, 3.6], [1.6, 3.65]].map(([x, z]) => { const tb = K.mamakTable(); tb.position.set(x, 0, z); scene.add(tb); plantProp(scene, tb, .5); return tb; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.1, 2.1, 13.2], [.9, 2.2, 12.0], [.3, 2.5, 0]); m.update(t); m.shutter(smooth(ramp(t, .1, 1.5)) * .82);
    tt.position.set(0, 3.6 - smooth(ramp(t, .1, 1.5)) * 1.9, .3); tt.face(cam); tt.pop(pop(t, .2, .2));
    D.reset(man); man.position.set(2.3, 0, 1.6); man.rotation.y = -.3; D.idle(man, t, 0); holdFront(man, 'R', .9); man.parts.elbowR.rotation.x = -1.0; upright(sign, -.3); man.parts.head.rotation.x = .3; D.brows(man, -1); man.parts.mouth.scale.set(1, .5, 1);
  } }; } }); }

// 10. Tapi hari ketiga… — lantai dapur: lopak teh tarik, barisan semut datang
{ const st = at(1.6); K.shot({ dur: 1.6, value: '3', status: 'SEMUT DATANG', statusColor: RED, caption: 'Tapi hari ketiga…', setup() {
  const scene = kitchen8(), cam = K.camera(40);
  const pud = K.teaPuddle(); pud.scale.setScalar(.7); pud.position.set(.2, 0, -2.6); scene.add(pud);
  const mug = K.tehTarik(1.4); mug.rotation.z = PI / 2; mug.position.set(.55, .062, -2.7); scene.add(mug);
  const ants = K.antSwarm([V(-2.2, .001, -3.25), V(-1.4, .001, -3.0), V(-.6, .001, -2.95), V(.0, .001, -2.7)], { count: 220, spread: .05, size: .008, speed: .25 }); scene.add(ants);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.55, .5, -1.45], [-.45, .45, -1.62], [-.05, .04, -2.78]); ants.update(t + 3, clamp(.3 + t * .5));
  } }; } }); }

// 11. semut satu taman serbu rumah. — semut berbaris naik dinding rumah, jiran menyapu
{ const st = at(2.7); K.shot({ dur: 2.7, value: '3', status: 'SEMUT SERBU', statusColor: RED, caption: 'semut satu taman serbu rumah.', setup() {
  const scene = taman({ cars: false }), cam = K.camera(46);
  const sw = [];
  [-7, 0, 7].forEach((x, i) => { const hf = -6 + 2.5 + .085;
    sw.push(K.antSwarm([V(x + 1.9, .003, 4.4), V(x + 1.2, .003, 2.4), V(x + .45, .003, -.6), V(x + .35, .003, -2.6), V(x + 1.15, .003, -3.3)], { count: 360, spread: .26, size: .03, speed: .9, seed: i + 2 }));
    sw.push(K.antSwarm([V(x + 1.15, .02, hf), V(x + 1.3, .9, hf), V(x + 1.6, 1.5, hf), V(x + 1.9, 2.3, hf)], { count: 120, spread: .12, size: .03, speed: .7, seed: i + 7, wall: true })); });
  sw.forEach(s => scene.add(s));
  const nb = K.personHD({ hijab: 0x9a3a7a, shirt: 0x2fa3b0, skin: SKIN.tan }); scene.add(nb); const br = holdIn(nb, K.penyapu(1.05), 'R');
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [3.4, 2.2, 6.6], [3.0, 2.4, 5.8], [.2, 1.0, -1.8]); sw.forEach((s, i) => s.update(t + i));
    D.reset(nb); nb.position.set(1.6, 0, -.1); nb.rotation.y = -.9; D.idle(nb, t, 0); const sweep = Math.sin(t * 9); nb.parts.armR.rotation.x = -.5 + sweep * .35; nb.parts.armR.rotation.z = .2; nb.parts.elbowR.rotation.x = -.6; upright(br, -.9, .6 + sweep * .4); nb.parts.torso.rotation.x = .2; D.brows(nb, 1); nb.parts.mouth.scale.set(1.1, 2, 1);
  } }; } }); }

// 12. Tilam melekit, rambut keras macam penyapu. — abang bangun, rambut tegak, tilam berkesan teh
{ const st = at(3.2); K.shot({ dur: 3.2, value: '3', status: 'MELEKIT!', statusColor: ORANGE, caption: lines(st, [[0, 'Tilam melekit,'], [27.1, 'Tilam melekit,<br>rambut keras macam penyapu.']]), setup() {
  const scene = bedroom(), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  const ab = K.personHD({ shirt: 0x5f6b7a, skin: SKIN.malay, hair: 0x1a120c }); ab.noPlant = true; ab.parts.head.add(K.spikyHair(0x1a120c, 30, 7)); scene.add(ab);
  const bl = K.box(1.5, .26, 1.3, 0x5f8fe0, -.9, .7, -2.2); scene.add(bl);
  [[-.3, .2, .14], [.3, -.3, .1], [.1, .5, .08], [-.45, -.4, .07]].forEach(([x, z, r]) => { const s = K.mesh(new THREE.CircleGeometry(r, 32), K.mat(0x9a6030, { roughness: .2 })); s.rotation.x = -PI / 2; s.position.set(x, .131, z); bl.add(s); });
  const ants = K.antSwarm([V(-.7, .131, -.4), V(-.2, .131, -.1), V(.4, .131, .4)], { count: 80, spread: .1, size: .01 }); bl.add(ants);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.8, 1.8, 2.4], [1.6, 1.75, 2.0], [-.1, 1.05, -2.3]); ants.update(t);
    D.reset(ab); ab.position.set(-.9, -.21, -3.0); const pa = ab.parts; pa.legL.rotation.x = pa.legR.rotation.x = -1.5; D.idle(ab, t, 0); ab.position.y = -.21;
    const tug = Math.sin(t * 5) * .5 + .5; reach(ab, 'R', V(-.65, .8 + tug * .1, -2.0)); reach(ab, 'L', V(-1.15, .8 + tug * .1, -2.0)); pa.torso.rotation.x = .25; D.brows(ab, .8); pa.mouth.scale.set(1.1, 1.6, 1);
    bl.position.y = .7 + tug * .02; bl.rotation.x = -tug * .03;
    D.reset(g); g.position.set(.6, 0, -2.05); g.rotation.y = -.95; D.idle(g, t, 0); laugh(g, t, 1); pointAtViewer(g, smooth(ramp(t, 1.0, .4))); g.parts.armR.rotation.z = -.35; D.talk(g, st + t);
  } }; } }); }

// 13. Hari kelima, lagi teruk. — Dizzo sakit gigi, berbalut
{ const st = at(2.1); K.shot({ dur: 2.1, value: '5', status: 'SAKIT GIGI', statusColor: RED, caption: 'Hari kelima, lagi teruk.', setup() {
  const scene = hallway({ dawn: true }), cam = K.camera(40), g = K.dizzoHD(); scene.add(g); g.parts.head.add(K.jawBandage());
  const sw = sweat(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.75, .75], [.15, 1.75, .35], [-.05, 1.6, -1.6]); sw(t); scene.door.leak(.2);
    D.reset(g); g.position.set(0, 0, -1.6); D.idle(g, t, 0); const p = g.parts; p.head.rotation.z = .12 + Math.sin(t * 4) * .03;
    reach(g, 'L', headPt(g, -.31, -.1, .07)); D.brows(g, -1); p.eyes.forEach(e => e.scale.y = .7); p.mouth.scale.set(1.2, .5, 1); p.mouth.rotation.z = .2;
  } }; } }); }

// 14. Gigi satu Malaysia mula rosak. — gigi gergasi makin rosak
{ const st = at(1.95); K.shot({ dur: 1.95, leftLabel: 'GIGI ROSAK', value: t => Math.round(lerp(12, 97, smooth(t / 1.8))) + '%', status: 'ROSAK!', statusColor: RED, caption: 'Gigi satu Malaysia mula rosak.', setup() {
  const scene = new THREE.Scene(); scene.background = K.skyGradient('#2a1a20', '#0a0a10'); K.lights(scene, { sun: 0xffe8d0, sunI: 2.2, sky: 0x6a5a7a, ground: 0x101018, hemiI: .5, pos: [3, 5, 4], range: 4 }); K.envLight(scene, { top: 0x8a7a9a, bottom: 0x101018, strength: .35 });
  const cam = K.camera(40), tt = K.tooth(1.1); scene.add(tt); tt.position.y = .2 + .17 * 1.1;
  scene.add(K.cyl(1.2, 1.3, .2, 0x2a2a34, 0, .1, 0, 48, { roughness: .3, metalness: .4 }));
  const spot = new THREE.SpotLight(0xffe0c0, 40, 10, .4, .6, 1.3); spot.position.set(0, 5, 2); spot.target.position.set(0, 1, 0); scene.add(spot, spot.target);
  const ants = K.antSwarm([V(-1.15, .203, .45), V(-.5, .203, .85), V(.4, .203, .82), V(1.1, .203, .4)], { count: 90, spread: .08, size: .02 }); scene.add(ants);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 2.0, 3.6], [0, 1.95, 3.0], [0, 1.0, 0]); tt.rotation.y = t * .7 - .5; tt.decay(smooth(ramp(t, .1, 1.6))); ants.update(t, smooth(ramp(t, .6, .8)));
  } }; } }); }

// 15. Doktor gigi jadi orang paling kaya. — klinik gigi, barisan panjang, doktor kipas duit
{ const st = at(2.35); K.shot({ dur: 2.35, leftLabel: 'KLINIK GIGI', value: t => 'RM' + Math.round(lerp(1, 950, smooth(t / 2.2))) + 'K', status: 'KAYA RAYA', statusColor: GREEN, caption: 'Doktor gigi jadi<br>orang paling kaya.', setup() {
  const scene = K.outdoor({ skyTop: '#6fb2ea', skyBottom: '#ffe6c0', fog: 0xf0e2c8, fogNear: 30, fogFar: 170, grass: 0x7a776f }), cam = K.camera(46); K.envLight(scene, { strength: .22 });
  scene.add(K.road({ z: 6, along: 'x', length: 160, width: 6 }), K.box(80, .16, .35, 0xb8b2a6, 0, .08, 2.25));
  const kl = K.shoplot({ w: 7, sign: 'KLINIK GIGI', signSub: 'SENYUM SELALU', signBg: '#ffffff', signColor: '#2f6fd0', signSubColor: '#e8333a', shutter: 0, seed: 4 }); kl.position.set(0, -.12, 0); scene.add(kl);
  kl.interior.add(K.box(1.6, .9, .6, 0xffffff, -1.5, .45, -3.5), K.box(.6, .1, 1.6, 0x7fd0ff, 1.3, .6, -3.2));
  [[-7, 'KEDAI RUNCIT', '#2f6fd0'], [7, 'FARMASI', '#2f8f5a']].forEach(([x, s, bg], i) => { const o = K.shoplot({ w: 7, sign: s, signBg: bg, shutter: 0, seed: 12 + i }); K.stockShop(o, i ? 'farmasi' : 'runcit', i + 5); o.position.set(x, -.12, 0); scene.add(o); });
  const tth = K.tooth(.45); tth.decay(0); tth.position.set(-2.7, 4.75, 2.9); scene.add(tth);
  const q = Array.from({ length: 9 }, (_, i) => { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: .92 })); p.parts.head.add(K.jawBandage([0xf4f0e6, 0xffe0e8, 0xe8f4ff][i % 3])); p.position.set(1.3 - i * .72, 0, 2.78 + (i % 2) * .1); p.rotation.y = PI / 2 - .12; scene.add(p); return p; });
  const dr = K.personHD({ shirt: 0xffffff, pants: 0x3a5f8a, skin: SKIN.chinese }); scene.add(dr); const cash = K.cashStack(10); holdIn(dr, cash, 'R'); const cash2 = K.cashStack(6, 5); holdIn(dr, cash2, 'L');
  const r = K.rng(6), notes = Array.from({ length: 24 }, () => { const n = K.box(.16, .004, .075, 0x3aa08a, 0, 0, 0); n.p = [r() * 3 - 1.5, r() * 3, r() * 1.5 + 1.5, r() * 6]; scene.add(n); return n; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.2, 2.0, 11.0], [-1.0, 2.05, 10.0], [.4, 2.1, 1.0]);
    q.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); reach(p, 'L', headPt(p, -.31, -.1, .07)); D.brows(p, -.9); });
    D.reset(dr); dr.position.set(2.25, 0, 1.25); dr.rotation.y = -.35; D.idle(dr, t, 0); const fan = Math.sin(t * 8); holdFront(dr, 'R', 1); dr.parts.armR.rotation.z = .5 + fan * .15; dr.parts.elbowR.rotation.x = -1.2; upright(cash, .3, -.3); holdFront(dr, 'L', .8); dr.parts.armL.rotation.z = -.5; upright(cash2, -.2, -.3); laugh(dr, t, 1);
    notes.forEach(n => { const y = 3.4 - ((t * .9 + n.p[3]) % 3.4); n.position.set(2.2 + n.p[0] * .6 + Math.sin(t * 2 + n.p[3]) * .2, y + .1, n.p[2] * .6); n.rotation.set(t * 3 + n.p[3], t, t * 2); n.visible = y > .05; });
    tth.rotation.y = t * .8;
  } }; } }); }

// 16. Dan hari ketujuh… — subuh, pintu bilik air terbuka perlahan, cahaya terang
{ const st = at(1.8); K.shot({ dur: 1.8, value: '7', status: '?', statusColor: YELLOW, caption: 'Dan hari ketujuh…', setup() {
  const scene = hallway({ dawn: true }), cam = K.camera(44), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.35, 1.6, 1.7], [.3, 1.58, 1.2], [.05, 1.2, -2.8]);
    const o = smooth(ramp(t, .15, 1.4)); scene.door.open(o * .9); scene.door.leak(1);
    D.reset(g); g.position.set(.62, 0, -1.65); g.rotation.y = PI + .35; D.idle(g, t, 0); const p = g.parts; p.armL.rotation.z = -.35 * o; p.armR.rotation.z = .35 * o; reach(g, 'R', handPos(g, 'R').lerp(V(.25, 1.6, -1.25), o * .7));
  } }; } }); }

// 17. paip bilik air keluar… air kosong. — pancuran air jernih berkilau, Dizzo terharu menangis di bawahnya
{ const st = at(3.75); K.shot({ dur: 3.75, leftLabel: 'PAIP', value: t => st + t > 39.7 ? 'AIR KOSONG' : '?', status: t => st + t > 39.7 ? 'AIR KOSONG!' : '…', statusColor: GREEN, caption: lines(st, [[0, 'paip bilik air keluar…'], [39.75, 'paip bilik air keluar…<br>air kosong.']]), setup() {
  const scene = bathroom(), cam = K.camera(46), g = K.dizzoHD(); scene.add(g); towel(g, 0x3a8fd0);
  const ss = [0, 1, 2, 3, 4, 5, 6].map(() => { const s = K.liquidStream(0, { clear: true, r: .009 }); scene.add(s); return s; });
  const sp = K.sparkles({ count: 70, w: .9, h: 2.3, d: .7, size: .07 }); sp.position.set(1.8, 0, -1.5); scene.add(sp);
  const bs = scene.basin, bstream = K.liquidStream(0, { clear: true, r: .013 }); scene.add(bstream);
  const beam = K.lightBeam(2.5, .55); beam.position.set(1.83, 0, -1.6); scene.add(beam);
  const cry = tears(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.55, 1.7, 1.15], [.65, 1.68, .82], [1.65, 1.55, -1.6]); sp.update(t);
    const on = smooth(ramp(t, .2, .3)); beam.set(.7 * on);
    D.reset(g); g.position.set(1.8, 0, -1.42); g.rotation.y = -.3; D.idle(g, t, 0); const p = g.parts; const awe = smooth(ramp(t, .5, .6));
    p.head.rotation.x = -.18; D.brows(g, -.9 * awe); p.eyes.forEach(e => e.scale.setScalar(1 + .2 * awe)); p.mouth.scale.set(1.1, 1 + 1.4 * awe, 1.1);
    reach(g, 'L', headPt(g, -.02, -.17, .31)); p.armR.rotation.z = .5 * awe + .12; p.armR.rotation.x = -.4 * awe; if (t > 2.0) cry(t);
    scene.shower.updateMatrixWorld(true); const h = scene.shower.localToWorld(scene.shower.head.clone()), hc = head(g);
    ss.forEach((s, i) => { const a = (i / 7) * PI * 2, src = h.clone().add(V(Math.cos(a) * .055, 0, Math.sin(a) * .055)); const dir = src.clone().sub(hc).normalize(); s.set(src, hc.clone().addScaledVector(dir, .3), on, t + i); });
    bs.lever.rotation.y = -.9; bs.updateMatrixWorld(true); const a0 = bs.localToWorld(bs.spout.clone()); bs.fill(.25, 0xcfeeff); bstream.set(a0, V(a0.x, bs.liquid.getWorldPosition(V(0, 0, 0)).y, a0.z), on, t);
  } }; } }); }

// 18. Satu Malaysia menangis gembira! — pili bomba pancut air jernih, orang ramai bersorak dan menangis
{ const st = at(2.8); K.shot({ dur: 2.8, leftLabel: 'AIR KOSONG', value: '∞', status: 'GEMBIRA!', statusColor: GREEN, caption: 'Satu Malaysia menangis gembira!', setup() {
  const scene = taman({ cars: false }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  const hy = K.hydrant(); hy.position.set(0, 0, -.6); scene.add(hy); plantProp(scene, hy, .18);
  const POS = [[-1.3, -1.3], [1.3, -1.4], [-2.2, -.2], [2.3, -.3], [-.7, -2.0], [.8, -2.05], [-3.0, -1.2], [3.0, -1.0], [-1.7, .8], [1.9, .5], [-.8, .4, .66], [2.7, 1.0, .66]];
  const cr = POS.map(([x, z, sc], i) => { const p = K.personHD(Object.assign({}, PEOPLE[i % 7], { scale: sc || .92 })); p.position.set(x, 0, z); p.rotation.y = Math.atan2(-x, -.6 - z); p.cry = tears(p); scene.add(p); return p; });
  const gc = tears(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.0, 2.0, 7.6], [.8, 2.0, 6.8], [0, 1.4, -.8]); hy.update(t, 1);
    cr.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); armsUp(p, .85, t + i * .5, .3); laugh(p, t + i, .7); p.position.y = Math.max(0, Math.sin(t * 6 + i)) * .1; p.cry(t + i * .3); p.rotation.y = Math.atan2(-p.position.x, -.6 - p.position.z); });
    D.reset(g); g.position.set(.9, Math.max(0, Math.sin(t * 6)) * .12, 1.4); g.rotation.y = -.2; D.idle(g, t, 0); armsUp(g, .9, t, .3); laugh(g, t, 1); gc(t); D.talk(g, st + t);
  } }; } }); }

// 19. Kalau paip rumah kau boleh keluar satu air je, kau nak air apa? — tiga gelas di kaunter, Dizzo tanya penonton
{ const st = at(4.1); K.shot({ dur: 4.1, leftLabel: 'KAU PILIH', value: '?', status: 'AIR APA?', statusColor: ORANGE, caption: lines(st, [[0, 'Kalau paip rumah kau boleh keluar<br>satu air je,'], [47.1, 'kau nak air apa?']]), setup() {
  const scene = kitchen8(), cam = K.camera(42), g = K.dizzoHD(); scene.add(g);
  scene.add(K.box(2.0, .9, .8, 0x6b4a2f, 0, .45, -1.6), K.box(2.06, .05, .86, 0xe8e4dc, 0, .925, -1.6, { roughness: .25 }));
  const gl = [['tea', -.45], ['water', 0], ['empty', .45]].map(([kd, x]) => { const c = K.drinkGlass(kd, 1.5); c.position.set(x, .95, -1.35); scene.add(c); return c; });
  const tags3 = [['TEH TARIK', '#ffffff', '#b26c38'], ['AIR KOSONG', '#16161c', '#bfe8ff'], ['???', '#16161c', '#ffd84a']].map(([s, c, b], i) => { const m = tag(scene, s, .32, c, b); m.position.set([-.45, 0, .45][i], 1.33, -1.3); return m; });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.12, 1.62, 1.6], [.08, 1.58, 1.2], [0, 1.3, -1.8]);
    tags3.forEach((m, i) => { m.face(cam); m.pop(pop(t, .3 + i * .35, .2)); });
    D.reset(g); g.position.set(0, 0, -2.35); D.idle(g, t, 0); const p = g.parts;
    const idx = Math.min(2, Math.floor(Math.max(0, t - .3) / .5)); const pt = t < 2.2 ? smooth(ramp(t, .2, .3)) : 0;
    if (pt > 0) reach(g, 'R', handPos(g, 'R').lerp(V([-.45, 0, .45][idx] - .02, 1.2, -1.45), pt * .9)); else { pointAtViewer(g, smooth(ramp(t, 2.3, .4))); }
    D.brows(g, -.3); D.talk(g, st + t);
  } }; } }); }

// 20. Komen kat bawah. Follow Dizzo untuk What If seterusnya! — taman waktu senja, tingkap menyala, Dizzo melambai
{ const st = at(4.4); K.shot({ dur: 4.4, hud: false, caption: lines(st, [[0, 'Komen kat bawah.'], [49.45, 'Follow Dizzo untuk<br>What If seterusnya!']]), setup() {
  const scene = taman({ night: true }), cam = K.camera(46), g = K.dizzoHD(); scene.add(g);
  [[-3.5, .9], [3.5, .9], [-10.5, .9], [10.5, .9]].forEach(([x, z]) => { const l = K.lampPost(4.2, 0xffc27a, 6); l.position.set(x, 0, z); scene.add(l); });
  const ff = K.fireflies({ count: 90, w: 12, h: 2.5, d: 5, center: [0, 0, 0] }); scene.add(ff);
  const moon = K.moon(2); moon.position.set(-18, 34, -70); scene.add(moon);
  const nb = [[-6.3, PEOPLE[1]], [7.4, PEOPLE[2]]].map(([x, o], i) => { const p = K.personHD(o); p.position.set(x, 0, -.9); scene.add(p); p.gl = K.drinkGlass('water', 1.3); holdIn(p, p.gl, 'R'); return p; });
  const wg = K.drinkGlass('water', 1.3); holdIn(g, wg, 'L');
  return { scene, camera: cam, update(t, k) {
    const a = lerp(-.28, .16, smooth(k)); cam.position.set(.3 + Math.sin(a) * 4.6, lerp(1.45, 1.8, k), -.6 + Math.cos(a) * 4.6); cam.lookAt(.3, 1.55, -1.6);
    ff.update && ff.update(t);
    nb.forEach((p, i) => { D.reset(p); D.idle(p, t + i, 0); holdFront(p, 'R', .9); p.parts.elbowR.rotation.x = -1.3; upright(p.gl); p.rotation.y = i ? -.5 : .5; });
    D.reset(g); g.position.set(.3, 0, -.6); g.rotation.y = -.1; D.idle(g, t, .05); D.wave(g, t, ramp(t, .3, .4) * (1 - ramp(t, 3.8, .4))); holdFront(g, 'L', .8); g.parts.elbowL.rotation.x = -1.2; upright(wg); D.brows(g, -.35); D.talk(g, st + t);
  } }; } }); }

// 21. Esok pagi… buka paip lagi… — bilik air malam, Dizzo "shh" dan pegang paip (loop ke shot 1)
{ const st = at(2.65); K.shot({ dur: 2.65, hud: false, caption: 'Esok pagi…<br>buka paip lagi…', setup() {
  const scene = bathroom({ night: true }), cam = K.camera(48), g = K.dizzoHD(); scene.add(g);
  const bs = scene.basin;
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.2, 1.68, -1.68], [2.3, 1.72, -1.5], [-.05, 1.3, -1.4]);
    D.reset(g); g.position.set(-.05, 0, -1.18); g.rotation.y = PI - 1.0; const p = g.parts; D.idle(g, t, 0); p.torso.rotation.x = .12;
    reach(g, 'L', headPt(g, -.01, -.08, .3));
    bs.updateMatrixWorld(true); const tip = bs.lever.localToWorld(V(0, .045, .1)); reach(g, 'R', handPos(g, 'R').lerp(tip, smooth(ramp(t, .6, .8))));
    p.head.rotation.y = -.5; D.brows(g, .35); p.eyes.forEach(e => e.scale.y = .8); p.mouth.scale.set(.6, .6, 1);
  } }; } }); }
