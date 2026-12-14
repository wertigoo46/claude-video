/* AD2 logo with an orange shirt: 3 colour combos, close-up + full body */
const K = KAZ, D = K.D;
K.config({ hd: true, capIn: 0, capOut: 0 });
const shot = (opts, cam) => K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ mood: 'dusk' }), c = K.camera(34), g = K.dizzoHD(opts); scene.add(g);
  const key = new K.THREE.DirectionalLight(0xfff1dc, 1.2); key.position.set(2, 3, 6); scene.add(key);
  return { scene, camera: c, update() { c.position.set(...cam[0]); c.lookAt(...cam[1]); D.reset(g); g.rotation.y = .3; g.parts.mouth.scale.y = 2.2; } };
} });
['oren3'].forEach(palette => shot({ logo: 'orbitSpiralClean', palette }, [[.42, 2.08, 1.2], [0, 1.97, 0]]));
['oren3'].forEach(palette => shot({ logo: 'orbitSpiralClean', palette }, [[.9, 1.6, 3.6], [0, 1.15, 0]]));
K.shot({ dur: 1, hud: false, vignette: false, setup() {   // 3/4 side view of the cap
  const scene = K.outdoor({ mood: 'dusk' }), c = K.camera(30), g = K.dizzoHD(); scene.add(g);
  return { scene, camera: c, update() { c.position.set(.9, 2.15, 1.0); c.lookAt(0, 2.0, 0); D.reset(g); g.rotation.y = .2; } };
} });
