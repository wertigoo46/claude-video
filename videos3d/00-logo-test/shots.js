/* Logo options (close-ups, shots 0-4) and colour palettes (shots 5-10) on the HD Dizzo */
const K = KAZ, D = K.D;
K.config({ hd: true, capIn: 0, capOut: 0 });
const shot = (opts, cam) => K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ mood: 'dusk' }), c = K.camera(34), g = K.dizzoHD(opts); scene.add(g);
  const key = new K.THREE.DirectionalLight(0xfff1dc, 1.2); key.position.set(2, 3, 6); scene.add(key);
  return { scene, camera: c, update() { c.position.set(...cam[0]); c.lookAt(...cam[1]); D.reset(g); g.rotation.y = .3; g.parts.mouth.scale.y = 2.2; } };
} });
['orbit', 'question', 'bubble', 'spiral', 'stamp'].forEach(logo => shot({ logo }, [[.5, 2.05, 1.45], [0, 1.93, 0]]));
['kuning', 'biru', 'ungu', 'merah', 'hijau', 'putih'].forEach(palette => shot({ logo: 'orbit', palette }, [[.9, 1.75, 3.1], [0, 1.45, 0]]));
