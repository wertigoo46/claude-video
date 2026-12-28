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
  const scene = K.outdoor({ skyTop: '#0c1030', skyBottom: '#ff7a3a', fog: 0xc07a68, fogNear: 200, fogFar: 1600, grass: 0x4a6a3a }); K.envLight(scene, { top: 0xffb890, bottom: 0x3a2a40, strength: .35 });
  scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 1.6; o.color.setHex(0xffa070); o.position.set(-40, 30, -60); } if (o.isHemisphereLight) { o.intensity = .7; o.color.setHex(0xb0c0ff); } });
  const site = K.digSite(HR, { lights: 1 }); scene.add(site); K.cutGround(scene, [[0, 0, HR + .02]]);
  site.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.color.getHex() === 0) o.visible = false; if (o.isMesh && o.material && o.material.side === THREE.BackSide && o.geometry.type === 'CylinderGeometry') o.visible = false; });
  // laterite shaft wall: hi-res canvas (strata bands, pebbles, pick marks), warm from below
  const wc = document.createElement('canvas'); wc.width = 2048; wc.height = 1024; const x = wc.getContext('2d'); const WR = K.rng(31);
  for (let y = 0; y < 1024; y += 2) { const b = Math.sin(y * .021) * .5 + Math.sin(y * .057 + 1) * .3 + Math.sin(y * .13) * .15; const r = 150 + b * 26, gg = 72 + b * 16, bb = 40 + b * 10; x.fillStyle = `rgb(${r|0},${gg|0},${bb|0})`; x.fillRect(0, y, 2048, 2); }
  for (let i = 0; i < 9000; i++) { const px = WR() * 2048, py = WR() * 1024, rr = .6 + WR() * 2.4, l = WR(); x.fillStyle = l < .5 ? `rgba(60,24,10,${.25 + WR() * .3})` : `rgba(220,150,90,${.15 + WR() * .25})`; x.beginPath(); x.ellipse(px, py, rr * 1.4, rr, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 260; i++) { const px = WR() * 2048, py = WR() * 1024; x.strokeStyle = `rgba(50,20,8,${.2 + WR() * .25})`; x.lineWidth = 1 + WR() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (WR() - .5) * 20, py + 14 + WR() * 30); x.stroke(); }
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 2.5); wt.anisotropy = 8;
  // glowing magma cracks (emissive map, same tiling as the wall)
  const cc = document.createElement('canvas'); cc.width = 2048; cc.height = 1024; const cx = cc.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, 2048, 1024); const CR = K.rng(19);
  const crack = (x0, y0, n, w) => { const pts = [[x0, y0]]; for (let i = 0; i < n; i++) { const [px, py] = pts[pts.length - 1]; pts.push([px + (CR() - .5) * 46, py + 5 + CR() * 16]); }
    [[w * 7, 'rgba(255,90,10,.10)'], [w * 3.5, 'rgba(255,120,20,.35)'], [w * 1.4, 'rgba(255,200,90,.9)'], [w * .6, 'rgba(255,250,210,1)']].forEach(([lw, c]) => { cx.strokeStyle = c; cx.lineWidth = lw; cx.lineJoin = 'round'; cx.beginPath(); pts.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); cx.stroke(); });
    return pts; };
  for (let i = 0; i < 90; i++) { const pts = crack(CR() * 2048, CR() * 1024 - 200, 22 + (CR() * 30 | 0), 1.6 + CR() * 2.6); for (let j = 0; j < 4; j++) { const q = pts[(CR() * pts.length) | 0]; crack(q[0], q[1], 6 + (CR() * 10 | 0), .8 + CR() * 1.2); } }
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.copy(wt.repeat); ct.anisotropy = 8;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(HR - .01, HR - .01, 30, 128, 1, true), new THREE.MeshStandardMaterial({ map: wt, color: 0x8a6050, roughness: .95, side: THREE.BackSide, emissive: 0xffffff, emissiveMap: ct, emissiveIntensity: 2.2 })); wall.position.y = -14.9; scene.add(wall);
  const tw = K.petronasHD(1.7, { lit: .6, crownGlow: 1 }); tw.position.set(1.5, 0, -44); tw.rotation.y = .12; scene.add(tw);
  [[-40, -120, 1.1], [44, -130, .9], [-70, -160, 1.3], [80, -170, 1.2]].forEach(([x, z, k], i) => { if (!K.cityTower) return; const c = K.cityTower(k * 14, k * 14, k * 62, { seed: i + 3, lit: .8 }); c.position.set(x, 0, z); scene.add(c); });
  const st = K.stormCloud(220, 6, 0x3a3048); st.position.set(40, 220, -380); scene.add(st);
  [[-34, 92, -120, 2.6], [30, 108, -130, 3], [-8, 130, -150, 3.4], [44, 70, -110, 2]].forEach(([x, y, z, k], i) => { const c = K.cloud(k * 4, i + 7); c.position.set(x, y, z); c.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.color && o.material.color.setHex(i % 2 ? 0xff9a70 : 0xb07090); } }); scene.add(c); });
  const hot = new THREE.PointLight(0xff6a20, 22, 24, 1.3); hot.position.set(0, -9, 0); scene.add(hot); const face = new THREE.PointLight(0xff7a2a, 9, 4, 1.4); face.position.set(0, -.6, -2.0); scene.add(face);
  const R = K.rng(12), N = 45, em = new THREE.InstancedMesh(new THREE.SphereGeometry(.006, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(3, 1.2, .25) }), N), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const a = R() * 6.28, r = R() * HR * .85, y = -1.5 + R() * 4.5; const sc = .8 + R() * 1.6; M.makeScale(sc, sc * (1.5 + R() * 2), sc); M.setPosition(Math.cos(a) * r * 1.3, y, -2.2 - R() * 3); em.setMatrixAt(i, M); } scene.add(em);
  // near-lens bokeh embers rising out of the hole
  const RB = K.rng(44), NB = 16, eb = new THREE.InstancedMesh(new THREE.SphereGeometry(.007, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(4, 1.6, .3) }), NB);
  for (let i = 0; i < NB; i++) { const a = RB() * 6.28, r = .4 + RB() * 1.6; M.makeScale(1, 1.6 + RB() * 2, 1); M.setPosition(Math.cos(a) * r * 1.2, -1.2 + RB() * 1.6, -1.6 + Math.sin(a) * r * .6); eb.setMatrixAt(i, M); } scene.add(eb);
  // laterite chunks tumbling into the hole
  for (let i = 0; i < 7; i++) { const rk = K.lumpy(.025 + RB() * .03, { seg: 14, amp: .3, freq: 3, seed: 20 + i, color: 0x7a3a1e, rough: 1 }); rk.position.set((i % 2 ? 1 : -1) * (.7 + RB() * .8), -.1 - RB() * 1.4, -2.85 + RB() * .5); rk.rotation.set(RB() * 6, RB() * 6, RB() * 6); scene.add(rk); }
  // light shafts streaming up the shaft walls from the core
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + .3, L = 9; const geo = new THREE.CylinderGeometry(.05, .3 + RB() * .25, L, 16, 12, true); const pa = geo.attributes.position, cl = new Float32Array(pa.count * 3); for (let j = 0; j < pa.count; j++) { const k = Math.pow(clamp(.5 - pa.getY(j) / L, 0, 1), 2.4) * .55; cl.set([k, k * .45, k * .12], j * 3); } geo.setAttribute('color', new THREE.BufferAttribute(cl, 3));
    const sh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); sh.position.set(Math.cos(a) * (HR - .5), -6.5, Math.sin(a) * (HR - .5)); scene.add(sh); }
  const cam = K.camera(66); cam.near = .1; cam.far = 2600; cam.updateProjectionMatrix();
  // lightning bolt behind the towers (jagged branching HDR tube) + flash light on the clouds
  { const RL = K.rng(8); const bolt = (p0, n, step, w) => { const pts = [p0.clone()]; for (let i = 0; i < n; i++) { const q = pts[pts.length - 1].clone(); q.add(V((RL() - .5) * step * 1.2, -step, (RL() - .5) * step * .4)); pts.push(q); } const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .1);
      const m = new THREE.Mesh(new THREE.TubeGeometry(c, n * 6, w, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5.5, 8), toneMapped: false })); scene.add(m); return pts; };
    cam.position.set(.15, -1.9, -.9); cam.lookAt(.05, 7.8, -5.6); cam.updateMatrixWorld(true); const dirB = V(.56, .22, .5).unproject(cam).sub(cam.position).normalize(); const B0 = cam.position.clone().addScaledVector(dirB, 80);
    const main = bolt(B0, 18, 3.6, .14); bolt(main[5], 8, 3, .09); bolt(main[9], 7, 3, .08); bolt(main[13], 5, 2.5, .07);
    const fl = new THREE.PointLight(0x9ab8ff, 900, 120, 1.6); fl.position.copy(B0).add(V(0, -20, -10)); scene.add(fl); }
  const g = K.dizzoHD(); g.position.set(.1, .26, -HR - .35); g.rotation.y = 0; g.noPlant = true; scene.add(g);
  return { scene, camera: cam, cine: { flare: 0, rays: .35, star: 0, bloom: .6, threshold: 1.2, aperture: .04, focus: 3.1, grade: { shadows: [.44, .46, .6], highlights: [.62, .5, .4] } }, update(t) {
    D.reset(g); D.idle(g, 0, 0); g.rotation.x = .42; g.parts.torso.rotation.x = .25; g.parts.head.rotation.set(.35, -.08, .06); D.brows(g, 1);
    g.parts.mouth.scale.set(2.3, 5.4, 1.6); g.parts.eyes.forEach(e => e.scale.setScalar(1.7)); 
    g.updateMatrixWorld(true); const hd = g.parts.head; reach(g, 'L', hd.localToWorld(V(-.24, -.04, .26))); reach(g, 'R', hd.localToWorld(V(.24, -.04, .26)));
    cam.position.set(.15, -1.9, -.9); cam.lookAt(.05, 7.8, -5.6); } }; } });
