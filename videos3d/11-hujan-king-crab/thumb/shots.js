/* TikTok cover for What If #11 — thumbnail-only hero shot (text added by compose.js). */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { clamp, lerp } = K;
K.config({ hd: true }); K.cinematic();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _m4 = new THREE.Matrix4();
/** two-bone IK with a natural elbow (same as the episode) */
function reach(g, side, T) {
  const p = g.parts, sh = p['arm' + side], el = p['elbow' + side], m = Math.sign(sh.position.x); g.updateMatrixWorld(true);
  const d = p.torso.worldToLocal(T.clone()).sub(sh.position), a = .38, b = .34, L = clamp(d.length(), .16, a + b - .004), dn = d.clone().normalize();
  const pv = V(m * .7, -1, -.35); pv.addScaledVector(dn, -pv.dot(dn)).normalize();
  const along = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - along * along));
  const E = dn.clone().multiplyScalar(along).addScaledVector(pv, h), Hh = dn.clone().multiplyScalar(L);
  const u = E.clone().normalize(), f = Hh.clone().sub(E).normalize();
  const z = f.clone().addScaledVector(u, -f.dot(u)); if (z.lengthSq() < 1e-6) z.copy(pv).multiplyScalar(-1); z.normalize();
  const y = u.clone().negate(), x = new THREE.Vector3().crossVectors(y, z);
  _m4.makeBasis(x, y, z); sh.quaternion.setFromRotationMatrix(_m4); el.rotation.set(-Math.acos(clamp(f.dot(u), -1, 1)), 0, 0);
}
function stickBetween(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }

// hero: low angle in KLCC park at dusk — Dizzo lifts a big live king crab overhead, another crab clamps his cap,
// crabs rain from a storm sky; a giant claw silhouette pokes out of the clouds behind the towers (the day-7 mystery).
K.shot({ dur: 1, hud: false, vignette: true, setup() {
  const scene = K.outdoor({ skyTop: '#1e2850', skyBottom: '#ff9a5a', fog: 0xd89878, fogNear: 160, fogFar: 1400, grass: 0x4a6a3a }); K.envLight(scene, { top: 0xffc0a0, bottom: 0x3a3048, strength: .4 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.8; o.color.setHex(0xffb070); o.position.set(-10, 8, -14); } if (o.isHemisphereLight) { o.intensity = 1.0; o.color.setHex(0xc0d0ff); } });
  const park = K.klccPark(scene, { mood: 'dusk', grassNear: [-4, 14], grassDensity: 140, grassH: .16 }); const sunP = V(-170, 150, -900); K.hdrSun(scene, sunP, { r: 18 });
  const st = K.stormCloud(260, 6, 0x3a3a52); st.position.set(60, 260, -420); scene.add(st);
  const claw = K.kingCrab(150); claw.position.set(140, 215, -470); claw.rotation.set(1.1, -.7, .4); claw.update(0, { raise: 1, pinch: .3 }); scene.add(claw);
  const R = K.rng(9), items = []; for (let i = 0; i < 70; i++) { const d = 4 + R() * 60; items.push({ x: (R() - .5) * d * .9, y: 2 + R() * d * .9, z: 2 - d, rx: R() * 6, ry: R() * 6, rz: R() * 6, s: .9 + R() * .5, flail: 1, to: R() * 9 }); }
  const rain = K.crabSwarm(items); scene.add(rain); rain.update(.3, () => {});
  const g = K.dizzoHD(); g.position.set(0, 0, 6); g.rotation.y = -.12; scene.add(g);
  const big = K.kingCrab(1.0); scene.add(big); const capCrab = K.kingCrab(.42); scene.add(capCrab);
  const motes = K.dustMotes(scene, { count: 600, w: 6, h: 5, d: 8, size: .03, color: 0xffd8a8 }); const cam = K.camera(56); cam.near = .2; cam.far = 2600; cam.updateProjectionMatrix();
  return { scene, camera: cam, cine: { sun: sunP, flare: .5, rays: .5, star: .7, bloom: .65, aperture: .22, focus: 4.0, grade: { shadows: [.46, .48, .58], highlights: [.57, .5, .43] } }, update(t) {
    park.update(1.3); D.reset(g); D.idle(g, 0, 0); g.parts.head.rotation.set(-.12, .15, 0); D.brows(g, -1); g.parts.mouth.scale.set(1.2, 2.6, 1.3); g.parts.eyes.forEach(e => e.scale.setScalar(1.35));
    g.updateMatrixWorld(true); const P = g.localToWorld(V(-.02, 2.2, .18)); big.position.copy(P).add(V(0, -.2, 0)); big.rotation.set(.25, .5, -.1); big.update(.4, { raise: 1, flail: .6, wave: .5, pinch: .4 });
    reach(g, 'L', P.clone().add(V(-.24, -.02, .02))); reach(g, 'R', P.clone().add(V(.24, -.02, .02)));
    g.updateMatrixWorld(true); const H = g.parts.head.localToWorld(V(.16, .47, .12)); capCrab.position.copy(H); capCrab.rotation.set(-.35, -.6, .3); capCrab.update(.7, { raise: 1, snap: 1 });
    g.parts.mouth.scale.set(1.5, 3.4, 1.4); motes.update(1, cam); cam.position.set(.6, .7, 9.0); cam.lookAt(-.1, 2.95, 5.6); } }; } });
