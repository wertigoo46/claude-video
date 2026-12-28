/* TikTok cover for What If #12 — thumbnail-only hero shot (text added by compose.js).
   Low angle across the dig site at dusk: the shaft glows from the core (embers, heat light from below), Dizzo at the far rim with a shovel,
   shocked, KLCC behind under a dramatic sunset. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { clamp, lerp } = K;
K.config({ hd: true }); K.cinematic();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _m4 = new THREE.Matrix4();
function reach(g, side, T) {
  const p = g.parts, sh = p['arm' + side], el = p['elbow' + side], m = Math.sign(sh.position.x); g.updateMatrixWorld(true);
  const d = p.torso.worldToLocal(T.clone()).sub(sh.position), a = .38, b = .34, L = clamp(d.length(), .16, a + b - .004), dn = d.clone().normalize();
  const pv = V(m * .7, -1, -.35); pv.addScaledVector(dn, -pv.dot(dn)).normalize();
  const along = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - along * along));
  const E = dn.clone().multiplyScalar(along).addScaledVector(pv, h), Hh = dn.clone().multiplyScalar(L);
  const u = E.clone().normalize(), f = Hh.clone().sub(E).normalize();
  const z = f.clone().addScaledVector(u, -f.dot(u)); if (z.lengthSq() < 1e-6) z.copy(pv).multiplyScalar(-1); z.normalize();
  const y = u.clone().negate(), x = new THREE.Vector3().crossVectors(y, z);
  _m4.makeBasis(x, y, z); sh.quaternion.setFromRotationMatrix(_m4); el.rotation.set(-Math.acos(clamp(f.dot(u), -1, 1)), 0, 0);
}
/** round-point shovel (penyodok): ash handle with D-grip, steel blade */
function shovel() { const g = new THREE.Group(); const wood = new THREE.MeshPhysicalMaterial({ color: 0xb08050, roughness: .55, clearcoat: .3 }), steel = new THREE.MeshPhysicalMaterial({ color: 0x9aa2a8, metalness: .85, roughness: .32 });
  g.add(K.mesh(new THREE.CylinderGeometry(.022, .022, 1.1, 16), wood, 0, .55, 0)); g.add(K.mesh(new THREE.TorusGeometry(.06, .014, 8, 24), wood, 0, 1.15, 0));
  const bl = new THREE.Shape(); bl.moveTo(-.13, 0); bl.lineTo(.13, 0); bl.quadraticCurveTo(.15, -.2, 0, -.32); bl.quadraticCurveTo(-.15, -.2, -.13, 0);
  const bg = new THREE.ExtrudeGeometry(bl, { depth: .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }); const pa = bg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, pa.getZ(i) + Math.pow(pa.getX(i) / .13, 2) * .03); bg.computeVertexNormals();
  g.add(K.mesh(bg, steel, 0, .02, 0)); g.add(K.mesh(new THREE.CylinderGeometry(.03, .022, .12, 16), steel, 0, .05, 0)); return g; }
function stickBetween(o, a, b) { const d = b.clone().sub(a); o.position.copy(a); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }

