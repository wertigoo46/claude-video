/* TikTok cover for What If #3 — thumbnail-only hero shot (text is added by compose.js) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function hold(g, obj, side, face) { g.updateMatrixWorld(true); const v = V(0, -.44, .06); g.parts['elbow' + side].localToWorld(v); obj.position.copy(v); if (face) obj.lookAt(face); }
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ mood: 'night', fogNear: 60, fogFar: 300, grass: 0x0b0e18 });
  scene.background = K.skyGradient('#040720', '#3a2a6a');
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .45; if (o.isDirectionalLight) o.intensity = .5; });
  const rim = new THREE.DirectionalLight(0x8fa8ff, 2.4); rim.position.set(3, 4, -6); scene.add(rim);
  const sky = K.skyline({ count: 80, w: 170, d: 50, z: -60, hMin: 5, hMax: 20, seed: 8 }); scene.add(sky);
  sky.lights((i, b) => (b.x0 > 55 ? 1 : (i % 9 === 0 ? .15 : 0)));          // last lights at the far edge, the rest dark
  const tw = K.twinTowers(.95); tw.position.set(4, 0, -95); scene.add(tw);
  const kt = K.klTower(.9); kt.position.set(-24, 0, -105); scene.add(kt);
  const st = K.starDome({ count: 5000, size: 5.5 }); st.fade = 1.3; scene.add(st); st.update(1.7);
  const g = K.dizzoHD(); scene.add(g);
  const c = K.candle(.3, 7, 0xffa050); c.scale.setScalar(.72); scene.add(c); c.update(.4);
  const halo = new THREE.PointLight(0xff9a40, 3, 2.2, 1.5); scene.add(halo);
  const ph = K.phone({ battery: 1, wifi: false }); ph.scale.setScalar(.6); scene.add(ph);
  const face = new THREE.PointLight(0xffb070, 4, 3, 1.6); scene.add(face);
  const ff = K.fireflies({ count: 50, w: 3, h: 2.2, d: 1.5, center: [0, 1.2, .6], size: .05, seed: 5, color: [1, .75, .45] }); scene.add(ff); ff.update(2.3);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(-.05, 1.5, 4.1); cam.lookAt(0, 2.5, 0);
    D.reset(g); g.rotation.y = .1; g.position.z = .1;
    const p = g.parts; p.head.rotation.set(-.1, -.12, -.04);
    p.armL.rotation.x = -1.25; p.armL.rotation.z = -.15; p.elbowL.rotation.x = -1.25;   // candle under the chin
    p.armR.rotation.z = 1.75; p.armR.rotation.x = -.35; p.elbowR.rotation.z = 1.0;       // phone up
    D.brows(g, -.75); p.browL.position.y = p.browR.position.y = .312;
    p.mouth.scale.set(.9, 5.0, 1.4); p.eyes.forEach(e => e.scale.setScalar(1.22));
    hold(g, c, 'L'); c.rotation.set(0, 0, 0); c.position.y -= .08;
    hold(g, ph, 'R', cam.position); ph.position.add(V(0, .12, .1));
    face.position.copy(c.position).add(V(0, .45, .35)); halo.position.copy(c.position).add(V(0, .3, .1));
  } };
} });
