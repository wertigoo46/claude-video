/* Final Dizzo What If look: full body, watch close-up, shoes close-up */
const K = KAZ, D = K.D;
K.config({ hd: true, capIn: 0, capOut: 0 });
const shot = (cam, pose) => K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ mood: 'dusk' }), c = K.camera(34), g = K.dizzoHD(); scene.add(g);
  const key = new K.THREE.DirectionalLight(0xfff1dc, 1.2); key.position.set(2, 3, 6); scene.add(key);
  return { scene, camera: c, update() { c.position.set(...cam[0]); c.lookAt(...cam[1]); D.reset(g); g.rotation.y = .3; pose && pose(g); } };
} });
shot([[.9, 1.6, 3.6], [0, 1.15, 0]], g => { g.parts.armL.rotation.z = -.5; g.parts.elbowL.rotation.z = -1.2; });
shot([[-1.0, 1.05, .75], [-.3, .98, 0]], g => { g.rotation.y = 0; });
shot([[.55, .45, 1.3], [0, .12, 0]]);
