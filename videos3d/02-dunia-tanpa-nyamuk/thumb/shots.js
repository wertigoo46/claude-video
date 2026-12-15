/* TikTok cover for What If #2 — thumbnail-only hero shot (text is added by compose.js) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true });
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ grass: 0x5f9a44, fogNear: 40, fogFar: 220 });
  scene.background = K.skyGradient('#24164a', '#ff8a4a'); scene.fog.color.setHex(0xc9806a);
  scene.traverse(o => { if (o.isHemisphereLight) { o.intensity = .75; o.color.setHex(0xb8a8ff); } if (o.isDirectionalLight) { o.intensity = 1.7; o.color.setHex(0xffc89a); o.position.set(-6, 7, 8); } });
  const rim = new THREE.DirectionalLight(0xff9a5a, 2.6); rim.position.set(4, 3, -6); scene.add(rim);
  const key = new THREE.PointLight(0xffc488, 9, 8, 1.4); key.position.set(-1.2, 2.6, 2.4); scene.add(key);
  const s = K.sun(5); s.position.set(-14, 9, -120); scene.add(s);
  const tw = K.twinTowers(.8); tw.position.set(7, 0, -110); scene.add(tw);
  tw.traverse(o => { if (o.isMesh && o.material.color.getHex() === K.SNOW) o.material.color.setHex(0xc9d2dc); });
  const kt = K.klTower(1); kt.position.set(-26, 0, -85); scene.add(kt);
  const pd = K.paddy({ w: 40, d: 16, rows: 30, per: 80 }); pd.position.set(0, 0, -22); scene.add(pd);
  [[-8, -16, 0x9a6a42], [9, -18, 0x8a5a3a]].forEach(([x, z, wall], i) => { const h = K.kampungHouse({ wall, lit: true }); h.position.set(x, 0, z); h.rotation.y = i ? -.3 : .3; scene.add(h); });
  [[-7, -16, 1.3, 1], [-12, -20, 1.5, 3], [11, -19, 1.4, 4], [16, -26, 1.2, 2]].forEach(a => scene.add(K.coconutTree(...a)));
  const g = K.dizzoHD(); scene.add(g);
  // thumbnail-only prop: electric racket raised like a trophy
  const rk = K.racket(0xffc21a, 1.25); g.parts.elbowR.add(rk); rk.position.set(0, -.36, .03); rk.rotation.set(0, 0, PI + .55);
  // giant mosquito dissolving into sparkles
  const mq = K.mosquito(1.35); mq.position.set(-.6, 1.98, .45); mq.rotation.set(.15, 1.25, -.25); scene.add(mq); mq.flap(.013);
  const ff = K.fireflies({ count: 70, w: 1.4, h: 1.2, d: .8, center: [-.6, 1.98, .45], size: .09, seed: 3, color: [1, .9, .6] }); scene.add(ff); ff.update(1.3);
  const glow = K.fireflies({ count: 120, w: 16, h: 1.2, d: 8, center: [0, 0, -9], size: .2, seed: 7 }); scene.add(glow); glow.update(2.1);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(-.05, 1.45, 4.5); cam.lookAt(0, 2.5, 0);
    D.reset(g); g.rotation.y = .12; g.position.z = .1;
    const p = g.parts; p.head.rotation.set(-.12, -.15, -.05);
    p.armR.rotation.z = 1.2; p.armR.rotation.x = -.45; p.elbowR.rotation.z = 1.35;               // racket up
    p.armL.rotation.z = -.95; p.elbowL.rotation.z = -.8;                                      // open hand, excited
    D.brows(g, -.75); p.browL.position.y = p.browR.position.y = .312;
    p.mouth.scale.set(1.3, 4.2, 1.4); p.eyes.forEach(e => e.scale.setScalar(1.22));
  } };
} });
