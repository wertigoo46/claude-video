/* TikTok cover for What If #5 — thumbnail-only hero shot (text is added by compose.js) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const handPos = (g, s) => { g.updateMatrixWorld(true); return g.parts['elbow' + s].localToWorld(V(0, -.36, .03)); };
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ fogNear: 40, fogFar: 220, fog: 0xffb070, grass: 0x6a625a });
  scene.background = K.skyGradient('#2a2f7a', '#ff9a3a');
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .9; if (o.isDirectionalLight) { o.color.setHex(0xffc080); o.intensity = 2.2; } });
  const rim = new THREE.DirectionalLight(0xff8a3a, 3); rim.position.set(-3, 3, -6); scene.add(rim);
  const sn = K.sun(6); sn.position.set(-14, 9, -120); scene.add(sn);
  [[-30, 34, -110, 2], [18, 28, -100, 1.6], [40, 40, -120, 2.2], [-4, 46, -130, 1.5]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 4); c.position.set(x, y, z); c.children.forEach(sp => sp.material.color.setHex(0xffd0a0)); scene.add(c); });
  const tw = K.twinTowers(1.05); tw.position.set(5, 0, -90); scene.add(tw);
  const kt = K.klTower(.9); kt.position.set(-26, 0, -105); scene.add(kt);
  const w = K.warung({ w: 5.2 }); w.position.set(0, 0, -3.6); scene.add(w); w.banner.visible = false;
  [-2.2, 2.2].forEach((x, i) => { const tb = K.mamakTable(); tb.position.set(x, 0, -1.2); scene.add(tb); const s = K.ayamGepukSet(.8, { drink: false }); s.position.set(x, .74, -1.2); scene.add(s); });
  const g = K.dizzoHD(); scene.add(g);
  const set = K.ayamGepukSet(1.25); scene.add(set);
  const fl = K.flames(46, { w: .16, h: .9, seed: 3 }); scene.add(fl);
  const chs = [[-.62, 2.3, .3, .6], [.66, 2.45, .2, -.8], [-.7, 1.75, .5, 2.2], [.72, 1.8, .4, -2.4]].map(([x, y, z, r]) => { const c = K.chili(1.3); c.position.set(x, y, z); c.rotation.set(.3, r, r); scene.add(c); return c; });
  const drops = [[-.2, .32, .12], [.21, .3, .12], [.08, .43, .16]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.03, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); return d; });
  const ff = K.flames(30, { w: .5, h: 1.6, seed: 8, color: 0xff5a1a }); scene.add(ff);
  const face = new THREE.PointLight(0xffb070, 2.2, 3, 1.5); scene.add(face);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(.05, 1.05, 3.5); cam.lookAt(0, 2.25, 0);
    D.reset(g); g.position.z = .2; g.rotation.y = -.08; const p = g.parts;
    p.head.rotation.set(-.12, .1, .05);
    ['L', 'R'].forEach(s => { p['arm' + s].rotation.x = -.45; p['arm' + s].rotation.z = s === 'R' ? .3 : -.3; p['elbow' + s].rotation.x = -1.15; });   // plate held out in front
    D.brows(g, -.7); p.mouth.scale.set(1.1, 4.2, 1.3); p.eyes.forEach(e => e.scale.setScalar(1.25));
    const h = handPos(g, 'R').add(handPos(g, 'L')).multiplyScalar(.5); set.position.set(h.x, h.y + .07, h.z + .12); set.rotation.set(.55, PI, 0); set.update(1.2);
    fl.position.copy(set.parts.sambal.position).multiplyScalar(1.25).applyEuler(set.rotation).add(set.position); fl.update(1.3, .7);
    ff.visible = false;
    face.position.set(.2, 2.0, 1.2);
  } };
} });
