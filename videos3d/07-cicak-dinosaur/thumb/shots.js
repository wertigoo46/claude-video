/* TikTok cover for What If #7 — thumbnail-only hero shot (text is added by compose.js) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true });
function grip(g, obj, side = 'R', off = [0, -.37, .05]) { g.parts['elbow' + side].add(obj); obj.position.set(...off); obj.scale.divideScalar(g.scale.x); return obj; }
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ fogNear: 40, fogFar: 240, fog: 0xe08a5a, grass: 0x6a625a });
  scene.background = K.skyGradient('#2a1d63', '#ff8a3a'); scene.fog.far = 400;
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .85; if (o.isDirectionalLight) { o.color.setHex(0xffc080); o.intensity = 2.0; o.position.set(4, 8, 6); } });
  const rim = new THREE.DirectionalLight(0xff8a4a, 3.2); rim.position.set(-4, 4, -8); scene.add(rim);
  [[-30, 38, -110, 2], [20, 30, -100, 1.6], [42, 44, -120, 2.2], [-6, 50, -130, 1.5]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 3); c.position.set(x, y, z); c.children.forEach(sp => sp.material.color.setHex(0xffb890)); scene.add(c); });
  const tw = K.twinTowers(1.1); tw.position.set(-8, 0, -100); scene.add(tw);
  const kt = K.klTower(1); kt.position.set(30, 0, -115); scene.add(kt);
  scene.add(K.road({ z: -4, along: 'x', length: 200, width: 6 }));
  const fl = K.flats({ floors: 4, w: 18, d: 8, color: 0xe0d2bc, lit: 0 }); fl.position.set(0, 0, -12); scene.add(fl);
  [[-14, 0xc8cfd8, 7], [14, 0xd8c8b0, 6]].forEach(([x, c, f]) => { const b = K.flats({ floors: f, w: 10, d: 8, color: c, lit: 0 }); b.position.set(x, 0, -13); scene.add(b); });
  const gk = K.cicak(16); gk.position.set(1.3, 5.1, -11.6); gk.rotation.set(.38, -.06, 0); scene.add(gk);
  gk.head.rotation.x = .25; gk.head.rotation.y = .06; gk.update(1.2, { sway: 2 }); gk.blink(0);
  const eyeL = new THREE.PointLight(0xffc040, 4, 6, 1.5); eyeL.position.set(.4, 6.5, -3.5); scene.add(eyeL);
  const g = K.dizzoHD(); scene.add(g);
  const br = grip(g, K.penyapu(1.2), 'R', [0, -.37, .04]);
  const drops = [[-.2, .32, .12], [.21, .3, .12], [.08, .43, .16]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.03, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); return d; });
  const face = new THREE.PointLight(0xffb070, 2.0, 3, 1.5); scene.add(face);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(.3, .9, 5.2); cam.lookAt(0, 3.3, -2);
    D.reset(g); g.position.set(-.55, 0, .7); g.rotation.y = .3; const p = g.parts;
    p.head.rotation.set(-.15, -.12, .05); p.torso.rotation.x = -.08;
    p.armR.rotation.z = 2.4; p.armR.rotation.x = -.3; p.elbowR.rotation.z = .6;
    p.armL.rotation.x = -1.1; p.armL.rotation.z = -.35; p.elbowL.rotation.x = -.7;
    D.brows(g, -1); p.mouth.scale.set(1.1, 4.0, 1.3); p.eyes.forEach(e => e.scale.setScalar(1.3));
    face.position.set(-.1, 2.0, 1.8);
  } };
} });