// hero (thumbnail only): worm's-eye view from INSIDE the shaft. Dizzo leans over the rim and stares down, lit orange from the core below;
// the Petronas Towers loom over the opening against a dusk storm sky; embers rise past the lens.
K.shot({ dur: 1, hud: false, vignette: true, setup() {
  const SZ = 0, HR = 3;
  const scene = K.outdoor({ skyTop: '#16204a', skyBottom: '#ff8a4a', fog: 0xc07a68, fogNear: 200, fogFar: 1600, grass: 0x4a6a3a }); K.envLight(scene, { top: 0xffb890, bottom: 0x3a2a40, strength: .35 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 1.6; o.color.setHex(0xffa070); o.position.set(-40, 30, -60); } if (o.isHemisphereLight) { o.intensity = .7; o.color.setHex(0xb0c0ff); } });
  const site = K.digSite(HR, { lights: 1 }); scene.add(site); K.cutGround(scene, [[0, 0, HR + .02]]);
  site.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.color.getHex() === 0) o.visible = false; if (o.isMesh && o.material && o.material.side === THREE.BackSide && o.geometry.type === 'CylinderGeometry') o.visible = false; });
  // laterite shaft wall: hi-res canvas (strata bands, pebbles, pick marks), warm from below
  const wc = document.createElement('canvas'); wc.width = 2048; wc.height = 1024; const x = wc.getContext('2d'); const WR = K.rng(31);
  for (let y = 0; y < 1024; y += 2) { const b = Math.sin(y * .021) * .5 + Math.sin(y * .057 + 1) * .3 + Math.sin(y * .13) * .15; const r = 150 + b * 26, gg = 72 + b * 16, bb = 40 + b * 10; x.fillStyle = `rgb(${r|0},${gg|0},${bb|0})`; x.fillRect(0, y, 2048, 2); }
  for (let i = 0; i < 9000; i++) { const px = WR() * 2048, py = WR() * 1024, rr = .6 + WR() * 2.4, l = WR(); x.fillStyle = l < .5 ? `rgba(60,24,10,${.25 + WR() * .3})` : `rgba(220,150,90,${.15 + WR() * .25})`; x.beginPath(); x.ellipse(px, py, rr * 1.4, rr, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 260; i++) { const px = WR() * 2048, py = WR() * 1024; x.strokeStyle = `rgba(50,20,8,${.2 + WR() * .25})`; x.lineWidth = 1 + WR() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (WR() - .5) * 20, py + 14 + WR() * 30); x.stroke(); }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 2.5); wt.anisotropy = 8;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(HR - .01, HR - .01, 30, 128, 1, true), new THREE.MeshStandardMaterial({ map: wt, color: 0x9a7060, roughness: .95, side: THREE.BackSide })); wall.position.y = -14.9; scene.add(wall);
  const tw = K.petronasHD(1.7, { lit: .6, crownGlow: 1 }); tw.position.set(1.5, 0, -44); tw.rotation.y = .12; scene.add(tw);
  [[-40, -120, 1.1], [44, -130, .9], [-70, -160, 1.3], [80, -170, 1.2]].forEach(([x, z, k], i) => { if (!K.cityTower) return; const c = K.cityTower(k * 14, k * 14, k * 62, { seed: i + 3, lit: .8 }); c.position.set(x, 0, z); scene.add(c); });
  const st = K.stormCloud(220, 6, 0x3a3048); st.position.set(40, 220, -380); scene.add(st);
  [[-34, 92, -120, 2.6], [30, 108, -130, 3], [-8, 130, -150, 3.4], [44, 70, -110, 2]].forEach(([x, y, z, k], i) => { const c = K.cloud(k * 4, i + 7); c.position.set(x, y, z); c.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.color && o.material.color.setHex(i % 2 ? 0xff9a70 : 0xb07090); } }); scene.add(c); });
  const hot = new THREE.PointLight(0xff6a20, 14, 22, 1.4); hot.position.set(0, -9, 0); scene.add(hot); const face = new THREE.PointLight(0xff8a3a, 5, 4, 1.5); face.position.set(0, -.9, -2.2); scene.add(face);
  const R = K.rng(12), N = 45, em = new THREE.InstancedMesh(new THREE.SphereGeometry(.006, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(3, 1.2, .25) }), N), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const a = R() * 6.28, r = R() * HR * .85, y = -1.5 + R() * 4.5; const sc = .8 + R() * 1.6; M.makeScale(sc, sc * (1.5 + R() * 2), sc); M.setPosition(Math.cos(a) * r * 1.3, y, -2.2 - R() * 3); em.setMatrixAt(i, M); } scene.add(em);
  const g = K.dizzoHD(); g.position.set(.1, .26, -HR - .45); g.rotation.y = 0; scene.add(g);
  const cam = K.camera(66); cam.near = .1; cam.far = 2600; cam.updateProjectionMatrix();
  return { scene, camera: cam, cine: { flare: 0, rays: .3, star: 0, bloom: .5, threshold: 1.25, aperture: .03, focus: 3.6, grade: { shadows: [.44, .46, .6], highlights: [.62, .5, .4] } }, update(t) {
    D.reset(g); D.idle(g, 0, 0); g.parts.torso.rotation.x = .75; g.parts.head.rotation.set(.45, .1, 0); D.brows(g, -1);
    g.parts.mouth.scale.set(1.6, 3.6, 1.4); g.parts.eyes.forEach(e => e.scale.setScalar(1.45));
    g.updateMatrixWorld(true); reach(g, 'L', V(-.42, .3, -HR - .1)); reach(g, 'R', V(.62, .3, -HR - .1));
    cam.position.set(.2, -2.3, -.6); cam.lookAt(.05, 6.6, -6.2); } }; } });
