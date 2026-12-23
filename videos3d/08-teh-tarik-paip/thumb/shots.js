/* TikTok cover for What If #8 — thumbnail-only hero shot (text is added by compose.js):
   low angle, giant chrome tap pouring teh tarik into Dizzo's big glass, KL skyline at sunrise. */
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
  const scene = K.outdoor({ fogNear: 40, fogFar: 260, fog: 0xf0a070, grass: 0x6dae4a });
  scene.background = K.skyGradient('#3a2a7a', '#ffb060'); scene.fog.far = 420;
  K.envLight(scene, { top: 0xffc890, bottom: 0x4a3a5a, strength: .35 });
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .9; if (o.isDirectionalLight) { o.color.setHex(0xffd0a0); o.intensity = 2.2; o.position.set(5, 8, 7); } });
  const rim = new THREE.DirectionalLight(0xff9a50, 3.4); rim.position.set(-5, 4, -8); scene.add(rim);
  const sn = K.sun(6); sn.position.set(22, 14, -150); scene.add(sn);
  [[-30, 40, -110, 2], [18, 34, -100, 1.7], [44, 46, -125, 2.2], [-8, 52, -135, 1.5]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 5); c.position.set(x, y, z); scene.add(c); });
  const tw = K.twinTowers(1.25); tw.position.set(-9, 0, -105); scene.add(tw);
  const kt = K.klTower(1.1); kt.position.set(28, 0, -118); scene.add(kt);
  scene.add(K.skyline({ count: 50, w: 220, d: 30, z: -150, hMin: 10, hMax: 30, seed: 7, color: 0x4a3a62 }));
  [[-8, -10, 0xe9dcc0, 0x3f6f8f], [0, -11, 0xf2e6d0, 0xb5523b], [8, -10, 0xdfe8e0, 0x2f8f5a]].forEach(([x, z, w, r]) => scene.add(K.house(x, z, { wall: w, roof: r })));
  [[-4.5, -6.5], [4.5, -6.5]].forEach(([x, z], i) => scene.add(K.tree(x, z, .9, i + 11)));
  // giant chrome wall tap: pipe from the left, elbow, spout down; lever on top
  const chrome = K.mat(0xe8ecf0, { metalness: .85, roughness: .14 });
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-4.5, 3.05, 0), V(-1.1, 3.05, 0), V(-.45, 3.0, 0), V(-.17, 2.75, 0)]), 64, .13, 32), chrome); scene.add(pipe);
  const nz = K.cyl(.15, .13, .16, 0, -.15, 2.64, 0, 40); nz.material = chrome; scene.add(nz);
  const body = K.cyl(.24, .24, .34, 0, -1.3, 3.05, 0, 40); body.material = chrome; body.rotation.z = PI / 2; scene.add(body);
  const lev = K.cyl(.05, .05, .55, 0, -1.3, 3.4, 0, 24); lev.material = chrome; lev.rotation.z = .5; scene.add(lev);
  const knob = K.mesh(new THREE.SphereGeometry(.09, 24, 16), K.mat(0xe8333a, { roughness: .3 }), -1.42, 3.64, 0); scene.add(knob);
  // Dizzo holding a big glass up under the stream
  const g = K.dizzoHD(); scene.add(g);
  const glass = K.drinkGlass('tea', 3.2); scene.add(glass);
  const fm = K.foam(.17, 140); scene.add(fm);
  const stream = K.liquidStream(TEA, { r: .075 }); scene.add(stream);
  const spl = K.splash(TEA, 1.6); scene.add(spl);
  const st = K.steam(6); st.scale.setScalar(2.6); scene.add(st);
  const R = K.rng(9), drops = Array.from({ length: 14 }, () => { const d = K.mesh(new THREE.SphereGeometry(.012 + R() * .016, 16, 12), K.mat(TEA, { roughness: .1 })); d.p = [(R() - .5) * 1.4, R() * 1.0, (R() - .5) * .6]; scene.add(d); return d; });
  const face = new THREE.PointLight(0xffc890, 2.2, 4, 1.5); scene.add(face);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(.35, .8, 4.0); cam.lookAt(.0, 2.35, -.4);
    D.reset(g); g.position.set(.22, 0, -.3); g.rotation.y = -.3; const p = g.parts;
    p.torso.rotation.x = -.06; p.head.rotation.set(-.28, -.3, .08);
    D.brows(g, -.7); p.eyes.forEach(e => e.scale.setScalar(1.35)); p.mouth.scale.set(1.3, 2.6, 1.2);
    glass.position.set(-.15, 1.42, 0);   // glass under the spout, held in both hands
    reach(g, 'L', V(-.15 - .218, 1.6, 0)); reach(g, 'R', V(-.15 + .218, 1.55, 0));
    const top = 1.42 + .143 * 3.2;
    fm.position.set(-.15, top + .01, 0); fm.update(1.3, 1);
    stream.set(V(-.15, 2.57, 0), V(-.15, top + .03, 0), 1, 1.1);
    spl.position.set(-.15, top + .03, 0); spl.update(.37, 1);
    st.position.set(-.15, top, 0); st.update(.8);
    drops.forEach(d => d.position.set(-.15 + d.p[0] * .8, top + .05 + d.p[1] * .45, d.p[2] * .6));
    face.position.copy(g.parts.head.localToWorld(V(0, .3, .8)));
  } }; } });
