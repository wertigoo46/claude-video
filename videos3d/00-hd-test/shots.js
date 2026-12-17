/* HD Dizzo Guy test: K.dizzo({ hd: true }) + knee/elbow movement (D.alive, D.gesture, D.walk).
   QC: node studio3d/render.js videos3d/00-hd-test --stills --at 0.5 --size 1920x1080 */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hud: false });
const R = K.ramp;

// 0. before / after: low-poly (left) vs HD (right), both standing and talking
K.shot({ dur: 2, caption: 'Low-poly (left) vs HD (right)', setup() {
  const scene = K.gym(), cam = K.camera(32);
  const a = K.dizzo(), b = K.dizzo({ hd: true }); a.position.x = -.75; b.position.x = .75; a.rotation.y = .15; b.rotation.y = -.15; scene.add(a, b);
  return { scene, camera: cam, update(t) {
    cam.position.set(0, 1.35, 5.4); cam.lookAt(0, 1.1, 0);
    [a, b].forEach(g => { D.reset(g); D.alive(g, t); D.gesture(g, t + 3); D.talk(g, t + 3); });
  } };
} });

// 1. squat: knees and hips
K.shot({ dur: 2, caption: 'Knees: deep squat', setup() {
  const scene = K.gym(), cam = K.camera(32), g = K.dizzo({ hd: true }); g.rotation.y = PI / 2 - .55; scene.add(g);
  return { scene, camera: cam, update(t) {
    cam.position.set(.9, 1.05, 4.6); cam.lookAt(0, .75, 0);
    D.reset(g); D.squat(g, D.rep(t, 2, 0) * .9); D.brows(g, .6); D.talk(g, 4.1 + t);
  } };
} });

// 2. curl: elbows
K.shot({ dur: 2, caption: 'Elbows: dumbbell curl', setup() {
  const scene = K.gym(), cam = K.camera(30), g = K.dizzo({ hd: true }); g.rotation.y = -.45; scene.add(g);
  const dl = K.dumbbell(), dr = K.dumbbell(); scene.add(dl, dr); const v = new THREE.Vector3();
  return { scene, camera: cam, update(t) {
    cam.position.set(-1.4, 1.55, 3.4); cam.lookAt(0, 1.3, 0);
    D.reset(g); D.alive(g, t, .6); D.curl(g, .85 * D.rep(t, 1.6, .2), 'R'); D.curl(g, .85 * D.rep(t + .8, 1.6, .2), 'L'); D.brows(g, .7);
    g.updateMatrixWorld(true);
    [[dl, 'elbowL'], [dr, 'elbowR']].forEach(([d, e]) => { const el = g.parts[e]; el.localToWorld(v.set(0, -.38, 0)); d.position.copy(v); d.quaternion.copy(el.getWorldQuaternion(new THREE.Quaternion())); d.rotateY(PI / 2); });
  } };
} });

// 3. walk: knees + elbows swing
K.shot({ dur: 2, caption: 'Walking: knees and elbows bend', setup() {
  const scene = K.outdoor({ mood: 'dusk' }), cam = K.camera(32), g = K.dizzo({ hd: true }); g.rotation.y = PI / 2 - .35; scene.add(g);
  [[-5, -6, 1.3, 3], [6, -8, 1.5, 7], [-9, -14, 1.6, 11]].forEach(a => scene.add(K.tree(...a)));
  return { scene, camera: cam, update(t) {
    cam.position.set(.6 + (t - 1) * 1.1, 1.25, 5.2); cam.lookAt((t - 1) * 1.1, 1.0, 0);
    D.reset(g); D.walk(g, t * 6 + 1.48); g.position.x = (t - 1) * 1.1; D.talk(g, 6.3 + t);
  } };
} });

// 4. close-up: smooth head, skin and fabric texture
K.shot({ dur: 2, caption: 'Close-up: skin, cap and shirt fabric', setup() {
  const scene = K.gym(), cam = K.camera(26), g = K.dizzo({ hd: true }); g.rotation.y = .3; scene.add(g);
  return { scene, camera: cam, update(t) {
    cam.position.set(.35, 1.95, 1.55); cam.lookAt(0, 1.88, 0);
    D.reset(g); D.alive(g, t); D.gesture(g, 11 + t); D.brows(g, .3); D.talk(g, 11.4 + t);
  } };
} });

// 5. double-biceps flex
K.shot({ dur: 2, caption: 'Flex', setup() {
  const scene = K.gym(), cam = K.camera(32), g = K.dizzo({ hd: true }); scene.add(g);
  return { scene, camera: cam, update(t) {
    cam.position.set(.4, 1.45, 3.9); cam.lookAt(0, 1.25, 0);
    D.reset(g); D.alive(g, t, .7); D.flex(g, R(t, .1, .6)); D.talk(g, 19.2 + t);
  } };
} });
