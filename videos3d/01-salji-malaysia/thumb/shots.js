/* TikTok cover for What If #1 — a hero shot made only for the thumbnail (text is added in thumb.html) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true });
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.snowy(); scene.background = K.skyGradient('#1b2347', '#f08a5d'); scene.fog.color.setHex(0xb98a8a); scene.fog.near = 40; scene.fog.far = 200;
  scene.traverse(o => { if (o.isHemisphereLight) { o.intensity = .7; o.color.setHex(0xa8b8ff); } if (o.isDirectionalLight) { o.intensity = 1.6; o.color.setHex(0xffd2a8); o.position.set(-6, 7, 8); } });
  const rim = new THREE.DirectionalLight(0x8fb6ff, 2.2); rim.position.set(4, 3, -6); scene.add(rim);
  const key = new THREE.PointLight(0xffc488, 9, 8, 1.4); key.position.set(-1.2, 2.6, 2.4); scene.add(key);
  const tw = K.twinTowers(1.1); tw.position.set(3, 0, -70); scene.add(tw);
  const kt = K.klTower(1); kt.position.set(-24, 0, -80); scene.add(kt);
  [[-9, -20, 0x3f6f8f], [8, -22, 0xb5523b], [-2, -28, 0x4f7a4a]].forEach(([x, z, roof]) => scene.add(K.litWindows(K.snowHouse(x, z, { roof }))));
  [[-5, -12, 1.4, 2], [6, -13, 1.6, 4], [-12, -16, 1.5, 6]].forEach(a => scene.add(K.snowTree(...a)));
  const g = K.dizzoHD(); scene.add(g);
  // thumbnail-only scarf
  const scarf = K.mesh(new THREE.TorusGeometry(.13, .055, 16, 40), K.mat(0xff7a1a)); scarf.rotation.x = PI / 2; scarf.position.set(0, .66, .02); g.parts.torso.add(scarf);
  // snowball in the raised hand
  const ball = K.ball(.13, K.SNOW); g.parts.elbowR.add(ball); ball.position.set(0, -.44, .02);
  const sm = K.snowman(); sm.position.set(1.5, 0, -1.6); sm.rotation.y = -.5; scene.add(sm);
  const fl = K.flag(7); fl.position.set(-3.7, 0, -14); scene.add(fl); fl.update(.7);
  const snow = K.snowfall({ count: 2600, w: 9, h: 7, d: 9, center: [0, 0, 0], size: .07, speed: 1 }); scene.add(snow); snow.update(3.3);
  const big = K.snowfall({ count: 90, w: 2.4, h: 3, d: 1, center: [0, .6, 3.2], size: .09, seed: 8, opacity: .8 }); scene.add(big); big.update(1.7);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(.15, 1.5, 3.7); cam.lookAt(0, 2.45, 0);
    D.reset(g); g.rotation.y = -.12; g.position.z = .2;
    const p = g.parts; p.head.rotation.set(-.12, .08, .06);
    p.armR.rotation.z = 2.0; p.armR.rotation.x = -.5; p.elbowR.rotation.z = .9;                 // snowball raised
    p.armL.rotation.z = -.9; p.elbowL.rotation.z = -.9;                                          // open hand, surprised
    D.brows(g, -.75); p.browL.position.y = p.browR.position.y = .312;                             // brows raised high
    p.mouth.scale.set(.85, 5.2, 1.4); p.eyes.forEach(e => e.scale.setScalar(1.22));
  } };
} });
