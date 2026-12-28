/* Instagram poster for What If #12 (1080x1350, text added by compose.js). Movie-poster hero: the Earth split open with the
   to-scale layers blazing, a tunnel beam from KL to Ecuador, and Dizzo diving head-first into the KL end with a fire trail. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE, { clamp, lerp } = K;
K.config({ hd: true }); K.cinematic(); K.PRELOAD = K.PRELOAD_EARTH;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function faller() { const p = new THREE.Group(), d = K.dizzoHD(); d.position.y = -1.0; p.add(d); p.d = d; d.noPlant = true; p.noPlant = true; return p; }
function divePose(g) { const p = g.parts; D.reset(g); g.position.y = -1.0;
  p.armL.rotation.z = -2.75; p.armR.rotation.z = 2.75; p.armL.rotation.x = -.15; p.armR.rotation.x = -.15; p.elbowL.rotation.z = -.15; p.elbowR.rotation.z = .15;
  p.legL.rotation.x = -.15; p.legR.rotation.x = .25; p.kneeL.rotation.x = .35; p.kneeR.rotation.x = .9;
  p.head.rotation.x = -.35; p.mouth.scale.set(1.5, 3.8, 1.4); D.brows(g, -1); p.eyes.forEach(e => e.scale.setScalar(1.45)); }
/** fire trail: additive layered cones, white-hot at the body, orange to red at the tail */
function trail(len) { const g = new THREE.Group(); [[.08, 1, [4, 2.2, .8], .75], [.14, 1.2, [2.4, .8, .2], .4], [.22, 1.4, [1.2, .25, .06], .22]].forEach(([r, l, c, o]) => {
    const geo = new THREE.ConeGeometry(r, len * l, 48, 24, true); geo.translate(0, -len * l / 2, 0); { const pa = geo.attributes.position, cl = new Float32Array(pa.count * 3); for (let i = 0; i < pa.count; i++) { const k = Math.pow(Math.max(0, 1 + pa.getY(i) / (len * l)), 2.2); cl.set([k, k, k], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(cl, 3)); }
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, vertexColors: true });
    const ms = new THREE.Mesh(geo, m); ms.rotation.x = PI; g.add(ms); }); return g; }

K.shot({ dur: 1, hud: false, vignette: false, setup() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030c); if (K.starDome) scene.add(K.starDome());
  scene.add(new THREE.AmbientLight(0x2a3450, .45)); const sun = new THREE.DirectionalLight(0xfff0e0, 3.0); sun.position.set(1.5, 3, 4.5); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fc8ff, 1.6); rim.position.set(-4, 2, -4); scene.add(rim);
  const e = K.earth(1, { klUp: true, cut: true, hl: .6 }); scene.add(e); e.pin(...K.KL, 0xffd84a, .05); e.pin(...K.ECUADOR, 0x7fe08a, .05);
  const bm = K.beam(V(0, 1.02, 0), V(0, -1.02, 0), 0xffd84a, .007); bm.set(1); scene.add(bm);
  const coreL = new THREE.PointLight(0xff8a30, 6, 4, 1.5); coreL.position.set(.35, .2, .35); scene.add(coreL);
  // star field + nebula + distant Sun
  { const n = 4000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), RS = K.rng(77); for (let i = 0; i < n; i++) { const u = RS() * 2 - 1, a = RS() * 6.283, r = 600, q = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * q * r, u * r, Math.sin(a) * q * r], i * 3); const b = .4 + RS() ** 3 * 2.6, w = RS(); col.set([b * (w < .2 ? 1 : .85), b * .9, b * (w > .8 ? 1.2 : .95)], i * 3); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, toneMapped: false, depthWrite: false })));
    const nc = document.createElement('canvas'); nc.width = nc.height = 512; const x = nc.getContext('2d'); const RN = K.rng(3);
    for (let i = 0; i < 40; i++) { const cx = 256 + (RN() - .5) * 360, cy = 256 + (RN() - .5) * 260, rr = 40 + RN() * 140, gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); const c = i % 3 ? '90,60,200' : i % 2 ? '40,120,220' : '220,80,140'; gr.addColorStop(0, `rgba(${c},.03)`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.fillRect(0, 0, 512, 512); }
    const neb = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); neb.position.set(-420, 160, 260); neb.lookAt(3.7, 2, 1.55); scene.add(neb); }
  const sunP = V(-66, 26, 4); K.hdrSun(scene, sunP, { r: 2.2 });
  const key = new THREE.PointLight(0xfff0e0, 3, 3, 1.2); key.position.set(1.2, 2.3, 1.4); scene.add(key);
  // Dizzo (scaled) diving head-first at KL, fire trail + embers + speed streaks
  const S = .46, f = faller(); f.scale.setScalar(S); f.position.set(.02, 1.7, .03); f.rotation.set(PI + .15, 1.25, .1); scene.add(f);
  const tr = trail(1.0); tr.position.set(.02, 1.99, .03); tr.rotation.set(.12, 0, -.1); scene.add(tr);
  const R = K.rng(5), N = 140, em = new THREE.InstancedMesh(new THREE.SphereGeometry(.004, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2, .4), toneMapped: false }), N), M = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const y = 1.5 + R() * 1.6, sp = .1 + (y - 1.4) * .4; M.makeScale(1, 3 + R() * 4, 1); M.setPosition((R() - .5) * sp, y, (R() - .5) * sp); em.setMatrixAt(i, M); } scene.add(em);
  const cam = K.camera(52); cam.near = .02; cam.far = 3000; cam.updateProjectionMatrix();
  // MASK PASS: only Dizzo, flat white on black, no post
  scene.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite || o.isLight) o.visible = false; }); scene.background = new THREE.Color(0);
  const wm = new THREE.MeshBasicMaterial({ color: 0xffffff }); f.traverse(o => { if (o.isMesh) { o.visible = true; o.material = wm; } });
  return { scene, camera: cam, post: null, cine: { sun: sunP, flare: .18, star: .5, rays: .15, bloom: .35, threshold: 1.5, aperture: .06, focus: 3.9, grade: { shadows: [.42, .46, .62], highlights: [.64, .5, .38] } }, update(t) {
    e.update(.4); divePose(f.d);
    cam.position.set(3.7, 2.0, 1.55); cam.lookAt(-.05, 1.3, 0); } }; } });
