const K = KAZ, D = K.D;
K.config({ hd: true });
K.shot({ dur: 1, hud: false, setup() {
  const scene = K.snowy(), cam = K.camera(40), c = K.crowd(8, { seed: 7, spread: 1.0 }); c.position.set(-1.5, 0, 0); c.children.forEach(p => p.rotation.y = 0); scene.add(c);
  const g = K.dizzoHD(); g.position.set(2.6, 0, .3); scene.add(g);
  return { scene, camera: cam, update(t) { cam.position.set(.5, 1.7, 7); cam.lookAt(.5, 1.2, -.5); c.children.forEach((p, i) => K.idle(p, t + i)); } };
} });
