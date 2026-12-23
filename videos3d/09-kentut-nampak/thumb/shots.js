/* TikTok cover for What If #9 — thumbnail-only hero shot (text is added by compose.js):
   low angle, Dizzo with a clothes peg on his nose, a giant green cloud behind him, coloured clouds in a dusk sky over KL. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { clamp } = K;
K.config({ hd: true });
const V = (x, y, z) => new THREE.Vector3(x, y, z), TEA = K.TEA;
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
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ fogNear: 40, fogFar: 260, fog: 0xe08a70, grass: 0x6dae4a });
  scene.background = K.skyGradient('#24245e', '#ff9468'); scene.fog.far = 420;
  K.envLight(scene, { top: 0xffb890, bottom: 0x3a2a5a, strength: .35 });
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .85; if (o.isDirectionalLight) { o.color.setHex(0xffc8a0); o.intensity = 2.3; o.position.set(5, 8, 7); } });
  const rim = new THREE.DirectionalLight(0xff8a60, 3.6); rim.position.set(-5, 4, -8); scene.add(rim);
  const sn = K.sun(6); sn.position.set(24, 10, -150); scene.add(sn);
  [[-30, 40, -110, 2], [18, 34, -100, 1.7], [44, 46, -125, 2.2]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 5); c.position.set(x, y, z); c.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setHex(0xffb8a0); } }); scene.add(c); });
  const tw = K.twinTowers(1.0); tw.position.set(13, 0, -115); scene.add(tw);
  const kt = K.klTower(1.1); kt.position.set(-26, 0, -118); scene.add(kt);
  scene.add(K.skyline({ count: 50, w: 220, d: 30, z: -150, hMin: 10, hMax: 30, seed: 7, color: 0x3a2a5a }));
  [[-8, -10, 0xe9dcc0, 0x3f6f8f], [0, -11, 0xf2e6d0, 0xb5523b], [8, -10, 0xdfe8e0, 0x2f8f5a]].forEach(([x, z, w, r]) => { const h = K.house(x, z, { wall: w, roof: r }); K.litWindows && K.litWindows(h); scene.add(h); });
  [[-4.5, -6.5], [4.5, -6.5]].forEach(([x, z], i) => scene.add(K.tree(x, z, .9, i + 11)));
  const lp = K.lampPost(4.2, 0xffc27a, 5); lp.position.set(2.6, 0, -2.5); scene.add(lp);
  // the giant green cloud behind Dizzo + coloured clouds drifting in the sky
  const big = K.puff(0x7fdc5a, { size: 1.1, seed: 14, lines: 2, glow: .45 }); big.position.set(-1.35, 1.05, -1.9); big.update(1.2, 1, 1); scene.add(big);
  [[0xff6ab0, -2.6, 4.3, -4, .55], [0x4aa8ff, 2.3, 4.8, -5, .6], [0xa070ff, 3.0, 2.9, -3.2, .45], [0xff9a3a, -2.2, 2.7, -2.6, .4], [0x40e0d0, .9, 5.6, -6, .5]].forEach(([c, x, y, z, s], i) => { const p = K.puff(c, { size: s, seed: i + 40, lines: 2, glow: .6 }); p.position.set(x, y, z); p.update(i, 1, .95); scene.add(p); });
  const g = K.dizzoHD(); scene.add(g);
  const face = new THREE.PointLight(0xffc890, 2.0, 4, 1.5); scene.add(face);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(.35, .8, 4.0); cam.lookAt(.0, 2.25, -.4);
    D.reset(g); g.position.set(.15, 0, -.2); g.rotation.y = -.25; const p = g.parts;
    p.torso.rotation.x = -.04; p.head.rotation.set(-.18, .22, .06);
    D.brows(g, -.85); p.eyes.forEach(e => e.scale.setScalar(1.4)); p.mouth.scale.set(1.1, 2.4, 1.2);
    g.updateMatrixWorld(true);
    reach(g, 'L', g.parts.head.localToWorld(V(0, .17, .285))); reach(g, 'R', g.localToWorld(V(.52, 1.62, .42)));
    face.position.copy(g.parts.head.localToWorld(V(0, .3, .8)));
  } }; } });
