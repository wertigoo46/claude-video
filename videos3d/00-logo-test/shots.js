/* Orbit + Spiral logo options on the HD Dizzo cap */
const K = KAZ, D = K.D;
K.config({ hd: true, capIn: 0, capOut: 0 });
const shot = (opts, cam) => K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ mood: 'dusk' }), c = K.camera(34), g = K.dizzoHD(opts); scene.add(g);
  const key = new K.THREE.DirectionalLight(0xfff1dc, 1.2); key.position.set(2, 3, 6); scene.add(key);
  return { scene, camera: c, update() { c.position.set(...cam[0]); c.lookAt(...cam[1]); D.reset(g); g.rotation.y = .3; g.parts.mouth.scale.y = 2.2; } };
} });
[['orbitSpiral', 'kuning'], ['orbitSpiralClean', 'kuning'], ['orbitSpiralBadge', 'kuning'], ['orbitSpiral', 'biru'], ['orbitSpiralClean', 'ungu'], ['orbitSpiralBadge', 'merah']]
  .forEach(([logo, palette]) => shot({ logo, palette }, [[.42, 2.08, 1.2], [0, 1.97, 0]]));
