/* TikTok cover for What If #10 — thumbnail-only hero shot (text is added by compose.js):
   low angle, Dizzo catching roti canai on a steel plate held high, umbrella piled with roti, roti raining in a dramatic dusk sky over KL. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { clamp, lerp } = K;
K.config({ hd: true });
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
function umbrella(color, stick = 1.15) {
  const g = new THREE.Group(), can = new THREE.Group(); can.position.y = stick; g.add(can); g.can = can;
  can.add(K.mesh(new THREE.ConeGeometry(.62, .3, 8, 1, true), K.mat(color, { side: THREE.DoubleSide, roughness: .5 })));
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, rb = K.cyl(.005, .005, 1, 0x2a2a30, 0, 0, 0, 6); stickBetween(rb, V(0, .12, 0), V(Math.cos(a) * .59, -.145, Math.sin(a) * .59)); can.add(rb); }
  can.add(K.cyl(.012, .006, .1, 0x2a2a30, 0, .2, 0, 8)); g.add(K.cyl(.012, .012, stick + .05, 0x2a2a30, 0, stick / 2, 0, 10), K.cyl(.02, .02, .14, 0x16161c, 0, .02, 0, 12)); return g;
}
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ fogNear: 40, fogFar: 260, fog: 0xe0906a, grass: 0x6dae4a });
  scene.background = K.skyGradient('#262250', '#ffa860'); scene.fog.far = 420;
  K.envLight(scene, { top: 0xffc090, bottom: 0x3a2a5a, strength: .35 });
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .85; if (o.isDirectionalLight) { o.color.setHex(0xffd0a0); o.intensity = 2.4; o.position.set(5, 8, 7); } });
  const rim = new THREE.DirectionalLight(0xff9a60, 3.8); rim.position.set(-5, 4, -8); scene.add(rim);
  const sn = K.sun(7); sn.position.set(-18, 14, -150); scene.add(sn);
  const st = K.stormCloud(70, 4, 0x3a3456); st.position.set(10, 95, -150); scene.add(st);
  [[-34, 42, -110, 2], [30, 30, -100, 1.6]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 5); c.position.set(x, y, z); c.traverse(o => { if (o.isSprite) { o.material = o.material.clone(); o.material.color.setHex(0xffc0a0); } }); scene.add(c); });
  const tw = K.twinTowers(1.0); tw.position.set(-12, 0, -115); scene.add(tw);
  const kt = K.klTower(1.1); kt.position.set(24, 0, -118); scene.add(kt);
  scene.add(K.skyline({ count: 50, w: 220, d: 30, z: -150, hMin: 10, hMax: 30, seed: 7, color: 0x3a2a5a }));
  [[-8, -10, 0xe9dcc0, 0x3f6f8f], [0, -11, 0xf2e6d0, 0xb5523b], [8, -10, 0xdfe8e0, 0x2f8f5a]].forEach(([x, z, w, r]) => { const h = K.house(x, z, { wall: w, roof: r }); K.litWindows(h); scene.add(h); });
  [[-4.5, -6.5], [4.5, -6.5]].forEach(([x, z], i) => scene.add(K.tree(x, z, .9, i + 11)));
  const lp = K.lampPost(4.2, 0xffc27a, 5); lp.position.set(-2.8, 0, -2.6); scene.add(lp);
  { const R = K.rng(3); for (let i = 0; i < 26; i++) { const d = K.rotiDisc(.15, i + 3); d.position.set((R() - .5) * 5, .009 + i * .0006, -.5 + (R() - .5) * 3); d.rotation.y = R() * 6; scene.add(d); } }
  const rr = K.rotiRain({ count: 90, w: 10, d: 6, h: 9, speed: 1, center: [0, 0, -3.5] }); rr.update(3.7, 1); scene.add(rr);
  const near = [[-1.05, 3.35, .5, .2], [1.15, 3.0, .6, .18]].map(([x, y, z, r], i) => { const d = K.rotiDisc(r, i + 70); d.position.set(x, y, z); d.rotation.set(.6 + i * .3, i, -.4 + i * .25); scene.add(d); return d; });
  const g = K.dizzoHD(); scene.add(g);
  const u = umbrella(0x2f6fd0); scene.add(u);
  const pile = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + .3, r = .12 + (i % 3) * .1, d = K.rotiDisc(.15, i + 30); const n = V(Math.cos(a) * Math.sin(.45), Math.cos(.45), Math.sin(a) * Math.sin(.45)); d.quaternion.setFromUnitVectors(V(0, 1, 0), n); d.position.set(Math.cos(a) * r, .15 - .484 * r + .02 + i * .004, Math.sin(a) * r); u.can.add(d); pile.push(d); }
  const top = K.rotiDisc(.16, 50); top.position.set(0, .175, 0); top.rotation.set(.12, 0, -.08); u.can.add(top);
  const plate = new THREE.Group(); plate.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.13, 0], [.19, .03], [.195, .035]].map(([a, b]) => new THREE.Vector2(a, b)), 48), new THREE.MeshStandardMaterial({ color: 0xe8ecf0, metalness: .9, roughness: .16, side: THREE.DoubleSide }))); scene.add(plate);
  const onPlate = [0, 1, 2].map(i => { const d = K.rotiDisc(.13, i + 80); d.position.y = .03 + i * .016; d.rotation.y = i * 1.3; plate.add(d); return d; });
  const fall = K.rotiDisc(.15, 90); scene.add(fall);
  const sm = K.steam(5); sm.scale.setScalar(1.3); scene.add(sm);
  const face = new THREE.PointLight(0xffc890, 2.0, 4, 1.5); scene.add(face);
  const cam = K.camera(48);
  return { scene, camera: cam, update() {
    cam.position.set(.25, 1.0, 3.1); cam.lookAt(0, 2.3, -.3);
    D.reset(g); g.position.set(0, 0, -.2); g.rotation.y = .02; const p = g.parts;
    p.torso.rotation.x = -.06; p.head.rotation.set(-.04, .1, -.04);
    D.brows(g, -.75); p.eyes.forEach(e => e.scale.setScalar(1.35)); p.mouth.scale.set(1.35, 2.6, 1.3);
    g.updateMatrixWorld(true);
    const H = g.localToWorld(V(-.24, 1.3, .3)); reach(g, 'L', H); u.position.copy(H).add(V(0, -.12, 0)); u.rotation.set(0, 0, .1);
    const P = g.localToWorld(V(.5, 2.15, .3)); reach(g, 'R', P.clone().add(V(0, -.03, 0))); plate.position.copy(P); plate.rotation.set(.38, 0, -.15);
    fall.position.copy(P).add(V(-.05, .45, .05)); fall.rotation.set(.5, .3, .2);
    sm.visible = false;
    face.position.copy(p.head.localToWorld(V(0, .3, .8)));
  } }; } });
