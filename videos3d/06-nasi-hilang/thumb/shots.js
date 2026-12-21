/* TikTok cover for What If #6 — thumbnail-only hero shot (text is added by compose.js) */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ hd: true });
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const handPos = (g, s) => { g.updateMatrixWorld(true); return g.parts['elbow' + s].localToWorld(V(0, -.36, .03)); };
K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = K.outdoor({ fogNear: 40, fogFar: 220, fog: 0xd98a5a, grass: 0x4f8f3a });
  scene.background = K.skyGradient('#1d2560', '#ff8a3a');
  scene.traverse(o => { if (o.isHemisphereLight) o.intensity = .85; if (o.isDirectionalLight) { o.color.setHex(0xffc080); o.intensity = 2.0; } });
  const rim = new THREE.DirectionalLight(0xff9a4a, 3); rim.position.set(-3, 3, -6); scene.add(rim);
  [[-30, 34, -110, 2], [18, 28, -100, 1.6], [40, 40, -120, 2.2], [-4, 46, -130, 1.5]].forEach(([x, y, z, s], i) => { const c = K.cloud(s, i + 7); c.position.set(x, y, z); c.children.forEach(sp => sp.material.color.setHex(0xffc090)); scene.add(c); });
  const hall = K.clockHall({ snow: false }); hall.position.set(5, 0, -30); scene.add(hall);
  const tw = K.twinTowers(1.05); tw.position.set(-26, 0, -95); scene.add(tw);
  const kt = K.klTower(.9); kt.position.set(24, 0, -105); scene.add(kt);
  const fl = K.flag(20); fl.position.set(9, 0, -14); scene.add(fl);
  scene.add(K.road({ z: -20, along: 'x', length: 200, width: 7 }));
  [[-7, -6], [7, -6], [-12, -3], [12, -3]].forEach(([x, z]) => { const l = K.lampPost(4.2, 0xffc27a, 6); l.position.set(x, 0, z); scene.add(l); });
  // the mystery: covered plate on a glowing pedestal far behind
  const ts = K.tudungSaji(1.0); ts.position.set(-1.35, 3.25, -5.5); ts.rotation.set(.25, .3, -.12); scene.add(ts);
  const beam = K.lightBeam(16, 1.2); beam.position.set(-1.35, 0, -5.5); beam.set(1); scene.add(beam);
  const gl = new THREE.PointLight(0xffd890, 8, 6, 1.4); gl.position.set(-1.1, 3.0, -4.6); scene.add(gl);
  const q = K.mesh(new THREE.SphereGeometry(.05, 12, 8), K.mat(0xffe9a8, { emissive: 0xffd060, emissiveIntensity: 2 })); 
  const r0 = K.rng(9); for (let i = 0; i < 26; i++) { const sp = q.clone(); const a = r0() * PI * 2, rr = .4 + r0() * .8; sp.position.set(-1.35 + Math.cos(a) * rr, 2.6 + r0() * 1.6, -5.5 + Math.sin(a) * rr); sp.scale.setScalar(.4 + r0() * .8); scene.add(sp); }
  // crowd silhouettes rushing toward it
  const r = K.rng(5);
  for (let i = 0; i < 10; i++) { const p = K.personHD({ scale: .9, shirt: [0xe8333a, 0x2f6fd0, 0xf2c94c, 0x3aa86b, 0x9b59b6][i % 5], hijab: i % 3 === 1 ? [0xf06292, 0x26a69a, 0xffffff][i % 3] : undefined, skin: [0xc68a5a, 0xa86b42, 0xe0b08a][i % 3] }); p.position.set(-4 + i * .9 + (r() - .5) * .3, 0, -12 - r() * 3); p.rotation.y = PI + (r() - .5) * .6; D.reset(p); p.parts.armL.rotation.x = -2.6; p.parts.armR.rotation.x = -2.6; scene.add(p); }
  const g = K.dizzoHD(); scene.add(g);
  const ck0 = K.riceCooker(1.3); ck0.open(1); ck0.rotation.y = -PI / 2; const ck = new THREE.Group(); ck.add(ck0); scene.add(ck);
  const drops = [[-.2, .32, .12], [.21, .3, .12]].map(([x, y, z]) => { const d = K.mesh(new THREE.SphereGeometry(.03, 16, 12), K.mat(0x9fd4ff, { roughness: .05, transparent: true, opacity: .9 }), x, y, z); d.scale.y = 1.5; g.parts.head.add(d); return d; });
  const face = new THREE.PointLight(0xffb070, 2.0, 3, 1.5); scene.add(face);
  const cam = K.camera(46);
  return { scene, camera: cam, update() {
    cam.position.set(.05, 1.05, 3.5); cam.lookAt(0, 2.25, 0);
    D.reset(g); g.position.z = .2; g.rotation.y = -.08; const p = g.parts;
    p.head.rotation.set(-.12, .1, .05);
    ['L', 'R'].forEach(s => { p['arm' + s].rotation.x = -.45; p['arm' + s].rotation.z = s === 'R' ? .3 : -.3; p['elbow' + s].rotation.x = -1.15; });
    D.brows(g, -1); p.mouth.scale.set(1.1, 4.2, 1.3); p.eyes.forEach(e => e.scale.setScalar(1.3));
    const h = handPos(g, 'R').add(handPos(g, 'L')).multiplyScalar(.5); ck.position.set(h.x, h.y - .26, h.z + .12); ck.rotation.set(.85, 0, 0);
    face.position.set(.2, 2.0, 1.2);
  } };
} });
