/* What If props for the 3D Kaz kit (loaded after dizzo.js). Weather, Malaysian landmarks, farm,
   market and everyday objects. Everything animatable is a pure function of time. */
(function () {
  const K = window.KAZ, THREE = K.THREE, { mat, mesh, box, cyl, ball, clamp, lerp, rng } = K;
  const SNOW = 0xf3f6fa;

  // ---------- weather ----------
  let flakeTex = null;
  function flake() {
    if (flakeTex) return flakeTex;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); flakeTex = new THREE.CanvasTexture(c); return flakeTex;
  }
  /** Falling snow in a box centred on `center`. Call .update(t) every frame. */
  function snowfall({ count = 2200, w = 16, h = 10, d = 16, center = [0, 0, 0], size = .09, speed = .9, seed = 3, opacity = .95 } = {}) {
    const r = rng(seed), base = [], pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) base.push([r() * w - w / 2, r() * h, r() * d - d / 2, .6 + r() * .8, r() * 6.28]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: flake(), transparent: true, opacity, depthWrite: false, color: 0xffffff }));
    pts.position.set(...center); pts.frustumCulled = false;
    pts.update = (t) => {
      base.forEach(([x, y, z, s, ph], i) => {
        pos[i * 3] = x + Math.sin(t * .9 * s + ph) * .25; pos[i * 3 + 1] = ((y - t * speed * s) % h + h) % h; pos[i * 3 + 2] = z + Math.cos(t * .7 * s + ph) * .2;
      });
      geo.attributes.position.needsUpdate = true;
    };
    pts.update(0); return pts;
  }
  /** Snowy daylight set: pale sky, white ground. thaw 0..1 turns it back to wet green. */
  function snowy({ mood } = {}) {
    const sc = K.outdoor({ skyTop: mood === 'sun' ? '#6fa8e6' : '#9db3c9', skyBottom: mood === 'sun' ? '#fde3b0' : '#e9eef3', fog: mood === 'sun' ? 0xf1e2c8 : 0xdde5ec, fogNear: 14, fogFar: 60, grass: SNOW });
    sc.ground = sc.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry');
    sc.thaw = k => sc.ground.material.color.setHex(SNOW).lerp(new THREE.Color(0x5f8f4a), k);
    return sc;
  }
  /** House with a snow cap on the roof. .melt(0..1) shrinks the cap. */
  function snowHouse(x, z, o = {}) {
    const h = K.house(x, z, o);
    const cap = mesh(new THREE.ConeGeometry(3.15, 1.38, 4), mat(SNOW), 0, 4.33, 0); cap.rotation.y = Math.PI / 4; cap.scale.set(1.04, 1, .9); h.add(cap);
    const ledge = box(6.1, .18, 5.1, SNOW, 0, 3.05, 0); h.add(ledge);
    h.melt = k => { cap.scale.set(1.04 * (1 - k * .6), Math.max(.01, 1 - k), .9 * (1 - k * .6)); cap.position.y = 4.33 + k * .55; ledge.scale.y = Math.max(.01, 1 - k); cap.visible = ledge.visible = k < .98; };
    return h;
  }
  /** Tree with snow on the upper leaves. */
  const snowTree = (x, z, s = 1, seed = 1) => K.tree(x, z, s, seed, [0x3f7a4a, SNOW, 0xe4ebf0]);
  function snowman({ scarf = 0xff7a1a } = {}) {
    const g = new THREE.Group();
    g.add(ball(.42, SNOW, 0, .38, 0), ball(.31, SNOW, 0, .98, 0), ball(.22, SNOW, 0, 1.42, 0));
    const ink = 0x16161c;
    [-.08, .08].forEach(x => g.add(ball(.03, ink, x, 1.48, .2)));
    [1.1, .95, .8].forEach(y => g.add(ball(.035, ink, 0, y, .3)));
    const nose = mesh(new THREE.ConeGeometry(.04, .22, 16), mat(0xff7a1a), 0, 1.42, .3); nose.rotation.x = Math.PI / 2; g.add(nose);
    const sc = mesh(new THREE.TorusGeometry(.2, .05, 12, 32), mat(scarf), 0, 1.24, 0); sc.rotation.x = Math.PI / 2; g.add(sc);
    g.add(box(.08, .32, .05, scarf, .14, 1.06, .17));
    [-1, 1].forEach(m => { const a = cyl(.018, .014, .6, 0x5b3b22, .45 * m, 1.1, 0, 6); a.rotation.z = -1.0 * m; g.add(a); });
    const hat = new THREE.Group(); hat.position.set(0, 1.6, 0); hat.add(cyl(.2, .2, .03, ink, 0, 0, 0, 24), cyl(.13, .13, .22, ink, 0, .12, 0, 24)); g.add(hat);
    return g;
  }

  // ---------- Malaysian landmarks ----------
  /** Stylised twin towers with a skybridge (height ~ 45 units at s = 1). */
  function twinTowers(s = 1) {
    const g = new THREE.Group(), steel = 0xc9d2dc;
    [-1, 1].forEach(m => {
      const t = new THREE.Group(); t.position.x = m * 5.2 * s;
      const tiers = [[3.2, 14], [2.9, 9], [2.6, 7], [2.2, 5], [1.8, 4], [1.4, 3], [1.0, 2.5]];
      let y = 0; tiers.forEach(([r, h], i) => { t.add(cyl(r * s, (r + .05) * s, h * s, i % 2 ? 0xb5c0cc : steel, 0, (y + h / 2) * s, 0, 16, { metalness: .5, roughness: .35 })); y += h; });
      t.add(cyl(.12 * s, .3 * s, 8 * s, steel, 0, (y + 4) * s, 0, 12, { metalness: .6, roughness: .3 }));
      t.add(cyl(3.3 * s, 3.3 * s, .5 * s, SNOW, 0, 14.25 * s, 0, 24));
      g.add(t);
    });
    g.add(box(7.4 * s, .9 * s, 1.2 * s, 0x8f9aa6, 0, 17 * s, 0));
    return g;
  }
  function klTower(s = 1) {
    const g = new THREE.Group();
    g.add(cyl(.9 * s, 1.5 * s, 26 * s, 0xd8dde3, 0, 13 * s, 0, 16));
    g.add(ball(3.2 * s, 0xcfd6de, 0, 27.5 * s, 0)); g.children[1].scale.y = .55;
    g.add(cyl(2.4 * s, 2.4 * s, .6 * s, SNOW, 0, 29.1 * s, 0, 24));
    g.add(cyl(.12 * s, .35 * s, 9 * s, 0xe9ecef, 0, 33.5 * s, 0, 10));
    return g;
  }
  function flagCanvas() {
    const c = document.createElement('canvas'); c.width = 1400; c.height = 700; const g = c.getContext('2d');
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#cc0001'; g.fillRect(0, i * 50, 1400, 50); }
    g.fillStyle = '#010066'; g.fillRect(0, 0, 700, 400);
    g.fillStyle = '#ffcc00'; g.beginPath(); g.arc(255, 200, 150, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#010066'; g.beginPath(); g.arc(300, 200, 128, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcc00'; g.beginPath();
    for (let i = 0; i < 28; i++) { const a = -Math.PI / 2 + i * Math.PI / 14, r = i % 2 ? 62 : 150; g.lineTo(480 + Math.cos(a) * r, 200 + Math.sin(a) * r); }
    g.fill(); return c;
  }
  /** Waving Malaysian flag on a pole. .update(t) */
  function flag(pole = 9) {
    const g = new THREE.Group();
    g.add(cyl(.07, .09, pole, 0xd9dde2, 0, pole / 2, 0, 12, { metalness: .5, roughness: .3 }), ball(.14, 0xe0b23a, 0, pole + .1, 0));
    const tx = new THREE.CanvasTexture(flagCanvas()); tx.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(3.2, 1.6, 24, 12); geo.translate(1.6, 0, 0);
    const p = geo.attributes.position, b = Float32Array.from(p.array);
    const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: .8 })); f.position.set(.08, pole - .9, 0); f.castShadow = true; g.add(f);
    g.update = t => { for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.array[i * 3 + 2] = Math.sin(x * 2.2 - t * 6) * .16 * (x / 3.2); p.array[i * 3 + 1] = b[i * 3 + 1] - x * .04 * (1 + Math.sin(t * 2)); } p.needsUpdate = true; geo.computeVertexNormals(); };
    g.update(0); return g;
  }
  /** Long colonial-style hall with arches and a clock tower (generic, not a copy of a real building). */
  function clockHall({ snow = true } = {}) {
    const g = new THREE.Group(), brick = 0xb5603a, cream = 0xf0e2c6, copper = 0x3f8f7a;
    g.add(box(22, 5, 4, brick, 0, 2.5, 0), box(22.4, .4, 4.4, cream, 0, 5.1, 0), box(22.4, .35, 4.4, cream, 0, 1.6, 0));
    for (let i = -9; i <= 9; i += 2) g.add(box(.9, 1.6, .1, 0x3a2a24, i, 3.3, 2.02), box(1.1, .2, .12, cream, i, 4.2, 2.03));
    g.add(box(3.4, 11, 3.4, brick, 0, 5.5, .4), box(3.6, .4, 3.6, cream, 0, 11.1, .4));
    const face = cyl(.9, .9, .1, 0xfaf6ee, 0, 9.4, 2.15, 32); face.rotation.x = Math.PI / 2; g.add(face);
    const hand = box(.08, .7, .04, 0x16161c, 0, 9.6, 2.22); g.add(hand);
    const dome = mesh(new THREE.SphereGeometry(1.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(copper), 0, 11.3, .4); dome.scale.y = 1.3; g.add(dome);
    if (snow) g.add(mesh(new THREE.SphereGeometry(1.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 4), mat(SNOW), 0, 11.3, .4));
    [-8, 8].forEach(x => { const d = mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(copper), x, 5.3, 0); g.add(d); if (snow) g.add(box(2.2, .25, 2.2, SNOW, x, 5.35, 0)); });
    if (snow) g.add(box(22.2, .25, 4.2, SNOW, 0, 5.4, 0));
    return g;
  }

  // ---------- home / shop ----------
  /** Standing fan. .update(t) spins the blades. */
  function standFan(color = 0xf2f2f2) {
    const g = new THREE.Group();
    g.add(cyl(.32, .36, .06, color, 0, .03, 0, 32), cyl(.03, .03, 1.1, 0xbfc4ca, 0, .6, 0, 12));
    const head = new THREE.Group(); head.position.set(0, 1.2, 0); g.add(head);
    head.add(ball(.12, color, 0, 0, -.12));
    const cage = mesh(new THREE.TorusGeometry(.34, .012, 8, 48), mat(0xd7dbe0), 0, 0, .02); head.add(cage);
    const rot = new THREE.Group(); rot.position.z = .02; head.add(rot);
    for (let i = 0; i < 3; i++) { const bl = box(.12, .3, .01, 0x7fb6e6, 0, .17, 0, { transparent: true, opacity: .85 }); const p = new THREE.Group(); p.rotation.z = i * 2.094; p.add(bl); rot.add(p); }
    rot.add(ball(.05, 0xff7a1a, 0, 0, .02));
    g.update = t => { rot.rotation.z = -t * 14; head.rotation.y = Math.sin(t * .8) * .5; };
    return g;
  }
  /** Big wall thermometer. .set(celsius) moves the liquid (range -10..40). */
  function thermometer(h = 3) {
    const g = new THREE.Group();
    g.add(box(.7, h + .6, .12, 0xf6f3ec, 0, h / 2 + .1, -.08));
    const tube = cyl(.1, .1, h, 0xffffff, 0, h / 2 + .25, 0, 24, { transparent: true, opacity: .35, roughness: .05 }); g.add(tube);
    const bulb = ball(.2, 0xe8333a, 0, .2, 0); g.add(bulb);
    const liq = cyl(.065, .065, 1, 0xe8333a, 0, 0, 0, 16); g.add(liq);
    for (let i = 0; i <= 10; i++) g.add(box(i % 5 ? .1 : .2, .02, .02, 0x16161c, -.2, .35 + i * (h - .2) / 10, 0));
    g.set = c => { const k = clamp((c + 10) / 50), L = .1 + k * (h - .2); liq.scale.y = L; liq.position.y = .3 + L / 2; const cold = clamp((10 - c) / 20); liq.material.color.setRGB(lerp(.91, .3, cold), lerp(.2, .6, cold), lerp(.23, 1, cold)); bulb.material.color.copy(liq.material.color); };
    g.set(30); return g;
  }
  /** Shop front with a sign; .rack shows empty hangers. */
  function shop(name = 'KEDAI', { wall = 0xf0e6d2, awning = 0xff7a1a } = {}) {
    const g = new THREE.Group();
    g.add(box(7, 4, 4, wall, 0, 2, -2), box(7.2, .3, 4.2, SNOW, 0, 4.15, -2));
    g.add(box(5.6, 2.6, .1, 0x9fc4dc, 0, 1.6, .02, { transparent: true, opacity: .45, roughness: .1 }));
    for (let i = 0; i < 7; i++) { const a = box(1, .12, 1.3, i % 2 ? awning : 0xffffff, -3 + i, 3.25, .5); a.rotation.x = .35; g.add(a); }
    const s = K.sign(name, 4.4, .8, { bg: '#16161c', color: '#ffffff' }); s.position.set(0, 3.75, .06); g.add(s);
    const rack = new THREE.Group(); rack.position.set(0, 0, -.9); g.add(rack);
    rack.add(cyl(.025, .025, 4, 0xbfc4ca, 0, 2.1, 0, 8)); rack.children[0].rotation.z = Math.PI / 2;
    [-1.8, 1.8].forEach(x => rack.add(cyl(.025, .025, 2.1, 0xbfc4ca, x, 1.05, 0, 8)));
    for (let i = 0; i < 9; i++) { const hg = mesh(new THREE.TorusGeometry(.12, .01, 6, 16, Math.PI), mat(0x8a8f96), -1.6 + i * .4, 1.95, 0); g.add(hg); hg.position.z = -.9; }
    return g;
  }
  /** Vegetable stall with crates. */
  function vegStall() {
    const g = new THREE.Group(), t = K.table({ w: 3, d: 1.2, h: .9, color: 0x8a5a32 }); g.add(t);
    const crate = (x, col, kind) => {
      g.add(box(.85, .25, .8, 0xc9a06a, x, 1.03, 0));
      const r = rng(Math.round(x * 10) + 5);
      for (let i = 0; i < 9; i++) {
        const px = x - .28 + (i % 3) * .28, pz = -.25 + Math.floor(i / 3) * .25;
        if (kind === 'carrot') { const c = mesh(new THREE.ConeGeometry(.05, .35, 12), mat(col), px, 1.25, pz); c.rotation.z = Math.PI / 2 + r() * .4; g.add(c); }
        else g.add(ball(kind === 'cabbage' ? .14 : .09, col, px, 1.27, pz));
      }
    };
    crate(-1, 0x7fbf4a, 'cabbage'); crate(0, 0xe8402e, 'tomato'); crate(1, 0xff8a1f, 'carrot');
    [-1.45, 1.45].forEach(x => g.add(cyl(.04, .04, 2.4, 0x6b4a2f, x, 1.2, -.5, 8)));
    const roof = box(3.4, .1, 1.8, 0xff7a1a, 0, 2.45, -.1); roof.rotation.x = -.15; g.add(roof); g.add(box(3.45, .12, 1.85, SNOW, 0, 2.53, -.1));
    return g;
  }

  // ---------- farm ----------
  /** Durian tree; .freeze(k) browns the leaves. */
  function durianTree(x = 0, z = 0, s = 1) {
    const g = new THREE.Group(), leaf = mat(0x3f8a3a), fruit = mat(0x8a9a3a);
    g.add(cyl(.22 * s, .32 * s, 3 * s, 0x6b4a2f, 0, 1.5 * s, 0, 10));
    const r = rng(11);
    for (let i = 0; i < 5; i++) { const m = mesh(new THREE.SphereGeometry((1.1 + r() * .4) * s, 24, 16), leaf, (r() - .5) * 1.6 * s, (3.1 + r() * 1.2) * s, (r() - .5) * 1.6 * s); g.add(m); }
    for (let i = 0; i < 6; i++) {
      const d = new THREE.Group(); d.position.set((r() - .5) * 2 * s, 2.4 * s + r() * .5, (r() - .5) * 2 * s + 1 * s);
      d.add(mesh(new THREE.SphereGeometry(.22 * s, 20, 14), fruit));
      for (let j = 0; j < 14; j++) { const sp = mesh(new THREE.ConeGeometry(.04 * s, .1 * s, 6), fruit); const v = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize(); sp.position.copy(v.clone().multiplyScalar(.22 * s)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); d.add(sp); }
      g.add(d);
    }
    g.position.set(x, 0, z);
    g.freeze = k => { leaf.color.setHex(0x3f8a3a).lerp(new THREE.Color(0x8a6a3a), k).lerp(new THREE.Color(0xe8eef3), k * .35); fruit.color.setHex(0x8a9a3a).lerp(new THREE.Color(0x6a5a3a), k); };
    return g;
  }
  /** Oil palm; .freeze(k) */
  function oilPalm(x = 0, z = 0, s = 1, seed = 2) {
    const g = new THREE.Group(), fr = mat(0x3f8a3a), r = rng(seed);
    g.add(cyl(.28 * s, .36 * s, 3.2 * s, 0x5b4632, 0, 1.6 * s, 0, 10));
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Group(); p.position.y = 3.2 * s; p.rotation.y = i / 12 * Math.PI * 2 + r() * .2;
      const f = mesh(new THREE.ConeGeometry(.35 * s, 2.6 * s, 4), fr, 0, 0, 1.3 * s); f.rotation.x = Math.PI / 2; f.scale.set(1, 1, .15);
      const tilt = new THREE.Group(); tilt.rotation.x = .35 + r() * .5 + (i % 2) * .3; tilt.add(f); p.add(tilt); g.add(p);
    }
    g.add(ball(.35 * s, 0x8a3a1a, 0, 3.05 * s, .2 * s));
    g.position.set(x, 0, z);
    g.freeze = k => fr.color.setHex(0x3f8a3a).lerp(new THREE.Color(0x8f7a4a), k).lerp(new THREE.Color(0xe8eef3), k * .3);
    return g;
  }
  /** Paddy field (instanced blades) with water between rows. .freeze(k) */
  function paddy({ w = 12, d = 8, rows = 26, per = 40 } = {}) {
    const g = new THREE.Group(), r = rng(9);
    g.add(box(w + .4, .1, d + .4, 0x6a8fa8, 0, .05, 0, { roughness: .2 }));
    const blade = new THREE.ConeGeometry(.035, .55, 4); blade.translate(0, .275, 0);
    const m = mat(0x6fbf3a), inst = new THREE.InstancedMesh(blade, m, rows * per), o = new THREE.Object3D();
    let n = 0;
    for (let i = 0; i < rows; i++) for (let j = 0; j < per; j++) { o.position.set(-w / 2 + (j + r() * .3) * w / per, .1, -d / 2 + i * d / rows); o.rotation.set((r() - .5) * .4, r() * 3, (r() - .5) * .4); o.scale.setScalar(.8 + r() * .5); o.updateMatrix(); inst.setMatrixAt(n++, o.matrix); }
    inst.castShadow = true; g.add(inst);
    g.freeze = k => { m.color.setHex(0x6fbf3a).lerp(new THREE.Color(0xb59a5a), k).lerp(new THREE.Color(0xeef2f5), k * .4); g.children[0].material.color.setHex(0x6a8fa8).lerp(new THREE.Color(0xdfeaf2), k); };
    return g;
  }

  // ---------- creatures / sky / water ----------
  /** Aedes mosquito: black with white stripes. .freeze(k) turns it icy. */
  function mosquito(s = 1) {
    const g = new THREE.Group(), body = mat(0x1a1a20), ice = mat(0xbfe3ff, { roughness: .1, transparent: true, opacity: 0 });
    const ab = mesh(new THREE.CapsuleGeometry(.05 * s, .22 * s, 8, 16), body, 0, 0, -.1 * s); ab.rotation.x = Math.PI / 2 - .3; g.add(ab);
    for (let i = 0; i < 3; i++) { const st = mesh(new THREE.TorusGeometry(.051 * s, .012 * s, 6, 20), mat(0xffffff), 0, -.03 * s * i + .02 * s, -.06 * s - i * .06 * s); st.rotation.x = -.3; g.add(st); }
    g.add(mesh(new THREE.SphereGeometry(.07 * s, 16, 12), body, 0, .03 * s, .07 * s), mesh(new THREE.SphereGeometry(.045 * s, 16, 12), body, 0, .05 * s, .16 * s));
    const nose = mesh(new THREE.CylinderGeometry(.006 * s, .004 * s, .18 * s, 6), body, 0, .02 * s, .27 * s); nose.rotation.x = Math.PI / 2 + .3; g.add(nose);
    const wm = new THREE.MeshStandardMaterial({ color: 0xdde8f2, transparent: true, opacity: .45, side: THREE.DoubleSide });
    g.wings = [-1, 1].map(m => { const p = new THREE.Group(); p.position.set(.03 * s * m, .08 * s, .04 * s); const wg = new THREE.Mesh(new THREE.PlaneGeometry(.26 * s, .07 * s), wm); wg.position.x = .13 * s * m; p.add(wg); g.add(p); return p; });
    for (let i = 0; i < 6; i++) { const m = i % 2 ? 1 : -1, l = mesh(new THREE.CylinderGeometry(.005 * s, .004 * s, .3 * s, 4), body, .09 * s * m, -.06 * s, (.1 - Math.floor(i / 2) * .07) * s); l.rotation.z = .9 * m; g.add(l); }
    const shell = mesh(new THREE.SphereGeometry(.24 * s, 24, 16), ice, 0, 0, .02 * s); shell.scale.set(.9, .8, 1.5); g.add(shell);
    g.flap = t => g.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 60) * .7 * (i ? -1 : 1));
    g.freeze = k => { body.color.setHex(0x1a1a20).lerp(new THREE.Color(0x9fbfd8), k * .6); ice.opacity = k * .55; };
    return g;
  }
  /** Glowing sun disc with a soft halo. */
  function sun(r = 3) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffe9a8, fog: false })));
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,220,140,.9)'); gr.addColorStop(.4, 'rgba(255,180,90,.35)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(r * 7); g.add(halo);
    return g;
  }
  /** Flood water plane. .set(level, t) sets height and ripples. */
  function water(size = 80) {
    const geo = new THREE.PlaneGeometry(size, size, 60, 60); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, b = Float32Array.from(p.array);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x6f8f8a, roughness: .15, metalness: .1, transparent: true, opacity: .88 }));
    m.receiveShadow = true;
    m.set = (lvl, t) => { m.position.y = lvl; for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2]; p.array[i * 3 + 1] = Math.sin(x * .8 + t * 2) * .04 + Math.cos(z * .9 - t * 1.6) * .04; } p.needsUpdate = true; geo.computeVertexNormals(); };
    return m;
  }
  /** Arrow pointing up (price rise etc.). */
  function upArrow(color = 0xe8333a) {
    const g = new THREE.Group(); g.add(box(.5, 1.4, .25, color, 0, .7, 0)); g.add(mesh(new THREE.ConeGeometry(.6, .8, 4), mat(color), 0, 1.75, 0)); g.children[1].rotation.y = Math.PI / 4; return g;
  }

  // ---------- smooth extras (same build as the HD Dizzo, no cap/logo) ----------
  const SKINS = [0xe8bf98, 0xd59b72, 0xc08458, 0xa66a42, 0xf0cfae], SHIRTS = [0x3f6fd0, 0xc23b3b, 0x3f9a6a, 0x7a4fc2, 0xe0b23a, 0x2fa3b0, 0xd9668f, 0x5f6b7a];
  const PANTS = [0x2c3a5a, 0x3a3a42, 0x5a4a3a, 0x1f2a44], HAIRS = [0x16110d, 0x2a1d14, 0x4a3324], HIJABS = [0xe9d8c4, 0x2f4f7a, 0xc96a7a, 0x6a8f6a, 0x3a3a48, 0xd9c26a];
  /** Smooth townsperson. o: shirt, pants, skin, hair, longHair, hijab (colour or null) */
  function personHD(o = {}) {
    o = Object.assign({ pants: PANTS[0] }, o); if (o.hijab && o.longSleeves === undefined) o.longSleeves = true;   // tudung = baju lengan panjang
    const g = K.dizzoHD(Object.assign({ dizzoCap: false, badge: false, watch: false, shirt: SHIRTS[0], shorts: o.pants, shoes: 0x2a2a30, soles: 0xeeeeee }, o));
    g.scale.setScalar(o.scale || .94); return g;
  }
  /** Crowd of varied smooth people (some in tudung), same layout as the kit's crowd(). */
  function crowdHD(n = 8, { seed = 5, spread = 1.1 } = {}) {
    const r = rng(seed), g = new THREE.Group(), pick = a => a[Math.floor(r() * a.length)];
    for (let i = 0; i < n; i++) {
      const woman = r() > .5, hijab = woman && r() > .3 ? pick(HIJABS) : null;
      const pn = personHD({ shirt: pick(SHIRTS), pants: pick(PANTS), skin: pick(SKINS), hair: pick(HAIRS), longHair: woman && !hijab, hijab, scale: .88 + r() * .1 });
      pn.position.set((i % 4) * spread + (r() - .5) * .4, 0, -Math.floor(i / 4) * spread + (r() - .5) * .4); pn.rotation.y = (r() - .5) * .8; g.add(pn);
    }
    return g;
  }
  const crowdLow = K.crowd;
  K.crowd = (n, o) => K.HD ? crowdHD(n, o) : crowdLow(n, o);

  /** Street lamp with a warm glowing head and a real point light. */
  function lampPost(h = 3.4, color = 0xffb661, intensity = 6) {
    const g = new THREE.Group(), dark = 0x22252c;
    g.add(cyl(.06, .09, h, dark, 0, h / 2, 0, 16, { metalness: .4, roughness: .4 }), cyl(.16, .2, .12, dark, 0, .06, 0, 16));
    g.add(box(.5, .05, .05, dark, .22, h - .05, 0));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe2b0, fog: false })));
    g.children[g.children.length - 1].position.set(.42, h - .22, 0);
    g.add(cyl(.17, .1, .14, dark, .42, h - .1, 0, 20));
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,200,130,.9)'); gr.addColorStop(.35, 'rgba(255,170,90,.3)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(.42, h - .22, 0); halo.scale.setScalar(1.6); g.add(halo);
    const pl = new THREE.PointLight(color, intensity, 9, 1.6); pl.position.set(.42, h - .35, 0); g.add(pl);
    return g;
  }
  /** Warm lit windows for a K.house / snowHouse (front face). */
  function litWindows(house, color = 0xffc27a) {
    [-1.9, 1.9].forEach(x => house.add(box(1.1, .9, .04, color, x, 1.7, 2.56, { emissive: color, emissiveIntensity: 1.4 })));
    return house;
  }
  /** Blue-hour look on an existing outdoor scene: darker sky, dim cool lights. */
  function blueHour(sc, top = '#141d38', bottom = '#c98a6a') {
    sc.background = K.skyGradient(top, bottom); sc.fog.color.setHex(0x3a4560); sc.fog.near = 14; sc.fog.far = 90;
    sc.traverse(o => { if (o.isHemisphereLight) { o.intensity = .45; o.color.setHex(0x7f93c9); } if (o.isDirectionalLight) { o.intensity *= .22; o.color.setHex(0x9fb4ff); } });
    return sc;
  }

  // ---------- nature / kampung (episode 2: dunia tanpa nyamuk) ----------
  const glowTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (t = new THREE.CanvasTexture(c)); }; })();
  /** Small fish. .swim(t) wags the tail. */
  function fish(color = 0xff8a3a, s = 1) {
    const g = new THREE.Group(), b = mesh(new THREE.SphereGeometry(.16 * s, 32, 20), mat(color, { roughness: .35 })); b.scale.set(.55, .8, 1.5); g.add(b);
    const tail = new THREE.Group(); tail.position.z = -.22 * s; g.add(tail);
    const tf = mesh(new THREE.ConeGeometry(.12 * s, .2 * s, 3), mat(color, { roughness: .35 }), 0, 0, -.08 * s); tf.rotation.x = -Math.PI / 2; tf.scale.set(.25, 1, 1); tail.add(tf);
    const fin = mesh(new THREE.ConeGeometry(.06 * s, .14 * s, 3), mat(color), 0, .12 * s, -.02 * s); fin.scale.set(.2, 1, 1); g.add(fin);
    [-1, 1].forEach(m => { g.add(ball(.026 * s, 0xffffff, .07 * s * m, .04 * s, .14 * s)); g.add(ball(.014 * s, 0x16161c, .085 * s * m, .045 * s, .155 * s)); });
    g.swim = t => { tail.rotation.y = Math.sin(t * 12) * .5; b.rotation.y = Math.sin(t * 12 + 1) * .06; };
    return g;
  }
  /** Cartoon frog. .croak(t) puffs the throat. */
  function frog(color = 0x5fae44) {
    const g = new THREE.Group(), m = mat(color, { roughness: .45 }), belly = mat(0xd9e8a0);
    const body = mesh(new THREE.SphereGeometry(.22, 32, 20), m, 0, .17, 0); body.scale.set(1.1, .75, 1.15); g.add(body);
    const throat = mesh(new THREE.SphereGeometry(.12, 24, 16), belly, 0, .13, .18); throat.scale.set(1, .7, .7); g.add(throat);
    [-1, 1].forEach(s => {
      g.add(mesh(new THREE.SphereGeometry(.085, 24, 16), m, .1 * s, .32, .1)); g.add(ball(.06, 0xffffff, .11 * s, .35, .15)); g.add(ball(.032, 0x16161c, .115 * s, .36, .2));
      const leg = mesh(new THREE.SphereGeometry(.1, 20, 14), m, .2 * s, .08, -.08); leg.scale.set(.8, .55, 1.4); g.add(leg);
      const foot = mesh(new THREE.SphereGeometry(.06, 16, 10), m, .14 * s, .02, .2); foot.scale.set(1.3, .35, 1); g.add(foot);
    });
    const mouth = box(.2, .012, .02, 0x2f5a2a, 0, .2, .245); g.add(mouth);
    g.croak = t => { const k = Math.max(0, Math.sin(t * 5)); throat.scale.set(1 + k * .5, .7 + k * .5, .7 + k * .6); };
    return g;
  }
  /** Mosquito larva (jentik-jentik): segmented dark body. .wiggle(t) */
  function larva(s = 1) {
    const g = new THREE.Group(), m = mat(0x3a3328, { roughness: .4, transparent: true, opacity: .9 }), segs = [];
    for (let i = 0; i < 5; i++) { const p = new THREE.Group(); p.position.y = i ? -.05 * s : 0; (segs[i - 1] || g).add(p); p.add(mesh(new THREE.SphereGeometry((.028 - i * .003) * s, 12, 8), m)); segs.push(p); }
    g.add(ball(.034 * s, 0x2a241c, 0, .035 * s, 0));
    g.wiggle = t => segs.forEach((p, i) => p.rotation.z = Math.sin(t * 9 - i) * .45);
    return g;
  }
  /** Swallow-like bird with a forked tail. .flap(t) */
  function bird(color = 0x1f2a44, s = 1) {
    const g = new THREE.Group(), m = mat(color, { roughness: .5 });
    const b = mesh(new THREE.CapsuleGeometry(.05 * s, .16 * s, 8, 16), m); b.rotation.x = Math.PI / 2; g.add(b);
    g.add(ball(.045 * s, 0xf2e6d8, 0, -.02 * s, .07 * s)); g.children[1].scale.set(1, .8, 1.2);
    [-1, 1].forEach(k => { const t = mesh(new THREE.ConeGeometry(.02 * s, .16 * s, 6), m, .03 * s * k, 0, -.18 * s); t.rotation.x = -Math.PI / 2; t.rotation.z = .25 * k; g.add(t); });
    g.wings = [-1, 1].map(k => { const p = new THREE.Group(); p.position.set(.04 * s * k, .02 * s, .02 * s); const w = mesh(new THREE.ConeGeometry(.06 * s, .34 * s, 3), m, .17 * s * k, 0, 0); w.rotation.z = -Math.PI / 2 * k; w.scale.set(1, 1, .12); p.add(w); g.add(p); return p; });
    g.flap = t => g.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 16) * .7 * (i ? -1 : 1));
    return g;
  }
  /** Fruit bat / kelawar. .flap(t) */
  function bat(s = 1) {
    const g = new THREE.Group(), m = mat(0x2a2228, { roughness: .6 }), wm = mat(0x3a2e36, { side: THREE.DoubleSide, roughness: .7 });
    const b = mesh(new THREE.SphereGeometry(.07 * s, 20, 14), m); b.scale.set(1, 1.3, 1); g.add(b); g.add(ball(.05 * s, 0x2a2228, 0, .09 * s, .02 * s));
    [-1, 1].forEach(k => { const e = mesh(new THREE.ConeGeometry(.018 * s, .05 * s, 8), m, .025 * s * k, .14 * s, .02 * s); g.add(e); });
    const shape = new THREE.Shape(); shape.moveTo(0, .05); shape.quadraticCurveTo(.15, .1, .32, .06); shape.lineTo(.26, -.02); shape.quadraticCurveTo(.2, .01, .17, -.04); shape.quadraticCurveTo(.11, -.01, .07, -.06); shape.quadraticCurveTo(.04, -.02, 0, -.05);
    const wg = new THREE.ShapeGeometry(shape); wg.scale(s, s, s);
    g.wings = [-1, 1].map(k => { const p = new THREE.Group(); p.position.x = .04 * s * k; const w = new THREE.Mesh(wg, wm); w.scale.x = k; w.castShadow = true; p.add(w); g.add(p); return p; });
    g.flap = t => g.wings.forEach((w, i) => w.rotation.y = Math.sin(t * 13) * .8 * (i ? -1 : 1));
    return g;
  }
  /** Dragonfly / pepatung. .flap(t) */
  function dragonfly(color = 0x2fa3b0, s = 1) {
    const g = new THREE.Group(), m = mat(color, { roughness: .3, metalness: .3 });
    const ab = mesh(new THREE.CylinderGeometry(.012 * s, .018 * s, .36 * s, 10), m, 0, 0, -.16 * s); ab.rotation.x = Math.PI / 2; g.add(ab);
    g.add(mesh(new THREE.SphereGeometry(.035 * s, 16, 12), m), ball(.028 * s, 0x2a6a3a, 0, 0, .05 * s));
    const wm = new THREE.MeshStandardMaterial({ color: 0xe6f2ff, transparent: true, opacity: .4, side: THREE.DoubleSide });
    g.wings = [];
    [[.0, 1], [-.05, .9]].forEach(([z, l]) => [-1, 1].forEach(k => { const p = new THREE.Group(); p.position.set(0, .02 * s, z * s); const w = new THREE.Mesh(new THREE.PlaneGeometry(.22 * s * l, .05 * s), wm); w.rotation.x = -Math.PI / 2; w.position.x = .11 * s * l * k; p.add(w); g.add(p); g.wings.push([p, k]); }));
    g.flap = t => g.wings.forEach(([p, k], i) => p.rotation.z = Math.sin(t * 40 + i) * .35 * k);
    return g;
  }
  /** Blinking fireflies (kelip-kelip). .update(t) */
  function fireflies({ count = 120, w = 12, h = 3, d = 10, center = [0, 0, 0], size = .14, seed = 4, color = [1, .95, .45] } = {}) {
    const r = rng(seed), base = [], pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) base.push([r() * w - w / 2, .3 + r() * h, r() * d - d / 2, r() * 6.28, .6 + r() * 1.4]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pts.position.set(...center); pts.frustumCulled = false;
    pts.update = t => { base.forEach(([x, y, z, ph, sp], i) => {
      pos[i * 3] = x + Math.sin(t * .5 * sp + ph) * .4; pos[i * 3 + 1] = y + Math.sin(t * .7 * sp + ph * 2) * .25; pos[i * 3 + 2] = z + Math.cos(t * .4 * sp + ph) * .4;
      const b = Math.pow(Math.max(0, Math.sin(t * 1.6 * sp + ph * 3)), 3); col[i * 3] = color[0] * b; col[i * 3 + 1] = color[1] * b; col[i * 3 + 2] = color[2] * b; });
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; };
    pts.update(0); return pts;
  }
  /** Moon with a soft cool halo. */
  function moon(r = 2) {
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshBasicMaterial({ color: 0xf4f0dc, fog: false })));
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xb8c8ff, transparent: true, opacity: .55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); h.scale.setScalar(r * 6); g.add(h);
    return g;
  }
  /** Malay wooden kampung house on stilts with stairs and a zinc roof. lit: warm windows. */
  function kampungHouse({ wall = 0x9a6a42, roof = 0x8a8f96, trim = 0xf3ead8, lit = false } = {}) {
    const g = new THREE.Group(), wood = 0x6b4a2f;
    [[-2.3, -1.6], [2.3, -1.6], [-2.3, 1.6], [2.3, 1.6], [0, -1.6], [0, 1.6]].forEach(([x, z]) => g.add(cyl(.1, .12, 1.3, wood, x, .65, z, 8)));
    g.add(box(5, .15, 3.6, wood, 0, 1.35, 0), box(5, 2.2, 3.4, wall, 0, 2.5, -.1));
    for (let i = 0; i < 9; i++) g.add(box(.03, 2.2, .02, 0x7a5232, -2.4 + i * .6, 2.5, 1.61));
    const rf = (k) => { const p = box(5.6, .1, 2.6, roof, 0, 4.15, 1.0 * k, { metalness: .5, roughness: .4 }); p.rotation.x = .62 * k; return p; };
    g.add(rf(1), rf(-1)); g.add(box(.2, 1.4, 3.6, trim, 2.5, 4.0, -.1)); g.children[g.children.length - 1].scale.set(.1, 1, 1);
    const gable = mesh(new THREE.ConeGeometry(2.0, 1.4, 3), mat(wall), 2.45, 4.05, -.1); gable.rotation.set(0, 0, Math.PI / 2); gable.scale.set(1, .06, 1); g.add(gable);
    const gable2 = gable.clone(); gable2.position.x = -2.45; g.add(gable2);
    const wc = lit ? 0xffc27a : 0x2f2a26;
    [-1.5, 1.5].forEach(x => { g.add(box(.9, .9, .05, wc, x, 2.7, 1.62, lit ? { emissive: wc, emissiveIntensity: 1.4 } : undefined)); g.add(box(1.05, .08, .08, trim, x, 2.2, 1.65)); });
    g.add(box(.85, 1.6, .05, 0x5a3a22, 0, 2.2, 1.62));
    for (let i = 0; i < 5; i++) g.add(box(1, .06, .3, wood, 0, .25 + i * .25, 2.1 + (4 - i) * .22));
    return g;
  }
  /** Leaning coconut tree. */
  function coconutTree(x = 0, z = 0, s = 1, seed = 3) {
    const g = new THREE.Group(), r = rng(seed), lean = (r() - .5) * .5;
    for (let i = 0; i < 8; i++) g.add(cyl(.16 * s, .18 * s, .7 * s, i % 2 ? 0x7a6046 : 0x6b5240, lean * i * i * .04 * s, (.35 + i * .68) * s, 0, 10));
    const top = new THREE.Group(); top.position.set(lean * 2.56 * s, 5.5 * s, 0); g.add(top);
    const fr = mat(0x4f8f3a);
    for (let i = 0; i < 9; i++) { const p = new THREE.Group(); p.rotation.y = i / 9 * 6.28 + r() * .3; const t = new THREE.Group(); t.rotation.x = .9 + r() * .5; const f = mesh(new THREE.ConeGeometry(.3 * s, 2.4 * s, 4), fr, 0, 1.2 * s, 0); f.scale.set(1, 1, .12); t.add(f); p.add(t); top.add(p); }
    for (let i = 0; i < 4; i++) top.add(ball(.14 * s, 0x5a6a2a, Math.cos(i * 1.6) * .18 * s, -.15 * s, Math.sin(i * 1.6) * .18 * s));
    g.position.set(x, 0, z); return g;
  }
  /** Green mosquito coil on a little stand, with a smoke wisp. .update(t) */
  function mosquitoCoil(s = 1) {
    const g = new THREE.Group(), pts = [];
    for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2 * 3.5, rr = (.04 + i / 160 * .16) * s; pts.push(new THREE.Vector3(Math.cos(a) * rr, 0, Math.sin(a) * rr)); }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .012 * s, 8), mat(0x3f7a3a)));
    g.add(cyl(.22 * s, .22 * s, .015 * s, 0xb9bec6, 0, -.02 * s, 0, 24, { metalness: .6, roughness: .3 }));
    const smoke = []; for (let i = 0; i < 5; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xdddddd, transparent: true, opacity: .3, depthWrite: false })); sp.scale.setScalar(.12 * s); g.add(sp); smoke.push(sp); }
    g.update = t => smoke.forEach((sp, i) => { const u = ((t * .4 + i / 5) % 1); sp.position.set(.2 * s + Math.sin(u * 6 + i) * .05 * s, u * .6 * s, 0); sp.material.opacity = .35 * (1 - u); sp.scale.setScalar((.08 + u * .2) * s); });
    return g;
  }
  /** Repellent lotion bottle. */
  function lotion(color = 0x3fa0d8, s = 1) {
    const g = new THREE.Group(); g.add(mesh(new THREE.CapsuleGeometry(.07 * s, .18 * s, 8, 20), mat(color, { roughness: .3 }), 0, .16 * s, 0));
    g.add(cyl(.04 * s, .045 * s, .06 * s, 0xffffff, 0, .32 * s, 0, 16), box(.1 * s, .09 * s, .01 * s, 0xffffff, 0, .16 * s, .07 * s)); g.children[0].scale.z = .6; return g;
  }
  /** Electric mosquito racket (raket elektrik). */
  function racket(color = 0xffc21a, s = 1) {
    const g = new THREE.Group(), m = mat(color, { roughness: .35 });
    g.add(cyl(.035 * s, .035 * s, .42 * s, color, 0, .21 * s, 0, 12));
    const f = mesh(new THREE.TorusGeometry(.2 * s, .025 * s, 12, 40), m, 0, .64 * s, 0); f.scale.set(1, 1.15, 1); g.add(f);
    const net = mat(0x9aa2ab, { metalness: .6, roughness: .3 });
    for (let i = -3; i <= 3; i++) { g.add(box(.004 * s, .42 * s * Math.sqrt(1 - (i / 4) ** 2), .004 * s, 0x9aa2ab, i * .05 * s, .64 * s, 0)); g.add(box(.38 * s * Math.sqrt(1 - (i / 4) ** 2), .004 * s, .004 * s, 0x9aa2ab, 0, .64 * s + i * .057 * s, 0)); }
    g.add(box(.05 * s, .03 * s, .02 * s, 0xe8333a, 0, .3 * s, .035 * s)); return g;
  }

  // ---------- blackout / night city (episode 3) ----------
  let winCanvas = null;
  function windowsCanvas() {
    if (winCanvas) return winCanvas;
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), r = rng(31);
    g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const on = r() > .3; g.fillStyle = on ? `rgba(255,${200 + Math.floor(r() * 40)},${120 + Math.floor(r() * 60)},1)` : 'rgba(30,30,40,1)'; g.fillRect(6 + x * 20, 6 + y * 16, 12, 9); }
    return (winCanvas = c);
  }
  /** Night skyline of window-lit towers. .blds[i].material.emissiveIntensity switches each tower; .lights(fn(i,b)) helper. */
  function skyline({ count = 40, w = 90, d = 30, z = -40, hMin = 6, hMax = 26, seed = 5, color = 0x2a3042 } = {}) {
    const g = new THREE.Group(), r = rng(seed); g.blds = [];
    for (let i = 0; i < count; i++) {
      const bw = 2 + r() * 3, bd = 2 + r() * 3, bh = hMin + r() * (hMax - hMin), x = (r() - .5) * w, zz = z - r() * d;
      const tx = new THREE.CanvasTexture(windowsCanvas()); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(Math.max(1, Math.round(bw / 2.5)), Math.max(1, Math.round(bh / 9))); tx.offset.set(r(), r()); tx.colorSpace = THREE.SRGBColorSpace;
      const m = mat(color, { emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 1.2, roughness: .7 });
      const b = mesh(new THREE.BoxGeometry(bw, bh, bd), m, x, bh / 2, zz); b.castShadow = false; b.x0 = x; g.add(b); g.blds.push(b);
    }
    g.lights = fn => g.blds.forEach((b, i) => b.material.emissiveIntensity = 1.2 * fn(i, b));
    return g;
  }
  /** Star dome with a milky-way band. .update(t) twinkles. */
  function starDome({ count = 3500, radius = 160, seed = 9, band = .45, size = 5, milky = true } = {}) {
    const r = rng(seed), pos = new Float32Array(count * 3), col = new Float32Array(count * 3), base = [];
    const tilt = new THREE.Matrix4().makeRotationZ(.5).multiply(new THREE.Matrix4().makeRotationX(.35));
    for (let i = 0; i < count; i++) {
      let v; if (r() < band) { const a = r() * 6.28; v = new THREE.Vector3(Math.cos(a), (r() - .5) * .22, Math.sin(a)).applyMatrix4(tilt); } else v = new THREE.Vector3(r() - .5, r() * .9 + .02, r() - .5);
      v.normalize(); if (v.y < -.05) v.y = -v.y; v.multiplyScalar(radius); pos.set([v.x, v.y, v.z], i * 3); base.push([.35 + r() * .65, r() * 6.28, 1 + r() * 3, r() > .85]);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    pts.frustumCulled = false; pts.fade = 1;
    const big = []; for (let i = 0; i < 60; i++) { const v = new THREE.Vector3(r() - .5, r() * .8 + .1, r() - .5).normalize().multiplyScalar(radius * .97); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.position.copy(v); sp.base = .5 + r() * .5; sp.ph = r() * 6; sp.scale.setScalar(radius * (.012 + r() * .012)); pts.add(sp); big.push(sp); }
    const neb = []; if (milky) for (let i = 0; i < 46; i++) { const a = i / 46 * 6.28; const v = new THREE.Vector3(Math.cos(a), (r() - .5) * .08, Math.sin(a)).applyMatrix4(tilt).normalize(); if (v.y < .02) continue; v.multiplyScalar(radius * .95); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: [0x8a7fff, 0x6fa8ff, 0xc89fff][i % 3], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.position.copy(v); sp.scale.setScalar(radius * (.22 + r() * .18)); sp.base = .07 + r() * .06; pts.add(sp); neb.push(sp); }
    pts.update = t => { base.forEach(([b, ph, sp, warm], i) => { const k = pts.fade * b * (.75 + .25 * Math.sin(t * sp + ph)); col[i * 3] = k; col[i * 3 + 1] = k * (warm ? .85 : .95); col[i * 3 + 2] = k * (warm ? .7 : 1); }); geo.attributes.color.needsUpdate = true; big.forEach(sp => sp.material.opacity = Math.min(1, pts.fade) * sp.base * (.7 + .3 * Math.sin(t * 2 + sp.ph))); neb.forEach(sp => sp.material.opacity = Math.min(1, pts.fade) * sp.base); };
    pts.update(0); return pts;
  }
  /** Smartphone with a lit screen: battery % and WiFi status. .light = torch SpotLight (off by default) */
  function phone({ battery = 10, wifi = false } = {}) {
    const g = new THREE.Group();
    g.add(box(.36, .72, .04, 0x16161c, 0, 0, 0, { roughness: .3, metalness: .3 }));
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1d2a4a'); gr.addColorStop(1, '#3a2a4a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 512);
    const red = battery <= 20; x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(58, 120, 120, 60); x.fillStyle = '#fff'; x.fillRect(178, 138, 12, 24);
    x.fillStyle = red ? '#ff3a30' : '#5fe07a'; x.fillRect(66, 128, Math.max(8, 104 * battery / 100), 44);
    x.font = '900 64px Inter, Arial'; x.textAlign = 'center'; x.fillStyle = red ? '#ff5a4a' : '#fff'; x.fillText(battery + '%', 128, 260);
    x.strokeStyle = wifi ? '#fff' : '#8a8f9a'; x.lineWidth = 10; x.lineCap = 'round';
    [70, 48, 26].forEach(rr => { x.beginPath(); x.arc(128, 410, rr, -Math.PI * .78, -Math.PI * .22); x.stroke(); }); x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(128, 404, 7, 0, 7); x.fill();
    if (!wifi) { x.strokeStyle = '#ff3a30'; x.lineWidth = 12; x.beginPath(); x.moveTo(78, 330); x.lineTo(178, 430); x.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.32, .64), new THREE.MeshBasicMaterial({ map: tx })); sc.position.z = .021; g.add(sc);
    const glow = new THREE.PointLight(0x9fb8ff, 1.2, 1.6, 2); glow.position.z = .25; g.add(glow);
    return g;
  }
  /** Fridge; .door rotates (0 shut .. ~1.9 open). .puddle shows melt water. */
  function fridge() {
    const g = new THREE.Group(), w = 0xf2f4f6;
    g.add(box(.9, 1.9, .75, w, 0, .95, 0));
    g.add(box(.82, 1.8, .02, 0x9aa2ab, 0, .95, .37));
    [.45, .9, 1.35].forEach(y => g.add(box(.78, .02, .6, 0xdfe6ec, 0, y, .05, { transparent: true, opacity: .8 })));
    [[-.2, .5, 0xe8333a], [.15, .52, 0x7fbf4a], [-.1, .98, 0xf2efe6], [.2, 1.0, 0xffc23a], [0, 1.43, 0x3fa0d8]].forEach(([x, y, c]) => g.add(box(.18, .16, .16, c, x, y, .1)));
    const door = new THREE.Group(); door.position.set(-.45, .95, .38); g.add(door);
    door.add(box(.9, 1.9, .06, w, .45, 0, 0), box(.04, .4, .05, 0xbfc4ca, .82, .3, .05));
    g.door = door;
    const pud = mesh(new THREE.CircleGeometry(.6, 40), mat(0x8fc4e6, { transparent: true, opacity: .55, roughness: .05 }), .2, .01, .8); pud.rotation.x = -Math.PI / 2; g.add(pud); g.puddle = pud;
    return g;
  }
  /** Wall air-conditioner (split unit). .on(k) lights the LED. */
  function aircond() {
    const g = new THREE.Group();
    g.add(box(1.4, .42, .3, 0xf6f6f2, 0, 0, 0));
    for (let i = 0; i < 4; i++) g.add(box(1.25, .015, .02, 0xc9ccd0, 0, -.12 - i * .025, .15));
    const led = ball(.018, 0x2a2a2a, .58, .1, .155, 0, { emissive: 0x3fe07a, emissiveIntensity: 0 }); g.add(led);
    g.on = k => led.material.emissiveIntensity = 2 * k;
    return g;
  }
  let candleN = 0;
  /** Candle with a flickering flame, glow and warm point light. .update(t) */
  function candle(h = .3, intensity = 2.2, color = 0xffb060) {
    const g = new THREE.Group();
    g.add(cyl(.05, .055, h, 0xf6efe0, 0, h / 2, 0, 16), cyl(.004, .004, .04, 0x2a2a2a, 0, h + .02, 0, 6));
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.022, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); fl.scale.set(1, 2.2, 1); fl.position.y = h + .06; g.add(fl);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffa040, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.y = h + .06; s.scale.setScalar(.45); g.add(s);
    const pl = new THREE.PointLight(color, intensity, 4, 1.6); pl.position.y = h + .12; g.add(pl);
    const ph = (candleN++ * 2.39) % 6.28;
    g.update = t => { const f = .85 + .15 * Math.sin(t * 13 + ph) * Math.sin(t * 7.3 + ph * 2); pl.intensity = intensity * f; fl.scale.set(1, 2.2 * f, 1); s.scale.setScalar(.45 * f); };
    return g;
  }
  /** Low-cost flat block (rumah flat) with balconies and a rooftop water tank + pump. */
  function flats({ floors = 10, w = 12, d = 5, color = 0xd8cfc0, accent = 0x6f8fb0, lit = 0 } = {}) {
    const g = new THREE.Group(), fh = 1.2, H = floors * fh;
    g.add(box(w, H, d, color, 0, H / 2, 0));
    for (let f = 0; f < floors; f++) {
      g.add(box(w + .1, .12, .9, 0xbfb6a6, 0, f * fh + .06, d / 2 + .4));
      for (let i = 0; i < 6; i++) { const x = -w / 2 + 1 + i * (w - 2) / 5; g.add(box(1.1, .7, .04, lit ? 0xffc27a : 0x3a4050, x, f * fh + .65, d / 2 + .02, lit ? { emissive: 0xffc27a, emissiveIntensity: lit } : undefined)); g.add(box(.06, .5, .06, accent, x + .7, f * fh + .4, d / 2 + .82)); }
      g.add(box(w + .1, .04, .04, accent, 0, f * fh + .62, d / 2 + .84));
    }
    const tk = new THREE.Group(); tk.position.set(w / 2 - 2, H, 0); g.add(tk);
    tk.add(box(2.2, .9, .2, 0x8a8f96, 0, .45, -.8), box(2.2, .9, .2, 0x8a8f96, 0, .45, .8));
    tk.add(cyl(1.0, 1.0, 1.8, 0x3f7ab8, 0, 1.8, 0, 24)); tk.add(cyl(1.02, 1.02, .1, 0x2f5f90, 0, 2.7, 0, 24));
    const pump = box(.7, .5, .5, 0x4a8a4a, -1.8, .25, .4); tk.add(pump); tk.add(cyl(.06, .06, 1.6, 0x9aa2ab, -1.8, .95, .4, 8));
    g.tank = tk; g.pump = pump; g.H = H; return g;
  }
  /** Kitchen sink with a tap; .drip(t, flow) shows a falling drop while flow > 0. */
  function sink() {
    const g = new THREE.Group();
    g.add(box(1.6, .9, .7, 0xe6dcc8, 0, .45, 0), box(1.66, .06, .76, 0x8a8f96, 0, .93, 0, { metalness: .4, roughness: .3 }));
    g.add(box(.7, .05, .45, 0x6a7078, 0, .9, .02, { metalness: .6, roughness: .25 }));
    g.add(cyl(.03, .03, .35, 0xc9ccd0, 0, 1.1, -.25, 12, { metalness: .8, roughness: .2 }));
    const spout = cyl(.025, .025, .25, 0xc9ccd0, 0, 1.27, -.15, 12, { metalness: .8, roughness: .2 }); spout.rotation.x = Math.PI / 2; g.add(spout);
    const knob = box(.14, .03, .04, 0xc9ccd0, 0, 1.3, -.28, { metalness: .8, roughness: .2 }); g.add(knob); g.knob = knob;
    const drop = mesh(new THREE.SphereGeometry(.018, 12, 10), mat(0x8fc4e6, { transparent: true, opacity: .85, roughness: .05 }), 0, 1.24, -.03); drop.scale.y = 1.4; g.add(drop);
    g.drip = (t, flow) => { const u = (t * 1.3) % 1; drop.visible = flow > 0; drop.position.y = 1.24 - u * u * .32; drop.material.opacity = .85 * flow; };
    return g;
  }
  /** Big pot on a gas camp stove with fire and steam. .update(t) */
  function potStove() {
    const g = new THREE.Group();
    g.add(box(.6, .14, .5, 0x2a2a30, 0, .07, 0), cyl(.12, .14, .05, 0x1a1a1a, 0, .17, 0, 20));
    const fire = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, f = new THREE.Mesh(new THREE.ConeGeometry(.025, .09, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x3f8fff : 0xffa040, transparent: true, opacity: .9 })); f.position.set(Math.cos(a) * .1, .23, Math.sin(a) * .1); g.add(f); fire.push(f); }
    g.add(cyl(.32, .28, .42, 0x9aa2ab, 0, .48, 0, 28, { metalness: .7, roughness: .3 }), cyl(.34, .34, .03, 0x7a8088, 0, .7, 0, 28, { metalness: .7, roughness: .3 }));
    [-1, 1].forEach(s => g.add(box(.12, .04, .05, 0x2a2a30, s * .38, .62, 0)));
    const st = []; for (let i = 0; i < 6; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xeeeeee, transparent: true, opacity: .3, depthWrite: false })); g.add(sp); st.push(sp); }
    const pl = new THREE.PointLight(0xff8a3a, 1.5, 2.5, 1.6); pl.position.y = .25; g.add(pl);
    g.update = t => { fire.forEach((f, i) => f.scale.y = .8 + .4 * Math.abs(Math.sin(t * 15 + i))); st.forEach((s, i) => { const u = (t * .35 + i / 6) % 1; s.position.set(Math.sin(u * 7 + i) * .1, .75 + u * .9, Math.cos(u * 5 + i) * .08); s.material.opacity = .3 * Math.sin(u * Math.PI); s.scale.setScalar(.2 + u * .45); }); pl.intensity = 1.3 + .3 * Math.sin(t * 17); };
    return g;
  }
  /** Folding paper hand fan (kipas tangan). */
  function handFan(colors = ['#ff7a1a', '#ffd0a0']) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 12; i++) { x.fillStyle = colors[i % 2]; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 128, Math.PI + i * Math.PI / 12, Math.PI + (i + 1) * Math.PI / 12); x.fill(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.CircleGeometry(.28, 32, 0, Math.PI), new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: .8 }));
    g.add(f); g.add(box(.025, .2, .02, 0x6b4a2f, 0, -.08, 0)); return g;
  }
  /** Blue water container (tong air). */
  function waterJug(color = 0x3f8fd8) {
    const g = new THREE.Group(); g.add(cyl(.2, .2, .5, color, 0, .25, 0, 24, { roughness: .35, transparent: true, opacity: .9 }), cyl(.07, .07, .06, 0xffffff, 0, .53, 0, 16), box(.18, .04, .04, color, 0, .62, 0)); return g;
  }


  // ---------- mamak (What If #4) ----------
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.canvas = c; return t; };
  /** Signboard whose text always fits (auto-shrinks); optional smaller second line. */
  function fitSign(text, w = 2.4, h = .6, { bg = '#16161c', color = '#ffffff', weight = 900, sub = null, subColor = null } = {}) {
    const W = 1024, H = Math.round(W * h / w), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (t, max, hgt) => { let f = hgt; x.font = `${weight} ${f}px Inter, Arial, sans-serif`; while (x.measureText(t).width > max && f > 8) { f -= 2; x.font = `${weight} ${f}px Inter, Arial, sans-serif`; } return f; };
    if (sub) { fit(sub, W * .8, H * .26); x.fillStyle = subColor || color; x.fillText(sub, W / 2, H * .24); fit(text, W * .92, H * .55); x.fillStyle = color; x.fillText(text, W / 2, H * .64); }
    else { fit(text, W * .92, H * .7); x.fillStyle = color; x.fillText(text, W / 2, H * .54); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  }
  const steel = c => mat(c || 0xc9ced4, { metalness: .6, roughness: .3 });
  /** Monobloc plastic chair (red, blue, green, white). */
  function plasticChair(color = 0xd8333a) {
    const g = new THREE.Group(), o = { roughness: .4 };
    g.add(box(.46, .05, .44, color, 0, .44, 0, o));
    const back = box(.44, .42, .04, color, 0, .7, -.22, o); back.rotation.x = -.12; g.add(back);
    const dark = new THREE.Color(color).multiplyScalar(.55).getHex();
    [-.1, 0, .1].forEach(x => { const s = box(.03, .22, .045, dark, x, .74, -.215); s.rotation.x = -.12; g.add(s); });
    [-.23, .23].forEach(x => { g.add(box(.04, .04, .42, color, x, .62, -.02, o)); g.add(cyl(.018, .018, .18, color, x, .53, .17, 8, o)); });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = cyl(.022, .03, .45, color, sx * .21, .22, sz * .2, 8, o); l.rotation.z = -sx * .12; l.rotation.x = sz * .12; g.add(l); });
    return g;
  }
  function plasticStool(color = 0x2f6fd0) {
    const g = new THREE.Group(); g.add(cyl(.17, .17, .04, color, 0, .44, 0, 16, { roughness: .4 }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = cyl(.02, .028, .44, color, sx * .11, .22, sz * .11, 8); l.rotation.z = -sx * .15; l.rotation.x = sz * .15; g.add(l); });
    return g;
  }
  /** Mamak table: white marble-ish top with steel rim. .top = height. */
  function mamakTable({ w = 1.1, d = .75, h = .74 } = {}) {
    const g = new THREE.Group();
    g.add(box(w, .04, d, 0xf2f0ec, 0, h - .02, 0, { roughness: .25 }), box(w + .03, .03, d + .03, 0xaeb4ba, 0, h - .05, 0, { metalness: .6, roughness: .3 }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => g.add(cyl(.02, .02, h - .05, 0xaeb4ba, sx * (w / 2 - .07), (h - .05) / 2, sz * (d / 2 - .07), 8, { metalness: .6, roughness: .3 })));
    g.top = h; return g;
  }
  /** Glass mug of teh tarik with foam. .liquid / .foam can be hidden. */
  function tehTarik(s = 1, tea = 0xc0814f) {
    const g = new THREE.Group();
    g.add(cyl(.062, .052, .17, 0xffffff, 0, .085, 0, 16, { transparent: true, opacity: .28, roughness: .05 }));
    g.add(cyl(.054, .048, .02, 0xffffff, 0, .01, 0, 16, { transparent: true, opacity: .5, roughness: .05 }));
    const liq = cyl(.056, .048, .12, tea, 0, .075, 0, 16, { roughness: .2 }); g.add(liq); g.liquid = liq;
    const foam = cyl(.057, .057, .03, 0xf3e4c8, 0, .148, 0, 16, { roughness: .8 }); g.add(foam); g.foam = foam;
    const hd = mesh(new THREE.TorusGeometry(.04, .009, 10, 20, Math.PI), mat(0xffffff, { transparent: true, opacity: .45 }), .062, .09, 0); hd.rotation.z = -Math.PI / 2; g.add(hd);
    g.scale.setScalar(s); return g;
  }
  const plateSteel = (r = .2) => cyl(r, r * .82, .025, 0xd4d8dc, 0, .013, 0, 20, { metalness: .55, roughness: .3 });
  const bowl = (c, x, z) => { const b = new THREE.Group(); b.add(cyl(.055, .035, .045, 0xc9ced4, 0, .023, 0, 16, { metalness: .55, roughness: .3 }), cyl(.05, .05, .008, c, 0, .04, 0, 16)); b.position.set(x, 0, z); return b; };
  let rotiTex = null;
  /** Roti canai on a steel plate with dhal and curry. */
  function rotiCanai(s = 1) {
    const g = new THREE.Group(); g.add(plateSteel(.22));
    rotiTex = rotiTex || canvasTex(256, 256, (x) => {
      const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#f2c56e'); gr.addColorStop(.8, '#e2a648'); gr.addColorStop(1, '#c98a34');
      x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); const r = rng(9);
      for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${150 + r() * 40},${85 + r() * 30},30,${.25 + r() * .4})`; x.beginPath(); x.ellipse(20 + r() * 216, 20 + r() * 216, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(160,100,40,.5)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(128, 128, 30 + i * 16, r() * 6, r() * 6 + 2); x.stroke(); }
    });
    const disc = cyl(.15, .15, .022, 0xe2a648, -.03, .036, 0, 24); g.add(disc);
    const top = new THREE.Mesh(new THREE.CircleGeometry(.15, 40), new THREE.MeshStandardMaterial({ map: rotiTex, transparent: true, roughness: .7 })); top.rotation.x = -Math.PI / 2; top.position.set(-.03, .048, 0); g.add(top);
    g.add(bowl(0xe0b23a, .15, -.1), bowl(0xa8522a, .15, .1));
    g.scale.setScalar(s); return g;
  }
  /** Maggi goreng: noodle mound, fried egg, lime. */
  function maggiGoreng(s = 1) {
    const g = new THREE.Group(); g.add(plateSteel(.21));
    const m = ball(.13, 0xd9822e, 0, .04, 0); m.scale.set(1, .42, 1); g.add(m);
    const r = rng(21);
    for (let i = 0; i < 22; i++) { const a = r() * 6.28, rr = r() * .1; const n = mesh(new THREE.TorusGeometry(.025 + r() * .015, .007, 8, 18, Math.PI * (1 + r())), mat(r() > .3 ? 0xe8a040 : 0xc9662a), Math.cos(a) * rr, .07 - rr * .25 + r() * .01, Math.sin(a) * rr); n.rotation.set(r() * 3, r() * 3, r() * 3); g.add(n); }
    [[.05, .02, 0x4f9a3a], [-.06, .04, 0x4f9a3a], [.02, -.07, 0xd8333a], [-.04, -.03, 0xd8333a]].forEach(([x, z, c]) => g.add(box(.025, .012, .025, c, x, .085, z)));
    const egg = cyl(.075, .075, .012, 0xfbfaf4, -.02, .095, .02, 24); egg.scale.set(1, 1, .8); g.add(egg); const yolk = ball(.028, 0xffb21a, -.02, .1, .02); yolk.scale.y = .55; g.add(yolk);
    const lime = ball(.03, 0x8fd04a, .15, .03, .08); lime.scale.y = .6; g.add(lime);
    g.scale.setScalar(s); return g;
  }
  /** Nasi lemak on banana leaf: rice, sambal, egg, cucumber, peanuts and anchovies. */
  function nasiLemak(s = 1) {
    const g = new THREE.Group(); g.add(plateSteel(.22));
    const leaf = cyl(.2, .2, .006, 0x3f8f3a, 0, .03, 0, 20); g.add(leaf);
    const rice = ball(.085, 0xfbfaf4, -.04, .05, 0); rice.scale.y = .75; g.add(rice);
    const sam = ball(.05, 0xb8281f, .07, .045, -.04); sam.scale.y = .5; g.add(sam);
    [[.08, .06], [.04, .1]].forEach(([x, z]) => { const e = ball(.032, 0xfbfaf4, x, .04, z); e.scale.y = .6; g.add(e); g.add(ball(.014, 0xffb21a, x, .056, z)); });
    [[-.12, .08], [-.08, .12]].forEach(([x, z]) => { const c = cyl(.026, .026, .008, 0x7fbf4a, x, .04, z, 16); c.rotation.x = .3; g.add(c); });
    const r = rng(33); for (let i = 0; i < 12; i++) g.add(ball(.009, i % 2 ? 0xb88a52 : 0x8a5a32, -.02 + r() * .1, .04, -.15 + r() * .06));
    g.scale.setScalar(s); return g;
  }
  /** Wall TV showing a live football match. .update(t), .on(k) */
  function tvSet(w = 1.2) {
    const g = new THREE.Group(), h = w * .58;
    g.add(box(w, h, .06, 0x111114, 0, 0, 0, { roughness: .3 }), box(.08, .3, .08, 0x2a2a30, 0, h / 2 + .12, -.05));
    const tx = canvasTex(320, 184, () => { }), x = tx.canvas.getContext('2d');
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * .94, h * .9), new THREE.MeshBasicMaterial({ map: tx })); scr.position.z = .032; g.add(scr);
    const glow = new THREE.PointLight(0x9fd8a0, 1.5, 3, 2); glow.position.z = .5; g.add(glow);
    let k = 1;
    g.update = (t = 0) => {
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#2f8a3a' : '#38a046'; x.fillRect(i * 40, 0, 40, 184); }
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.strokeRect(8, 10, 304, 164); x.beginPath(); x.moveTo(160, 10); x.lineTo(160, 174); x.stroke(); x.beginPath(); x.arc(160, 92, 24, 0, 7); x.stroke();
      x.strokeRect(8, 56, 36, 72); x.strokeRect(276, 56, 36, 72);
      const bx = 160 + Math.sin(t * 1.3) * 90, by = 92 + Math.sin(t * 2.1) * 50;
      for (let i = 0; i < 6; i++) { const red = i < 3; x.fillStyle = red ? '#e8333a' : '#3a6fe8'; x.beginPath(); x.arc(bx + Math.sin(t * 1.7 + i * 2) * (30 + i * 9) + (red ? -14 : 14), by + Math.cos(t * 1.4 + i) * (22 + i * 6), 5, 0, 7); x.fill(); }
      x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, 3.5, 0, 7); x.fill();
      x.fillStyle = 'rgba(10,10,20,.8)'; x.fillRect(10, 12, 96, 22); x.fillStyle = '#fff'; x.font = '800 15px Inter, Arial'; x.fillText('LIVE  1 - 1', 16, 29);
      x.fillStyle = '#e8333a'; x.beginPath(); x.arc(112 + 0, 23, 4, 0, 7); x.fill();
      tx.needsUpdate = true; scr.material.color.setScalar(k); glow.intensity = 1.5 * k;
    };
    g.on = v => { k = v; scr.material.color.setScalar(Math.max(v, .02)); glow.intensity = 1.5 * v; };
    g.update(0); return g;
  }
  /** Ceiling fan; .update(t) spins. */
  function ceilingFan(color = 0xf2f2f2) {
    const g = new THREE.Group(); g.add(cyl(.015, .015, .4, 0xbfc4ca, 0, -.2, 0, 8), cyl(.1, .12, .1, color, 0, -.42, 0, 16));
    const bl = new THREE.Group(); bl.position.y = -.44; g.add(bl);
    for (let i = 0; i < 3; i++) { const b = box(.6, .015, .12, 0xd8d0c0, .35, 0, 0); const a = new THREE.Group(); a.rotation.y = i * 2.094; a.add(b); bl.add(a); }
    g.update = t => { bl.rotation.y = t * 9; }; return g;
  }
  let shutterTex = null;
  /** Two-storey Malaysian shoplot with five-foot way (front edge at z = +2, interior back to z = -6).
      .shutter(k): 0 open .. 1 closed.  .interior group for contents.  .H ground-floor height. */
  function shoplot({ w = 6, color = 0xe9dcc0, sign = 'KEDAI', signSub = null, signW = null, signBg = '#16161c', signColor = '#ffffff', signSubColor = null, shutter = 1, upLit = 0, trim = 0x8a5a3a, seed = 1 } = {}) {
    const g = new THREE.Group(), H = 3.6, r = rng(seed);
    g.add(box(w, .12, 8.2, 0x9a958c, 0, .06, -2));                               // floor slab
    g.add(box(w, .02, 2, 0xc9c0b0, 0, .13, 1));                                  // five-foot way tiles
    g.add(box(w, H, .2, 0xe6e2d8, 0, H / 2, -6));                                // back wall
    [-1, 1].forEach(s => g.add(box(.2, H, 8, color, s * (w / 2 - .1), H / 2, -2))); // party walls
    g.add(box(w, 3.4, 8.2, color, 0, H + 1.7, -2.1));                            // upper floor block
    g.add(box(w + .1, .35, .5, trim, 0, H + 3.45, 1.9));                         // parapet
    [-1, 1].forEach(s => g.add(box(.32, H, .32, color, s * (w / 2 - .16), H / 2, 1.84))); // arcade columns
    g.add(box(w, .5, .06, trim, 0, H - .25, 2.0));                               // fascia
    const sg = fitSign(sign, signW || w * .86, signSub ? 1.05 : .8, { bg: signBg, color: signColor, sub: signSub, subColor: signSubColor }); sg.position.set(0, H + .55, 2.03); g.add(sg); g.signMesh = sg;
    const wins = [];
    for (let i = 0; i < 3; i++) { const lit = r() < upLit; const wn = box(w / 4.2, 1.3, .05, lit ? 0xffd28a : 0x2a3346, (i - 1) * w / 3.2, H + 2, 2.08, lit ? { emissive: 0xffc27a, emissiveIntensity: 1.2 } : { roughness: .2 }); g.add(wn); wins.push(wn);
      g.add(box(w / 4.2 + .12, .08, .12, 0xf2efe6, (i - 1) * w / 3.2, H + 1.3, 2.1)); }
    g.wins = wins;
    const interior = new THREE.Group(); g.add(interior); g.interior = interior;
    shutterTex = shutterTex || canvasTex(64, 256, (x) => { for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#9aa0a8' : '#b8bec6'; x.fillRect(0, i * 8, 64, 8); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, i * 8 + 7, 64, 1); } });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w - .5, H - .1), new THREE.MeshStandardMaterial({ map: shutterTex, metalness: .4, roughness: .5, side: THREE.DoubleSide }));
    const shG = new THREE.Group(); shG.position.set(0, H, -.02); sh.position.y = -(H - .1) / 2; shG.add(sh); g.add(shG);
    g.add(box(w - .4, .25, .25, 0x8a9098, 0, H - .1, -.05, { metalness: .4 }));
    g.shutter = k => { shG.scale.y = Math.max(.001, k); shG.visible = k > .002; };
    g.shutter(shutter); g.H = H; g.w = w; return g;
  }
  /** Restoran mamak: shoplot with fluorescent tubes, wall tiles, lauk counter, roti canai station,
      drinks fridge, wall TV and ceiling fans. .lights(k), .update(t), .tv, .fans */
  function mamakShop({ name = 'MAMAK 24 JAM', sub = 'RESTORAN', w = 7, lit = 1, shutter = 0, seed = 3 } = {}) {
    const g = shoplot({ w, color: 0xf2efe6, sign: name, signSub: sub, signW: 4.1, signBg: '#1f7a3a', signColor: '#ffe14a', signSubColor: '#ffffff', shutter, trim: 0x1f7a3a, upLit: .6, seed });
    const it = g.interior, tubes = [], pls = [], H = 3.6;
    const tile = canvasTex(256, 256, (x) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#c8ccd0'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(256, i * 32); x.stroke(); } x.fillStyle = '#1f7a3a'; x.fillRect(0, 150, 256, 18); });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(w / 2, 1);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(w - .4, 2.2), new THREE.MeshStandardMaterial({ map: tile, roughness: .4 })); wall.position.set(0, 1.25, -5.88); it.add(wall);
    // lauk counter with glass display and trays
    it.add(box(3.2, .95, .8, 0xc9ced4, -.6, .55, -4.6, { metalness: .5, roughness: .35 }));
    it.add(box(3.1, .45, .7, 0xdff2ff, -.6, 1.25, -4.6, { transparent: true, opacity: .3, roughness: .05 }));
    [0xd9822e, 0x8a4a2a, 0x4f9a3a, 0xb8281f, 0xe0b23a, 0x6a3a22].forEach((c, i) => it.add(box(.42, .06, .5, c, -1.8 + i * .48, 1.06, -4.6)));
    const menu = fitSign('ROTI CANAI • TEH TARIK • MAGGI GORENG • NASI LEMAK', 4.2, .42, { bg: '#16161c', color: '#ffe14a', weight: 800 }); menu.position.set(-.4, 3.12, -5.85); it.add(menu); g.menu = menu;
    // roti station near the front
    const rs = new THREE.Group(); rs.add(box(1.2, .9, .7, 0xc9ced4, 0, .45, 0, { metalness: .5, roughness: .35 }), cyl(.4, .4, .05, 0x1c1c20, 0, .93, 0, 24, { metalness: .4, roughness: .4 }));
    const rr = cyl(.2, .2, .02, 0xe8b25a, -.05, .97, 0, 24); rs.add(rr); rs.position.set(-w / 2 + 1, 0, -.9); it.add(rs); g.rotiStation = rs;
    // drinks fridge
    const df = new THREE.Group(); df.add(box(1, 2, .7, 0xe8333a, 0, 1, 0), box(.86, 1.6, .02, 0xeef8ff, 0, 1.1, .36, { emissive: 0xd8eeff, emissiveIntensity: .6 * lit }));
    const r = rng(seed + 4); for (let i = 0; i < 12; i++) df.add(cyl(.05, .05, .24, [0xffc23a, 0x3fa0d8, 0x7fbf4a, 0xe8333a, 0xf2efe6][i % 5], -.3 + (i % 4) * .2, .55 + Math.floor(i / 4) * .5, .25, 12));
    df.position.set(w / 2 - .8, 0, -5.2); it.add(df); g.fridgeGlass = df.children[1];
    // TV on the back wall
    const tv = tvSet(1.3); tv.position.set(w / 2 - 1.6, 2.75, -5.8); it.add(tv); g.tv = tv;
    // fluorescent tubes + fans
    [-1, -3, -5].forEach(z => [-1.3, 1.3].forEach(x => { const tb = box(1.2, .05, .08, 0xffffff, x, H - .05, z, { emissive: 0xf4f8ff, emissiveIntensity: 1.6 }); it.add(tb); tubes.push(tb); }));
    [[0, -1.6, 7], [0, -4.2, 6], [0, 1.4, 5]].forEach(([x, z, i]) => { const p = new THREE.PointLight(0xeef4ff, i, 10, 1.3); p.position.set(x, H - .4, z); p.i0 = i; it.add(p); pls.push(p); });
    const fans = [[-1.4, -2.2], [1.4, -3.6]].map(([x, z]) => { const f = ceilingFan(); f.position.set(x, H, z); it.add(f); return f; }); g.fans = fans;
    // inside tables
    [[-1.4, -2.6, 0xd8333a], [1.2, -2.4, 0x2f6fd0], [1.6, -.9, 0x3f9a6a]].forEach(([x, z, c]) => { const tb = mamakTable(); tb.position.set(x, .13, z); it.add(tb); [-.55, .55].forEach(dx => { const ch = plasticChair(c); ch.position.set(x + dx, .13, z); ch.rotation.y = dx > 0 ? -Math.PI / 2 : Math.PI / 2; it.add(ch); }); });
    g.lights = k => { tubes.forEach(tb => { tb.material.emissiveIntensity = 1.6 * k; tb.material.color.setScalar(.35 + .65 * k); }); pls.forEach(p => p.intensity = p.i0 * k); tv.on(k); g.fridgeGlass.material.emissiveIntensity = .6 * k; g.signMesh.material.color.setScalar(.25 + .75 * k); };
    g.update = t => { fans.forEach(f => f.update(t)); tv.update(t); };
    g.lights(lit); return g;
  }
  /** Packet of bread (roti kedai). */
  function breadPack(color = 0xffd84a) {
    const g = new THREE.Group(); const b = ball(.1, 0xd99a4a, 0, .07, 0); b.scale.set(1.6, .75, 1); g.add(b);
    const bag = box(.36, .17, .22, 0xffffff, 0, .085, 0, { transparent: true, opacity: .35, roughness: .1 }); g.add(bag);
    g.add(box(.37, .06, .225, color, 0, .085, 0)); return g;
  }
  /** Small motorbike with an optional delivery box. */
  function motorbike(color = 0x2f6fd0, delivery = true) {
    const g = new THREE.Group();
    [[0, .62], [0, -.62]].forEach(([x, z]) => { const wh = mesh(new THREE.TorusGeometry(.24, .07, 12, 28), mat(0x16161c), x, .31, z); wh.rotation.y = Math.PI / 2; g.add(wh); g.add(cyl(.08, .08, .1, 0xbfc4ca, x, .31, z, 12)); g.children[g.children.length - 1].rotation.z = Math.PI / 2; });
    g.add(box(.3, .3, 1.0, color, 0, .55, 0), box(.32, .1, .6, 0x16161c, 0, .78, -.2), box(.26, .5, .2, color, 0, .75, .5));
    const hb = cyl(.02, .02, .6, 0x2a2a30, 0, 1.05, .5, 8); hb.rotation.z = Math.PI / 2; g.add(hb); g.add(ball(.06, 0xfff2c0, 0, .9, .62, 0, { emissive: 0xffe2a0, emissiveIntensity: .6 }));
    if (delivery) { g.add(box(.46, .42, .46, 0x22324a, 0, 1.05, -.45), box(.47, .05, .47, 0xff7a1a, 0, 1.1, -.45)); }
    return g;
  }
  /** Half-shell helmet on a smooth person's head. */
  function helmet(p, color = 0x22324a) {
    const h = mesh(new THREE.SphereGeometry(.255, 40, 20, 0, Math.PI * 2, 0, Math.PI * .52), mat(color, { roughness: .3 }), 0, .27, -.01); h.scale.set(1, 1.05, 1.06); p.parts.head.add(h);
    const v = mesh(new THREE.SphereGeometry(.262, 32, 12, -Math.PI * .3, Math.PI * .6, Math.PI * .3, Math.PI * .18), mat(0x16161c, { transparent: true, opacity: .55, roughness: .1 }), 0, .27, 0); p.parts.head.add(v); return p;
  }
  /** Football scarf around a person's neck. */
  function scarf(p, color = 0xe8333a) { const s = mesh(new THREE.TorusGeometry(.13, .04, 10, 24), mat(color), 0, .64, 0); s.rotation.x = Math.PI / 2; p.parts.torso.add(s); const t = box(.08, .28, .03, color, .06, .5, .13); p.parts.torso.add(t); return p; }
  /** Phone showing a quiet group chat. */
  function chatPhone(title = 'GENG LEPAK MAMAK', msgs = []) {
    const g = new THREE.Group(); g.add(box(.36, .72, .04, 0x16161c, 0, 0, 0, { roughness: .3, metalness: .3 }));
    const tx = canvasTex(256, 512, (x) => {
      x.fillStyle = '#ece5dd'; x.fillRect(0, 0, 256, 512); x.fillStyle = '#1f7a5a'; x.fillRect(0, 0, 256, 70);
      x.fillStyle = '#fff'; x.font = '800 22px Inter, Arial'; x.fillText(title, 16, 34); x.font = '500 15px Inter, Arial'; x.fillStyle = '#cfe8dc'; x.fillText('12 ahli', 16, 56);
      let y = 96; msgs.forEach(([who, txt, me]) => { x.font = '700 21px Inter, Arial'; const wdt = Math.min(228, x.measureText(txt).width + 24); const bx = me ? 240 - wdt : 16;
        x.fillStyle = me ? '#d8f8c4' : '#ffffff'; x.beginPath(); x.roundRect(bx, y, wdt, who ? 52 : 34, 10); x.fill();
        if (who) { x.fillStyle = '#c0532a'; x.font = '700 13px Inter, Arial'; x.fillText(who, bx + 12, y + 18); }
        x.fillStyle = '#1c1c22'; x.font = '700 21px Inter, Arial'; x.fillText(txt, bx + 12, y + (who ? 42 : 23)); y += (who ? 62 : 44); });
      x.fillStyle = '#8a8f96'; x.font = '600 14px Inter, Arial'; x.textAlign = 'center'; x.fillText('tiada mesej baru', 128, 470);
    });
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.32, .64), new THREE.MeshBasicMaterial({ map: tx })); sc.position.z = .021; g.add(sc);
    const glow = new THREE.PointLight(0xdff0e8, 1.2, 1.6, 2); glow.position.z = .25; g.add(glow);
    return g;
  }
  /** Wall clock showing h:m. */
  function wallClock(h = 2, m = 0, r = .32) {
    const g = new THREE.Group(); g.add(cyl(r, r, .05, 0x16161c, 0, 0, 0, 24)); g.children[0].rotation.x = Math.PI / 2;
    const tx = canvasTex(256, 256, (x) => { x.fillStyle = '#fbfaf4'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.fillStyle = '#1c1c22';
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.save(); x.translate(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.rotate(a); x.fillRect(-3, -10, 6, 20); x.restore(); }
      const hand = (a, len, wd) => { x.save(); x.translate(128, 128); x.rotate(a); x.fillRect(-wd / 2, -len, wd, len + 12); x.restore(); };
      hand((h % 12 + m / 60) / 12 * 6.283, 58, 10); hand(m / 60 * 6.283, 88, 6); x.fillStyle = '#e8333a'; x.beginPath(); x.arc(128, 128, 8, 0, 7); x.fill(); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(r * .92, 40), new THREE.MeshBasicMaterial({ map: tx })); f.position.z = .03; g.add(f); return g;
  }
  /** Tea stream between two points; .set(a, b, on). */
  function teaStream(color = 0xc0814f) {
    const m = cyl(.012, .016, 1, color, 0, 0, 0, 10, { roughness: .2 }); const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
    m.set = (a, b, on = 1) => { d.subVectors(b, a); const L = d.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.scale.set(on, Math.max(L, .001), on); m.visible = on > .02; };
    return m;
  }
  /** Brown tea puddle on the floor; .grow(k). */
  function teaPuddle(color = 0xb07040) {
    const g = new THREE.Group(); const r = rng(5);
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(.25 + r() * .25, 32), mat(color, { roughness: .1, metalness: .1, transparent: true, opacity: .9 })); c.rotation.x = -Math.PI / 2; c.position.set((r() - .5) * .7, .005 + i * .0005, (r() - .5) * .5); c.scale.set(1, 1 + r() * .4, 1); g.add(c); }
    g.grow = k => g.children.forEach((c, i) => c.scale.setScalar(Math.max(.001, clamp(k * 1.3 - i * .06)))); g.grow(1); return g;
  }
  /** Steam wisps above a cup; .update(t) */
  function steam(count = 5, color = 0xffffff) {
    const g = new THREE.Group(); for (let i = 0; i < count; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: .3, depthWrite: false })); s.scale.setScalar(.08); g.add(s); }
    g.update = t => g.children.forEach((s, i) => { const u = (t * .5 + i / count) % 1; s.position.set(Math.sin(t * 2 + i) * .03, u * .35, 0); s.material.opacity = .35 * Math.sin(u * Math.PI); s.scale.setScalar(.06 + u * .12); }); g.update(0); return g;
  }


  // ---------- ayam gepuk (What If #5) ----------
  /** Organic lumpy mesh: sphere displaced by smooth noise, with vertex-colour variation. */
  function lumpy(r, { seg = 48, amp = .15, freq = 3, seed = 1, color = 0xffffff, vary = .15, sx = 1, sy = 1, sz = 1, rough = .6, flatBottom = false } = {}) {
    const geo = new THREE.SphereGeometry(r, seg, Math.round(seg * .66)), P = geo.attributes.position, R = rng(seed), ph = Array.from({ length: 9 }, () => R() * 6.28);
    const c0 = new THREE.Color(color), col = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i) / r, y = P.getY(i) / r, z = P.getZ(i) / r;
      const n = Math.sin(x * freq + ph[0]) * Math.sin(y * freq + ph[1]) * Math.sin(z * freq + ph[2]) + .5 * Math.sin(x * freq * 2.3 + ph[3]) * Math.sin(y * freq * 2.1 + ph[4]) * Math.sin(z * freq * 2.2 + ph[5]) + .25 * Math.sin(x * freq * 5 + ph[6]) * Math.sin(y * freq * 5.3 + ph[7]) * Math.sin(z * freq * 4.7 + ph[8]);
      const d = 1 + amp * n; let yy = y * d * sy; if (flatBottom && yy < 0) yy *= .15;
      P.setXYZ(i, x * d * r * sx, yy * r, z * d * r * sz);
      const k = 1 + vary * n * 1.6; col[i * 3] = clamp(c0.r * k); col[i * 3 + 1] = clamp(c0.g * k); col[i * 3 + 2] = clamp(c0.b * k);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough }));
  }
  const texCache = {};
  const ctex = (key, w, h, draw) => texCache[key] || (texCache[key] = canvasTex(w, h, draw));
  const rattanTex = () => ctex('rattan', 256, 256, x => { x.fillStyle = '#b8864a'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? '#a5753c' : '#c99a5a'; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
    x.strokeStyle = 'rgba(80,50,20,.5)'; x.lineWidth = 2; x.beginPath(); for (let r = 20; r < 128; r += 16) { x.moveTo(128 + r, 128); x.arc(128, 128, r, 0, 7); } x.stroke(); });
  const leafTex = () => ctex('leaf', 256, 256, x => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#4f9a3a'); g.addColorStop(1, '#2f7a2a'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 127, 0, 7); x.fill();
    x.strokeStyle = 'rgba(200,240,170,.28)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 128); x.lineTo(256, 128); x.stroke(); x.lineWidth = 1.5; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(128 + i * 18, 128); x.lineTo(128 + i * 18 + 40, 0); x.moveTo(128 + i * 18, 128); x.lineTo(128 + i * 18 + 40, 256); x.stroke(); } });
  const tempeTex = () => ctex('tempe', 128, 128, x => { x.fillStyle = '#d9b26a'; x.fillRect(0, 0, 128, 128); const r = rng(5); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${150 + r() * 50},${100 + r() * 40},40,.8)`; x.beginPath(); x.ellipse(r() * 128, r() * 128, 4 + r() * 3, 3 + r() * 2, r() * 3, 0, 7); x.fill(); } x.strokeStyle = '#a8742a'; x.lineWidth = 8; x.strokeRect(0, 0, 128, 128); });
  const cucTex = () => ctex('cuc', 128, 128, x => { x.fillStyle = '#2f6a2a'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.fillStyle = '#c8e8a0'; x.beginPath(); x.arc(64, 64, 55, 0, 7); x.fill(); x.fillStyle = '#e6f4c8'; x.beginPath(); x.arc(64, 64, 26, 0, 7); x.fill();
    x.fillStyle = '#f4f8e0'; for (let i = 0; i < 9; i++) { const a = i * .7; x.beginPath(); x.ellipse(64 + Math.cos(a) * 15, 64 + Math.sin(a) * 15, 4, 2.5, a, 0, 7); x.fill(); } });
  const flatDisc = (r, tex, y) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
  /** Smashed fried chicken: craggy golden piece, crumbs, bone end. */
  function ayamGepuk(s = 1, seed = 1) {
    const g = new THREE.Group();
    const b = lumpy(.13, { seg: 72, amp: .13, freq: 3.2, seed: 70 + seed, color: 0xc0741f, vary: .4, sx: 1.25, sy: .58, sz: 1.0, rough: .5, flatBottom: true }); b.position.y = .018; g.add(b);
    const r = rng(90 + seed);
    for (let i = 0; i < 16; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * .11; const c = lumpy(.011 + r() * .01, { seg: 12, amp: .35, freq: 5, seed: i + seed * 20, color: r() > .5 ? 0xcf8530 : 0xa85c1a, vary: .3, sy: .55, rough: .45 }); const x = Math.cos(a) * rr * 1.2, z = Math.sin(a) * rr; c.position.set(x, .016 + .072 * Math.sqrt(Math.max(0, 1 - (rr / .13) ** 2)), z); g.add(c); }
    for (let i = 0; i < 10; i++) { const a = r() * 6.28, rr = .15 + r() * .04; const c = lumpy(.012 + r() * .01, { seg: 10, amp: .3, freq: 5, seed: 300 + i + seed, color: 0xc07a28, vary: .3, sy: .6 }); c.position.set(Math.cos(a) * rr * 1.15, .01, Math.sin(a) * rr * .85); g.add(c); }
    const bone = cyl(.008, .011, .07, 0xead8b8, .18, .03, .02, 10); bone.rotation.z = Math.PI / 2 - .25; g.add(bone); const kn = ball(.013, 0xead8b8, .215, .04, .02); kn.scale.set(1, .8, 1.3); g.add(kn);
    g.scale.setScalar(s); return g;
  }
  /** Sambal smeared on top of the chicken: glossy red with seeds and chilli bits. */
  function sambal(s = 1, color = 0xd0361a) {
    const g = new THREE.Group(); const m = lumpy(.072, { seg: 48, amp: .16, freq: 3.3, seed: 31, color, vary: .22, sx: 1.2, sy: .36, sz: .95, rough: .18, flatBottom: true }); g.add(m);
    const r = rng(73); for (let i = 0; i < 10; i++) { const a = r() * 6.28, rr = r() * .05; const bit = lumpy(.006 + r() * .004, { seg: 8, amp: .3, freq: 4, seed: 400 + i, color: i % 3 ? 0x8a1a0e : 0xe8642a, vary: .2, sy: .6, rough: .2 }); bit.position.set(Math.cos(a) * rr * 1.1, .022 + r() * .003, Math.sin(a) * rr * .8); g.add(bit); }
    for (let i = 0; i < 8; i++) { const a = r() * 6.28, rr = r() * .05; const sd = ball(.0045, 0xf2d27a, Math.cos(a) * rr, .024, Math.sin(a) * rr * .8); sd.scale.set(1, .5, 1.4); g.add(sd); }
    g.scale.setScalar(s); return g;
  }
  /** Bent glossy red chilli with a green stem. */
  function chili(s = 1, color = 0xd8201a) {
    const geo = new THREE.ConeGeometry(.032, .24, 20, 12); const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), u = (y + .12) / .24; P.setX(i, P.getX(i) + (1 - u) * (1 - u) * .07); } geo.computeVertexNormals();
    const g = new THREE.Group(), c = new THREE.Mesh(geo, mat(color, { roughness: .2 })); c.rotation.z = Math.PI; g.add(c);
    const st = cyl(.007, .012, .05, 0x3f8f3a, 0, -.135, 0, 8); g.add(st); g.add(ball(.02, 0x3f8f3a, 0, -.115, 0)); g.children[2].scale.y = .4;
    g.scale.setScalar(s); return g;
  }
  /** Ayam gepuk set on a rattan plate lined with banana leaf: moulded rice with fried shallots, smashed chicken with sambal on top,
      tempe, tauhu, cucumber and cabbage ulam, lime, sambal and soup bowls, iced lime tea.
      .parts {rice, chicken, sambal, extras, drink, steam} ; .update(t) */
  function ayamGepukSet(s = 1, { drink = true } = {}) {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.3, .27, .03, 48), [new THREE.MeshStandardMaterial({ color: 0x9a6a32, roughness: .8 }), new THREE.MeshStandardMaterial({ map: rattanTex(), roughness: .8 }), new THREE.MeshStandardMaterial({ color: 0x8a5a2a })]); plate.position.y = .015; g.add(plate);
    const rim = mesh(new THREE.TorusGeometry(.295, .016, 10, 48), mat(0x8a5a28, { roughness: .8 })); rim.rotation.x = Math.PI / 2; rim.position.y = .032; g.add(rim);
    g.add(flatDisc(.26, leafTex(), .033));
    const rice = new THREE.Group(); const rd = lumpy(.075, { seg: 56, amp: .035, freq: 22, seed: 4, color: 0xfbfaf4, vary: .06, sy: .78, rough: .85, flatBottom: true }); rd.position.set(-.13, .036, -.075); rice.add(rd);
    const r = rng(41); for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = r() * .045; rice.add(box(.008, .002, .006, 0x9a5a22, -.13 + Math.cos(a) * rr, .036 + .055 * Math.sqrt(1 - (rr / .075) ** 2) + .002, -.075 + Math.sin(a) * rr)); }
    g.add(rice);
    const chicken = ayamGepuk(.78); chicken.position.set(.075, .034, .035); chicken.rotation.y = .35; g.add(chicken);
    const sm = sambal(.95); sm.position.set(.07, .078, .035); sm.rotation.y = .3; g.add(sm);
    const extras = new THREE.Group(); g.add(extras);
    const tempe = new THREE.Mesh(new THREE.BoxGeometry(.075, .018, .05), [mat(0xb8822e), mat(0xb8822e), new THREE.MeshStandardMaterial({ map: tempeTex(), roughness: .8 }), mat(0xb8822e), mat(0xb8822e), mat(0xb8822e)]);
    [0, 1].forEach(i => { const t = tempe.clone(); t.position.set(-.15 + i * .025, .046 + i * .012, .1 + i * .01); t.rotation.set(0, .3 - i * .2, i * .12); extras.add(t); });
    const tau = lumpy(.03, { seg: 16, amp: .08, freq: 6, seed: 8, color: 0xd9a24a, vary: .25, sx: 1.1, sy: .85, rough: .6 }); tau.position.set(-.06, .058, .15); tau.scale.set(1, 1, 1); extras.add(tau);
    [[.16, -.13, 0], [.19, -.09, .3], [.21, -.05, .6]].forEach(([x, z, a]) => { const c = new THREE.Group(); c.add(cyl(.026, .026, .008, 0x2f6a2a, 0, 0, 0, 20)); const top = flatDisc(.025, cucTex(), .0045); c.add(top); c.position.set(x, .044 + a * .01, z); c.rotation.set(.25, a, 0); extras.add(c); });
    const cab = lumpy(.042, { seg: 24, amp: .2, freq: 6, seed: 12, color: 0xb0dc88, vary: .25, sy: .3, rough: .6 }); cab.position.set(.17, .045, .12); extras.add(cab);
    const lime = new THREE.Group(); const lh = mesh(new THREE.SphereGeometry(.022, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x6abf3a, { roughness: .4 })); lime.add(lh); const lf = flatDisc(.021, ctex('lime', 64, 64, x => { x.fillStyle = '#d8f0a0'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#b8e070'; x.lineWidth = 3; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(32, 32); x.lineTo(32 + Math.cos(i * .785) * 30, 32 + Math.sin(i * .785) * 30); x.stroke(); } }), .0005); lime.add(lf); lime.rotation.x = Math.PI; lime.position.set(.21, .058, .04); extras.add(lime);
    const bw = new THREE.Group(); bw.add(cyl(.04, .03, .03, 0xf2efe6, 0, .015, 0, 20), lumpy(.034, { seg: 16, amp: .15, freq: 6, seed: 3, color: 0xb8281f, vary: .2, sy: .25, rough: .25 })); bw.children[1].position.y = .028; bw.position.set(-.02, .03, -.19); extras.add(bw);
    const soup = new THREE.Group(); soup.add(cyl(.055, .04, .045, 0xf2efe6, 0, .022, 0, 24), cyl(.05, .05, .004, 0xe8c070, 0, .04, 0, 24, { roughness: .1, transparent: true, opacity: .9 }));
    [[.01, .01], [-.015, -.01], [.02, -.015]].forEach(([x, z]) => soup.add(box(.012, .003, .012, 0x4f9a3a, x, .043, z))); soup.position.set(-.33, 0, .12); extras.add(soup);
    const st = steam(5); st.position.set(-.13, .12, -.075); g.add(st);
    let dr = null;
    if (drink) { dr = new THREE.Group(); dr.add(cyl(.05, .042, .18, 0xffffff, 0, .09, 0, 24, { transparent: true, opacity: .25, roughness: .05 }), cyl(.046, .039, .15, 0xb8642a, 0, .08, 0, 24, { transparent: true, opacity: .8, roughness: .1 }));
      [[-.015, .14, .01], [.016, .125, -.012], [0, .15, -.018]].forEach(([x, y, z]) => dr.add(box(.026, .026, .026, 0xf4fbff, x, y, z, { transparent: true, opacity: .6, roughness: .05 })));
      const sl = cyl(.028, .028, .006, 0x8fd04a, .045, .178, 0, 20); sl.rotation.z = Math.PI / 2 - .3; dr.add(sl); const straw = cyl(.004, .004, .25, 0xe8333a, .015, .2, 0, 8); straw.rotation.z = .15; dr.add(straw);
      dr.position.set(.4, 0, -.12); g.add(dr); }
    g.parts = { rice, chicken, sambal: sm, extras, drink: dr, steam: st };
    g.update = t => st.update(t); g.scale.setScalar(s); return g;
  }
  /** Granite mortar (lesung) with a chicken piece inside; .pestle is a separate group (origin at its bottom). */
  function lesung(s = 1) {
    const g = new THREE.Group(), stone = 0x5a5a60;
    const bowlM = lumpy(.25, { seg: 40, amp: .03, freq: 8, seed: 2, color: stone, vary: .25, sy: .45, rough: .9 }); bowlM.position.y = .1; g.add(bowlM);
    g.add(cyl(.2, .2, .02, 0x3a3a40, 0, .205, 0, 32));
    const ck = ayamGepuk(.85, 3); ck.position.y = .2; g.add(ck); g.chicken = ck;
    const sm = sambal(.7); sm.position.y = .235; g.add(sm); g.sambal = sm;
    const p = new THREE.Group(); const pb = lumpy(.06, { seg: 20, amp: .04, freq: 6, seed: 5, color: stone, vary: .2, sy: 2.6, rough: .9 }); pb.position.y = .16; p.add(pb); g.pestle = p; p.scale.setScalar(s);
    g.scale.setScalar(s); return g;
  }
  let fireTex = null;
  /** Rising flame particles (sambal fire / breath). .update(t, k) k = strength */
  function flames(count = 24, { w = .2, h = .6, color = 0xff6a1a, seed = 5 } = {}) {
    if (!fireTex) fireTex = canvasTex(64, 64, x => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(.4, 'rgba(255,150,40,.8)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
    const g = new THREE.Group(), r = rng(seed), ps = [];
    for (let i = 0; i < count; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.o = [r() * 6.28, r(), .6 + r() * .8]; g.add(sp); ps.push(sp); }
    const pl = new THREE.PointLight(0xff7a2a, 2, 2.5, 1.6); pl.position.y = h * .4; g.add(pl);
    g.update = (t, k = 1) => { ps.forEach(sp => { const [ph, off, sp2] = sp.o, u = (t * sp2 * 1.4 + off) % 1; sp.position.set(Math.sin(ph + t * 3) * w * (1 - u) * .6, u * h, Math.cos(ph + t * 2) * w * .3 * (1 - u)); sp.scale.setScalar((.12 + (1 - u) * .14) * k); sp.material.opacity = Math.sin(u * Math.PI) * k; sp.visible = k > .02; }); pl.intensity = 2 * k + Math.sin(t * 30) * .3 * k; };
    g.update(0); return g;
  }
  /** Open-front warung with canopy, counter, wok, chicken trays, lesung, banner and SET A-D menu (D highlighted). .update(t) */
  function warung({ name = 'AYAM GEPUK', w = 5, color = 0xff7a1a } = {}) {
    const g = new THREE.Group();
    g.add(box(w, .1, 3, 0x9a958c, 0, .05, -1));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => g.add(cyl(.06, .06, 2.8, 0xbfc4ca, sx * (w / 2 - .1), 1.4, -1 + sz * 1.35, 10, { metalness: .5 })));
    const roof = box(w + .4, .12, 3.4, color, 0, 2.85, -1); roof.rotation.x = -.06; g.add(roof);
    for (let i = 0; i < 10; i++) { const fl = box((w + .4) / 10 - .02, .22, .03, i % 2 ? color : 0xffffff, -w / 2 - .2 + (i + .5) * (w + .4) / 10, 2.7, .72); g.add(fl); }
    const bn = fitSign(name, w * .8, .55, { bg: '#c8241a', color: '#ffe14a' }); bn.position.set(0, 3.2, .7); g.add(bn); g.banner = bn;
    g.add(box(w - .6, .95, .7, 0xe8e2d4, 0, .5, -1.6), box(w - .5, .06, .8, 0xc9ced4, 0, 1.0, -1.6, { metalness: .5, roughness: .3 }));
    const fr = new THREE.Group(); fr.add(box(1, .5, .6, 0x2a2a30, 0, .25, 0), cyl(.32, .3, .12, 0x6a6a72, 0, .56, 0, 20, { metalness: .5 })); fr.position.set(-w / 2 + 1, 1.0, -1.6); g.add(fr);
    g.add(cyl(.29, .29, .02, 0xd8a030, -w / 2 + 1, 1.62, -1.6, 20, { roughness: .1, metalness: .2 }));
    const ls = lesung(1); ls.position.set(.35, 1.03, -1.55); g.add(ls); g.lesung = ls; ls.pestle.position.set(.43, 1.31, -1.55); ls.pestle.rotation.z = .45; g.add(ls.pestle);
    const tray = box(1.0, .03, .45, 0xc9ced4, -.55, 1.045, -1.78, { metalness: .5, roughness: .3 }); g.add(tray);
    for (let i = 0; i < 5; i++) { const c = ayamGepuk(.85, i + 5); c.position.set(-.95 + i * .2, 1.06, -1.8 + (i % 2) * .08); c.rotation.y = i; g.add(c); }
    const rc = new THREE.Group(); rc.add(cyl(.2, .2, .32, 0xe8e2d4, 0, .16, 0, 24, { metalness: .3 }), cyl(.21, .21, .04, 0xc9ced4, 0, .34, 0, 24, { metalness: .5 })); rc.position.set(1.4, 1.03, -1.75); g.add(rc);
    const menu = canvasTex(512, 384, x => { x.fillStyle = '#16161c'; x.fillRect(0, 0, 512, 384); x.font = '900 46px Inter, Arial'; x.textAlign = 'left';
      ['A', 'B', 'C', 'D'].forEach((s, i) => { const y = 70 + i * 86, hi = s === 'D'; if (hi) { x.fillStyle = '#ffe14a'; x.fillRect(14, y - 50, 484, 74); }
        x.fillStyle = hi ? '#16161c' : '#ffffff'; x.fillText('SET ' + s, 34, y); x.font = '700 30px Inter, Arial'; x.fillText(['AYAM + NASI', 'AYAM + TEMPE', 'AYAM + TAUHU', 'SEMUA SEKALI!'][i], 210, y - 4); x.font = '900 46px Inter, Arial'; }); });
    const mb = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: menu })); mb.position.set(w / 2 - 1.1, 2.0, -2.45); g.add(mb);
    g.add(box(w, 2.6, .1, 0xf2e6d0, 0, 1.35, -2.52));
    [-1.6, -.6].forEach(x => { const sg = new THREE.Mesh(new THREE.PlaneGeometry(.5, .35), mat(0xffffff)); sg.position.set(x, 2.1, -2.46); g.add(sg); });
    for (let i = 0; i < 3; i++) { const b = ball(.07, 0xfff2c0, -1.4 + i * 1.4, 2.6, -.9, 0, { emissive: 0xffe2a0, emissiveIntensity: 1.5 }); g.add(b); g.add(cyl(.005, .005, .2, 0x2a2a30, -1.4 + i * 1.4, 2.72, -.9, 6)); }
    const pl = new THREE.PointLight(0xffd8a0, 4, 7, 1.4); pl.position.set(0, 2.4, -.6); g.add(pl);
    g.update = t => { };
    return g;
  }
  /** Public toilet block: tiled walls, TANDAS AWAM sign, doors, 20 SEN counter, mop and bucket. */
  function toiletBlock({ w = 4.4 } = {}) {
    const g = new THREE.Group();
    const tile = ctex('ttile', 128, 128, x => { x.fillStyle = '#e8eef2'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#b8c4cc'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, 128); x.moveTo(0, i * 16); x.lineTo(128, i * 16); x.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(4, 2);
    g.add(box(w, 2.8, 2.4, 0xd8e0e6, 0, 1.4, -1.2), box(w + .3, .2, 2.7, 0x2f6fd0, 0, 2.9, -1.2));
    const tw = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), new THREE.MeshStandardMaterial({ map: tile, roughness: .3 })); tw.position.set(0, .6, .005); g.add(tw);
    const s = fitSign('TANDAS AWAM', 2.6, .5, { bg: '#2f6fd0', color: '#ffffff' }); s.position.set(0, 2.45, .02); g.add(s);
    [[-1, 'LELAKI', '#3a6fe8'], [1, 'WANITA', '#e8336a']].forEach(([sx, t, c]) => { g.add(box(.9, 1.9, .05, 0x8a9aa8, sx * 1.4, .95, .03), cyl(.025, .025, .1, 0xbfc4ca, sx * 1.4 - sx * .35, 1.0, .07, 8)); const l = fitSign(t, .8, .22, { bg: c, color: '#ffffff' }); l.position.set(sx * 1.4, 1.75, .06); g.add(l); });
    const ct = new THREE.Group(); ct.add(box(.7, .8, .45, 0x8a5a32, 0, .4, 0), box(.75, .04, .5, 0xd8d0c0, 0, .82, 0)); const pay = fitSign('BAYARAN 20 SEN', .7, .2, { bg: '#ffd84a', color: '#16161c' }); pay.position.set(0, .55, .23); ct.add(pay);
    ct.add(box(.18, .1, .14, 0x3a3a48, .15, .89, 0)); ct.position.set(0, 0, .78); g.add(ct); g.counter = ct;
    const bk = new THREE.Group(); bk.add(cyl(.14, .11, .26, 0x2f8fd8, 0, .13, 0, 20), cyl(.012, .012, 1.2, 0xc8a070, .06, .6, 0, 8)); bk.children[1].rotation.z = .15; bk.position.set(w / 2 - .3, 0, .35); g.add(bk);
    const pot = new THREE.Group(); pot.add(cyl(.16, .12, .3, 0xb5523b, 0, .15, 0, 20), lumpy(.22, { seg: 20, amp: .3, freq: 5, seed: 6, color: 0x3f8f3a, vary: .3, rough: .7 })); pot.children[1].position.y = .45; pot.position.set(-w / 2 + .3, 0, .35); g.add(pot);
    return g;
  }
  /** Market chicken stall: raw pieces on ice, whole chickens hanging, scale, price board (.price(n)). */
  function chickenStall() {
    const g = new THREE.Group(), t = K.table({ w: 2.6, d: 1.1, h: .9, color: 0x9aa2ab }); g.add(t);
    g.add(box(2.5, .05, 1.0, 0xe8f4fa, 0, .925, 0, { roughness: .2 }));
    for (let i = 0; i < 14; i++) { const c = lumpy(.085, { seg: 20, amp: .2, freq: 4, seed: 100 + i, color: 0xf2c0a0, vary: .25, sx: 1.3, sy: .55, rough: .35, flatBottom: true }); c.position.set(-1.0 + (i % 7) * .32, .96, -.25 + Math.floor(i / 7) * .4); c.rotation.y = i; g.add(c); }
    [-1.2, 1.2].forEach(x => g.add(cyl(.03, .03, 2.2, 0x6b4a2f, x, 1.1, -.5, 8)));
    g.add(cyl(.02, .02, 2.4, 0xbfc4ca, 0, 2.05, -.45, 8)); g.children[g.children.length - 1].rotation.z = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const hg = new THREE.Group(); hg.add(cyl(.004, .004, .2, 0xbfc4ca, 0, -.1, 0, 6)); const wc = lumpy(.13, { seg: 24, amp: .12, freq: 3, seed: 140 + i, color: 0xf6d2b8, vary: .15, sy: 1.25, sz: .85, rough: .35 }); wc.position.y = -.32; hg.add(wc); hg.position.set(-.9 + i * .6, 2.05, -.45); g.add(hg); }
    const roof = box(2.8, .08, 1.6, 0x2f8f5a, 0, 2.3, -.2); roof.rotation.x = -.12; g.add(roof);
    const sc = new THREE.Group(); sc.add(box(.3, .12, .26, 0xe8e8ea, 0, .06, 0), box(.34, .015, .3, 0xc9ced4, 0, .13, 0, { metalness: .5 }), cyl(.07, .07, .02, 0xffffff, 0, .06, .135, 20)); sc.children[2].rotation.x = Math.PI / 2; sc.position.set(1.05, .93, .3); g.add(sc);
    const tx = canvasTex(512, 256, () => { }), x = tx.canvas.getContext('2d');
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .65), new THREE.MeshBasicMaterial({ map: tx })); board.position.set(0, 1.5, .35); g.add(board);
    g.add(cyl(.012, .012, .6, 0x6b4a2f, -.6, 1.2, .34, 6), cyl(.012, .012, .6, 0x6b4a2f, .6, 1.2, .34, 6));
    g.price = n => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#16161c'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 246);
      x.fillStyle = '#16161c'; x.font = '800 44px Inter, Arial'; x.textAlign = 'center'; x.fillText('AYAM / KG', 256, 70); x.fillStyle = n > 12 ? '#e8333a' : '#16161c'; x.font = '900 120px Inter, Arial'; x.fillText('RM' + n.toFixed(0), 256, 205); tx.needsUpdate = true; };
    g.price(10); return g;
  }
  /** TV showing a news headline. */
  function newsTV(headline = 'UNDANG-UNDANG BARU', sub = 'BERITA TERKINI', w = 1.4) {
    const g = new THREE.Group(), h = w * .58;
    g.add(box(w, h, .06, 0x111114, 0, 0, 0, { roughness: .3 }), box(.5, .06, .25, 0x2a2a30, 0, -h / 2 - .1, 0), box(.08, .14, .08, 0x2a2a30, 0, -h / 2 - .04, 0));
    const tx = canvasTex(640, 368, x => { const gr = x.createLinearGradient(0, 0, 0, 368); gr.addColorStop(0, '#1d3a7a'); gr.addColorStop(1, '#0c1838'); x.fillStyle = gr; x.fillRect(0, 0, 640, 368);
      x.fillStyle = '#e8333a'; x.fillRect(0, 228, 640, 70); x.fillStyle = '#fff'; x.font = '900 40px Inter, Arial'; x.textAlign = 'center'; let f = 40; while (x.measureText(headline).width > 600) { f -= 2; x.font = `900 ${f}px Inter, Arial`; } x.fillText(headline, 320, 277);
      x.fillStyle = '#ffd84a'; x.fillRect(20, 190, 210, 38); x.fillStyle = '#16161c'; x.font = '800 22px Inter, Arial'; x.fillText(sub, 125, 217);
      x.fillStyle = '#0c1020'; x.fillRect(0, 298, 640, 70); x.fillStyle = '#cfd8e8'; x.font = '600 22px Inter, Arial'; x.fillText('SARAPAN WAJIB • BERKUAT KUASA ESOK • SEMUA RAKYAT', 320, 342);
      x.fillStyle = '#f6efdc'; x.beginPath(); x.ellipse(320, 110, 120, 60, 0, 0, 7); x.fill(); x.fillStyle = '#c27a2c'; x.beginPath(); x.ellipse(340, 108, 60, 34, 0, 0, 7); x.fill(); x.fillStyle = '#c8281a'; x.beginPath(); x.ellipse(340, 100, 28, 14, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(270, 108, 34, 26, 0, 0, 7); x.fill(); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w * .94, h * .9), new THREE.MeshBasicMaterial({ map: tx })); scr.position.z = .032; g.add(scr);
    const pl = new THREE.PointLight(0x8fb4ff, 3, 4, 1.6); pl.position.z = .8; g.add(pl);
    return g;
  }
  /** Wall calendar showing a big day number. */
  function calendar(day = 7, label = 'HARI') {
    const g = new THREE.Group(); g.add(box(.6, .75, .02, 0xffffff, 0, 0, 0));
    const tx = canvasTex(256, 320, x => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#e8333a'; x.fillRect(0, 0, 256, 80); x.fillStyle = '#fff'; x.font = '900 44px Inter, Arial'; x.textAlign = 'center'; x.fillText(label, 128, 56); x.fillStyle = '#16161c'; x.font = '900 190px Inter, Arial'; x.fillText(String(day), 128, 270); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.58, .72), new THREE.MeshBasicMaterial({ map: tx })); f.position.z = .012; g.add(f);
    [-.15, .15].forEach(x => g.add(cyl(.015, .015, .06, 0x8a8f96, x, .38, 0, 8))); return g;
  }
  /** Kopitiam breakfast: roti bakar with kaya and butter, half-boiled eggs with soy sauce, kopi with saucer and spoon. */
  function kopitiamSet(s = 1) {
    const g = new THREE.Group(); g.add(cyl(.2, .17, .02, 0xf2efe6, 0, .01, 0, 32));
    [0, 1].forEach(i => { const t = new THREE.Group(); t.add(box(.17, .022, .13, 0xc98a3a, 0, 0, 0), box(.165, .008, .125, 0x8fae3a, 0, .015, 0), box(.165, .022, .125, 0xd99a4a, 0, .03, 0), box(.05, .012, .1, 0xffe27a, .02, .047, 0)); t.position.set(-.02, .03 + i * .06, i * .015); t.rotation.y = i * .35; g.add(t); });
    const eg = new THREE.Group(); eg.add(cyl(.075, .05, .06, 0xf2efe6, 0, .03, 0, 24), cyl(.068, .068, .01, 0xf6f2e2, 0, .056, 0, 24, { roughness: .15 }));
    const y1 = ball(.024, 0xffb21a, .015, .062, .01, 0, { roughness: .2 }); y1.scale.y = .5; const y2 = ball(.022, 0xffb21a, -.02, .062, -.015, 0, { roughness: .2 }); y2.scale.y = .5; eg.add(y1, y2);
    const soy = cyl(.03, .03, .003, 0x3a1a08, .02, .063, -.03, 16, { roughness: .1 }); eg.add(soy); eg.position.set(.3, 0, .04); g.add(eg);
    const cup = new THREE.Group(); cup.add(cyl(.1, .08, .012, 0xf2efe6, 0, .006, 0, 32), cyl(.06, .045, .1, 0xf2efe6, 0, .062, 0, 24), cyl(.056, .056, .01, 0x5a3418, 0, .108, 0, 24, { roughness: .2 }), cyl(.04, .04, .002, 0xc8a070, 0, .114, 0, 24));
    const hd = mesh(new THREE.TorusGeometry(.03, .008, 8, 20, Math.PI), mat(0xf2efe6), .065, .065, 0); hd.rotation.z = -Math.PI / 2; cup.add(hd);
    const sp = box(.11, .006, .015, 0xbfc4ca, .05, .016, .06, { metalness: .7, roughness: .2 }); sp.rotation.y = .5; cup.add(sp); cup.position.set(-.32, 0, .02); g.add(cup);
    g.scale.setScalar(s); return g;
  }
  /** Fresh-milk carton with a printed label (generic, no brand). */
  function milkCarton(s = 1, color = '#2f6fd0') {
    const lab = ctex('milk' + color, 128, 256, x => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 256); x.fillStyle = color; x.fillRect(0, 0, 128, 70); x.fillRect(0, 230, 128, 26);
      x.fillStyle = '#16161c'; [[30, 150, 14], [90, 175, 18], [60, 205, 10], [100, 130, 9]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b, r, r * .7, .3, 0, 7); x.fill(); });
      x.fillStyle = '#ffffff'; x.font = '900 34px Inter, Arial'; x.textAlign = 'center'; x.fillText('SUSU', 64, 46); x.fillStyle = color; x.font = '800 20px Inter, Arial'; x.fillText('SEGAR', 64, 98); x.font = '700 16px Inter, Arial'; x.fillText('1 LITER', 64, 120); x.fillStyle = '#fff'; x.font = '700 14px Inter, Arial'; x.fillText('LEMBU TULEN', 64, 248); });
    const g = new THREE.Group(), lm = new THREE.MeshStandardMaterial({ map: lab, roughness: .6 }), wm = mat(0xffffff);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(.1, .2, .1), [lm, lm, wm, wm, lm, lm])); g.children[0].position.y = .1;
    const r1 = box(.1, .06, .073, 0xffffff, 0, .218, .018); r1.rotation.x = -.6; const r2 = box(.1, .06, .073, 0xffffff, 0, .218, -.018); r2.rotation.x = .6; g.add(r1, r2, box(.1, .03, .012, 0xffffff, 0, .255, 0), cyl(.012, .012, .015, new THREE.Color(color).getHex(), 0, .235, .03, 12));
    g.scale.setScalar(s); return g;
  }
  /** Bottle with cap and label band; small can; chips bag. Used to stock shelves. */
  const bottle = (c, h = .26) => { const g = new THREE.Group(); g.add(cyl(.045, .045, h * .7, c, 0, h * .35, 0, 16, { transparent: true, opacity: .85, roughness: .15 }), cyl(.025, .045, h * .2, c, 0, h * .8, 0, 16, { transparent: true, opacity: .85, roughness: .15 }), cyl(.02, .02, .03, 0xf2f2f2, 0, h * .92, 0, 12), cyl(.047, .047, h * .25, 0xffffff, 0, h * .35, 0, 16)); return g; };
  const can = c => { const g = new THREE.Group(); g.add(cyl(.035, .035, .12, c, 0, .06, 0, 16, { metalness: .5, roughness: .3 }), cyl(.03, .03, .005, 0xbfc4ca, 0, .122, 0, 16, { metalness: .7 })); return g; };
  const chips = c => { const m = lumpy(.08, { seg: 16, amp: .08, freq: 3, seed: (c % 97) + 1, color: c, vary: .1, sx: 1, sy: 1.4, sz: .45, rough: .3 }); m.position.y = .11; const g = new THREE.Group(); g.add(m); return g; };
  /** Shelf unit stocked with products. */
  function shelfUnit({ w = 1.1, h = 1.8, seed = 1, rows = 4 } = {}) {
    const g = new THREE.Group(), r = rng(seed), C = [0xe8333a, 0x3fa0d8, 0x7fbf4a, 0xffc23a, 0xff7a1a, 0xd9668f, 0x7a4fc2, 0x2fa3b0];
    g.add(box(w, h, .05, 0xe6e8ea, 0, h / 2, -.22)); [-1, 1].forEach(sx => g.add(box(.04, h, .45, 0xd8dade, sx * w / 2, h / 2, 0)));
    for (let s = 0; s < rows; s++) { const y = .1 + s * (h - .15) / rows; g.add(box(w, .03, .45, 0xf2f2f4, 0, y, 0)); const kind = Math.floor(r() * 3);
      for (let i = 0; i < 6; i++) { const c = C[Math.floor(r() * C.length)], p = kind === 0 ? bottle(c) : kind === 1 ? can(c) : chips(c); p.position.set(-w / 2 + .1 + i * (w - .2) / 5, y + .015, (r() - .5) * .1); p.scale.setScalar(.85); g.add(p); } }
    return g;
  }
  /** Bright 24-hour convenience store (generic, no brand): glass front, stocked shelves, drinks fridge wall (milk shelf can be empty), counter. */
  function conbini({ w = 6, milkEmpty = false, aisle = true } = {}) {
    const g = shoplot({ w, color: 0xf4f4f4, sign: 'KEDAI 24 JAM', signBg: '#e8333a', signColor: '#ffffff', shutter: 0, trim: 0xe8333a, upLit: .3, seed: 11 });
    const it = g.interior;
    it.add(box(w - .5, 3, .05, 0xdff2ff, 0, 1.6, 0, { transparent: true, opacity: .18, roughness: .05 }));
    if (aisle) [-1.5, 0, 1.5].forEach((x, i) => { const s = shelfUnit({ w: 1.2, h: 1.7, seed: 20 + i }); s.position.set(x, .12, -2.6); it.add(s); });
    else [-1, 1].forEach((sx, i) => (sx < 0 ? [-1.6, -3.0] : [-2.35, -3.75]).forEach((z, j) => { const s = shelfUnit({ w: 1.25, h: 1.8, seed: 30 + i * 2 + j, rows: 5 }); s.position.set(sx * (w / 2 - .45), .12, z); s.rotation.y = -sx * Math.PI / 2; it.add(s); }));
    const fw = new THREE.Group(); fw.add(box(w - .8, 2.2, .1, 0x2a2e34, 0, 1.1, -.25), box(w - .8, .1, .6, 0x2a2e34, 0, 2.25, 0), box(w - .8, .12, .6, 0x2a2e34, 0, .06, 0)); for (let s = 0; s < 4; s++) fw.add(box(w - .9, .02, .5, 0xdfe4ea, 0, .24 + s * .5, 0)); fw.add(box(w - .9, .04, .04, 0xf4f8ff, 0, 2.15, .2, { emissive: 0xf4f8ff, emissiveIntensity: 2 })); const r = rng(14), C = [0xe8333a, 0x3fa0d8, 0x7fbf4a, 0xffc23a, 0xff7a1a];
    for (let d = 0; d < 4; d++) { const x0 = -(w - .8) / 2 + .1 + d * ((w - 1) / 4); fw.add(box((w - 1) / 4 - .06, 2.0, .02, 0xdff2ff, x0 + (w - 1) / 8, 1.1, .31, { transparent: true, opacity: .25, emissive: 0xe8f4ff, emissiveIntensity: .25 }));
      for (let s = 0; s < 4; s++) for (let i = 0; i < 4; i++) { const milkShelf = s === 2; if (milkShelf && milkEmpty) continue; const p = milkShelf ? milkCarton(.8) : bottle(C[Math.floor(r() * 5)], .24); p.position.set(x0 + .08 + i * .2, .25 + s * .5, 0); fw.add(p); } }
    const fl = new THREE.PointLight(0xeef6ff, 2.5, 3, 1.5); fl.position.set(0, 1.3, .8); fw.add(fl);
    fw.position.set(0, .12, -5.4); it.add(fw); g.fridgeWall = fw;
    if (milkEmpty) { for (let d = 0; d < 4; d++) { const t = fitSign('HABIS', .5, .16, { bg: '#e8333a', color: '#ffffff' }); t.position.set(-(w - .8) / 2 + .1 + d * ((w - 1) / 4) + .38, 1.47, -5.06); t.rotation.z = (d % 2 ? .06 : -.05); it.add(t); }
      const big = fitSign('SUSU HABIS!', 2.4, .5, { bg: '#e8333a', color: '#ffffff' }); big.position.set(0, 2.98, -5.1); it.add(big); g.habis = big; }
    const ctr = new THREE.Group(); ctr.add(box(1.4, 1, .6, 0xd8d0c0, 0, .5, 0), box(1.45, .04, .65, 0x6a6a72, 0, 1.02, 0), box(.3, .25, .25, 0x2a2a30, .3, 1.16, 0)); ctr.position.set(w / 2 - 1.2, .12, -1.0); it.add(ctr);
    [-1.5, 1.5].forEach(x => { const tb = box(2.2, .06, .12, 0xffffff, x, 3.5, -2, { emissive: 0xffffff, emissiveIntensity: 2 }); it.add(tb); });
    const p = new THREE.PointLight(0xf4f8ff, 9, 10, 1.2); p.position.set(0, 3, -1.5); it.add(p);
    const p2 = new THREE.PointLight(0xf4f8ff, 4, 6, 1.4); p2.position.set(0, 2.6, 2.2); it.add(p2);
    return g;
  }
  /** Stock an open shoplot interior (kedai runcit / kopi / farmasi / generic) and light it. */
  function stockShop(lot, kind = 'runcit', seed = 1) {
    const it = lot.interior, w = lot.w;
    if (kind === 'kopi') { [[-1.4, -2], [1.2, -2.4], [-.2, -4]].forEach(([x, z], i) => { const tb = mamakTable(); tb.position.set(x, .12, z); it.add(tb); [-.55, .55].forEach(dx => { const ch = plasticChair([0xd8333a, 0x2f6fd0, 0x3f9a6a][i]); ch.position.set(x + dx, .12, z); ch.rotation.y = dx > 0 ? -Math.PI / 2 : Math.PI / 2; it.add(ch); }); }); it.add(box(2.4, 1, .6, 0xc9ced4, 0, .62, -5.3, { metalness: .4 })); }
    else { const n = Math.max(2, Math.floor((w - 1) / 1.3)); for (let i = 0; i < n; i++) { const s = shelfUnit({ w: 1.15, h: 1.9, seed: seed * 10 + i, rows: 5 }); s.position.set(-w / 2 + 1 + i * 1.3, .12, -5.3); it.add(s); }
      const s2 = shelfUnit({ w: 1.1, h: 1.4, seed: seed * 10 + 9, rows: 3 }); s2.position.set(0, .12, -2.8); it.add(s2);
      if (kind === 'farmasi') { const cr = new THREE.Group(); cr.add(box(.5, .16, .05, 0x2fbf5a, 0, 0, 0, { emissive: 0x2fbf5a, emissiveIntensity: .8 }), box(.16, .5, .05, 0x2fbf5a, 0, 0, 0, { emissive: 0x2fbf5a, emissiveIntensity: .8 })); cr.position.set(w / 2 - .3, 3.0, 2.3); cr.rotation.y = Math.PI / 2; lot.add(cr); } }
    const p = new THREE.PointLight(0xfff4e0, 5, 8, 1.3); p.position.set(0, 3.0, -2.5); it.add(p);
    [-1, 1].forEach(sx => it.add(box(1.2, .05, .08, 0xffffff, sx * 1.2, 3.52, -2.5, { emissive: 0xffffff, emissiveIntensity: 1.6 })));
    return lot;
  }
  /** Concrete electricity pole with crossarm (TNB style, generic). */
  function powerPole(h = 7.5) { const g = new THREE.Group(); g.add(cyl(.09, .13, h, 0xb8b4aa, 0, h / 2, 0, 12), box(1.3, .1, .1, 0x8a8f96, 0, h - .4, 0)); [-.55, 0, .55].forEach(x => g.add(cyl(.03, .03, .12, 0xe8e8e8, x, h - .3, 0, 8))); g.top = h - .25; return g; }
  /** Sagging wire between two points. */
  function wire(a, b, sag = .5, color = 0x1a1a1e) { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3().lerpVectors(a, b, u).add(new THREE.Vector3(0, -Math.sin(u * Math.PI) * sag, 0))); } return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .012, 6), mat(color)); }
  let cloudTex = null;
  /** Soft cumulus cloud made of sprites. */
  function cloud(s = 1, seed = 1) {
    cloudTex = cloudTex || canvasTex(128, 128, x => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
    const g = new THREE.Group(), r = rng(seed); for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: .9 })); sp.position.set((r() - .5) * 8 * s, (r() - .3) * 1.6 * s, (r() - .5) * 2 * s); sp.scale.setScalar((3 + r() * 3) * s); g.add(sp); }
    return g;
  }
  /** Potted plant (pasu bunga). */
  function pottedPlant(s = 1, seed = 1, flower = null) {
    const g = new THREE.Group(); g.add(cyl(.18, .13, .32, 0xb5523b, 0, .16, 0, 20), cyl(.17, .17, .02, 0x4a3022, 0, .31, 0, 20));
    const lf = lumpy(.24, { seg: 24, amp: .35, freq: 4.5, seed: seed + 60, color: 0x3f8f3a, vary: .35, sy: 1.1, rough: .7 }); lf.position.y = .52; g.add(lf);
    if (flower) { const r = rng(seed); for (let i = 0; i < 6; i++) { const a = r() * 6.28; g.add(ball(.035, flower, Math.cos(a) * .2, .55 + r() * .2, Math.sin(a) * .2)); } }
    g.scale.setScalar(s); return g;
  }
  /** Bus stop shelter with a sign. */
  function busStop() {
    const g = new THREE.Group(); [-1.1, 1.1].forEach(x => g.add(cyl(.04, .04, 2.4, 0x8a8f96, x, 1.2, -.4, 10)));
    g.add(box(2.6, .08, 1.2, 0x2f6fd0, 0, 2.45, -.1), box(2.2, .6, .03, 0xdff2ff, 0, 1.4, -.55, { transparent: true, opacity: .35 }), box(2.0, .06, .35, 0x8a8f96, 0, .5, -.35));
    const s = fitSign('HENTIAN BAS', 1.4, .3, { bg: '#2f6fd0', color: '#ffffff' }); s.position.set(0, 2.2, .52); g.add(s); return g;
  }
  // ---------- nasi hilang (What If #6) ----------
  /** Rice cooker: white body, hinged lid (.open(k) 0..1), steel inner pot, panel light. .rice (hidden when empty). */
  function riceCooker(s = 1, { rice = false } = {}) {
    const g = new THREE.Group();
    const body = mesh(new THREE.CylinderGeometry(.21, .19, .24, 32, 1, true), mat(0xf4f2ee, { roughness: .35, side: THREE.DoubleSide })); body.position.y = .12; g.add(body, ring(.165, .21, 0xd8d4cc, .241));
    g.add(box(.12, .07, .02, 0x2a2a30, 0, .14, .2), box(.03, .015, .005, 0xff7a1a, -.03, .15, .212, { emissive: 0xff7a1a, emissiveIntensity: 1.5 }), box(.03, .015, .005, 0x7fe08a, .03, .15, .212, { emissive: 0x7fe08a, emissiveIntensity: 1.5 }));
    const pot = mesh(new THREE.TorusGeometry(.165, .008, 8, 40), mat(0xc9ced4, { metalness: .7, roughness: .25 })); pot.rotation.x = Math.PI / 2; pot.position.y = .245; g.add(pot);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(.165, .155, .16, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xb8bec6, metalness: .7, roughness: .3, side: THREE.DoubleSide })); inner.position.y = .17; g.add(inner);
    g.add(cyl(.155, .155, .005, 0x8a9098, 0, .095, 0, 32, { metalness: .6, roughness: .3 }));
    const rc = lumpy(.15, { seg: 40, amp: .04, freq: 20, seed: 9, color: 0xfbfaf4, vary: .06, sy: .45, rough: .85 }); rc.position.y = .2; rc.visible = rice; g.add(rc); g.rice = rc;
    const lid = new THREE.Group(); lid.position.set(0, .25, -.2); g.add(lid);
    const dome = mesh(new THREE.SphereGeometry(.215, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf4f2ee, { roughness: .35, side: THREE.DoubleSide })); dome.scale.y = .38; dome.position.z = .2; lid.add(dome);
    lid.add(cyl(.05, .05, .025, 0xd8d4cc, 0, .08, .2, 16), box(.1, .025, .04, 0x9aa0a8, 0, .03, .39));
    g.lid = lid; g.open = k => { lid.rotation.x = -1.7 * k; };
    g.scale.setScalar(s); return g;
  }
  const weaveTex = () => ctex('weave', 256, 256, x => { x.fillStyle = '#d8b070'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? '#c49a58' : '#e6c488'; x.fillRect(i * 16, j * 16, 16, 8); x.fillStyle = (i + j) % 2 ? '#e6c488' : '#b88a48'; x.fillRect(i * 16, j * 16 + 8, 16, 8); }
    [[40, '#c8241a'], [90, '#1f7a3a'], [140, '#2f4f9a']].forEach(([y, c]) => { x.fillStyle = c; x.fillRect(0, y, 256, 12); }); });
  /** Woven food cover (tudung saji) with coloured bands and a knob. */
  function tudungSaji(s = 1) {
    const g = new THREE.Group(), t = weaveTex(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1);
    const c = mesh(new THREE.SphereGeometry(.5, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .85, side: THREE.DoubleSide })); c.scale.y = .78; g.add(c);
    const rim = mesh(new THREE.TorusGeometry(.5, .022, 10, 48), mat(0xc8241a)); rim.rotation.x = Math.PI / 2; g.add(rim);
    g.add(cyl(.05, .07, .07, 0xc8241a, 0, .41, 0, 16), ball(.045, 0xe0b23a, 0, .46, 0));
    g.scale.setScalar(s); return g;
  }
  /** Plate of steaming white rice (a generous mound) on a white plate. .steam .update(t) */
  function ricePlate(s = 1) {
    const g = new THREE.Group(); g.add(cyl(.26, .2, .03, 0xffffff, 0, .015, 0, 40, { roughness: .2 }));
    const rim = mesh(new THREE.TorusGeometry(.25, .012, 10, 48), mat(0xffffff, { roughness: .2 })); rim.rotation.x = Math.PI / 2; rim.position.y = .03; g.add(rim);
    g.add(ring(.235, .245, 0x2f6fd0, .032));
    const rc = lumpy(.15, { seg: 64, amp: .04, freq: 24, seed: 21, color: 0xfdfcf6, vary: .05, sy: .62, rough: .8, flatBottom: true }); rc.position.y = .032; g.add(rc); g.rice = rc;
    const st = steam(7); st.position.y = .12; st.scale.setScalar(1.6); g.add(st); g.steam = st;
    g.update = t => st.update(t); g.scale.setScalar(s); return g;
  }
  const ring = (r0, r1, c, y) => { const m = mesh(new THREE.RingGeometry(r0, r1, 48), mat(c, { side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
  /** Nasi lemak on banana leaf: sambal, half egg, cucumber, peanuts, ikan bilis; rice optional. */
  function nasiLemakPlate(s = 1, { rice = true } = {}) {
    const g = new THREE.Group(); g.add(cyl(.26, .21, .025, 0xf2efe6, 0, .013, 0, 40, { roughness: .3 }));
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(.23, 40), new THREE.MeshStandardMaterial({ map: leafTex(), roughness: .6 })); leaf.rotation.x = -Math.PI / 2; leaf.position.y = .027; g.add(leaf);
    if (rice) { const rc = lumpy(.09, { seg: 48, amp: .035, freq: 22, seed: 5, color: 0xfbfaf4, vary: .06, sy: .7, rough: .85, flatBottom: true }); rc.position.set(-.05, .028, -.02); g.add(rc); g.rice = rc; }
    else { const pr = ring(.06, .085, 0xe8e2d0, .029); pr.position.set(-.05, .029, -.02); g.add(pr); }
    const sm = sambal(.85, 0xb8281f); sm.position.set(.09, .028, -.07); g.add(sm);
    const eh = mesh(new THREE.SphereGeometry(.045, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffffff, { roughness: .4 })); eh.scale.y = .8; eh.position.set(.1, .029, .07); g.add(eh); const yk2 = ball(.022, 0xffb21a, .1, .066, .07, 0, { roughness: .25 }); yk2.scale.y = .35; g.add(yk2);
    [[-.12, .1], [-.08, .14], [-.03, .16]].forEach(([x, z], i) => { const c = new THREE.Group(); c.add(cyl(.024, .024, .008, 0x2f6a2a, 0, 0, 0, 20)); const top = new THREE.Mesh(new THREE.CircleGeometry(.022, 24), new THREE.MeshStandardMaterial({ map: cucTex() })); top.rotation.x = -Math.PI / 2; top.position.y = .0045; c.add(top); c.position.set(x, .033 + i * .002, z); c.rotation.z = .1; g.add(c); });
    const r = rng(17); for (let i = 0; i < 14; i++) { const p = ball(.009, 0xc98a4a, .02 + r() * .06, .035, .1 + r() * .05); p.scale.set(1, .7, 1.3); g.add(p); }
    for (let i = 0; i < 10; i++) { const f = box(.03, .006, .008, 0x8a5a2a, .14 + r() * .05, .034, -.01 + r() * .06); f.rotation.y = r() * 3; g.add(f); }
    g.scale.setScalar(s); return g;
  }
  /** Potato (lumpy brown). */
  const potato = (s = 1, seed = 1) => { const m = lumpy(.05, { seg: 16, amp: .18, freq: 3, seed: seed + 200, color: 0xb88a52, vary: .25, sx: 1.3, sy: .85, rough: .9 }); m.scale.multiplyScalar(s); return m; };
  /** Potato stall with crates and a price board .price(n) */
  function potatoStall() {
    const g = new THREE.Group(), t = K.table({ w: 2.6, d: 1.1, h: .85, color: 0x8a5a32 }); g.add(t);
    [-.85, 0, .85].forEach((x, k) => { g.add(box(.78, .22, .9, 0xc9a06a, x, .96, 0)); const r = rng(30 + k); for (let i = 0; i < 18; i++) { const p = potato(.9 + r() * .3, k * 20 + i); p.position.set(x - .3 + (i % 6) * .12 + (r() - .5) * .03, 1.1 + Math.floor(i / 6) * .03, -.3 + Math.floor(i / 6) * .28); p.rotation.y = r() * 3; g.add(p); } });
    const roof = box(3.0, .08, 1.6, 0x2f6fd0, 0, 2.4, -.2); roof.rotation.x = -.12; g.add(roof); [-1.35, 1.35].forEach(x => g.add(cyl(.03, .03, 2.4, 0x6b4a2f, x, 1.2, -.75, 8), cyl(.03, .03, 2.2, 0x6b4a2f, x, 1.1, .55, 8)));
    const tx = canvasTex(512, 256, () => { }), x = tx.canvas.getContext('2d');
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .65), new THREE.MeshBasicMaterial({ map: tx })); board.position.set(0, 1.62, .45); g.add(board);
    g.add(cyl(.012, .012, .5, 0x6b4a2f, -.6, 1.3, .44, 6), cyl(.012, .012, .5, 0x6b4a2f, .6, 1.3, .44, 6));
    g.price = n => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#16161c'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 246);
      x.fillStyle = '#16161c'; x.font = '800 44px Inter, Arial'; x.textAlign = 'center'; x.fillText('KENTANG / KG', 256, 70); x.fillStyle = n > 6 ? '#e8333a' : '#16161c'; x.font = '900 120px Inter, Arial'; x.fillText('RM' + n.toFixed(0), 256, 205); tx.needsUpdate = true; };
    g.price(4); return g;
  }
  /** Bread shelf: full of bread packs or empty with HABIS tags. */
  function breadShelf({ empty = false, w = 1.6 } = {}) {
    const g = new THREE.Group(); g.add(box(w, 1.8, .05, 0xe6e8ea, 0, .9, -.22)); [-1, 1].forEach(sx => g.add(box(.04, 1.8, .45, 0xd8dade, sx * w / 2, .9, 0)));
    for (let s = 0; s < 4; s++) { const y = .1 + s * .43; g.add(box(w, .03, .45, 0xf2f2f4, 0, y, 0));
      if (!empty) for (let i = 0; i < 4; i++) { const b = breadPack([0xffd84a, 0x3fa0d8, 0xe8333a][(s + i) % 3]); b.position.set(-w / 2 + .22 + i * (w - .44) / 3, y + .015, 0); b.rotation.y = Math.PI / 2; b.scale.setScalar(.95); g.add(b); }
      else if (s % 2 === 0) { const t = fitSign('HABIS', .42, .13, { bg: '#e8333a', color: '#ffffff' }); t.position.set((s - 1.5) * .2, y + .1, .23); t.rotation.z = s ? .06 : -.06; g.add(t); } }
    const lab = fitSign('ROTI', w * .8, .22, { bg: '#ff7a1a', color: '#ffffff' }); lab.position.set(0, 1.92, -.2); g.add(lab);
    return g;
  }
  /** Kopiah (white skullcap) on a person's head. */
  function kopiah(p, color = 0xffffff) { const k = cyl(.205, .215, .12, color, 0, .4, 0, 32, { roughness: .8 }); p.parts.head.add(k); return p; }
  /** Simple raised pedestal / stage with a cloth. */
  function pedestal(h = 1, r = .7) { const g = new THREE.Group(); g.add(cyl(r, r * 1.08, h, 0xf2efe6, 0, h / 2, 0, 40, { roughness: .5 }), cyl(r + .04, r + .04, .05, 0xe0b23a, 0, h, 0, 40, { metalness: .6, roughness: .3 }), cyl(r * 1.15, r * 1.2, .08, 0xd8d0c0, 0, .04, 0, 40)); g.top = h + .025; return g; }
  /** Light shaft (additive cone) for reveal moments. */
  function lightBeam(h = 8, r = 1.2, color = 0xffe8a0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .25, r, h, 32, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.y = h / 2; const g = new THREE.Group(); g.add(m); g.set = k => { m.material.opacity = .22 * k; g.visible = k > .01; }; return g; }
  // ---------- cicak (What If #7) ----------
  /** House gecko, head toward +z, belly on y=0. Length ≈ 1.05·s. .update(t, { crawl, sway, look }) .tongue(k) .blink(k)
   *  .tail (root group, can be re-parented to drop it). onWall: rotation.set(-PI/2, 0, PI) clings to a wall facing +z, head up. */
  function cicak(s = 1, { color = 0xd9c4a2, spots = 0xa88a64, belly = 0xf0e2c8, seed = 4 } = {}) {
    const g = new THREE.Group(), r = rng(seed), skin = mat(color, { roughness: .55 }), dark = mat(spots, { roughness: .6 });
    const body = mesh(new THREE.SphereGeometry(1, 32, 20), skin, 0, .065, 0); body.scale.set(.12, .065, .25); g.add(body);
    const bl = mesh(new THREE.SphereGeometry(1, 24, 12), mat(belly, { roughness: .6 }), 0, .045, 0); bl.scale.set(.105, .04, .22); g.add(bl);
    for (let i = 0; i < 16; i++) { const x = (r() - .5) * .15, z = (r() - .5) * .36, q = 1 - (x / .12) ** 2 - (z / .25) ** 2; if (q < .15) continue; const sp = mesh(new THREE.SphereGeometry(1, 10, 6), dark, x, .065 + .065 * Math.sqrt(q) - .003, z); sp.scale.set(.011 + r() * .008, .004, .014 + r() * .008); g.add(sp); }
    const head = new THREE.Group(); head.position.set(0, .07, .22); g.add(head); g.head = head;
    const hd = mesh(new THREE.SphereGeometry(1, 32, 20), skin, 0, 0, .07); hd.scale.set(.085, .052, .115); head.add(hd);
    const neck = mesh(new THREE.SphereGeometry(1, 20, 12), skin, 0, -.005, 0); neck.scale.set(.08, .05, .07); head.add(neck);
    head.add(mesh(new THREE.BoxGeometry(.13, .004, .004), mat(0x6a4a34), 0, -.018, .11));
    g.eyes = [-1, 1].map(m => { const e = new THREE.Group(); e.position.set(.058 * m, .03, .1); head.add(e);
      e.add(mesh(new THREE.SphereGeometry(.034, 24, 16), mat(color, { roughness: .5 })));
      const iris = mesh(new THREE.SphereGeometry(.03, 24, 16), mat(0xc89a3a, { roughness: .15 }), .008 * m, .003, .006); e.add(iris);
      const pu = mesh(new THREE.BoxGeometry(.006, .036, .006), mat(0x111111, { roughness: .1 }), .034 * m, .003, .012); pu.rotation.y = .6 * m; e.add(pu);
      e.add(mesh(new THREE.SphereGeometry(.007, 10, 8), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }), .03 * m, .016, .022));
      const lid = mesh(new THREE.SphereGeometry(.036, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin); lid.scale.y = .05; e.add(lid); e.lid = lid; return e; });
    const tg = new THREE.Group(); tg.position.set(0, -.016, .17); head.add(tg);
    const tongue = mesh(new THREE.CylinderGeometry(.008, .01, 1, 10), mat(0xe86a8a, { roughness: .3 })); tongue.rotation.x = Math.PI / 2; tg.add(tongue);
    const tip = mesh(new THREE.SphereGeometry(.018, 14, 10), mat(0xe86a8a, { roughness: .3 })); tg.add(tip); tg.visible = false;
    g.tongue = (k, len = .5) => { tg.visible = k > .01; const L = Math.max(.001, k * len); tongue.scale.y = L; tongue.position.z = L / 2; tip.position.z = L; };
    g.blink = k => g.eyes.forEach(e => { e.lid.scale.y = .05 + k * .95; });
    // legs: shoulder → elbow (sideways) → foot with five round toe pads
    const tube = (pts, rad) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 12, rad, 8, false), skin);
    g.legs = [[.08, .12, 1], [-.08, .12, 1], [.075, -.13, -1], [-.075, -.13, -1]].map(([x, z, f], i) => {
      const m = Math.sign(x), L = new THREE.Group(); L.position.set(x, .06, z); g.add(L);
      L.add(tube([[-.02 * m, 0, 0], [.08 * m, .018, .015 * f], [.125 * m, -.02, .05 * f], [.135 * m, -.052, .075 * f]], .018));
      L.add(mesh(new THREE.SphereGeometry(.02, 12, 8), skin, .08 * m, .018, .015 * f));
      const fx = .135 * m, fz = .075 * f, base = Math.atan2(.7 * m, f);
      const ft = mesh(new THREE.SphereGeometry(.02, 12, 8), skin, fx, -.054, fz); ft.scale.y = .5; L.add(ft);
      for (let j = 0; j < 5; j++) { const a = base + (j - 2) * .5, tl = .05, ex = fx + Math.sin(a) * tl, ez = fz + Math.cos(a) * tl;
        L.add(tube([[fx, -.056, fz], [(fx + ex) / 2, -.057, (fz + ez) / 2], [ex, -.058, ez]], .006));
        const pad = mesh(new THREE.SphereGeometry(.012, 10, 8), skin, ex, -.058, ez); pad.scale.y = .45; L.add(pad); }
      L.phase = i % 3 === 0 ? 0 : Math.PI; L.m = m; L.f = f; return L; });
    // tail: tapered chain of segments
    const tail = new THREE.Group(); tail.position.set(0, .06, -.23); g.add(tail); g.tail = tail; g.tailJ = [];
    let par = tail; const N = 11;
    for (let i = 0; i < N; i++) { const rr = lerp(.05, .008, i / (N - 1)), j = new THREE.Group(); if (i) j.position.z = -.055; par.add(j);
      const sg = mesh(new THREE.SphereGeometry(1, 16, 10), i % 2 ? skin : mat(new THREE.Color(color).lerp(new THREE.Color(spots), .35).getHex(), { roughness: .55 }), 0, 0, -.03); sg.scale.set(rr, rr * .8, .04); j.add(sg); g.tailJ.push(j); par = j; }
    g.update = (t, { crawl = 0, sway = 1, look = 0 } = {}) => {
      g.tailJ.forEach((j, i) => { j.rotation.y = Math.sin(t * 3 - i * .55) * .12 * sway; });
      g.legs.forEach(L => { const c = Math.sin(t * 9 + L.phase) * crawl; L.rotation.y = c * .4 * -L.m; L.position.y = .06 + Math.max(0, Math.cos(t * 9 + L.phase)) * .02 * crawl; });
      body.rotation.y = Math.sin(t * 9) * .06 * crawl; head.rotation.y = look + Math.sin(t * 9) * -.05 * crawl;
    };
    g.update(0); g.scale.setScalar(s); return g;
  }
  /** Penyapu lidi: bundle of coconut-leaf ribs tied at the top (grip at origin, sticks fan down to -y ≈ .95·s). */
  function penyapu(s = 1, seed = 2) {
    const g = new THREE.Group(), r = rng(seed), m = mat(0xc8a25a, { roughness: .8 });
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, sp = r() * .14, L = .85 + r() * .15, st = mesh(new THREE.CylinderGeometry(.003, .004, L, 4), m);
      const ex = Math.cos(a) * sp, ez = Math.sin(a) * sp * .5; st.position.set(ex / 2, -L / 2 + .12, ez / 2); st.rotation.set(-Math.atan2(ez, L), 0, Math.atan2(ex, L)); g.add(st); }
    g.add(cyl(.028, .028, .07, 0xc8241a, 0, .02, 0, 12)); g.scale.setScalar(s); return g;
  }
  /** City bus (length 11 along z, front at +z), generic livery. */
  function bus(color = 0xe8eef2, stripe = 0xd8333a) {
    const g = new THREE.Group();
    g.add(box(2.5, 2.7, 11, color, 0, 1.75, 0, { roughness: .4 }), box(2.52, .35, 11.02, stripe, 0, 1.05, 0), box(2.52, .12, 11.02, 0x2f6fd0, 0, 1.32, 0));
    g.add(box(2.54, .85, 9.4, 0x2a3440, 0, 2.35, -.6, { roughness: .15, metalness: .3 }), box(2.3, 1.2, .06, 0x2a3440, 0, 2.2, 5.5, { roughness: .15, metalness: .3 }));
    g.add(box(1.6, .3, .05, 0x111111, 0, 2.95, 5.52), box(2.4, .3, .1, 0x3a3a40, 0, .55, 5.5));
    [[-.95], [.95]].forEach(([x]) => g.add(box(.3, .16, .04, 0xfff2c0, x, .85, 5.53, { emissive: 0xfff2c0, emissiveIntensity: .8 })));
    [[-1.2, 3.6], [1.2, 3.6], [-1.2, -3.4], [1.2, -3.4]].forEach(([x, z]) => { const w = cyl(.5, .5, .3, 0x1a1a1a, x, .5, z, 20); w.rotation.z = Math.PI / 2; g.add(w); });
    return g;
  }
  /** Gecko dropping: dark pellet with a white tip. */
  function cicakPoop(s = 1) {
    const g = new THREE.Group(); const p = lumpy(.5, { seg: 32, amp: .06, freq: 6, seed: 3, color: 0x3a2a1e, vary: .08, sx: .7, sy: .7, sz: 1.3, rough: .7 }); g.add(p);
    const w = lumpy(.36, { seg: 24, amp: .05, freq: 6, seed: 5, color: 0xf2efe6, vary: .04, rough: .6 }); w.position.z = .62; g.add(w);
    g.scale.setScalar(s); return g;
  }
  Object.assign(K, { cicak, penyapu, bus, cicakPoop });
  // ---------- teh tarik paip (What If #8) ----------
  const TEA = 0xb26c38, FOAM = 0xf2e0c0;
  const chrome = (o = {}) => mat(0xe4e8ec, Object.assign({ metalness: .8, roughness: .16 }, o));
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  /** Bathroom wash basin on a pedestal with a chrome tap. Origin on the floor, front +z.
   *  g.spout (local point under the spout mouth), g.fill(k, color), g.lever (rotate .z to open). */
  function basin() {
    const g = new THREE.Group(), por = mat(0xf8f8f5, { roughness: .16 });
    g.add(mesh(new THREE.LatheGeometry([[.13, 0], [.11, .1], [.095, .4], [.1, .62], [.16, .74]].map(([x, y]) => new THREE.Vector2(x, y)), 48), por));
    const bw = new THREE.Group(); bw.scale.z = .78; g.add(bw);
    bw.add(mesh(new THREE.LatheGeometry([[.12, .7], [.25, .73], [.33, .8], [.36, .885], [.365, .9]].map(([x, y]) => new THREE.Vector2(x, y)), 64), por));
    bw.add(mesh(new THREE.LatheGeometry([[0, .735], [.1, .738], [.2, .76], [.27, .81], [.31, .87], [.325, .9]].map(([x, y]) => new THREE.Vector2(x, y)), 64), mat(0xf8f8f5, { roughness: .12, side: THREE.BackSide })));
    const rim = mesh(new THREE.TorusGeometry(.345, .024, 16, 72), por, 0, .9, 0); rim.rotation.x = Math.PI / 2; bw.add(rim);
    bw.add(cyl(.032, .032, .006, 0x9aa0a6, 0, .739, 0, 24, { metalness: .9, roughness: .2 }));
    const liq = mesh(new THREE.CircleGeometry(1, 64), mat(TEA, { roughness: .12, metalness: .05 })); liq.rotation.x = -Math.PI / 2; liq.visible = false; bw.add(liq);
    g.fill = (k, color = TEA) => { liq.visible = k > .01; liq.material.color.setHex(color); const y = lerp(.745, .885, k); liq.position.y = y; const r = y < .76 ? lerp(.1, .2, (y - .738) / .022) : y < .81 ? lerp(.2, .27, (y - .76) / .05) : lerp(.27, .325, (y - .81) / .09); liq.scale.setScalar(r * .98); };
    g.liquid = liq;
    g.add(box(.5, .14, .05, 0xf8f8f5, 0, .93, -.27, { roughness: .16 }));
    g.add(cyl(.032, .036, .14, 0, 0, .99, -.24, 24, { metalness: .92, roughness: .14, color: 0xdde2e6 }));
    const sp = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(0, 1.04, -.24), V3(0, 1.13, -.2), V3(0, 1.06, -.1)), 24, .016, 16, false), chrome()); g.add(sp);
    g.add(mesh(new THREE.CylinderGeometry(.019, .017, .025, 20), chrome(), 0, 1.05, -.1));
    const lever = new THREE.Group(); lever.position.set(0, 1.065, -.25); g.add(lever); g.lever = lever;
    const lv = box(.022, .018, .12, 0, 0, .01, .05); lv.material = chrome(); lever.add(lv, mesh(new THREE.SphereGeometry(.025, 20, 14), chrome()));
    g.spout = V3(0, 1.035, -.1);
    return g;
  }
  /** Pouring stream from a to b (world points) with a wobbling surface. .set(a, b, on, t) */
  function liquidStream(color = TEA, { r = .014, clear = false } = {}) {
    const geo = new THREE.CylinderGeometry(r * .85, r, 1, 28, 24, true), P = geo.attributes.position, base = P.array.slice();
    const m = new THREE.Mesh(geo, clear ? new THREE.MeshStandardMaterial({ color: 0xd8f2ff, transparent: true, opacity: .55, roughness: .02, metalness: .1, emissive: 0x3a6a8a, emissiveIntensity: .35, depthWrite: false })
      : mat(color, { roughness: .12 })); m.castShadow = true;
    const up = V3(0, 1, 0), d = V3(0, 0, 0);
    m.set = (a, b, on = 1, t = 0) => { d.subVectors(b, a); const L = d.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.scale.set(on, Math.max(L, .001), on); m.visible = on > .02;
      for (let i = 0; i < P.count; i++) { const y = base[i * 3 + 1], w = 1 + .16 * Math.sin(y * 38 * L - t * 34) + .08 * Math.sin(y * 91 * L - t * 51 + 1.3); P.array[i * 3] = base[i * 3] * w; P.array[i * 3 + 2] = base[i * 3 + 2] * w; }
      P.needsUpdate = true; };
    return m;
  }
  /** Froth: little bubbles on a disc of radius r (instanced). .update(t, k) */
  function foam(r = .2, n = 260, { color = FOAM, seed = 3, size = .009 } = {}) {
    const R = rng(seed), g = new THREE.Group(), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), mat(color, { roughness: .35 }), n), pts = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(1, 1, 1), p = V3(0, 0, 0);
    const layer = lumpy(1, { seg: 48, amp: .08, freq: 5, seed, color, vary: .06, sy: .06, rough: .55, flatBottom: true }); g.add(layer, im);
    for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = Math.pow(R(), .7) * r * .92; pts.push([Math.cos(a) * rr, Math.sin(a) * rr, size * (.4 + R() * 1.1), R() * 6.28]); }
    im.castShadow = false; im.receiveShadow = true;
    g.update = (t, k = 1) => { layer.scale.set(r * .62 * k, r * 1.4 * k, r * .62 * k); layer.rotation.y = t * .2; pts.forEach(([x, z, sz, ph], i) => { const kk = clamp(k * 1.5 - (Math.hypot(x, z) / r) * .9); const sc = sz * kk * (1 + .15 * Math.sin(t * 7 + ph)); p.set(x * k, r * .05 * k + sc * .3, z * k); s.set(sc, sc * .85, sc); M.compose(p, q, s); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; g.visible = k > .01; };
    g.update(0, 1); return g;
  }
  /** Splash ring + droplets where a stream lands. .update(t, on) */
  function splash(color = TEA, s = 1) {
    const g = new THREE.Group(), R = rng(8), ring = mesh(new THREE.TorusGeometry(.03, .006, 8, 32), mat(color, { roughness: .15 })); ring.rotation.x = Math.PI / 2; g.add(ring);
    const dr = Array.from({ length: 10 }, () => { const b = mesh(new THREE.SphereGeometry(.006, 10, 8), mat(color, { roughness: .15 })); b.v = [(R() - .5) * .5, .4 + R() * .5, (R() - .5) * .5, R()]; g.add(b); return b; });
    g.update = (t, on = 1) => { g.visible = on > .02; const u = (t * 2.2) % 1; ring.scale.setScalar(1 + u * 1.6); ring.material.opacity = 1; dr.forEach(b => { const v = (t * 2.6 + b.v[3]) % 1 * .35; b.position.set(b.v[0] * v, b.v[1] * v - 4.9 * v * v, b.v[2] * v); b.visible = b.position.y > -.01; }); };
    g.scale.setScalar(s); return g;
  }
  /** Shower head on a wall pipe (wall at z=0, origin = wall point at floor). g.head (local point of the rose). */
  function showerHead(h = 2.1) {
    const g = new THREE.Group();
    g.add(cyl(.014, .014, h - .9, 0, 0, .9 + (h - .9) / 2, .03, 16, { color: 0xdde2e6, metalness: .92, roughness: .14 }));
    const arm = cyl(.014, .014, .3, 0, 0, h, .18, 16, { color: 0xdde2e6, metalness: .92, roughness: .14 }); arm.rotation.x = Math.PI / 2; g.add(arm);
    const rose = cyl(.09, .05, .05, 0, 0, h - .03, .34, 32, { color: 0xdde2e6, metalness: .92, roughness: .14 }); g.add(rose);
    g.add(cyl(.085, .085, .004, 0x8a9096, 0, h - .056, .34, 32, { metalness: .6, roughness: .3 }));
    const mixer = box(.16, .1, .06, 0, 0, 1.1, .04); mixer.material = chrome(); g.add(mixer);
    g.head = V3(0, h - .06, .34); return g;
  }
  /** Water heater box with a lamp (Malaysian bathroom). */
  function waterHeater() { const g = new THREE.Group(); g.add(box(.3, .42, .1, 0xf4f4f2, 0, 0, 0, { roughness: .3 }), box(.1, .04, .01, 0x2a2a30, 0, .1, .055), mesh(new THREE.SphereGeometry(.012, 12, 8), mat(0xff3a2a, { emissive: 0xff3a2a, emissiveIntensity: 2 }), .08, .1, .055)); return g; }
  /** Plastic pail with a gayung (dipper). */
  function baldiGayung(color = 0x2f8fd8, gc = 0xe8333a) {
    const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.17, .14, .32, 40, 1, true), mat(color, { roughness: .4, side: THREE.DoubleSide }), 0, .16, 0), cyl(.14, .14, .01, color, 0, .005, 0, 40));
    const rim = mesh(new THREE.TorusGeometry(.17, .012, 10, 48), mat(color, { roughness: .4 }), 0, .32, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    g.add(cyl(.165, .165, .004, 0x9ad0ee, 0, .27, 0, 40, { roughness: .05, transparent: true, opacity: .8 }));
    const gy = new THREE.Group(); gy.position.set(.05, .3, .02); gy.rotation.z = .5; g.add(gy);
    gy.add(mesh(new THREE.CylinderGeometry(.075, .06, .09, 32, 1, true), mat(gc, { roughness: .4, side: THREE.DoubleSide })), cyl(.06, .06, .006, gc, 0, -.045, 0, 32));
    const hd = cyl(.012, .014, .22, gc, .14, .0, 0, 12); hd.rotation.z = Math.PI / 2 - .25; gy.add(hd); return g;
  }
  /** Toothbrush (bristles at +y end) and a toothpaste tube. */
  function toothbrush(color = 0x2f8fd8) { const g = new THREE.Group(); g.add(cyl(.007, .008, .17, color, 0, 0, 0, 12, { roughness: .3 }), box(.016, .03, .012, 0xffffff, 0, .075, .012), box(.016, .03, .004, 0x7fd0ff, 0, .075, .019)); return g; }
  function toothpaste() { const g = new THREE.Group(); const b = cyl(.022, .022, .14, 0xffffff, 0, 0, 0, 24, { roughness: .3 }); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, .55); g.add(b); const c = cyl(.012, .012, .025, 0xe8333a, -.08, 0, 0, 16); c.rotation.z = Math.PI / 2; g.add(c); const st = box(.06, .02, .001, 0xe8333a, .01, 0, .013); g.add(st); return g; }
  /** Glass of drink; kind 'tea' (with froth), 'water', 'empty'. */
  function drinkGlass(kind = 'water', s = 1) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(.055, .045, .16, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .22, roughness: .03, side: THREE.DoubleSide, depthWrite: false }), 0, .08, 0));
    g.add(cyl(.045, .045, .012, 0xffffff, 0, .006, 0, 32, { transparent: true, opacity: .45, roughness: .03 }));
    if (kind !== 'empty') { const c = kind === 'tea' ? TEA : 0xbfe8ff; g.add(cyl(.051, .046, .12, c, 0, .072, 0, 32, kind === 'tea' ? { roughness: .15 } : { roughness: .02, transparent: true, opacity: .5 }));
      if (kind === 'tea') g.add(cyl(.052, .052, .025, FOAM, 0, .143, 0, 32, { roughness: .7 })); }
    g.scale.setScalar(s); return g;
  }
  /** Bathroom door in a frame (frame width 1, height 2.1, origin bottom centre, front +z). .open(k), light leak under/around. */
  function bathDoor({ color = 0xd8c4a0, leak = 0 } = {}) {
    const g = new THREE.Group(), fr = 0xf3ead8;
    g.add(box(.08, 2.18, .14, fr, -.54, 1.09, 0), box(.08, 2.18, .14, fr, .54, 1.09, 0), box(1.16, .08, .14, fr, 0, 2.14, 0));
    const lk = mesh(new THREE.PlaneGeometry(1, 2.1), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); lk.position.set(0, 1.05, -.06); g.add(lk); g.inside = lk;
    const hinge = new THREE.Group(); hinge.position.set(-.5, 0, 0); g.add(hinge);
    const dr = box(.98, 2.04, .045, color, .5, 1.075, 0, { roughness: .45 }); hinge.add(dr);
    [[.5, 1.4], [.5, .6]].forEach(([x, y]) => hinge.add(box(.76, .66, .012, new THREE.Color(color).multiplyScalar(.9).getHex(), x, y, .028)));
    const kn = mesh(new THREE.SphereGeometry(.035, 20, 14), chrome(), .9, 1.0, .06); hinge.add(kn, cyl(.03, .03, .03, 0, .9, 1.0, .03, 16, { color: 0xdde2e6, metalness: .9, roughness: .15 }));
    const sign = fitSign('TANDAS', .36, .12, { bg: '#2f6fd0' }); sign.position.set(.5, 1.92, .03); hinge.add(sign);
    const gl = mesh(new THREE.PlaneGeometry(1.0, .05), new THREE.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false })); gl.rotation.x = -Math.PI / 2; gl.position.set(0, .004, .2); gl.scale.set(1, 6, 1); g.add(gl);
    const pl = new THREE.PointLight(0xffe0a0, 0, 3, 1.6); pl.position.set(0, .3, .5); g.add(pl);
    g.hinge = hinge; g.open = k => { hinge.rotation.y = -1.5 * k; };
    g.leak = k => { gl.material.opacity = .75 * clamp(k); gl.visible = k > .01; pl.intensity = 3 * k; lk.material.color.setHex(0xfff1c8).multiplyScalar(.4 + .6 * clamp(k)); };
    g.leak(leak); return g;
  }
  /** Ant swarm moving along a path (instanced: abdomen, thorax, head, legs). .update(t, k) k = share of ants shown */
  function antSwarm(points, { count = 300, spread = .12, size = .012, speed = .25, seed = 5, wall = false } = {}) {
    const curve = new THREE.CatmullRomCurve3(points), R = rng(seed), dark = mat(0x1a120e, { roughness: .35 }), parts = [[new THREE.SphereGeometry(1, 10, 8), [0, 0, -1.6], [1, .8, 1.4]], [new THREE.SphereGeometry(1, 8, 6), [0, 0, 0], [.6, .55, .7]], [new THREE.SphereGeometry(1, 8, 6), [0, .1, 1.2], [.75, .7, .75]], [new THREE.BoxGeometry(1, 1, 1), [0, -.25, -.1], [3.2, .12, .14]]];
    const ims = parts.map(([geo]) => { const im = new THREE.InstancedMesh(geo, dark, count); im.castShadow = false; return im; });
    const g = new THREE.Group(); ims.forEach(im => g.add(im));
    const A = Array.from({ length: count }, () => [R(), (R() - .5) * 2, R() * 6.28, .7 + R() * .6]);
    const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V3(0, 0, 0), tg = V3(0, 0, 0), side = V3(0, 0, 0), nrm = wall ? V3(0, 0, 1) : V3(0, 1, 0), zz = V3(0, 0, 1), sc = V3(1, 1, 1), off = V3(0, 0, 0), basis = new THREE.Matrix4();
    g.update = (t, k = 1) => {
      A.forEach(([u0, lat, ph, sp], i) => {
        const u = (u0 + t * speed * sp / curve.getLength()) % 1, show = u0 < k;
        curve.getPointAt(u, p); curve.getTangentAt(u, tg); side.crossVectors(nrm, tg).normalize();
        const wig = Math.sin(t * 8 + ph) * .15; p.addScaledVector(side, (lat + wig * .1) * spread);
        const fwd = tg.clone().addScaledVector(side, wig * .3).normalize(), upv = nrm, rt = V3(0, 0, 0).crossVectors(upv, fwd).normalize();
        basis.makeBasis(rt, upv, fwd); q.setFromRotationMatrix(basis);
        parts.forEach(([, o, s], j) => { off.set(o[0], o[1] + .9, o[2]).multiplyScalar(size).applyQuaternion(q); const legW = j === 3 ? 1 + .25 * Math.sin(t * 30 + ph) : 1; sc.set(s[0] * size * legW, s[1] * size, s[2] * size).multiplyScalar(show ? 1 : 0.0001); M.compose(off.add(p), q, sc); ims[j].setMatrixAt(i, M); });
      });
      ims.forEach(im => im.instanceMatrix.needsUpdate = true);
    };
    g.update(0, 1); return g;
  }
  /** Stiff spiky hair (stuck with tea) for a personHD head: add to g.parts.head. */
  function spikyHair(color = 0x2a1d14, n = 26, seed = 4) {
    const g = new THREE.Group(), R = rng(seed), m = mat(color, { roughness: .5 });
    for (let i = 0; i < n; i++) { const a = R() * 6.283, el = .25 + R() * .95, L = .12 + R() * .09; const c = mesh(new THREE.ConeGeometry(.03, L, 10), m); const dir = V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el) * .9 - .05);
      c.position.set(dir.x * .22, .24 + dir.y * .245, dir.z * .225).addScaledVector(dir, L * .4); c.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize()); g.add(c); }
    return g;
  }
  /** Big tooth (crown + two roots). .decay(k): white → stained, cavities appear. */
  function tooth(s = 1) {
    const g = new THREE.Group(), en = mat(0xfbfbf6, { roughness: .2 });
    const tg = new THREE.LatheGeometry(new THREE.SplineCurve([[0, .84], [.25, .85], [.4, .8], [.465, .66], [.47, .5], [.44, .36], [.38, .22], [.345, .1], [.33, 0], [.3, -.12], [0, -.16]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(64).map(v => new THREE.Vector2(Math.max(0, v.x), v.y)), 96);
    const gum = lumpy(.62, { seg: 64, amp: .05, freq: 3, seed: 21, color: 0xe58a95, vary: .05, sy: .3, sz: .8, rough: .35 }); gum.position.y = .02; g.add(gum); g.gum = gum;
    const body = mesh(tg, en); body.scale.z = .86; g.add(body);
    [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([x, z]) => { const c = mesh(new THREE.SphereGeometry(.2, 32, 20), en, x, .8, z * .86); c.scale.y = .55; g.add(c); });
    const cav = [[-.12, .9, .1, .11], [.3, .62, .28, .07], [-.34, .44, .24, .06], [.12, .38, .4, .05]].map(([x, y, z, r]) => { const c = mesh(new THREE.SphereGeometry(r, 20, 14), mat(0x2a1a10, { roughness: .8 }), x, y, z); c.scale.z = .35; c.lookAt(x * 3, y + (y > .9 ? 3 : 0), z * 3 + .3); g.add(c); return c; });
    const c0 = new THREE.Color(0xfbfbf6), c1 = new THREE.Color(0xc0904a);
    g.decay = k => { en.color.copy(c0).lerp(c1, k); cav.forEach((m, i) => { const v = clamp((k - .3 - i * .12) * 3); m.visible = v > .01; m.scale.set(v, v, v * .35); }); };
    g.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    g.decay(0); g.scale.setScalar(s); return g;
  }
  /** Toothache bandage: cloth band under the chin with a knot on top (add to g.parts.head). */
  function jawBandage(color = 0xf4f0e6) {
    const g = new THREE.Group(), m = mat(color, { roughness: .8 });
    const band = mesh(new THREE.TorusGeometry(.262, .026, 14, 64), m, 0, .235, .01); band.scale.set(.875, 1.0, 2.2); g.add(band);
    [-1, 1].forEach(s => { const e = mesh(new THREE.SphereGeometry(.05, 16, 12), m, .05 * s, .505, 0); e.scale.set(1.3, .7, .6); e.rotation.z = .5 * s; g.add(e); });
    g.add(mesh(new THREE.SphereGeometry(.032, 14, 10), m, 0, .5, 0));
    return g;
  }
  /** Fire hydrant (pili bomba) with an optional water fountain. .update(t, on) */
  function hydrant() {
    const g = new THREE.Group(), red = mat(0xd8261e, { roughness: .4 });
    g.add(cyl(.16, .18, .08, 0xb81e18, 0, .04, 0, 32), mesh(new THREE.CylinderGeometry(.12, .13, .6, 32), red, 0, .38, 0), mesh(new THREE.SphereGeometry(.125, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, .68, 0), cyl(.04, .05, .06, 0xb81e18, 0, .8, 0, 16));
    [-1, 1].forEach(m => { const n = cyl(.05, .05, .12, 0xb81e18, .15 * m, .5, 0, 20); n.rotation.z = Math.PI / 2; g.add(n); g.add(cyl(.055, .055, .03, 0xd8d8d8, .21 * m, .5, 0, 20, { metalness: .6 })); g.children[g.children.length - 1].rotation.z = Math.PI / 2; });
    const R = rng(4), drops = Array.from({ length: 120 }, () => { const b = mesh(new THREE.SphereGeometry(.015 + R() * .015, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd8f2ff, transparent: true, opacity: .7, roughness: .02, emissive: 0x3a6a8a, emissiveIntensity: .3, depthWrite: false })); b.castShadow = false; b.v = [(R() - .5) * .7, 4.5 + R() * 1.5, (R() - .5) * .7, R()]; g.add(b); return b; });
    g.update = (t, on = 1) => drops.forEach(b => { const u = ((t * .9 + b.v[3]) % 1) * 1.3; b.position.set(b.v[0] * u, .85 + b.v[1] * u - 4.9 * u * u, b.v[2] * u); b.visible = on > .02 && b.position.y > 0; });
    g.update(0, 0); return g;
  }
  /** Stack of RM50 notes. */
  function cashStack(n = 8, seed = 2) { const g = new THREE.Group(), R = rng(seed); for (let i = 0; i < n; i++) { const b = box(.16, .012, .075, i % 2 ? 0x3aa08a : 0x2f8f7a, (R() - .5) * .01, .006 + i * .012, (R() - .5) * .01, { roughness: .7 }); b.rotation.y = (R() - .5) * .15; g.add(b); } g.add(box(.02, n * .012 + .002, .078, 0xf2e6c8, 0, n * .006, 0)); return g; }
  /** Sparkles (twinkling star sprites) in a box. .update(t) */
  function sparkles({ count = 40, w = 1, h = 1, d = 1, color = 0xffffff, size = .06, seed = 3 } = {}) {
    const g = new THREE.Group(), R = rng(seed); for (let i = 0; i < count; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set((R() - .5) * w, R() * h, (R() - .5) * d); s.ph = R() * 6.28; s.sp = 2 + R() * 4; g.add(s); }
    g.update = t => g.children.forEach(s => { const k = Math.max(0, Math.sin(t * s.sp + s.ph)); s.scale.setScalar(size * (.3 + k)); s.material.opacity = k; }); g.update(0); return g;
  }
  /** Image-based light for realistic reflections (chrome, porcelain, liquids): soft gradient dome + softbox panels. */
  function envLight(scene, { top = 0xd8e8ff, bottom = 0x6a5e52, panel = 0xfff4e6, strength = 1 } = {}) {
    const es = new THREE.Scene(), geo = new THREE.SphereGeometry(10, 48, 24), P = geo.attributes.position, col = new Float32Array(P.count * 3), ct = new THREE.Color(top), cb = new THREE.Color(bottom), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const k = clamp(P.getY(i) / 10 * .5 + .5); c.copy(cb).lerp(ct, Math.pow(k, .8)).multiplyScalar(strength); col.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    es.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    [[0, 9, 0, -Math.PI / 2, 0, 8, 3], [6, 4, 6, 0, -Math.PI * .75, 5, 2.2], [-7, 3, 3, 0, Math.PI * .6, 4, 1.2]].forEach(([x, y, z, rx, ry, w, i]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .6), new THREE.MeshBasicMaterial({ color: new THREE.Color(panel).multiplyScalar(i * strength), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); es.add(m); });
    const pm = new THREE.PMREMGenerator(K.renderer); scene.environment = pm.fromScene(es, .03).texture; pm.dispose(); return scene.environment;
  }
  Object.assign(K, { envLight });
  Object.assign(K, { TEA, FOAM, basin, liquidStream, foam, splash, showerHead, waterHeater, baldiGayung, toothbrush, toothpaste, drinkGlass, bathDoor, antSwarm, spikyHair, tooth, jawBandage, hydrant, cashStack, sparkles });
  // ---------- kentut boleh nampak (What If #9) ----------
  const V9 = (x, y, z) => new THREE.Vector3(x, y, z);
  const SEAT_H = .325;   // bench/seat top that fits the HD rig: feet on the floor and thighs on the cushion
  /** Cartoon gas cloud: soft overlapping blobs + curly stink lines. .update(t, k grow 0..1, a opacity), .color(hex) */
  function puff(color = 0x7fdc5a, { n = 11, size = .32, seed = 4, lines = 3, glow = .35 } = {}) {
    const g = new THREE.Group(), R = rng(seed), m = new THREE.MeshStandardMaterial({ color, roughness: .85, transparent: true, opacity: .8, depthWrite: false, emissive: color, emissiveIntensity: glow });
    const bl = Array.from({ length: n }, (_, i) => { const a = R() * 6.283, el = (R() - .3) * 1.2, rr = i ? size * (.35 + R() * .55) : 0; const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), m); b.castShadow = false;
      b.o = [Math.cos(a) * Math.cos(el) * rr, Math.sin(el) * rr * .7 + size * .2, Math.sin(a) * Math.cos(el) * rr]; b.s = size * (i ? .45 + R() * .35 : .7); b.ph = R() * 6.28; g.add(b); return b; });
    const lm = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(.7), roughness: .6, transparent: true, opacity: .9, depthWrite: false });
    const ls = Array.from({ length: lines }, (_, i) => { const pts = []; for (let j = 0; j <= 16; j++) { const u = j / 16; pts.push(V9(Math.sin(u * 9 + i) * size * .12, u * size * 1.1, 0)); }
      const l = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, size * .025, 8), lm); l.position.set((i - (lines - 1) / 2) * size * .55, size * .95, 0); l.rotation.z = (i - (lines - 1) / 2) * -.25; g.add(l); return l; });
    g.mat = m; g.update = (t, k = 1, a = 1) => { const e = clamp(k); bl.forEach((b, i) => { const s = b.s * (e * (1 + .1 * Math.sin(t * 3 + b.ph))); b.scale.setScalar(Math.max(.0001, s)); b.position.set(b.o[0] * (.6 + .4 * e), b.o[1] * (.6 + .4 * e) + Math.sin(t * 2 + b.ph) * size * .04, b.o[2] * (.6 + .4 * e)); });
      m.opacity = .8 * a; lm.opacity = .9 * a * clamp((e - .5) * 2); ls.forEach((l, i) => { l.scale.setScalar(Math.max(.0001, e)); l.position.y = size * (.95 + .08 * Math.sin(t * 4 + i)); }); g.visible = a > .01 && e > .01; };
    g.color = c => { m.color.setHex(c); m.emissive.setHex(c); lm.color.setHex(c).multiplyScalar(.7); };
    g.update(0, 1); return g;
  }
  /** LRT carriage interior along x (length L), width 2.8 (walls z ±1.4), floor y 0, ceiling 2.3.
   *  Longitudinal bench seats (top SEAT_H) along both walls between the doors; poles; grab rails with straps; scrolling city outside.
   *  g.seats = [{x, z, rot}] seat slots, g.straps = [Vector3] strap handle points (local), g.update(t) */
  function lrtCar({ L = 14, doors = [-4.5, 0, 4.5], seat = 0x2f6fd0, night = false, seed = 3 } = {}) {
    const g = new THREE.Group(), R = rng(seed), W = 1.4, H = 2.3, white = 0xeef0f2, grey = 0x9aa2aa; g.seats = [];
    const floorTex = canvasTex(512, 512, x => { x.fillStyle = '#5a6068'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(${200 + R() * 55 | 0},${200 + R() * 55 | 0},${200 + R() * 55 | 0},${.25 * R()})`; x.fillRect(R() * 512, R() * 512, 2, 2); } });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(L / 2, 1.4);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(L, W * 2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .7 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(L, W * 2), mat(white, { roughness: .6 })); ce.rotation.x = Math.PI / 2; ce.position.y = H; g.add(ce);
    // light strips + AC ducts
    [-.75, .75].forEach(z => { g.add(box(L - .4, .05, .22, 0xffffff, 0, H - .03, z, { emissive: 0xffffff, emissiveIntensity: night ? 1.4 : 1 })); g.add(box(L - .4, .08, .05, 0xd8dce0, 0, H - .05, z + .14 * Math.sign(z))); });
    for (let x = -L / 2 + 2; x < L / 2 - 1; x += 3.5) { const pl = new THREE.PointLight(0xf4f8ff, night ? 1.6 : 1.1, 6, 1.6); pl.position.set(x, H - .3, 0); g.add(pl); }
    // outside: scrolling city band, seen through the windows (both sides)
    const cityTex = canvasTex(2048, 512, x => { const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, night ? '#1a2448' : '#8fc4ee'); gr.addColorStop(1, night ? '#c98a6a' : '#f2e6c8'); x.fillStyle = gr; x.fillRect(0, 0, 2048, 512);
      for (let i = 0; i < 70; i++) { const w = 40 + R() * 110, h = 120 + R() * 330, px = R() * 2048; x.fillStyle = night ? `hsl(225,25%,${16 + R() * 12}%)` : `hsl(${200 + R() * 30},${10 + R() * 15}%,${55 + R() * 25}%)`; x.fillRect(px, 512 - h, w, h);
        for (let wy = 512 - h + 12; wy < 500; wy += 22) for (let wx = px + 8; wx < px + w - 10; wx += 18) if (R() < (night ? .5 : .25)) { x.fillStyle = night ? '#ffd890' : 'rgba(255,255,255,.55)'; x.fillRect(wx, wy, 8, 10); } }
      x.fillStyle = night ? '#2a3040' : '#7a8a6a'; x.fillRect(0, 470, 2048, 42); });
    cityTex.wrapS = THREE.RepeatWrapping; cityTex.repeat.set(2, 1);
    const outs = [-1, 1].map(s => { const o = new THREE.Mesh(new THREE.PlaneGeometry(L * 3, 7), new THREE.MeshBasicMaterial({ map: cityTex, fog: false })); o.position.set(0, 1.2, s * (W + 2.6)); o.rotation.y = s > 0 ? Math.PI : 0; g.add(o); return o; });
    // walls with window openings (lower panel, pillars, upper panel), doors with glass
    const wallM = mat(white, { roughness: .45 }), doorW = 1.3;
    const isDoor = x => doors.some(d => Math.abs(x - d) < doorW / 2 + .02);
    [-1, 1].forEach(s => {
      const z = s * W;
      // lower panel (0..0.85) and upper panel (1.95..H) except at doors
      const segs = []; let x0 = -L / 2; [...doors].sort((a, b) => a - b).forEach(d => { segs.push([x0, d - doorW / 2]); x0 = d + doorW / 2; }); segs.push([x0, L / 2]);
      segs.forEach(([a, b]) => { const w = b - a, cx = (a + b) / 2; g.add(box(w, .85, .06, white, cx, .425, z, { roughness: .45 }), box(w, H - 1.95, .06, white, cx, (1.95 + H) / 2, z, { roughness: .45 }));
        // window frames: pillars every ~1.3 m
        const nW = Math.max(1, Math.round(w / 1.35)); for (let i = 0; i <= nW; i++) g.add(box(.1, 1.1, .08, grey, a + i * w / nW, 1.4, z, { metalness: .4, roughness: .35 }));
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.1), new THREE.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: .18, roughness: .02, metalness: .2, depthWrite: false })); gl.position.set(cx, 1.4, z + s * .01); gl.rotation.y = s > 0 ? Math.PI : 0; g.add(gl);
        g.add(box(w, .05, .14, grey, cx, .85, z - s * .04, { metalness: .4, roughness: .35 }), box(w, .05, .1, grey, cx, 1.95, z - s * .02, { metalness: .4, roughness: .35 }));
        // ad posters above the windows
        if (w > 2) { const ad = fitSign(['JOM NAIK LRT', 'KAD PELAJAR', 'BERDIRI DI BELAKANG GARISAN', 'JAGA BARANG ANDA'][(R() * 4) | 0], Math.min(1.6, w * .5), .26, { bg: ['#ff7a1a', '#2f6fd0', '#2f8f5a', '#e8333a'][(R() * 4) | 0] }); ad.position.set(cx, 2.13, z - s * .035); ad.rotation.y = s > 0 ? Math.PI : 0; g.add(ad); }
        // bench seats with backrest (skip door zones)
        const sx0 = a + .35, sx1 = b - .35; if (sx1 - sx0 > .8) { const sw = sx1 - sx0, scx = (sx0 + sx1) / 2;
          g.add(box(sw, .1, .46, seat, scx, SEAT_H - .05, z - s * .27, { roughness: .55 }), box(sw, .5, .08, seat, scx, SEAT_H + .26, z - s * .07, { roughness: .55 }), box(sw, SEAT_H - .1, .36, 0xb8bec6, scx, (SEAT_H - .1) / 2, z - s * .25, { metalness: .5, roughness: .3 }));
          { const nn = Math.max(1, Math.floor(sw / .8)); for (let k = 1; k < nn; k++) g.add(box(.03, .02, .44, 0x1a3a7a, sx0 + k * sw / nn, SEAT_H + .01, z - s * .27)); }
          const n = Math.max(1, Math.floor(sw / .8)); for (let k = 0; k < n; k++) g.seats.push({ x: sx0 + (k + .5) * sw / n, z: z - s * (.11 + .19), rot: s > 0 ? Math.PI : 0, side: s });
          // poles at the bench ends
          [sx0 - .12, sx1 + .12].forEach(px => g.add(cyl(.022, .022, H, 0xd8dde2, px, H / 2, z - s * .55, 16, { metalness: .85, roughness: .18 }))); }
      });
      // doors: two leaves with glass and yellow edge strip
      doors.forEach(d => { [-1, 1].forEach(m => { const lx = d + m * doorW / 4; g.add(box(doorW / 2 - .02, .9, .05, 0xc8ced4, lx, .45, z, { metalness: .5, roughness: .3 }), box(doorW / 2 - .02, .35, .05, 0xc8ced4, lx, H - .2, z, { metalness: .5, roughness: .3 }));
        g.add(box(.05, 2.05, .052, 0xffc21a, d + m * .03, 1.025, z));
        const dg = new THREE.Mesh(new THREE.PlaneGeometry(doorW / 2 - .1, 1.0), new THREE.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: .2, roughness: .02, depthWrite: false })); dg.position.set(lx, 1.42, z - s * .03); dg.rotation.y = s > 0 ? Math.PI : 0; g.add(dg); });
        const yl = new THREE.Mesh(new THREE.PlaneGeometry(doorW + .2, .08), mat(0xffc21a)); yl.rotation.x = -Math.PI / 2; yl.position.set(d, .0015, z - s * .45); g.add(yl);
        g.add(box(doorW + .1, .05, .12, grey, d, 2.06, z - s * .03, { metalness: .4 })); });
    });
    // aisle: vertical poles at the doors, grab rails with hanging straps along both sides
    doors.forEach(d => g.add(cyl(.024, .024, H, 0xd8dde2, d, H / 2, 0, 16, { metalness: .85, roughness: .18 })));
    g.straps = [];
    [-.62, .62].forEach(z => { const rail = cyl(.02, .02, L - .6, 0xd8dde2, 0, 1.98, z, 12, { metalness: .85, roughness: .18 }); rail.rotation.z = Math.PI / 2; g.add(rail);
      for (let x = -L / 2 + .6; x < L / 2 - .5; x += .42) { const st = new THREE.Group(); st.position.set(x, 1.98, z); g.add(st);
        st.add(box(.035, .2, .012, 0x2a2a30, 0, -.1, 0), mesh(new THREE.TorusGeometry(.055, .012, 10, 24), mat(0xf2f2f2, { roughness: .4 }), 0, -.26, 0));
        g.straps.push(V9(x, 1.72, z)); } });
    // end walls with route map + display
    [-1, 1].forEach(s => { g.add(box(.06, H, W * 2, white, s * L / 2, H / 2, 0)); const rm = fitSign('LALUAN · KL SENTRAL · PASAR SENI · MASJID JAMEK · AMPANG PARK · KLCC', 2.2, .22, { bg: '#16161c', color: '#ffd84a' }); rm.position.set(s * (L / 2 - .035), 2.05, 0); rm.rotation.y = -s * Math.PI / 2; g.add(rm);
      const dp = fitSign('STESEN BERIKUT: KLCC', 1.2, .16, { bg: '#0a0a0a', color: '#ff5a2a' }); dp.position.set(s * (L / 2 - .035), 1.75, 0); dp.rotation.y = -s * Math.PI / 2; g.add(dp); });
    g.update = t => { cityTex.offset.x = (t * .08) % 1; g.position.y = Math.sin(t * 9) * .002; };
    g.L = L; g.H = H; return g;
  }
  /** Lift car interior (inside faces +z toward the doors at z = +.85). Width 1.8, depth 1.7, height 2.4. */
  function liftCar({ floorNo = '12', open = false } = {}) {
    const g = new THREE.Group(), steel = mat(0xc9ced4, { metalness: .8, roughness: .28 }), W = .9, Dp = .85, H = 2.45;
    const R7 = rng(7), brushed = canvasTex(256, 256, x => { x.fillStyle = '#c9ced4'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 256; i++) { x.fillStyle = `rgba(255,255,255,${R7() * .12})`; x.fillRect(0, i, 256, 1); } });
    const wm = new THREE.MeshStandardMaterial({ map: brushed, metalness: .75, roughness: .3 });
    const wall = (w, h, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; g.add(p); return p; };
    wall(W * 2, H, 0, H / 2, -Dp, 0); wall(Dp * 2, H, -W, H / 2, 0, Math.PI / 2); wall(Dp * 2, H, W, H / 2, 0, -Math.PI / 2);
    const mr = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, 1.2), new THREE.MeshStandardMaterial({ color: 0xd8e4ee, metalness: 1, roughness: .05 })); mr.position.set(0, 1.45, -Dp + .005); g.add(mr);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, Dp * 2), mat(0x3a3a40, { roughness: .6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, Dp * 2), mat(0xf4f4f2)); ce.rotation.x = Math.PI / 2; ce.position.y = H; g.add(ce);
    g.add(box(W * 1.6, .03, Dp * 1.6, 0xffffff, 0, H - .02, 0, { emissive: 0xffffff, emissiveIntensity: 1.2 }));
    const pl = new THREE.PointLight(0xfff6e8, 1.8, 5, 1.5); pl.position.set(0, H - .3, 0); g.add(pl);
    [-1, 1].forEach(s => { const r = cyl(.022, .022, Dp * 1.6, 0xe8ecf0, s * (W - .06), .95, 0, 14, { metalness: .9, roughness: .15 }); r.rotation.x = Math.PI / 2; g.add(r); });
    const r2 = cyl(.022, .022, W * 1.6, 0xe8ecf0, 0, .95, -Dp + .06, 14, { metalness: .9, roughness: .15 }); r2.rotation.z = Math.PI / 2; g.add(r2);
    // doors (front, closed) with a panel and floor display
    if (!open) [-1, 1].forEach(s => g.add(box(W - .02, H - .1, .04, 0xb8bec6, s * W / 2, (H - .1) / 2, Dp, { metalness: .8, roughness: .25 })));
    else { const lob = 0xe8e2d6; [-1, 1].forEach(s => g.add(box(1.6, 3.2, .12, lob, s * (W + .8), 1.6, Dp + .06), box(.1, H, .16, 0xc9ced4, s * (W - .02), H / 2, Dp + .06, { metalness: .8, roughness: .25 }))); g.add(box(2 * W + 3.2, 3.2 - H, .12, lob, 0, H + (3.2 - H) / 2, Dp + .06), box(2 * W, .1, .16, 0xc9ced4, 0, H, Dp + .06, { metalness: .8, roughness: .25 }));
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), mat(0xb8a890, { roughness: .4 })); lf.rotation.x = -Math.PI / 2; lf.position.set(0, -.0005, Dp + 2); lf.receiveShadow = true; g.add(lf); }
    const panel = box(.22, .6, .02, 0x16161c, W - .2, 1.25, Dp - .04); if (!open) g.add(panel);
    for (let i = 0; i < (open ? 0 : 8); i++) g.add(mesh(new THREE.CylinderGeometry(.022, .022, .01, 16), mat(i === 3 ? 0xffb020 : 0xd8d8d8, i === 3 ? { emissive: 0xffa000, emissiveIntensity: 1.5 } : {}), W - .25 + (i % 2) * .1, 1.42 - Math.floor(i / 2) * .1, Dp - .05).rotateX(Math.PI / 2));
    const disp = fitSign(floorNo + ' ▲', .32, .14, { bg: '#0a0a0a', color: '#ff5a2a' }); disp.position.set(0, open ? H + .25 : H - .2, open ? Dp + .13 : Dp - .03); if (!open) disp.rotation.y = Math.PI; g.add(disp); g.disp = disp;
    g.W = W; g.D = Dp; return g;
  }
  /** Petai pod: flat twisted green pod with bulging beans. */
  function petai(s = 1, seed = 1) {
    const g = new THREE.Group(), R = rng(seed), pod = mat(0x3f8a2a, { roughness: .55 }), n = 9, L = .5;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), x = (u - .5) * L, y = Math.sin(u * Math.PI) * .03; const b = mesh(new THREE.SphereGeometry(.03, 20, 14), pod, x, y, 0); b.scale.set(1.05, .55, .75); b.rotation.x = u * 1.2; g.add(b); }
    const band = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return V9((u - .5) * L, Math.sin(u * Math.PI) * .03, 0); })), 40, .012, 8), mat(0x2f6a1f, { roughness: .5 })); g.add(band);
    g.add(mesh(new THREE.CylinderGeometry(.004, .004, .1, 8), mat(0x6a5a2a), -L / 2 - .04, -.01, 0).rotateZ(1.3));
    g.scale.setScalar(s); g.rotation.y = R() * .5; return g;
  }
  /** Bunch of petai pods tied together. */
  function petaiBunch(s = 1, seed = 2) { const g = new THREE.Group(), R = rng(seed); for (let i = 0; i < 7; i++) { const arm = new THREE.Group(); arm.rotation.y = (i - 3) * .17 + (R() - .5) * .05; arm.position.y = .018 * (i % 3) + .02; g.add(arm); const p = petai(1, seed + i); p.position.set(.27, 0, 0); p.rotation.x = (R() - .5) * .4; arm.add(p); }
    g.add(mesh(new THREE.TorusGeometry(.035, .009, 8, 20), mat(0xe8333a), .03, .04, 0).rotateY(Math.PI / 2)); g.scale.setScalar(s); return g; }
  /** Plate of sambal petai: red sambal with bright green petai beans. */
  function sambalPetai(s = 1) { const g = new THREE.Group(); g.add(cyl(.17, .13, .03, 0xf8f8f5, 0, .015, 0, 40, { roughness: .2 })); const sb = lumpy(.12, { seg: 40, amp: .03, freq: 4, seed: 9, color: 0xc8301a, vary: .08, sy: .25, rough: .35 }); sb.position.y = .035; g.add(sb);
    const R = rng(5); for (let i = 0; i < 12; i++) { const a = R() * 6.28, r = R() * .09; const b = mesh(new THREE.SphereGeometry(.018, 14, 10), mat(0x7ad04a, { roughness: .35 }), Math.cos(a) * r, .055 + (.09 - r) * .2, Math.sin(a) * r); b.scale.set(1.2, .6, .9); g.add(b); }
    g.scale.setScalar(s); return g; }
  /** Clothes rack with hanging trousers (count n of 8 slots filled). */
  function trouserRack(n = 8, { colors = [0x2a3a5a, 0x3a3a40, 0x5a4a3a, 0x2f4a6a], w = 1.6 } = {}) {
    const g = new THREE.Group(), ch = { metalness: .85, roughness: .2 };
    g.add(cyl(.016, .016, w, 0xd8dde2, 0, 1.5, 0, 12, ch).rotateZ(Math.PI / 2));
    [-1, 1].forEach(s => { g.add(cyl(.018, .018, 1.5, 0xd8dde2, s * w / 2, .75, 0, 12, ch), box(.04, .03, .5, 0xd8dde2, s * w / 2, .015, 0, ch)); });
    for (let i = 0; i < 8; i++) { if (i >= n) continue; const x = -w / 2 + .15 + i * (w - .3) / 7, c = colors[i % colors.length];
      g.add(mesh(new THREE.TorusGeometry(.025, .005, 8, 16, Math.PI * 1.4), mat(0x8a8f96, ch), x, 1.52, 0));
      g.add(box(.003, .06, .003, 0x8a8f96, x, 1.47, 0), box(.24, .02, .006, 0x8a8f96, x, 1.44, 0));
      const tr = new THREE.Group(); tr.position.set(x, 1.43, 0); g.add(tr);
      tr.add(box(.26, .12, .04, c, 0, -.06, 0, { roughness: .8 })); [-1, 1].forEach(m => { const l = box(.12, .78, .035, c, m * .066, -.5, 0, { roughness: .8 }); l.rotation.z = m * .04; tr.add(l); }); }
    return g; }
  /** Paper bag worn over the head (add to g.parts.head). */
  function paperBag() { const g = new THREE.Group(), m = mat(0xc8a070, { roughness: .9 }); g.add(box(.54, .58, .54, 0xc8a070, 0, .275, 0, { roughness: .9 })); [-1, 1].forEach(s => g.add(mesh(new THREE.CircleGeometry(.045, 20), mat(0x16161c), s * .1, .33, .271))); g.add(mesh(new THREE.TorusGeometry(.06, .008, 8, 20, Math.PI), mat(0x16161c), 0, .2, .271).rotateZ(Math.PI)); g.add(box(.56, .03, .56, 0xb08a5a, 0, -.005, 0, { roughness: .9 })); return g; }
  /** Puffed cheeks (holding breath), add to g.parts.head. */
  function puffCheeks(skin = 0xf0b48a) { const g = new THREE.Group(); [-1, 1].forEach(s => { const c = mesh(new THREE.SphereGeometry(.075, 24, 16), mat(skin, { roughness: .6 }), s * .135, .17, .14); g.add(c); const bl = mesh(new THREE.CircleGeometry(.03, 16), new THREE.MeshBasicMaterial({ color: 0xff7a7a, transparent: true, opacity: .55 }), s * .16, .18, .205); bl.rotation.y = s * .5; g.add(bl); }); return g; }
  /** School desk + chair pair (seat top SEAT_H + .02 for small students). Origin = chair seat centre on the floor. */
  function schoolDesk({ desk = 0xc89a5a, chair = 0x2f6fd0, seat = SEAT_H } = {}) {
    const g = new THREE.Group(), leg = { metalness: .6, roughness: .3 }, SEAT_H = seat;
    g.add(box(.6, .03, .45, desk, 0, .62, .55), box(.56, .02, .38, 0x8a8f96, 0, .55, .55, leg)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(box(.025, .62, .025, 0x6a7078, a * .27, .31, .55 + b * .19, leg)));
    g.add(box(.4, .03, .38, chair, 0, SEAT_H - .015, 0), box(.4, .28, .025, chair, 0, SEAT_H + .26, -.2)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.add(box(.02, SEAT_H - .03, .02, 0x6a7078, a * .17, (SEAT_H - .03) / 2, b * .16, leg)));
    g.add(box(.02, .3, .02, 0x6a7078, -.17, SEAT_H + .13, -.2, leg), box(.02, .3, .02, 0x6a7078, .17, SEAT_H + .13, -.2, leg));
    return g; }
  /** Office cubicle desk (desk top .74) with monitor, keyboard, mug; origin at the desk front edge centre, desk extends to -z. */
  function officeDesk({ w = 1.4, part = 0x6a8aa8, seed = 1 } = {}) {
    const g = new THREE.Group(), R = rng(seed);
    g.add(box(w, .04, .7, 0xe8e2d6, 0, .74, -.35, { roughness: .4 })); [-1, 1].forEach(s => g.add(box(.04, .72, .62, 0x8a8f96, s * (w / 2 - .05), .36, -.35)));
    g.add(box(w, 1.25, .05, part, 0, .625, -.73, { roughness: .9 }), box(.05, 1.25, .75, part, -w / 2, .625, -.37, { roughness: .9 }));
    const mon = new THREE.Group(); mon.position.set(.05, .76, -.5); g.add(mon); mon.add(box(.56, .34, .03, 0x16161c, 0, .32, 0), box(.52, .3, .005, 0x2a6ab0, 0, .32, .016, { emissive: 0x2a6ab0, emissiveIntensity: .5 }), box(.04, .16, .03, 0x2a2a30, 0, .1, -.02), box(.2, .015, .14, 0x2a2a30, 0, .008, -.02));
    g.add(box(.42, .015, .14, 0x2a2a30, .05, .768, -.2), box(.06, .02, .1, 0x2a2a30, .4, .768, -.2));
    g.add(cyl(.04, .035, .1, [0xffffff, 0xe8333a, 0x2f6fd0][(R() * 3) | 0], -.45, .81, -.3, 20));
    const pp = pottedPlant(.35, seed + 3); pp.position.set(-.55, .76, -.58); g.add(pp);
    return g; }
  /** Office chair (seat top SEAT_H) on a 5-star base. */
  function officeChair(color = 0x2a2a30) { const g = new THREE.Group(); g.add(box(.48, .08, .46, color, 0, SEAT_H - .04, 0, { roughness: .7 }), box(.46, .5, .07, color, 0, SEAT_H + .33, -.22, { roughness: .7 }), cyl(.03, .03, SEAT_H - .14, 0x8a8f96, 0, (SEAT_H - .08) / 2 + .03, 0, 12, { metalness: .7 }));
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, l = box(.3, .03, .04, 0x2a2a30, Math.cos(a) * .15, .06, Math.sin(a) * .15); l.rotation.y = -a; g.add(l, mesh(new THREE.SphereGeometry(.03, 12, 8), mat(0x16161c), Math.cos(a) * .3, .03, Math.sin(a) * .3)); } return g; }
  Object.assign(K, { SEAT_H, puff, lrtCar, liftCar, petai, petaiBunch, sambalPetai, trouserRack, paperBag, puffCheeks, schoolDesk, officeDesk, officeChair });
  // ---------- hujan roti canai (What If #10) ----------
  const DAL = 0xe8a628;
  let rotiTopTex = null;
  function rotiTexture() { return rotiTopTex || (rotiTopTex = canvasTex(512, 512, (x) => {
    const gr = x.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#f4cc78'); gr.addColorStop(.75, '#e6ac52'); gr.addColorStop(1, '#c9883a'); x.fillStyle = gr; x.fillRect(0, 0, 512, 512); const r = rng(11);
    for (let i = 0; i < 220; i++) { x.fillStyle = `rgba(${140 + r() * 50},${80 + r() * 35},28,${.2 + r() * .45})`; x.beginPath(); x.ellipse(r() * 512, r() * 512, 4 + r() * 18, 3 + r() * 8, r() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,235,180,${.2 + r() * .3})`; x.beginPath(); x.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(150,90,35,.45)'; x.lineWidth = 5; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(256, 256, 40 + i * 24, r() * 6, r() * 6 + 2.4); x.stroke(); } })); }
  /** Flaky roti canai sheet: wavy rim, golden spots both sides. */
  function rotiDisc(r = .16, seed = 1) {
    const R = rng(seed), geo = new THREE.CylinderGeometry(r, r, .014, 64, 1), p = geo.attributes.position;
    const ph = [R() * 6, R() * 6, R() * 6];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); if (d < 1e-4) continue; const a = Math.atan2(z, x); const k = 1 + .05 * Math.sin(a * 5 + ph[0]) + .035 * Math.sin(a * 9 + ph[1]); p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, p.getY(i) + .012 * Math.sin(a * 3 + ph[2]) * (d / r)); }
    geo.computeVertexNormals();
    const top = new THREE.MeshStandardMaterial({ map: rotiTexture(), roughness: .62 }), side = mat(0xc98a3a, { roughness: .7 });
    const m = new THREE.Mesh(geo, [side, top, top]); m.castShadow = true; m.receiveShadow = true; return m;
  }
  /** Instanced falling roti canai over a box (w × d) from height h. .update(t, k density) */
  function rotiRain({ count = 220, w = 16, d = 12, h = 14, speed = 2.6, r = .16, seed = 3, center = [0, 0, 0] } = {}) {
    const R = rng(seed), src = rotiDisc(r, seed), im = new THREE.InstancedMesh(src.geometry, src.material, count); im.castShadow = true; im.frustumCulled = false;
    const P = Array.from({ length: count }, () => ({ x: (R() - .5) * w, z: (R() - .5) * d, ph: R() * h, s: .8 + R() * .4, ax: R() * 6, ay: R() * 6, sp: .6 + R() * 1.4, k: R() }));
    const o = new THREE.Object3D(); const g = new THREE.Group(); g.add(im); g.position.set(...center);
    g.update = (t, k = 1) => { P.forEach((q, i) => { const y = h - ((t * speed * q.s + q.ph) % h); o.position.set(q.x + Math.sin(t * .8 + q.ax) * .25, y, q.z); o.rotation.set(Math.sin(t * q.sp + q.ax) * .9, t * q.sp + q.ay, Math.cos(t * q.sp * .7 + q.ay) * .7); o.scale.setScalar(q.k < k ? q.s : .0001); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; };
    g.update(0); return g;
  }
  /** Roti canai draped over a head (add to g.parts.head; clears the Dizzo cap). .set(k drop 0..1) */
  function rotiDrape(r = .32, top = .555) {
    const geo = new THREE.RingGeometry(.001, r, 72, 16), p = geo.attributes.position, R = rng(5);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y), a = Math.atan2(y, x); const k = 1 + .05 * Math.sin(a * 5) + .03 * Math.sin(a * 11);
      p.setXYZ(i, x * k, top - 1.05 * d * d - 1.6 * Math.max(0, d - .21) ** 2 * 1 + .008 * Math.sin(a * 7 + d * 20), -y * k); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rotiTexture(), roughness: .62, side: THREE.DoubleSide })); m.castShadow = true; return m;
  }
  /** Instanced dal drops falling + growing splashes. .update(t, k) */
  function dalRain({ count = 260, w = 14, d = 10, h = 12, speed = 9, seed = 4, center = [0, 0, 0] } = {}) {
    const R = rng(seed), g = new THREE.Group(); g.position.set(...center); const dm = new THREE.MeshStandardMaterial({ color: DAL, roughness: .12, metalness: .05 });
    const dg = new THREE.SphereGeometry(.024, 14, 10); dg.scale(1, 3.4, 1);
    const im = new THREE.InstancedMesh(dg, dm, count); im.frustumCulled = false; g.add(im);
    const P = Array.from({ length: count }, () => ({ x: (R() - .5) * w, z: (R() - .5) * d, ph: R() * h, s: .7 + R() * .6 })), o = new THREE.Object3D();
    g.update = (t, k = 1) => { P.forEach((q, i) => { const y = h - ((t * speed * q.s + q.ph) % h); o.position.set(q.x, y, q.z); o.scale.setScalar(i / count < k ? q.s : .0001); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; };
    g.update(0); return g;
  }
  /** Glossy dal puddle (flat, ≤ 2 mm high), irregular rim. .grow(k) */
  function dalPuddle(r = .6, seed = 1, color = DAL) {
    const R = rng(seed), sh = new THREE.Shape(), n = 40, ph = [R() * 6, R() * 6];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = r * (1 + .18 * Math.sin(a * 3 + ph[0]) + .1 * Math.sin(a * 7 + ph[1])); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), new THREE.MeshStandardMaterial({ color, roughness: .06, metalness: .15 })); m.rotation.x = -Math.PI / 2; m.position.y = .0018; m.receiveShadow = true;
    m.grow = k => { m.scale.setScalar(Math.max(.001, k)); m.visible = k > .002; }; return m;
  }
  /** Oily sheen patch on a road (≤ 2 mm). */
  function oilPatch(r = .8, seed = 2) { const p = dalPuddle(r, seed, 0x2a2c33); p.material.metalness = .7; p.material.roughness = .04; p.position.y = .0017; return p; }
  /** Raised concrete longkang (U-drain) along x, length L; water level and roti clog. Origin centre on the ground. .update(t) */
  function longkang(L = 8, { clog = 1, seed = 6 } = {}) {
    const g = new THREE.Group(), c = 0xb8b2a6, R = rng(seed);
    g.add(box(L, .08, .7, 0x8a857a, 0, .04, 0), box(L, .28, .1, c, 0, .14, -.3), box(L, .28, .1, c, 0, .14, .3));
    for (let x = -L / 2; x <= L / 2; x += 1) g.add(box(.04, .29, .72, 0x9a958a, x, .145, 0));
    const wm = new THREE.MeshStandardMaterial({ color: 0x5a6a5a, roughness: .05, metalness: .2, transparent: true, opacity: .85 });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(L, .5), wm); water.rotation.x = -Math.PI / 2; water.position.y = .1 + .16 * clog; g.add(water);
    for (let i = 0; i < 70 * clog; i++) { const d = rotiDisc(.15, i + seed); d.position.set((R() - .5) * (L - .4), .12 + R() * .18 * clog + .02, (R() - .5) * .34); d.rotation.set((R() - .5) * 1.4, R() * 6, (R() - .5) * 1.4); g.add(d); }
    const over = new THREE.Mesh(new THREE.PlaneGeometry(L * .6, .9), wm); over.rotation.x = -Math.PI / 2; over.position.set(L * .1, .0016, .75); over.visible = clog > .5; g.add(over);
    g.water = water; g.update = t => { water.position.y = .1 + .16 * clog + Math.sin(t * 2) * .004; }; return g;
  }
  /** Dark storm cloud cluster with an inner flash light. .update(t, flash 0..1) */
  function stormCloud(s = 6, seed = 7, color = 0x4a4e5c) {
    cloud(.01, 1); const g = new THREE.Group(), R = rng(seed), base = new THREE.Color(color), lit = new THREE.Color(0xfff0d0), mats = [];
    for (let i = 0; i < 56; i++) { const m = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: .95, color: base.clone().multiplyScalar(.5 + R() * .7) }); m.c0 = m.color.clone(); mats.push(m);
      const sp = new THREE.Sprite(m); const a = R() * 6.28, rr = Math.sqrt(R()) * s; sp.position.set(Math.cos(a) * rr, (R() - .5) * s * .22, Math.sin(a) * rr * .5); const k = s * (.3 + R() * .35); sp.scale.set(k * 1.6, k, 1); g.add(sp); }
    g.update = (t, f = 0) => mats.forEach(m => m.color.copy(m.c0).lerp(lit, f * .7)); return g;
  }

  /** Mangkuk tingkat (steel tiffin carrier). */
  function tiffin(s = 1) { const g = new THREE.Group(), st = { metalness: .85, roughness: .2 }; for (let i = 0; i < 3; i++) { g.add(cyl(.09, .085, .08, 0xd8dde2, 0, .045 + i * .085, 0, 32, st), cyl(.092, .092, .008, 0xb8bec6, 0, .085 + i * .085, 0, 32, st)); }
    [-1, 1].forEach(m => g.add(box(.012, .3, .02, 0xb8bec6, m * .095, .16, 0, st))); g.add(mesh(new THREE.TorusGeometry(.07, .008, 8, 24, Math.PI), mat(0x2a2a30), 0, .31, 0)); g.scale.setScalar(s); return g; }
  /** Bungkus: knotted plastic bag with roti inside. */
  function plasticBag(color = 0xf4f4f0) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: .35, transparent: true, opacity: .88 }); const b = lumpy(.1, { seg: 32, amp: .08, freq: 3, seed: 5, color, sy: 1.1, rough: .35 }); b.material = m; b.position.y = .1; g.add(b);
    [-1, 1].forEach(s => { const h = mesh(new THREE.TorusGeometry(.04, .009, 8, 20), m, s * .03, .22, 0); h.rotation.y = s * .4; g.add(h); }); const r = rotiDisc(.07, 3); r.position.y = .1; r.rotation.x = .4; g.add(r); return g; }
  /** Steel plate (catching roti). */
  function steelPlate(r = .16) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [r * .7, 0], [r, .025], [r * 1.02, .03]].map(([a, b]) => new THREE.Vector2(a, b)), 48), new THREE.MeshStandardMaterial({ color: 0xdfe4e8, metalness: .9, roughness: .18, side: THREE.DoubleSide }))); return g; }
  Object.assign(K, { DAL, rotiDisc, rotiRain, rotiDrape, dalRain, dalPuddle, oilPatch, longkang, stormCloud, tiffin, plasticBag, steelPlate });
  // ---------- king crab (What If #11) ----------
  const CRABC = { shell: new THREE.Color(0x9a2a26), deep: new THREE.Color(0x521418), plum: new THREE.Color(0x7e3846), belly: new THREE.Color(0xf0e0c8), spike: new THREE.Color(0xd2583a), tip: new THREE.Color(0x3a0c0c), joint: new THREE.Color(0xd8b8a0) };
  const sstep = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  let crabMatC = null, crabEyeM = null; const crabGeoC = {};
  function crabMat() { return crabMatC || (crabMatC = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .6, clearcoatRoughness: .28 })); }
  function colorize(geo, fn) { const p = geo.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const col = fn(i); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; }
  /** shell colour from the surface normal (top dark red-plum, cream belly) and spike height (orange spike, dark tip) */
  function crabColor(ny, sp, mottle = 0) { const c = CRABC.belly.clone().lerp(CRABC.plum, sstep(-.5, -.05, ny)).lerp(CRABC.shell, sstep(-.1, .45, ny)); c.lerp(CRABC.deep, .35 * sstep(.4, 1, ny) + mottle); if (sp > 0) { c.lerp(CRABC.spike, Math.min(1, sp * 1.6)); c.lerp(CRABC.tip, sstep(.55, 1, sp)); } return c; }
  /** merge geometries (position, normal, color) into one non-indexed geometry */
  function mergeGeos(list) { const gs = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; gs.forEach(g => n += g.attributes.position.count);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
    gs.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3)); return m; }
  /** one conical spike at point P along direction D (base radius rb, height h): orange base, dark tip; base sunk into the surface */
  const _up = new THREE.Vector3(0, 1, 0);
  function spikeGeo(P, D, rb, h, seg = 9) { const g = new THREE.ConeGeometry(rb, h, seg, 2); g.translate(0, h / 2 - h * .18, 0); const q = new THREE.Quaternion().setFromUnitVectors(_up, D.clone().normalize()); g.applyQuaternion(q); g.translate(P.x, P.y, P.z);
    const p = g.attributes.position; colorize(g, i => { const k = new THREE.Vector3(p.getX(i) - P.x, p.getY(i) - P.y, p.getZ(i) - P.z).dot(D.clone().normalize()) / h; return CRABC.shell.clone().lerp(CRABC.spike, sstep(.1, .55, k)).lerp(CRABC.tip, sstep(.6, 1, k)); }); return g; }
  /** carapace: pentagon/heart shell, narrower in front, studded with sharp spikes (bigger at the front, sides and centre) */
  function carapaceGeo() { if (crabGeoC.cara) return crabGeoC.cara;
    const base = new THREE.SphereGeometry(1, 96, 64), p = base.attributes.position, R = rng(21);
    const shape = (x, y, z) => { let X = x, Y = y, Z = z; X *= 1 - .26 * Math.max(0, z) + .06 * Math.max(0, -z); if (Y < 0) Y *= .45; Y += .22 * (1 - x * x) * Math.max(0, y) + .04 * Math.sin(x * 9 + 1) * Math.sin(z * 7) * Math.max(0, y); return new THREE.Vector3(X * .17, Y * .078, Z * .155); };
    for (let i = 0; i < p.count; i++) { const v = shape(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v.x, v.y, v.z); }
    base.computeVertexNormals(); colorize(base, i => { const ny = base.attributes.normal.getY(i), x = p.getX(i), z = p.getZ(i); return crabColor(ny, 0, .14 * (Math.sin(x * 90) * Math.sin(z * 70 + 2) * .5 + .5)); });
    const list = [base], dirAt = (x, y, z) => { const e = 1e-3, a = shape(x, y, z), n = shape(x * (1 + e), y * (1 + e), z * (1 + e)).sub(a).normalize(); return [a, n]; };
    for (let k = 0; k < 260; k++) { const th = Math.acos(1 - R() * 1.1), ph = R() * 6.283; const [P, N] = dirAt(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); list.push(spikeGeo(P, N.add(V3(0, .25, 0)), .005 + R() * .004, .008 + R() * .013)); }
    [[.55, .3, .78, .036], [-.55, .3, .78, .036], [.3, .55, .78, .03], [-.3, .55, .78, .03], [.85, .25, .2, .03], [-.85, .25, .2, .03], [.7, .4, -.4, .026], [-.7, .4, -.4, .026], [0, .75, .2, .028], [.2, .8, -.3, .024], [-.2, .8, -.3, .024], [0, .6, -.75, .022]].forEach(([x, y, z, h]) => { const [P, N] = dirAt(...new THREE.Vector3(x, y, z).normalize().toArray()); list.push(spikeGeo(P, N.add(V3(0, .3, 0)), h * .32, h)); });
    return crabGeoC.cara = mergeGeos(list); }
  /** a leg/arm segment along +x (length L, radius r0 -> r1), slightly flattened, studded with sharp spikes on top and sides;
   *  pointed = tapering leg tip / claw finger; pale = cream finger with white teeth on the inner edge */
  function segGeo(L, r0, r1, nSp, seed, pointed = false, pale = false) { const key = [L, r0, r1, nSp, seed, pointed, pale].join(); if (crabGeoC[key]) return crabGeoC[key];
    const base = new THREE.CylinderGeometry(1, 1, 1, 32, 24, false), p = base.attributes.position, R = rng(seed);
    const rad = u => { let r = r0 + (r1 - r0) * u; if (pointed) r *= Math.max(.05, 1 - u ** 1.6) ** .6; return r * (1 + .1 * Math.sin(u * Math.PI) - .1 * sstep(.9, 1, u) - .1 * (1 - sstep(0, .1, u))); };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = y + .5, r = rad(u); p.setXYZ(i, u * L, x * r, z * r * .86); }
    base.computeVertexNormals();
    colorize(base, i => { const ny = base.attributes.normal.getY(i), xu = p.getX(i) / L; if (pale) return CRABC.belly.clone().lerp(CRABC.spike, .45 * sstep(.1, 1, ny) * (1 - xu)).lerp(new THREE.Color(0xfffaf0), .4 * sstep(.3, 1, -ny)).lerp(CRABC.tip, .55 * sstep(.88, 1, xu));
      const c = CRABC.belly.clone().lerp(CRABC.plum, sstep(-.85, -.45, ny)).lerp(CRABC.shell, sstep(-.5, .1, ny)).lerp(CRABC.deep, .3 * sstep(.4, 1, ny)); c.lerp(CRABC.joint, .65 * (sstep(.93, 1, xu) + 1 - sstep(0, .06, xu))); if (pointed) c.lerp(CRABC.tip, .85 * sstep(.75, 1, xu)); return c; });
    const list = [base];
    for (let k = 0; k < nSp; k++) { const u = .1 + R() * .8, a = (R() - .5) * (pale ? 1.2 : 3.3), r = rad(u); const D = V3(.35, Math.cos(a), Math.sin(a) * .86).normalize(); list.push(spikeGeo(V3(u * L, Math.cos(a) * r * .92, Math.sin(a) * r * .8), D, r * (.15 + R() * .08), r * (.28 + R() * .34))); }
    if (pale) for (let k = 0; k < 6; k++) { const u = .15 + k * .12, r = rad(u); const t = spikeGeo(V3(u * L, -r * .9, 0), V3(.2, -1, 0), r * .22, r * .5, 6); colorize(t, () => new THREE.Color(0xfffcf4)); list.push(t); }
    return crabGeoC[key] = mergeGeos(list); }
  function knobGeo(r) { const key = 'k' + r; return crabGeoC[key] || (crabGeoC[key] = colorize(new THREE.SphereGeometry(r * .72, 24, 16), () => CRABC.deep.clone().lerp(CRABC.plum, .5))); }
  function palmGeo() { if (crabGeoC.palm) return crabGeoC.palm; const base = new THREE.SphereGeometry(1, 64, 44), p = base.attributes.position, R = rng(33);
    const shape = (x, y, z) => { const k = 1 + .25 * Math.max(0, x); return V3((x + 1) * .056, y * .042 * k, z * .036 * k); };
    for (let i = 0; i < p.count; i++) { const v = shape(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v.x, v.y, v.z); }
    base.computeVertexNormals(); colorize(base, i => crabColor(base.attributes.normal.getY(i) * .9 + .15, 0));
    const list = [base]; for (let k = 0; k < 46; k++) { const d = V3((R() - .5) * 1.8, -.15 + R() * 1.15, (R() - .5) * 1.7).normalize(), P = shape(d.x, d.y, d.z), N = shape(d.x * 1.001, d.y * 1.001, d.z * 1.001).sub(P).normalize(); list.push(spikeGeo(P, N, .005 + R() * .003, .008 + R() * .01)); }
    return crabGeoC.palm = mergeGeos(list); }
  /** Live king crab: spiky red shell, 6 jointed walking legs, two claws (right one bigger), eye stalks, antennae.
   *  Origin on the ground under the shell. .update(t, { walk: 0..1, ph: gait phase, pinch: 0..1 closed, snap: 0..1, raise: 0..1, flail: 0..1, wave }) */
  function kingCrab(s = 1) {
    const g = new THREE.Group(), body = new THREE.Group(), M = crabMat(); body.position.y = .282; g.add(body); g.body = body;
    const sh = new THREE.Mesh(carapaceGeo(), M); sh.castShadow = true; body.add(sh);
    const ro = new THREE.Mesh(segGeo(.075, .016, .01, 6, 41, true), M); ro.position.set(0, .03, .13); ro.rotation.y = -Math.PI / 2; ro.rotation.z = .35; body.add(ro);
    crabEyeM = crabEyeM || new THREE.MeshPhysicalMaterial({ color: 0x0a0606, roughness: .08, clearcoat: 1 });
    const eyes = [-1, 1].map(m => { const st = new THREE.Mesh(segGeo(.045, .008, .007, 0, 1), M); st.position.set(m * .028, .035, .128); st.rotation.set(0, -Math.PI / 2 + m * .35, .9); body.add(st);
      const e = new THREE.Mesh(new THREE.SphereGeometry(.012, 20, 14), crabEyeM); e.position.set(.045, 0, 0); st.add(e); return st; });
    [-1, 1].forEach(m => { const c = new THREE.CatmullRomCurve3([V3(m * .02, .02, .14), V3(m * .05, .06, .22), V3(m * .09, .05, .3), V3(m * .12, .02, .34)]); const a = new THREE.Mesh(new THREE.TubeGeometry(c, 20, .0028, 6), M); colorize(a.geometry, () => CRABC.shell); body.add(a); });
    const legs = [];
    [1, -1].forEach(m => { const wr = new THREE.Group(); wr.rotation.y = m > 0 ? 0 : Math.PI; body.add(wr);
      [[.075, -.55], [.005, -.05], [-.065, .42]].forEach(([z, fan], i) => {
        const hip = new THREE.Group(); hip.position.set(.13, -.012, m > 0 ? z : -z); wr.add(hip);
        const f = new THREE.Mesh(segGeo(.3, .034, .028, 26, 50 + i), M); f.castShadow = true; hip.add(f); hip.add(new THREE.Mesh(knobGeo(.03), M));
        const knee = new THREE.Group(); knee.position.x = .3; hip.add(knee); knee.add(new THREE.Mesh(knobGeo(.026), M));
        const tb = new THREE.Mesh(segGeo(.3, .029, .021, 24, 60 + i), M); tb.castShadow = true; knee.add(tb);
        const an = new THREE.Group(); an.position.x = .3; knee.add(an); an.add(new THREE.Mesh(knobGeo(.019), M));
        const dc = new THREE.Mesh(segGeo(.14, .021, .017, 8, 70 + i, true), M); an.add(dc);
        legs.push({ hip, knee, an, m, fan, i, j: legs.length });
      }); });
    const claws = [1, -1].map(m => { const wr = new THREE.Group(); wr.rotation.y = m > 0 ? 0 : Math.PI; body.add(wr); const k = m > 0 ? 1.22 : 1;
      const hip = new THREE.Group(); hip.position.set(.1, -.005, m > 0 ? .095 : -.095); hip.scale.setScalar(k); wr.add(hip); hip.add(new THREE.Mesh(knobGeo(.028), M));
      hip.add(new THREE.Mesh(segGeo(.17, .032, .03, 16, 80), M));
      const el = new THREE.Group(); el.position.x = .17; hip.add(el); el.add(new THREE.Mesh(knobGeo(.028), M)); el.add(new THREE.Mesh(segGeo(.12, .03, .033, 14, 81), M));
      const wrist = new THREE.Group(); wrist.position.x = .12; el.add(wrist); const palm = new THREE.Mesh(palmGeo(), M); palm.castShadow = true; wrist.add(palm);
      const fx = new THREE.Mesh(segGeo(.09, .02, .014, 3, 82, true, true), M); fx.position.set(.105, -.012, 0); fx.rotation.z = -.08; wrist.add(fx);
      const mv = new THREE.Group(); mv.position.set(.1, .016, 0); wrist.add(mv); const mf = new THREE.Mesh(segGeo(.085, .017, .012, 3, 83, true, true), M); mf.rotation.set(Math.PI, 0, -.06); mv.add(mf);
      return { hip, el, wrist, mv, m }; });
    g.legs = legs; g.claws = claws; g.eyes = eyes; g.scale.setScalar(s); g.isCrab = true;
    g.update = (t, o = {}) => { const w = o.walk || 0, ph = o.ph !== undefined ? o.ph : t * 9, fl = o.flail || 0, rz = o.raise || 0;
      legs.forEach(L => { const off = (L.i + (L.m > 0 ? 0 : 1)) % 2 ? Math.PI : 0, sw = Math.sin(ph + off) * .32 * w, lf = Math.max(0, Math.cos(ph + off)) * .3 * w;
        const fw = fl ? Math.sin(t * (11 + L.j * 1.7) + L.j * 2) * .5 * fl : 0;
        L.hip.rotation.set(0, (L.fan + sw + fw * .6) * (L.m > 0 ? 1 : -1), .45 + lf + fl * .35 + fw * .3, 'YXZ'); L.knee.rotation.z = -1.9 + fl * .9 + fw * .4; L.an.rotation.z = -.4 + fl * .3; });
      const pinch = o.snap ? .5 + .5 * Math.sin(t * 16 + 1) : (o.pinch !== undefined ? o.pinch : .3), wave = o.wave ? Math.sin(t * 6) * .2 * o.wave : 0;
      claws.forEach((C, ci) => { const fw = fl ? Math.sin(t * 9 + ci * 3) * .4 * fl : 0; C.hip.rotation.set(0, (-1.0 - .2 * rz + fw * .5) * (C.m > 0 ? 1 : -1), .22 + 1.05 * rz + wave + fw, 'YXZ'); C.el.rotation.set(0, (-1.15 + .55 * rz) * (C.m > 0 ? 1 : -1), -.15 + .5 * rz, 'YXZ'); C.wrist.rotation.z = .1 - .35 * rz; C.mv.rotation.z = .55 * (1 - pinch); });
      body.position.y = .282 + (w ? Math.abs(Math.sin(ph)) * .012 : 0) - fl * .02; body.rotation.z = w ? Math.sin(ph) * .03 : 0; eyes.forEach((e, i) => { e.rotation.z = .9 + Math.sin(t * 3 + i) * .12; });
    };
    g.update(0); return g;
  }
  /** Many crabs drawn with one InstancedMesh per crab part (cheap): items [{ x, y, z, ry, rx, rz, s, ph, walk, flail, raise }].
   *  .update(t, fn(i, item, t) -> mutate item) */
  function crabSwarm(items) {
    const tpl = kingCrab(1), g = new THREE.Group(), parts = []; tpl.updateMatrixWorld(true);
    tpl.traverse(o => { if (o.isMesh) { const im = new THREE.InstancedMesh(o.geometry, o.material, items.length); im.castShadow = true; im.frustumCulled = false; g.add(im); parts.push([o, im]); } });
    const root = new THREE.Group(); root.add(tpl); g.items = items;
    g.update = (t, fn) => { items.forEach((it, i) => { if (fn) fn(i, it, t); tpl.position.set(0, 0, 0); tpl.scale.setScalar(it.hide ? 1e-4 : (it.s || 1)); root.position.set(it.x, it.y || 0, it.z); root.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ');
      tpl.update(t + (it.to || 0), { walk: it.walk || 0, ph: it.ph, flail: it.flail || 0, raise: it.raise || 0, pinch: it.pinch, snap: it.snap }); root.updateMatrixWorld(true); parts.forEach(([o, im]) => im.setMatrixAt(i, o.matrixWorld)); });
      parts.forEach(([, im]) => im.instanceMatrix.needsUpdate = true); };
    g.update(0); return g;
  }
  Object.assign(K, { kingCrab, crabSwarm });
  // ---------- What If #11 sets: Malaysian terrace houses, sedan, selipar ----------
  const texC = {};
  /** noise texture (base colour, variation, speckles), repeat set by caller */
  function noiseTex(key, base, vary = 14, speck = 0, size = 256, seed = 1) { if (texC[key]) return texC[key]; const R = rng(seed);
    const t = canvasTex(size, size, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const id = x.getImageData(0, 0, w, h), d = id.data;
      for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * vary; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(id, 0, 0);
      for (let i = 0; i < speck; i++) { x.fillStyle = R() > .5 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.22)'; x.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return texC[key] = t; }
  function texMat(tex, rx, ry, o = {}) { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: .85 }, o)); }
  function tileFloorTex(key, a = '#d8cbb4', b = '#cdbfa6', grout = '#a89a84', n = 4) { if (texC[key]) return texC[key]; const R = rng(5);
    const t = canvasTex(256, 256, (x, w) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); x.fillStyle = `rgba(255,255,255,${R() * .06})`; x.fillRect(i * s, j * s, s, s); } x.strokeStyle = grout; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, w); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(w, i * s); x.stroke(); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return texC[key] = t; }
  function flat(w, d, m, x, y, z) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; return p; }
  /** clay roof tiles with real relief: waves across (x) and stepped rows down the slope; w × L plane in XY (y = down-slope length) */
  function tileRoofGeo(w, L, { pitch = .3, row = .33, amp = .028, step = .022, colors = [0xa4452c, 0x9a3e28, 0xae5034, 0x8e3a26], seed = 3 } = {}) {
    const nx = Math.round(w / pitch * 8), ny = Math.round(L / row * 6), g = new THREE.PlaneGeometry(w, L, nx, ny), p = g.attributes.position, R = rng(seed), cols = colors.map(c => new THREE.Color(c)), col = new Float32Array(p.count * 3), h = {};
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + w / 2, y = L / 2 - p.getY(i), fx = x / pitch, fy = y / row, ix = Math.floor(fx), iy = Math.floor(fy), uy = fy - iy;
      const wave = Math.abs(Math.sin(fx * Math.PI)) ** .8 * amp, saw = uy * step - (uy > .9 ? (uy - .9) / .1 * step : 0); p.setZ(i, wave + saw);
      const k = ix * 131 + iy * 977, c = h[k] || (h[k] = cols[Math.floor(R() * cols.length)].clone().multiplyScalar(.88 + R() * .2)); const sh = .8 + .2 * uy; col[i * 3] = c.r * sh; col[i * 3 + 1] = c.g * sh; col[i * 3 + 2] = c.b * sh; }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
  /** Row of Malaysian double-storey terrace houses facing +z. Origin: centre of the front fence line (z = 0); facades at z = -5.5; roof ridge along x.
   *  Each unit: tiled porch, brick fence with grille + sliding gate, pillars with caps, car-porch slab on columns, wooden door, glass sliding door with grille,
   *  aircond compressor, casement windows with hoods, pilasters between units, real 3D roof tiles, gutters, wall lamps; optional cars and potted plants. */
  function terraceRow({ n = 4, w = 6.4, colors = [0xf2e8d6, 0xe6eef0, 0xf4e2c6, 0xe8e0ec, 0xdfe9dc, 0xf0dcd2], trims = [0xffffff, 0x3a6a8a, 0x8a5a3a, 0x5a7a5a], lit = 0, seed = 7, cars = [], plants = true, gateColor = 0x2a2c30 } = {}) {
    const g = new THREE.Group(), R = rng(seed), W = n * w, D = 11, F = -5.5, H1 = 3.3, H2 = 3.1, Ht = H1 + H2;
    const plaster = noiseTex('plaster', '#ffffff', 10, 400, 256, 2), wm = c => texMat(plaster, 2, 2, { color: c, roughness: .9 });
    const porchM = texMat(tileFloorTex('porch'), w / 1.2, 5.5 / 1.2, { roughness: .6 }), conc = texMat(noiseTex('conc', '#b8b4aa', 18, 600, 256, 3), 3, 3);
    const barsGeo = new THREE.BoxGeometry(.025, 1, .025), barM = mat(gateColor, { metalness: .55, roughness: .4 }), bars = [];
    g.lamps = []; g.doors = []; g.units = [];
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, c = colors[(i + seed) % colors.length], tr = trims[(i + seed) % trims.length], u = new THREE.Group(); u.position.x = x; g.add(u); g.units.push(u);
      u.add(flat(w - .02, 5.5, porchM, 0, .003, -2.75));
      // fence: brick base, pillars with caps, grille panels and sliding gate
      u.add(box(w, .5, .22, 0xd9d0c0, 0, .25, 0), box(w, .05, .28, 0xbfb6a6, 0, .52, 0));
      [-w / 2, w / 2].forEach(px => { u.add(box(.36, 1.55, .36, c, px, .775, 0), box(.46, .1, .46, tr, px, 1.6, 0), mesh(new THREE.SphereGeometry(.1, 16, 10), mat(tr), px, 1.7, 0)); });
      for (let bx = -w / 2 + .3; bx < w / 2 - .2; bx += .13) bars.push([x + bx, 1.0, 0, .95]);
      u.add(box(w - .4, .05, .05, gateColor, 0, 1.47, 0, { metalness: .5 }), box(w - .4, .05, .05, gateColor, 0, .6, 0, { metalness: .5 }), box(w - .4, .04, .04, gateColor, 0, 1.2, 0, { metalness: .5 }));
      const mb = box(.28, .3, .16, 0xc23b3b, w / 2 - .02, 1.15, .24, { roughness: .4 }); u.add(mb); u.add(box(.2, .02, .01, 0x16161c, w / 2 - .02, 1.2, .325));
      // house body, pilasters, upper floor
      u.add(box(w, H1, D, c, 0, H1 / 2, F - D / 2), box(w, H2, D, c, 0, H1 + H2 / 2, F - D / 2)); u.children[u.children.length - 1].material = wm(c); u.children[u.children.length - 2].material = wm(c);
      u.add(box(.22, Ht + .2, .18, tr, -w / 2 + .11, (Ht + .2) / 2, F + .09)); if (i === n - 1) u.add(box(.22, Ht + .2, .18, tr, w / 2 - .11, (Ht + .2) / 2, F + .09));
      u.add(box(w, .18, .3, tr, 0, H1 + .05, F + .12));
      // door with frame, panels, knob
      const dx = w * .26; u.add(box(1.12, 2.28, .08, tr, dx, 1.14, F + .03), box(.95, 2.15, .06, 0x6b4226, dx, 1.08, F + .07, { roughness: .5 }));
      [[.6], [1.5]].forEach(([y]) => u.add(box(.7, .6, .02, 0x5a361e, dx, y, F + .105, { roughness: .45 }))); u.add(mesh(new THREE.SphereGeometry(.03, 12, 8), mat(0xd8b860, { metalness: .9, roughness: .2 }), dx + .36, 1.05, F + .12));
      g.doors.push([x + dx, F]);
      // sliding glass door with aluminium frame + grille
      const gx = -w * .14, gw = 2.4; u.add(box(gw + .1, 2.2, .06, 0xb8bec4, gx, 1.1, F + .03, { metalness: .7, roughness: .3 }), box(gw, 2.05, .02, 0x5a7a8a, gx, 1.1, F + .07, { roughness: .08, metalness: .3, transparent: true, opacity: .85 }));
      u.add(box(.04, 2.05, .03, 0xb8bec4, gx, 1.1, F + .09, { metalness: .7 })); for (let k = 0; k < 9; k++) u.add(box(.02, 2.0, .02, 0xf2f2f2, gx - gw / 2 + .15 + k * .265, 1.1, F + .17)); [.25, 1.1, 1.95].forEach(y => u.add(box(gw, .03, .02, 0xf2f2f2, gx, y, F + .17)));
      // aircond compressor + pipe, wall lamp, house number, shoe rack + selipar
      u.add(box(.8, .55, .3, 0xeeeeea, -w / 2 + .75, .4, F + .17, { roughness: .5 })); u.add(mesh(new THREE.CylinderGeometry(.17, .17, .02, 24), mat(0x8a8a8a), -w / 2 + .65, .42, F + .33)).children; u.children[u.children.length - 1].rotation.x = Math.PI / 2;
      u.add(box(.03, 2.5, .03, 0xdedede, -w / 2 + .45, 1.9, F + .05));
      const lampM = new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffd08a, emissiveIntensity: 2 * lit }); u.add(mesh(new THREE.CylinderGeometry(.08, .1, .22, 16), lampM, dx + .8, 2.25, F + .12)); if (lit) { const pl = new THREE.PointLight(0xffc27a, 1.6 * lit, 5, 1.6); pl.position.set(x + dx + .8, 2.2, F + .5); g.add(pl); g.lamps.push(pl); }
      u.add(fitSign(String(10 + i * 2 + seed % 3), .32, .22, { bg: '#1c3a5a', color: '#ffffff' })); u.children[u.children.length - 1].position.set(dx - .85, 1.9, F + .11);
      u.add(box(.8, .45, .3, 0x8a6a4a, dx - 1.0, .225, F + .2)); [0x2f6fd0, 0xd8333a, 0x16161c].forEach((sc, k) => { const s = selipar(sc); s.position.set(dx - .5 + k * .22, .006, F + .5 + (k % 2) * .1); s.rotation.y = (R() - .5) * .8; u.add(s); });
      // upper floor: two casement windows with frames, grilles, hoods; small balcony ledge
      [-w * .22, w * .22].forEach(wx => { u.add(box(1.5, 1.35, .08, tr, wx, H1 + 1.6, F + .03), box(1.36, 1.22, .02, 0x6a8a9a, wx, H1 + 1.6, F + .07, { roughness: .06, metalness: .3 }), box(.04, 1.22, .03, tr, wx, H1 + 1.6, F + .09), box(1.36, .04, .03, tr, wx, H1 + 1.9, F + .09));
        for (let k = 0; k < 6; k++) u.add(box(.018, 1.2, .018, 0xf2f2f2, wx - .6 + k * .24, H1 + 1.6, F + .14)); const hood = box(1.8, .06, .55, tr, wx, H1 + 2.42, F + .27); hood.rotation.x = .22; u.add(hood);
        if (lit) u.add(box(1.3, 1.16, .01, 0xffd89a, wx, H1 + 1.6, F + .06, { emissive: 0xffc27a, emissiveIntensity: .9 * lit })); });
      // car porch slab on two columns, fascia
      u.add(box(w - .1, .22, 3.2, 0xf4f4f0, 0, H1 - .05, F + 1.6), box(w - .1, .3, .06, tr, 0, H1 - .08, F + 3.2)); [-w / 2 + .35, w / 2 - .35].forEach(cx => u.add(cyl(.11, .11, H1 - .16, 0xf4f4f0, cx, (H1 - .16) / 2, F + 3.05, 16)));
      if (plants) { const pp = pottedPlant(.9, seed + i); pp.position.set(-w / 2 + .5, 0, -.5); u.add(pp); const p2 = pottedPlant(.7, seed + i + 9); p2.position.set(w / 2 - .5, 0, -.5); u.add(p2); }
      if (cars[i]) { const car = sedan(cars[i]); car.position.set(-w * .12, 0, F + 2.6); car.rotation.y = Math.PI / 2 * (R() > .5 ? 1 : -1) * 0 + Math.PI; u.add(car); u.car = car; }
    }
    const im = new THREE.InstancedMesh(barsGeo, barM, bars.length), o = new THREE.Object3D(); bars.forEach(([bx, by, bz, bh], k) => { o.position.set(bx, by, bz); o.scale.set(1, bh, 1); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.castShadow = true; g.add(im);
    // roof: two tiled slopes, ridge cap, fascia, gutters, gable ends
    const run = D / 2 + .7, rise = 2.3, L = Math.hypot(run, rise), ang = Math.atan2(rise, run), tn = Math.tan(ang), rm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 });
    const eaveY = Ht + .02 - .7 * tn, ridgeY = eaveY + rise, zr = F - D / 2;
    [1, -1].forEach(sd => { const r = new THREE.Mesh(tileRoofGeo(W + 1.0, L, { seed: seed + sd }), rm); r.castShadow = r.receiveShadow = true;
      r.rotation.set(ang - Math.PI / 2, sd > 0 ? 0 : Math.PI, 0, 'YXZ'); r.position.set(0, eaveY + rise / 2, zr + sd * run / 2); g.add(r);
      const eaveZ = zr + sd * run; g.add(box(W + 1.0, .24, .04, 0xf4f4f0, 0, eaveY - .06, eaveZ + sd * .02));
      g.add(box(W + 1, .12, .14, 0x8a8e94, 0, eaveY - .12, eaveZ + sd * .1, { metalness: .4, roughness: .4 }));
      const sof = new THREE.Mesh(new THREE.PlaneGeometry(W + 1, .7), mat(0xf4f4f0, { side: THREE.DoubleSide })); sof.rotation.x = Math.PI / 2; sof.position.set(0, eaveY - .17, zr + sd * (D / 2 + .35)); g.add(sof); });
    const rc = mesh(new THREE.CylinderGeometry(.13, .13, W + 1, 16, 1, false, 0, Math.PI), mat(0x8e3a26, { roughness: .7 }), 0, ridgeY + .02, zr); rc.rotation.z = Math.PI / 2; g.add(rc);
    [-W / 2, W / 2].forEach(gx => { const sh = new THREE.Shape(); sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(0, ridgeY - Ht - .06); sh.closePath(); const ge = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }), wm(colors[seed % colors.length])); ge.rotation.y = Math.PI / 2; ge.position.set(gx - .1, Ht, zr); g.add(ge); });
    g.roofAt = zLocal => ridgeY - Math.abs(zLocal - zr) * tn + .03; g.roofAng = ang; g.facadeZ = F; g.H = Ht; g.ridgeZ = zr; g.ridgeY = ridgeY;
    return g;
  }
  /** Sedan with a rounded extruded body, glass cabin, chrome bits, real wheels (tyre, rim, spokes); faces +z. .flat(k) squashes the front-right tyre. */
  function sedan(color = 0xc0c4ca) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const sh = new THREE.Shape(); [[-2.25, .32], [-2.3, .62], [-2.1, .78], [-1.2, .86], [-.75, 1.32], [.55, 1.34], [1.25, .9], [2.15, .8], [2.3, .6], [2.25, .32]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    [[1.55, .32], [1.55, .32]].forEach(() => {}); sh.lineTo(1.95, .32); sh.absarc(1.45, .34, .44, 0, Math.PI, false); sh.lineTo(-1.0, .32); sh.absarc(-1.5, .34, .44, 0, Math.PI, false); sh.closePath();
    const paint = new THREE.MeshPhysicalMaterial({ color, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 });
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: true, bevelThickness: .1, bevelSize: .08, bevelSegments: 6, curveSegments: 18 }); bg.translate(0, 0, -.8); bg.rotateY(-Math.PI / 2);
    const b = new THREE.Mesh(bg, paint); b.castShadow = true; body.add(b);
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0x1a2430, metalness: .3, roughness: .05, clearcoat: 1 });
    const gs = new THREE.Shape(); [[-1.13, .9], [-.72, 1.27], [.52, 1.29], [1.17, .92]].forEach(([x, y], i) => i ? gs.lineTo(x, y) : gs.moveTo(x, y)); gs.closePath();
    const gg = new THREE.ExtrudeGeometry(gs, { depth: 1.72, bevelEnabled: false }); gg.translate(0, 0, -.86); gg.rotateY(-Math.PI / 2); body.add(new THREE.Mesh(gg, glassM));
    body.add(box(.06, .42, 1.8, color, 0, 1.08, -.05)); body.children[body.children.length - 1].material = paint; body.children[body.children.length - 1].rotation.y = Math.PI / 2; body.children[body.children.length - 1].position.set(0, 1.07, -.08);
    [-1, 1].forEach(m => { body.add(box(.34, .12, .05, 0xfff8e6, m * .58, .66, 2.36, { emissive: 0xfff0c0, emissiveIntensity: .4, roughness: .1 }), box(.36, .1, .05, 0xc81e1e, m * .58, .7, -2.36, { emissive: 0xff2020, emissiveIntensity: .25 }));
      const mir = box(.18, .1, .08, color, m * .95, .95, .95); mir.material = paint; body.add(mir); body.add(box(.02, .03, .3, 0xd8dde2, m * .9, .7, -.2, { metalness: .9, roughness: .2 })); });
    body.add(box(1.5, .1, .06, 0x1c1c20, 0, .45, 2.37), box(.5, .14, .02, 0xf2f2f2, 0, .45, 2.41), box(.5, .14, .02, 0xf2f2f2, 0, .48, -2.41), box(1.1, .16, .05, 0x2a2a30, 0, .62, 2.38, { metalness: .6 }));
    const wheels = [[-1, 1.45], [1, 1.45], [-1, -1.5], [1, -1.5]].map(([m, z]) => { const w = new THREE.Group(); w.position.set(m * .82, .34, z);
      const ty = mesh(new THREE.TorusGeometry(.25, .1, 16, 36), mat(0x1a1a1c, { roughness: .85 })); ty.rotation.y = Math.PI / 2; w.add(ty);
      const rim = mesh(new THREE.CylinderGeometry(.2, .2, .12, 32), mat(0xc8ccd2, { metalness: .85, roughness: .25 })); rim.rotation.z = Math.PI / 2; w.add(rim);
      for (let k = 0; k < 5; k++) { const sp = box(.03, .34, .05, 0x9aa0a8, m * .065, 0, 0, { metalness: .8 }); sp.rotation.x = k / 5 * Math.PI * 2; w.add(sp); } g.add(w); return w; });
    g.wheels = wheels; g.body = body; g.flat = k => { const w = wheels[1]; w.children[0].scale.set(1, 1, 1); w.scale.set(1, 1 - .35 * k, 1); w.position.y = .34 - .1 * k; body.rotation.z = .045 * k; body.rotation.x = -.03 * k; body.position.y = -.05 * k; };
    g.update = t => wheels.forEach(w => w.rotation.x = t);
    return g;
  }
  /** Rubber selipar (flip-flop): bevelled sole (top colour over a white side), V strap with toe post. cut = sliced in two by a claw. */
  function selipar(color = 0x2f6fd0, { cut = false, s = 1 } = {}) {
    const g = new THREE.Group(), pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, y = Math.cos(a), x = Math.sin(a) * (.052 + .02 * Math.max(0, y) - .008 * Math.max(0, -y) * 0 + .006 * Math.sin(y * 2.2)); pts.push([x, y * .13 + .01]); }
    const mk = (filter) => { const sh = new THREE.Shape(); const P = pts.filter(filter); P.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 3, curveSegments: 8 }); geo.rotateX(-Math.PI / 2);
      const sole = new THREE.Mesh(geo, [mat(color, { roughness: .6 }), mat(0xf2f2ee, { roughness: .7 })]); sole.castShadow = true; return sole; };
    if (!cut) { g.add(mk(() => true)); const sm = mat(color, { roughness: .45 }); [-1, 1].forEach(m => { const c = new THREE.CatmullRomCurve3([V3(0, .028, -.085), V3(m * .025, .05, -.04), V3(m * .05, .03, .01), V3(m * .058, .026, .03)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, .007, 8), sm)); }); }
    else { const a = mk(([, y]) => y > .0), b = mk(([, y]) => y <= .02), sm = mat(color, { roughness: .45 }); a.position.set(.01, 0, -.05); a.rotation.y = .25; b.position.set(-.01, 0, .05); b.rotation.y = -.2; g.add(a, b);
      [-1, 1].forEach(m => { const c = new THREE.CatmullRomCurve3([V3(0, .028, -.085), V3(m * .025, .05, -.04), V3(m * .045, .035, -.005)]); a.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, .007, 8), sm)); const c2 = new THREE.CatmullRomCurve3([V3(m * .05, .03, .015), V3(m * .058, .026, .03)]); b.add(new THREE.Mesh(new THREE.TubeGeometry(c2, 6, .007, 8), sm)); }); }
    g.scale.setScalar(s); return g;
  }
  Object.assign(K, { noiseTex, texMat, tileFloorTex, tileRoofGeo, terraceRow, sedan, selipar });
  // ---------- What If #11: steamboat party, seafood shop, beach, detailed twin towers ----------
  /** Steamboat: divided steel pot (red tom yam + clear broth) on a portable gas stove, with crab legs, fishballs, tofu, greens. .update(t) steam */
  function steamboat(s = 1) { const g = new THREE.Group(), st = { metalness: .85, roughness: .22 };
    g.add(box(.36, .1, .3, 0x2a2a30, 0, .05, 0, { roughness: .4 }), cyl(.13, .13, .02, 0x16161c, 0, .11, 0, 24), box(.05, .05, .02, 0xd8333a, .12, .06, .16));
    const pot = new THREE.Group(); pot.position.y = .12; g.add(pot);
    pot.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.2, 0], [.215, .01], [.22, .11], [.226, .118]].map(([a, b]) => new THREE.Vector2(a, b)), 48), new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xd8dde2, side: THREE.DoubleSide, clearcoat: .6 }, st))));
    pot.add(box(.43, .1, .006, 0xc8ccd2, 0, .055, 0, st)); [-1, 1].forEach(m => pot.add(box(.06, .02, .05, 0x2a2a30, m * .25, .1, 0)));
    const half = (c, sgn) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.214, 40, sgn > 0 ? 0 : Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: c, roughness: .08 })); m.rotation.x = -Math.PI / 2; m.position.y = .09; return m; };
    pot.add(half(0xd8461e, 1), half(0xe8d8a8, -1)); const R = rng(4);
    for (let i = 0; i < 6; i++) { const z = (R() > .5 ? 1 : -1) * (.04 + R() * .12), x = (R() - .5) * .3; const leg = cyl(.014, .012, .14, 0xc8361e, x, .1, z, 10); leg.rotation.set(Math.PI / 2 - .2, R() * 3, .3); pot.add(leg); }
    for (let i = 0; i < 7; i++) pot.add(mesh(new THREE.SphereGeometry(.018, 12, 8), mat(0xf2ead8, { roughness: .5 }), (R() - .5) * .3, .095, (R() - .5) * .3));
    for (let i = 0; i < 4; i++) pot.add(box(.035, .025, .035, 0xf4ecd0, (R() - .5) * .28, .097, (R() - .5) * .28));
    for (let i = 0; i < 5; i++) { const l = mesh(new THREE.CircleGeometry(.035, 10), mat(0x3f9a3a, { side: THREE.DoubleSide, roughness: .6 }), (R() - .5) * .3, .1, (R() - .5) * .3); l.rotation.x = -Math.PI / 2 + (R() - .5) * .6; pot.add(l); }
    const sm = steam(4); sm.position.y = .24; sm.scale.setScalar(.8); g.add(sm); g.update = t => sm.update(t); g.scale.setScalar(s); return g; }
  /** red-white check tablecloth texture */
  function checkTex(key = 'check', a = '#d8333a', b = '#ffffff') { if (texC[key]) return texC[key]; const t = canvasTex(256, 256, (x, w) => { x.fillStyle = b; x.fillRect(0, 0, w, w); x.fillStyle = a; x.globalAlpha = .55; for (let i = 0; i < 8; i++) { x.fillRect(i * 32, 0, 16, w); x.fillRect(0, i * 32, w, 16); } x.globalAlpha = 1; }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return texC[key] = t; }
  /** long party table (L along x) with a check cloth, steamboats, plates of crab legs, drinks. g.pots for steam */
  function partyTable(L = 6, { pots = 3, seed = 2 } = {}) { const g = new THREE.Group(), R = rng(seed), h = .76;
    g.add(box(L, .04, .9, 0xffffff, 0, h - .02, 0)); g.children[0].material = texMat(checkTex(), L / .9, 1, { roughness: .8 });
    const sk = new THREE.Mesh(new THREE.BoxGeometry(L + .02, .3, .92, 1, 1, 1), texMat(checkTex(), L / .9, .35, { roughness: .8 })); sk.position.y = h - .17; g.add(sk);
    for (let x = -L / 2 + .2; x <= L / 2 - .2; x += L - .4) [-.33, .33].forEach(z => g.add(cyl(.025, .025, h - .3, 0x9aa0a8, x, (h - .3) / 2, z, 8, { metalness: .6 })));
    g.pots = []; for (let i = 0; i < pots; i++) { const sb = steamboat(1); sb.position.set(-L / 2 + L / pots * (i + .5), h, 0); g.add(sb); g.pots.push(sb); }
    for (let x = -L / 2 + .45; x < L / 2 - .3; x += .7) [-.3, .3].forEach(z => { const pl = new THREE.Group(); pl.add(cyl(.11, .1, .015, 0xf6f6f2, 0, .008, 0, 28, { roughness: .3 })); for (let k = 0; k < 3; k++) { const leg = cyl(.013, .011, .13, 0xc8361e, (R() - .5) * .08, .03, (R() - .5) * .08, 10); leg.rotation.set(Math.PI / 2, R() * 3, 0); pl.add(leg); } pl.position.set(x + (R() - .5) * .1, h, z); g.add(pl);
      const dg = drinkGlass(R() > .5 ? 'tea' : 'water', .9); dg.position.set(x + .25, h, z * 1.15); g.add(dg); });
    g.update = t => g.pots.forEach(p => p.update(t)); return g; }
  /** string of warm bulbs (lampu lip lap) hanging between two points with sag */
  function bulbString(a, b, { n = 16, sag = .5, color = 0xffd08a, lights = 2, i = 1.2 } = {}) { const g = new THREE.Group(); g.add(wire(a, b, sag)); const bm = new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: color, emissiveIntensity: 2.2 });
    for (let k = 1; k < n; k++) { const u = k / n, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u); g.add(mesh(new THREE.SphereGeometry(.045, 12, 8), bm, p.x, p.y - .06, p.z)); }
    for (let k = 0; k < lights; k++) { const u = (k + .5) / lights, p = a.clone().lerp(b, u); p.y -= sag * 4 * u * (1 - u) + .3; const l = new THREE.PointLight(color, i, 7, 1.6); l.position.copy(p); g.add(l); } return g; }
  /** glass tank with water, gravel, bubbles; w × h × d, origin at the bottom centre. .update(t) */
  function tank(w = 1.4, h = .7, d = .6, { tint = 0x6fb8c8 } = {}) { const g = new THREE.Group();
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: .9, roughness: .05, thickness: .02, transparent: true, opacity: .25, side: THREE.DoubleSide });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glass)); g.children[0].position.y = h / 2;
    const wtr = new THREE.Mesh(new THREE.BoxGeometry(w - .02, h * .86, d - .02), new THREE.MeshPhysicalMaterial({ color: tint, roughness: .05, transparent: true, opacity: .32, depthWrite: false })); wtr.position.y = h * .43 + .01; g.add(wtr);
    g.add(box(w - .02, .05, d - .02, 0xb8a890, 0, .03, 0, { roughness: 1 }), box(w + .04, .04, d + .04, 0x2a2a30, 0, h + .02, 0, { metalness: .5 }), box(w + .04, .04, d + .04, 0x2a2a30, 0, 0, 0, { metalness: .5 }));
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(w - .04, h - .06), new THREE.MeshStandardMaterial({ color: 0x0a2a3a, emissive: 0x3aa8d8, emissiveIntensity: .9, roughness: .6 })); bk.position.set(0, h / 2, -d / 2 + .015); g.add(bk);
    for (let i = 0; i < 5; i++) { const pl = lumpy(.06, { seg: 12, amp: .3, freq: 3, seed: i + 60, color: [0x2f8a4a, 0x5aa83a, 0xc85a8a][i % 3], sy: 2.2, rough: .7, flatBottom: true }); pl.position.set(-w / 2 + .15 + i * (w - .3) / 4, .05, -d / 2 + .12); g.add(pl); }
    const tl = new THREE.PointLight(0x9ad8ff, 1.6, 2.2, 1.6); tl.position.set(0, h - .08, 0); g.add(tl);
    const R = rng(7), bm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .55, roughness: .05 }), bubbles = []; for (let i = 0; i < 26; i++) { const b = mesh(new THREE.SphereGeometry(.008 + R() * .008, 8, 6), bm); b.ox = w * .4 * (R() > .5 ? 1 : -1) + (R() - .5) * .06; b.oz = (R() - .5) * d * .5; b.ph = R(); g.add(b); bubbles.push(b); }
    g.update = t => bubbles.forEach(b => { const u = (t * .4 + b.ph) % 1; b.position.set(b.ox + Math.sin(t * 5 + b.ph * 9) * .01, .06 + u * h * .8, b.oz); }); g.update(0); return g; }
  /** Open seafood restaurant (shoplot): tank wall with live crabs and fish, ice display, price board, round tables with stools, red lanterns. Origin at the shop front centre. */
  function seafoodShop({ sign = 'RESTORAN SEAFOOD', price = 'KING CRAB  RM 1,000 / KG', slash = true, crabs = 4, lit = 1 } = {}) {
    const g = new THREE.Group(), lot = shoplot({ w: 8, color: 0xf0e4cc, sign, signBg: '#b8281f', signColor: '#ffe14a', shutter: 0, seed: 12 }); g.add(lot);
    const it = new THREE.Group(); g.add(it); it.add(flat(7.6, 5.6, texMat(tileFloorTex('sf', '#e8e4dc', '#dcd8d0', '#b8b4ac', 4), 6, 4.5, { roughness: .35 }), 0, .004, -2.9));
    g.tanks = []; [[-2.4, .9], [0, .9], [2.4, .9], [-2.4, 1.72], [0, 1.72], [2.4, 1.72]].forEach(([x, y], i) => { const tk = tank(2.2, .78, .7, { tint: i % 2 ? 0x6fb8c8 : 0x7ac0b8 }); tk.position.set(x, y, -5.2); it.add(tk); g.tanks.push(tk); });
    it.add(box(7.4, .9, .8, 0xc9ced4, 0, .45, -5.2, { metalness: .5, roughness: .35 }), box(7.4, .06, .8, 0x9aa0a8, 0, 1.68, -5.2, { metalness: .5 }));
    g.crabs = []; for (let i = 0; i < crabs; i++) { const c = kingCrab(.55); c.position.set(-2.8 + i * (5.6 / Math.max(1, crabs - 1)), .96, -5.2); c.rotation.y = (i % 2 ? .3 : -.3); it.add(c); g.crabs.push(c); }
    [[-2, 1.95], [-.4, 2.0], [1.9, 1.98], [2.9, 2.02]].forEach(([x, y], i) => { const f = fish([0xff8a3a, 0xc8d0d8, 0xe8c060, 0xd8606a][i], .9); f.position.set(x, y, -5.15); f.rotation.y = i % 2 ? Math.PI : 0; it.add(f); });
    const ice = new THREE.Group(); ice.add(box(2.4, .85, .9, 0xc9ced4, 0, .425, 0, { metalness: .5, roughness: .35 })); const ib = lumpy(.5, { seg: 40, amp: .1, freq: 5, seed: 3, color: 0xf4fbff, sx: 2.2, sy: .25, sz: .8, rough: .15 }); ib.position.y = .9; ice.add(ib);
    for (let i = 0; i < 6; i++) { const f = fish([0xc8d0d8, 0xe8a070, 0xb8c0c8][i % 3], .8); f.position.set(-.9 + i * .36, 1.0, (i % 2 - .5) * .3); f.rotation.set(0, Math.PI / 2, Math.PI / 2 * .0); ice.add(f); }
    ice.position.set(2.6, 0, -.4); it.add(ice);
    const pb = fitSign(price, 3.0, .55, { bg: '#16161c', color: '#ffe14a', weight: 900 }); pb.position.set(-1.8, 3.0, -.05); g.add(pb); g.priceBoard = pb;
    if (slash) { const sl = box(3.1, .07, .02, 0xff2a2a, -1.8, 3.0, -.02, { emissive: 0xff2020, emissiveIntensity: .6 }); sl.rotation.z = .16; g.add(sl); g.slash = sl; }
    g.tables = [[-2.2, -2.2], [.4, -2.6], [-1.2, -.9]].map(([x, z]) => { const t = new THREE.Group(); t.add(cyl(.55, .55, .04, 0xf2f2ee, 0, .74, 0, 36), cyl(.05, .05, .72, 0x9aa0a8, 0, .36, 0, 10, { metalness: .6 }), cyl(.3, .3, .02, 0x9aa0a8, 0, .01, 0, 20, { metalness: .6 }), cyl(.28, .28, .02, 0xd8d0c0, 0, .77, 0, 28));
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + .4, st = plasticStool(0xd8333a); st.position.set(Math.cos(a) * .8, 0, Math.sin(a) * .8); t.add(st); } t.position.set(x, 0, z); it.add(t); return { x, z }; });
    const lm = new THREE.MeshStandardMaterial({ color: 0xd8281f, emissive: 0xff3a20, emissiveIntensity: .5 * lit, roughness: .5 }); [-3, -1, 1, 3].forEach(x => { const l = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(.22, 24, 16), lm); b.scale.y = .85; l.add(b, cyl(.12, .12, .05, 0xe8c040, 0, .2, 0, 16), cyl(.12, .12, .05, 0xe8c040, 0, -.2, 0, 16), cyl(.01, .01, .3, 0xe8c040, 0, -.38, 0, 6)); l.position.set(x, 3.0 - .45, .6); g.add(l); });
    [['蒸 STEAM', '#ffe14a'], ['炒 GORENG', '#ffffff'], ['汤 SUP', '#ffe14a']].forEach(([tx, c], i) => { const mb = fitSign(tx, 1.0, .5, { bg: '#7a1410', color: c, weight: 800 }); mb.position.set(-3.6 + i * 1.15, 2.45, -5.62); it.add(mb); });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(7.4, .2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4fbff, emissiveIntensity: 3 })); fl.rotation.x = Math.PI / 2; fl.position.set(0, 2.98, -3); it.add(fl);
    g.update = t => { g.tanks.forEach(tk => tk.update(t)); g.crabs.forEach((c, i) => c.update(t + i, { walk: .25, ph: t * 4 + i })); }; return g; }
  /** Sand texture */
  function sandTex() { return noiseTex('sand', '#e6cf9e', 22, 2500, 512, 8); }
  /** Beach at the sea: sand, animated sea with a foam line, wooden jetty with lamps, coconut trees, a fishing boat. Shore along x at z = 0, sea toward -z. .update(t) */
  function beachSet(sc, { night = false } = {}) { const g = new THREE.Group(); sc.add(g);
    const sand = flat(260, 120, texMat(sandTex(), 60, 30, { roughness: 1 }), 0, .002, 55); g.add(sand);
    const seaG = new THREE.PlaneGeometry(400, 220, 160, 90); seaG.rotateX(-Math.PI / 2); const sp = seaG.attributes.position, sb = Float32Array.from(sp.array);
    const seaM = waterMat({ color: night ? 0x163450 : 0x2a7a9a, rep: 70, rough: .06 }); const sea = new THREE.Mesh(seaG, seaM); sea.position.set(0, -.02, -110.5); sea.receiveShadow = true; g.add(sea);
    const foamM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .75, roughness: .4 }); const foam = new THREE.Mesh(new THREE.PlaneGeometry(260, .5, 200, 1), foamM); foam.rotation.x = -Math.PI / 2; foam.position.set(0, .006, -.3); g.add(foam); const fp = foam.geometry.attributes.position, fb = Float32Array.from(fp.array);
    const wet = flat(260, 2.2, new THREE.MeshStandardMaterial({ color: 0xb8a07a, roughness: .25, metalness: .1 }), 0, .003, .8); g.add(wet);
    // jetty: planks + posts + rails + lamps
    const jt = new THREE.Group(); g.add(jt); const wood = 0x8a6a4a; for (let z = 2; z > -34; z -= .3) jt.add(box(2.4, .06, .26, z % .6 < .3 ? wood : 0x7a5a3a, 0, .62, z));
    for (let z = 2; z > -34; z -= 3) [-1.15, 1.15].forEach(x => { jt.add(cyl(.09, .1, 2.2, 0x5a4030, x, -.4, z, 8)); jt.add(cyl(.04, .04, .9, 0x6a4a35, x, 1.05, z, 6)); });
    [-1.15, 1.15].forEach(x => jt.add(box(.06, .06, 36, 0x6a4a35, x, 1.45, -16)));
    g.lamps = []; for (let z = -2; z > -34; z -= 8) [-1.2, 1.2].forEach(x => { const l = lampPost(2.6, 0xffc27a, night ? 3 : 0); l.position.set(x, .62, z); jt.add(l); g.lamps.push(l); });
    jt.position.x = 6;
    [[-9, 6], [-5.5, 9], [13, 7], [17, 10], [-15, 11]].forEach(([x, z], i) => g.add(coconutTree(x, z, 1 + (i % 2) * .15, i + 3)));
    const boat = new THREE.Group(); const hull = new THREE.Mesh(new THREE.CylinderGeometry(.9, .6, 5, 24, 1, false, 0, Math.PI), mat(0x2f6fd0, { side: THREE.DoubleSide })); hull.rotation.set(Math.PI / 2, 0, Math.PI); boat.add(hull); boat.add(box(1.6, .12, 4.6, 0xf2f2ee, 0, .02, 0), box(1.2, .9, 1.2, 0xf2f2ee, 0, .5, -.8), box(1.4, .08, 1.4, 0xd8333a, 0, 1.0, -.8));
    boat.position.set(-6, .25, -9); boat.rotation.y = .6; g.add(boat); g.boat = boat;
    for (let i = 0; i < 9; i++) { const r = lumpy(.4 + (i % 3) * .2, { seg: 24, amp: .2, freq: 3, seed: i + 30, color: 0x6a6a68, sy: .6, rough: .9, flatBottom: true }); r.position.set(-12 + i * 1.1, 0, -.8 + (i % 2) * .4); g.add(r); }
    g.update = t => { seaM.tick && seaM.tick(t); for (let i = 0; i < sp.count; i++) { const x = sb[i * 3], z = sb[i * 3 + 2]; sp.array[i * 3 + 1] = Math.sin(x * .25 + t * 1.2) * .08 + Math.cos(z * .3 - t * .9) * .1 + Math.sin((x + z) * .9 + t * 2.2) * .025; } sp.needsUpdate = true; seaG.computeVertexNormals();
      for (let i = 0; i < fp.count; i++) fp.array[i * 3 + 1] = fb[i * 3 + 1] + Math.sin(fb[i * 3] * .4 + t * 1.5) * .12 + .12 * Math.sin(t * .8); fp.needsUpdate = true; boat.rotation.z = Math.sin(t * 1.1) * .04; boat.position.y = .22 + Math.sin(t * 1.3) * .05; };
    g.update(0); return g; }
  /** Detailed twin towers: 8-point star floor plan with round lobes, six setbacks, banded glass/steel facade (lit windows at night), skybridge with legs, pinnacles. ~ 60*s tall. */
  function petronas(s = 1, { lit = 0 } = {}) { const g = new THREE.Group();
    const ft = canvasTex(64, 512, (x, w, h) => { for (let y = 0; y < h; y += 8) { x.fillStyle = '#9aa8b8'; x.fillRect(0, y, w, 5); x.fillStyle = '#e0e6ec'; x.fillRect(0, y + 5, w, 3); } for (let i = 0; i < w; i += 8) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(i, 0, 1, h); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(10, 6);
    const em = canvasTex(64, 512, (x, w, h) => { const R = rng(4); for (let y = 0; y < h; y += 8) for (let i = 0; i < w; i += 8) { x.fillStyle = R() < .55 ? '#ffd890' : '#0a0e18'; x.fillRect(i, y, 7, 5); } }); em.wrapS = em.wrapT = THREE.RepeatWrapping; em.repeat.set(10, 6);
    const fm = new THREE.MeshStandardMaterial({ map: ft, metalness: .7, roughness: .25, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: lit * .7 });
    const star = a => { const sh = new THREE.Shape(), P = []; for (let k = 0; k < 8; k++) { const t0 = k / 8 * Math.PI * 2; P.push([Math.cos(t0) * a * 1.414, Math.sin(t0) * a * 1.414]); const tc = t0 + Math.PI / 8, cr = a * 1.02, lr = a * .3; for (let j = 0; j <= 6; j++) { const u = Math.PI + (j / 6 - .5) * Math.PI * 1.2 + tc, cx = Math.cos(tc) * cr, cy = Math.sin(tc) * cr; P.push([cx - Math.cos(u) * lr * -1, cy - Math.sin(u) * lr * -1]); } } P.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath(); return sh; };
    const tiers = [[3.0, 24], [2.75, 8], [2.5, 6], [2.2, 4], [1.85, 3.5], [1.45, 3], [1.05, 2.5]];
    [-1, 1].forEach(m => { const t = new THREE.Group(); t.position.x = m * 6.2; g.add(t); let y = 0;
      tiers.forEach(([a, h], i) => { const ge = new THREE.ExtrudeGeometry(star(a), { depth: h, bevelEnabled: false, curveSegments: 4 }); ge.rotateX(-Math.PI / 2); const ms = new THREE.Mesh(ge, fm); ms.position.y = y; ms.castShadow = true; t.add(ms); t.add(cyl(a * 1.38, a * 1.42, .25, 0xd8dde2, 0, y + h, 0, 32, { metalness: .8, roughness: .2 })); y += h; });
      t.add(cyl(.5, .9, 3, 0xd8dde2, 0, y + 1.5, 0, 24, { metalness: .8, roughness: .2 })); [0, 1, 2, 3].forEach(k => t.add(cyl(.62 - k * .1, .62 - k * .1, .12, 0xc8d0d8, 0, y + 3.4 + k * 1.4, 0, 20, { metalness: .9 })));
      t.add(cyl(.12, .35, 8, 0xe0e6ec, 0, y + 7, 0, 16, { metalness: .9, roughness: .15 }), mesh(new THREE.SphereGeometry(.28, 16, 12), mat(0xe0e6ec, { metalness: .9 }), 0, y + 7.5, 0), cyl(.03, .08, 3, 0xe0e6ec, 0, y + 12, 0, 8, { metalness: .9 }));
      const pod = new THREE.Group(); pod.add(box(2.2, 4, 2.2, 0xb8c4d0, 0, 2, 0, { metalness: .6 })); pod.position.set(m * 3.6, 0, 0); g.add(pod); });
    g.add(box(6.6, 1.2, 1.3, 0xb8c4d0, 0, 21.5, 0, { metalness: .7, roughness: .25 }), box(6.6, .3, 1.5, 0xd8dde2, 0, 22.2, 0, { metalness: .8 }));
    [-1, 1].forEach(m => { const leg = cyl(.18, .18, 9, 0xd8dde2, m * 1.8, 17.5, 0, 10, { metalness: .8 }); leg.rotation.z = -m * .45; g.add(leg); });
    g.add(box(18, 1.2, 10, 0xd8d0c0, 0, .6, 0, { roughness: .7 })); g.scale.setScalar(s); g.height = 60 * s; return g; }
  Object.assign(K, { steamboat, partyTable, bulbString, tank, seafoodShop, beachSet, petronas, sandTex });
  // ---------- Cinematic camera: HDR post pipeline (bloom, lens flare + ghosts + halo, sun starburst, god rays,
  // depth of field, lens dirt, chromatic aberration, ACES + grade, grain). Enable with K.cinematic(defaults);
  // a shot can tune it with `cine: {...}` returned from setup (focus, aperture, flare, bloom, rays, grade, sun). ----------
  let CINE = null;
  function makeCine() {
    const R = K.renderer, sz = new THREE.Vector2(); R.getDrawingBufferSize(sz); const W = sz.x, H = sz.y, qw = Math.ceil(W / 4), qh = Math.ceil(H / 4), ew = Math.ceil(W / 8), eh = Math.ceil(H / 8);
    const dt = new THREE.DepthTexture(W, H); dt.type = THREE.UnsignedIntType;
    const main = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt, colorSpace: THREE.LinearSRGBColorSpace });
    const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    const T = { brQ: rt(qw, qh), tmpQ: rt(qw, qh), blQ: rt(qw, qh), brE: rt(ew, eh), tmpE: rt(ew, eh), blE: rt(ew, eh), soQ: rt(qw, qh), soQ2: rt(qw, qh), flQ: rt(qw, qh), flQ2: rt(qw, qh), raQ: rt(qw, qh) };
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(); qs.add(quad); quad.frustumCulled = false;
    const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    const pass = (m, target) => { quad.material = m; R.setRenderTarget(target); R.render(qs, cam); };
    // bright / soft downsample (13-tap box, keeps it stable at 1/4)
    const down = M(`uniform sampler2D src; uniform vec2 px; uniform float thr, knee; varying vec2 vUv;
      vec3 S(vec2 o){ return texture2D(src, vUv + o * px).rgb; }
      void main(){ vec3 c = S(vec2(0.)) * .25 + (S(vec2(-1.,-1.)) + S(vec2(1.,-1.)) + S(vec2(-1.,1.)) + S(vec2(1.,1.))) * .125 + (S(vec2(-2.,0.)) + S(vec2(2.,0.)) + S(vec2(0.,-2.)) + S(vec2(0.,2.))) * .0625;
        float l = max(c.r, max(c.g, c.b)); float s = clamp(l - thr + knee, 0., 2. * knee); s = s * s / (4. * knee + 1e-4); float w = max(s, l - thr) / max(l, 1e-4);
        gl_FragColor = vec4(thr < 0. ? c : c * w, 1.); }`, { src: { value: null }, px: { value: new THREE.Vector2() }, thr: { value: 1 }, knee: { value: .5 } });
    const blur = M(`uniform sampler2D src; uniform vec2 dir; varying vec2 vUv;
      void main(){ vec3 c = texture2D(src, vUv).rgb * .2270270; c += (texture2D(src, vUv + dir * 1.3846153).rgb + texture2D(src, vUv - dir * 1.3846153).rgb) * .3162162;
        c += (texture2D(src, vUv + dir * 3.2307692).rgb + texture2D(src, vUv - dir * 3.2307692).rgb) * .0702702; gl_FragColor = vec4(c, 1.); }`, { src: { value: null }, dir: { value: new THREE.Vector2() } });
    const blur2 = (src, tmp, dst, w, h, r) => { blur.uniforms.src.value = src.texture; blur.uniforms.dir.value.set(r / w, 0); pass(blur, tmp); blur.uniforms.src.value = tmp.texture; blur.uniforms.dir.value.set(0, r / h); pass(blur, dst); };
    // screen-space lens flare: ghosts, halo, chromatic spread (Chapman-style) from the bright buffer
    const flare = M(`uniform sampler2D src; uniform float disp, halo, aspect; varying vec2 vUv;
      vec3 C(vec2 uv, vec2 d){ return vec3(texture2D(src, uv + d * -.012).r, texture2D(src, uv).g, texture2D(src, uv + d * .012).b); }
      void main(){ vec2 uv = 1. - vUv, gv = (vec2(.5) - uv) * disp, d = normalize(gv + 1e-5); vec3 r = vec3(0.);
        for (int i = 0; i < 6; i++) { vec2 o = fract(uv + gv * float(i)); float w = pow(1. - clamp(length(vec2(.5) - o) / .7071, 0., 1.), 8.); r += C(o, d) * w * (i == 0 ? .35 : 1.) * vec3(1., .9 - float(i) * .05, .8 + float(i) * .06); }
        vec2 hv = d * halo; hv.x /= aspect; vec2 ho = fract(uv + hv); float hw = pow(1. - clamp(length(vec2(.5) - ho) / .7071, 0., 1.), 5.); r += C(ho, d) * hw * vec3(.8, .9, 1.2) * .8;
        gl_FragColor = vec4(r, 1.); }`, { src: { value: null }, disp: { value: .34 }, halo: { value: .46 }, aspect: { value: W / H } });
    // god rays: radial blur of the bright buffer toward the sun
    const rays = M(`uniform sampler2D src; uniform vec2 sun; uniform float dens, decay; varying vec2 vUv;
      void main(){ vec2 d = (vUv - sun) * dens / 48.; vec2 uv = vUv; float il = 1.; vec3 c = vec3(0.);
        for (int i = 0; i < 48; i++) { uv -= d; c += texture2D(src, clamp(uv, 0., 1.)).rgb * il; il *= decay; } gl_FragColor = vec4(c / 48., 1.); }`, { src: { value: null }, sun: { value: new THREE.Vector2(.5, .5) }, dens: { value: .9 }, decay: { value: .965 } });
    // lens dirt (procedural smudges + dust specks)
    const dirt = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 910; const x = c.getContext('2d'), r = rng(77); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 910);
      for (let i = 0; i < 70; i++) { const px = r() * 512, py = r() * 910, rr = 8 + r() * 60, g = x.createRadialGradient(px, py, 0, px, py, rr); const a = .05 + r() * .12; g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.6, `rgba(255,255,255,${a * .5})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${.15 + r() * .4})`; x.beginPath(); x.arc(r() * 512, r() * 910, .6 + r() * 1.8, 0, 7); x.fill(); }
      const t = new THREE.CanvasTexture(c); return t; })();
    const fin = M(`uniform sampler2D hdr, depth, bloomQ, bloomE, soft, fl, ry, dirt; uniform vec2 sunUv, res; uniform float sunDist, near, far, focus, aper, maxCoc, bloomI, flareI, raysI, starI, exposure, sat, contrast, vig, grain, ca, time, sunOn, dirtI;
      uniform vec3 lift, gain, tintS, tintH; varying vec2 vUv;
      float lin(float d){ return (near * far) / (far - d * (far - near)); }
      vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec2 uv = vUv, cd = uv - .5; float r2 = dot(cd, cd);
        vec3 c = vec3(texture2D(hdr, uv - cd * ca * r2).r, texture2D(hdr, uv).g, texture2D(hdr, uv + cd * ca * r2).b);
        float z = lin(texture2D(depth, uv).x); float coc = aper > 0. ? clamp(abs(1. - focus / max(z, .01)) * aper * 2., 0., maxCoc) : 0.;
        c = mix(c, texture2D(soft, uv).rgb, smoothstep(0., 1., coc));
        vec3 b = texture2D(bloomQ, uv).rgb * .6 + texture2D(bloomE, uv).rgb * .8; vec3 f = texture2D(fl, uv).rgb;
        vec3 dirtM = vec3(1.) + texture2D(dirt, uv).rgb * dirtI;
        c += b * bloomI * dirtM + f * flareI * dirtM + texture2D(ry, uv).rgb * raysI;
        if (sunOn > 0.) { vec2 sv = (uv - sunUv) * vec2(res.x / res.y, 1.); float d = length(sv), a = atan(sv.y, sv.x); float vis = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 su = sunUv + vec2(float(i), float(j)) * .006; vis += (su.x > 0. && su.x < 1. && su.y > 0. && su.y < 1. && lin(texture2D(depth, su).x) > sunDist * .9) ? 1. / 9. : 0.; } vis *= sunOn;
          float st = pow(abs(cos(a * 3.)), 60.) + pow(abs(cos(a * 3. + .52)), 120.) * .6; float sb = st * exp(-d * 9.) * 2. + exp(-d * 26.) * 3. + exp(-d * 6.) * .35;
          c += vec3(1., .86, .66) * sb * vis * starI; }
        c *= exposure; c = aces(c);
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat); c = (c - .5) * contrast + .5;
        c = mix(c * tintS * 2., c, smoothstep(0., .55, l)); c = mix(c, c * tintH * 2., smoothstep(.45, 1., l)); c = c * gain + lift * (1. - c);
        c *= 1. - vig * smoothstep(.12, .75, r2 * 2.2);
        c = clamp(c, 0., 1.); c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
        c += (hash(uv * res + fract(time * 7.13) * 91.) - .5) * grain;
        gl_FragColor = vec4(c, 1.); }`, {
      hdr: { value: main.texture }, depth: { value: dt }, bloomQ: { value: T.blQ.texture }, bloomE: { value: T.blE.texture }, soft: { value: T.soQ2.texture }, fl: { value: T.flQ2.texture }, ry: { value: T.raQ.texture }, dirt: { value: dirt },
      sunUv: { value: new THREE.Vector2() }, sunDist: { value: 1000 }, res: { value: new THREE.Vector2(W, H) }, near: { value: .1 }, far: { value: 1000 }, focus: { value: 5 }, aper: { value: 0 }, maxCoc: { value: .85 }, bloomI: { value: .5 }, flareI: { value: .5 }, raysI: { value: .4 }, starI: { value: 1 },
      exposure: { value: 1 }, sat: { value: 1.08 }, contrast: { value: 1.06 }, vig: { value: .35 }, grain: { value: .03 }, ca: { value: .012 }, time: { value: 0 }, sunOn: { value: 0 }, dirtI: { value: 2.5 },
      lift: { value: new THREE.Vector3(.01, .012, .02) }, gain: { value: new THREE.Vector3(1, 1, 1) }, tintS: { value: new THREE.Vector3(.48, .5, .54) }, tintH: { value: new THREE.Vector3(.53, .5, .47) } });
    const sunW = new THREE.Vector3(), tmpV = new THREE.Vector3();
    return { render(scene, camera, t, L) {
      const o = Object.assign({}, CINE.defaults, L.cine || {}), U = fin.uniforms;
      R.setRenderTarget(main); R.render(scene, camera);
      // sun: explicit world point, or far along the main directional light
      let sun = typeof o.sun === 'function' ? o.sun(t) : o.sun; if (!sun) { let dl = null; scene.traverse(x => { if (!dl && x.isDirectionalLight && x.intensity > .6) dl = x; }); if (dl) sun = tmpV.copy(dl.position).sub(dl.target.position).normalize().multiplyScalar(camera.far * .8).add(camera.position); }
      let on = 0; if (sun && o.star) { sunW.copy(sun).project(camera); if (sunW.z < 1 && Math.abs(sunW.x) < 1.3 && Math.abs(sunW.y) < 1.3) { U.sunUv.value.set(sunW.x * .5 + .5, sunW.y * .5 + .5); U.sunDist.value = Math.min(camera.far * .98, sun.distanceTo(camera.position)); on = 1; } }
      down.uniforms.src.value = main.texture; down.uniforms.px.value.set(1 / W * 2, 1 / H * 2); down.uniforms.thr.value = o.threshold; down.uniforms.knee.value = .5; pass(down, T.brQ);
      down.uniforms.src.value = T.brQ.texture; down.uniforms.px.value.set(1 / qw, 1 / qh); down.uniforms.thr.value = -1; pass(down, T.brE);
      blur2(T.brQ, T.tmpQ, T.blQ, qw, qh, 1.2); blur2(T.brE, T.tmpE, T.blE, ew, eh, 1.6); blur2(T.blE, T.tmpE, T.blE, ew, eh, 2.4);
      if (o.flare > 0) { flare.uniforms.src.value = T.blQ.texture; pass(flare, T.flQ); blur2(T.flQ, T.tmpQ, T.flQ2, qw, qh, 1.5); } else { R.setRenderTarget(T.flQ2); R.clear(); }
      if (o.rays > 0 && on) { rays.uniforms.src.value = T.brQ.texture; rays.uniforms.sun.value.copy(U.sunUv.value); pass(rays, T.raQ); } else { R.setRenderTarget(T.raQ); R.clear(); }
      const focus = typeof o.focus === 'function' ? o.focus(t) : (o.focus || camera.userData.focus || 5);
      if (o.aperture > 0) { down.uniforms.src.value = main.texture; down.uniforms.px.value.set(1 / W * 2, 1 / H * 2); down.uniforms.thr.value = -1; pass(down, T.soQ); blur2(T.soQ, T.tmpQ, T.soQ2, qw, qh, 1.4); blur2(T.soQ2, T.tmpQ, T.soQ2, qw, qh, 2.2); }
      if (on) { const p = T.brQ; /* sun visibility: luminance of the bright buffer at the sun is read implicitly through the starburst weight */ }
      Object.assign(U.near, { value: camera.near }); U.far.value = camera.far; U.focus.value = focus; U.aper.value = o.aperture; U.bloomI.value = o.bloom; U.flareI.value = o.flare; U.raysI.value = o.rays; U.starI.value = o.star;
      U.sunOn.value = on * (o.sunVis !== undefined ? (typeof o.sunVis === 'function' ? o.sunVis(t) : o.sunVis) : 1); U.exposure.value = o.exposure; U.sat.value = o.sat; U.contrast.value = o.contrast; U.vig.value = o.vignette; U.grain.value = o.grain; U.ca.value = o.ca; U.time.value = t; U.dirtI.value = o.dirt;
      const g = o.grade || {}; U.tintS.value.fromArray(g.shadows || [.48, .5, .54]); U.tintH.value.fromArray(g.highlights || [.53, .5, .47]); U.lift.value.fromArray(g.lift || [.01, .012, .02]); U.gain.value.fromArray(g.gain || [1, 1, 1]);
      pass(fin, null); } };
  }
  /** Turn the cinematic camera on for every shot. Per-shot overrides via setup() returning { cine: {...} }. */
  function cinematic(defaults = {}) { CINE = { defaults: Object.assign({ threshold: 1.0, bloom: .55, flare: .35, rays: .35, star: .8, aperture: .0, exposure: 1.0, sat: 1.06, contrast: 1.05, vignette: .3, grain: .028, ca: .014, dirt: 2.2 }, defaults) }; let inst = null; K.post = () => inst || (inst = makeCine()); }
  /** HDR sun disc + glow billboard far away along dir (drives bloom, flare and starburst) */
  function hdrSun(scene, pos, { r = 6, color = [12, 10, 7.5], glow = 4 } = {}) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }); m.color.setRGB(...color);
    g.add(new THREE.Mesh(new THREE.CircleGeometry(r, 48), m)); const gt = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,240,210,1)'); gr.addColorStop(.25, 'rgba(255,210,150,.45)'); gr.addColorStop(1, 'rgba(255,180,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); sp.material.color.setRGB(glow, glow * .9, glow * .75); sp.scale.setScalar(r * 9); g.add(sp);
    g.position.copy(pos); g.onBeforeRender = (rr, sc, cam) => g.quaternion.copy(cam.quaternion); g.children[0].onBeforeRender = (rr, sc, cam) => g.children[0].quaternion.copy(cam.quaternion).premultiply(g.quaternion.clone().invert()); scene.add(g); return g; }
  /** floating dust motes around the camera, lit warm; .update(t, camera) */
  function dustMotes(scene, { count = 500, w = 10, h = 6, d = 10, size = .03, color = 0xfff0d8, opacity = .7, seed = 9, bright = 2.2 } = {}) {
    const geo = new THREE.BufferGeometry(), P = new Float32Array(count * 3), base = new Float32Array(count * 4), r = rng(seed); for (let i = 0; i < count; i++) { base[i * 4] = r(); base[i * 4 + 1] = r(); base[i * 4 + 2] = r(); base[i * 4 + 3] = r() * 6.28; }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const tx = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const m = new THREE.PointsMaterial({ size, map: tx, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true }); m.color.setHex(color).multiplyScalar(bright);
    const pts = new THREE.Points(geo, m); pts.frustumCulled = false; scene.add(pts); const fw = new THREE.Vector3();
    pts.update = (t, cam) => { cam.getWorldDirection(fw); const cx = cam.position.x + fw.x * d * .5, cy = cam.position.y + fw.y * d * .5, cz = cam.position.z + fw.z * d * .5;
      for (let i = 0; i < count; i++) { const b = i * 4, ph = base[b + 3]; const wx = ((base[b] * w + t * .08 + Math.sin(t * .4 + ph) * .3) % w + w) % w, wy = ((base[b + 1] * h + Math.sin(t * .3 + ph * 2) * .25 + t * .02) % h + h) % h, wz = ((base[b + 2] * d + Math.cos(t * .35 + ph) * .3) % d + d) % d;
        P[i * 3] = cx - w / 2 + wx; P[i * 3 + 1] = Math.max(.05, cy - h / 2 + wy); P[i * 3 + 2] = cz - d / 2 + wz; } geo.attributes.position.needsUpdate = true; };
    return pts; }
  Object.assign(K, { cinematic, hdrSun, dustMotes });
  // ---------- Environment pack: grass blades, leafy trees, bushes, water, city towers, KLCC park, birds, helicopter, dust ----------
  const _wind = { value: 0 }, _windMats = [];
  function windMat(m, amp = .12, freq = 1.6) { m.onBeforeCompile = sh => { sh.uniforms.uT = _wind; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
        vec3 ip = vec3(0.);
      #endif
      float wv = sin(uT * ${freq.toFixed(2)} + ip.x * .35 + ip.z * .27) * .6 + sin(uT * ${(freq * 2.3).toFixed(2)} + ip.x * 1.3) * .25;
      float hk = clamp(position.y, 0., 1.); transformed.x += wv * ${amp.toFixed(3)} * hk * hk; transformed.z += wv * ${(amp * .5).toFixed(3)} * hk * hk;`); }; m.customProgramCacheKey = () => 'wind' + amp + freq; return m; }
  /** set the wind clock (call in update) */
  const windTime = t => { _wind.value = t; };
  /** Instanced grass blades over a w×d rectangle centred at (cx, cz). skip(x,z) → true leaves a hole. */
  function grassField(w, d, { cx = 0, cz = 0, density = 160, h = .22, colors = [0x4d8a2e, 0x5f9e36, 0x6fae3e, 0x80b84a, 0x3f7a28], seed = 3, skip = null, max = 90000, y = 0 } = {}) {
    const bg = new THREE.BufferGeometry(), P = [], C = [], idx = []; const segs = 4;
    for (let i = 0; i <= segs; i++) { const v = i / segs, wd = .5 * (1 - v * .92); P.push(-wd, v, 0, wd, v, 0); const c = .35 + .65 * v; C.push(c, c, c, c, c, c); }
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    const pa = bg.attributes.position; for (let i = 0; i < pa.count; i++) { const v = pa.getY(i); pa.setZ(i, v * v * .35); } bg.computeVertexNormals(); for (let i = 0; i < bg.attributes.normal.count; i++) bg.attributes.normal.setXYZ(i, 0, 1, .25);
    const m = windMat(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .85 }), .1);
    const n = Math.min(max, Math.round(w * d * density)), im = new THREE.InstancedMesh(bg, m, n), r = rng(seed), o = new THREE.Object3D(), col = new THREE.Color(); let k = 0;
    for (let i = 0; i < n * 1.3 && k < n; i++) { const x = cx + (r() - .5) * w, z = cz + (r() - .5) * d; if (skip && skip(x, z)) continue; const hh = h * (.55 + r() * .9);
      o.position.set(x, y, z); o.rotation.set((r() - .5) * .3, r() * 6.28, (r() - .5) * .3); o.scale.set(.035 + r() * .03, hh, 1); o.updateMatrix(); im.setMatrixAt(k, o.matrix); col.setHex(colors[(r() * colors.length) | 0]).multiplyScalar(.85 + r() * .3); im.setColorAt(k, col); k++; }
    im.count = k; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; return im; }
  // leaf cards
  let _leafTexC = null, _flowerTexC = null;
  const leafCardTex = () => _leafTexC || (_leafTexC = canvasTex(128, 128, (x, w) => { x.clearRect(0, 0, w, w); const r = rng(5); for (let i = 0; i < 9; i++) { const px = 20 + r() * 88, py = 20 + r() * 88, a = r() * 6.28; x.save(); x.translate(px, py); x.rotate(a); const g = 120 + (r() * 70 | 0); x.fillStyle = `rgb(${g * .55 | 0},${g},${g * .4 | 0})`; x.beginPath(); x.ellipse(0, 0, 9 + r() * 5, 20 + r() * 6, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(30,60,20,.5)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, -18); x.lineTo(0, 18); x.stroke(); x.restore(); } }));
  const flowerCardTex = () => _flowerTexC || (_flowerTexC = canvasTex(128, 128, (x, w) => { x.clearRect(0, 0, w, w); const r = rng(8); for (let i = 0; i < 14; i++) { const px = 14 + r() * 100, py = 14 + r() * 100; x.fillStyle = i % 3 ? `rgb(${215 + r() * 40 | 0},${40 + r() * 50 | 0},${130 + r() * 60 | 0})` : '#3f8a2e'; x.beginPath(); x.ellipse(px, py, 8 + r() * 6, 7 + r() * 5, r() * 3, 0, 7); x.fill(); } }));
  const _cardGeo = {};
  /** merged leaf-card cloud geometry: clusters [[x,y,z,rx,ry,rz], ...], cards per cluster */
  function cardCloud(key, clusters, per, size, seed) { if (_cardGeo[key]) return _cardGeo[key]; const r = rng(seed), P = [], N = [], U = [], C = [], I = []; let v = 0;
    clusters.forEach(([cx, cy, cz, rx, ry, rz]) => { for (let i = 0; i < per; i++) { const u = r() * 6.28, w = Math.acos(2 * r() - 1), q = Math.cbrt(r()) * .25 + .75; const nx = Math.sin(w) * Math.cos(u), ny = Math.cos(w), nz = Math.sin(w) * Math.sin(u); const px = cx + nx * rx * q, py = cy + ny * ry * q, pz = cz + nz * rz * q;
      const t1 = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize(), n0 = new THREE.Vector3(nx, ny * 1.3 + .3, nz).normalize(), t2 = new THREE.Vector3().crossVectors(t1, n0).normalize(); t1.crossVectors(n0, t2); const s = size * (.7 + r() * .6), sh = .75 + r() * .4;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { P.push(px + (t1.x * a + t2.x * b) * s / 2, py + (t1.y * a + t2.y * b) * s / 2, pz + (t1.z * a + t2.z * b) * s / 2); N.push(n0.x, n0.y, n0.z); U.push((a + 1) / 2, (b + 1) / 2); const sh2 = sh * (.55 + .45 * (ny * .5 + .5)); C.push(sh2, sh2, sh2); });
      I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return _cardGeo[key] = g; }
  const _leafMats = {};
  const leafMat = (tint = 0xffffff, flowers = false) => { const k = tint + '' + flowers; return _leafMats[k] || (_leafMats[k] = windMat(new THREE.MeshStandardMaterial({ map: flowers ? flowerCardTex() : leafCardTex(), alphaTest: .45, side: THREE.DoubleSide, vertexColors: true, color: tint, roughness: .75 }), .05, 1.1)); };
  /** Leafy tropical tree (rain tree / angsana style): branching trunk + leaf-card canopy. variant 0..2 */
  function leafyTree(s = 1, variant = 0, { tint = 0xffffff } = {}) { const g = new THREE.Group(), r = rng(variant * 7 + 3);
    const cl = variant === 1 ? [[0, 4.6, 0, 2.4, 1.3, 2.4], [1.6, 4.2, .4, 1.5, 1, 1.4], [-1.5, 4.3, -.3, 1.6, 1, 1.5], [.2, 5.3, -.9, 1.4, .9, 1.3], [-.4, 4.0, 1.4, 1.3, .9, 1.2]]
      : variant === 2 ? [[0, 3.6, 0, 1.5, 2.0, 1.5], [0, 5.0, 0, 1.2, 1.4, 1.2], [.6, 2.8, .4, 1, 1, 1]] : [[0, 4.0, 0, 2.0, 1.4, 2.0], [1.3, 3.6, .6, 1.3, 1, 1.2], [-1.2, 3.8, -.4, 1.4, 1.1, 1.3], [.1, 4.9, .2, 1.3, .9, 1.2]];
    const bark = mat(0x5a4532, { roughness: .95 }); g.add(mesh(new THREE.CylinderGeometry(.16, .26, 3, 12), bark, 0, 1.5, 0));
    cl.forEach(([x, y, z]) => { if (Math.hypot(x, z) < .3) return; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.4, 0), new THREE.Vector3(x * .4, y * .75, z * .4), new THREE.Vector3(x * .8, y * .95, z * .8)]); g.add(mesh(new THREE.TubeGeometry(c, 10, .085, 8), bark)); });
    const cg = cardCloud('tree' + variant, cl, variant === 1 ? 420 : 340, .9, variant + 11); const cm = new THREE.Mesh(cg, leafMat(tint)); cm.castShadow = true; cm.receiveShadow = true; g.add(cm);
    g.scale.setScalar(s); return g; }
  /** Bush (dome of leaf cards); flowers=true → bougainvillea */
  function bush(s = 1, seed = 1, flowers = false) { const g = new THREE.Group(); const cl = [[0, .45, 0, .6, .45, .5], [.45, .35, .1, .4, .35, .35], [-.45, .38, -.05, .42, .36, .36]];
    const m = new THREE.Mesh(cardCloud('bush' + (seed % 3), cl, 150, .32, seed % 3 + 30), leafMat(0xffffff)); m.castShadow = true; g.add(m);
    if (flowers) { const f = new THREE.Mesh(cardCloud('flw' + (seed % 3), cl.map(c => [c[0], c[1] + .05, c[2], c[3] * 1.05, c[4] * 1.05, c[5] * 1.05]), 70, .3, seed % 3 + 40), leafMat(0xffffff, true)); g.add(f); }
    g.scale.setScalar(s); return g; }
  // water normal map
  let _wn = null;
  function waterNormals() { if (_wn) return _wn; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), r = rng(21);
    const waves = Array.from({ length: 14 }, () => ({ kx: Math.round((r() - .5) * 12), ky: Math.round((r() - .5) * 12) || 1, a: .3 + r() * .7, p: r() * 6.28 }));
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let dx = 0, dy = 0; waves.forEach(w => { const ph = (w.kx * i + w.ky * j) / S * 6.283 + w.p, cs = Math.cos(ph) * w.a; dx += cs * w.kx; dy += cs * w.ky; }); const n = new THREE.Vector3(-dx * .06, -dy * .06, 1).normalize(); const o = (j * S + i) * 4; img.data[o] = (n.x * .5 + .5) * 255; img.data[o + 1] = (n.y * .5 + .5) * 255; img.data[o + 2] = (n.z * .5 + .5) * 255; img.data[o + 3] = 255; }
    x.putImageData(img, 0, 0); _wn = new THREE.CanvasTexture(c); _wn.wrapS = _wn.wrapT = THREE.RepeatWrapping; return _wn; }
  /** Rippling water material; .tick(t) scrolls the ripples */
  function waterMat({ color = 0x2a6a7a, rough = .04, rep = 20, opacity = 1 } = {}) { const n1 = waterNormals().clone(), n2 = waterNormals().clone(); [n1, n2].forEach(n => { n.needsUpdate = true; n.wrapS = n.wrapT = THREE.RepeatWrapping; }); n1.repeat.set(rep, rep); n2.repeat.set(rep * 2.3, rep * 2.3);
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(.55, .55), clearcoat: 1, clearcoatRoughness: .02, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(.4, .4), envMapIntensity: 1.4, transparent: opacity < 1, opacity });
    m.tick = t => { n1.offset.set(t * .012, t * .02); n2.offset.set(-t * .018, t * .01); }; return m; }
  /** water jets (fountain): n jets on a ring of radius r, height h. .update(t) */
  function fountain(n = 12, r = 4, h = 8, { seed = 4, drops = 70 } = {}) { const g = new THREE.Group(), dm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .32, roughness: .1, emissive: 0xbfe8ff, emissiveIntensity: .35, depthWrite: false });
    const geo = new THREE.SphereGeometry(1, 8, 6), im = new THREE.InstancedMesh(geo, dm, n * drops + drops * 2), o = new THREE.Object3D(), R = rng(seed); im.frustumCulled = false; g.add(im);
    const jets = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; jets.push([Math.cos(a) * r, Math.sin(a) * r, h * (.7 + R() * .3), -Math.cos(a) * .12, -Math.sin(a) * .12]); } jets.push([0, 0, h * 1.6, 0, 0]); jets.push([0, 0, h * 1.2, 0, 0]);
    g.update = t => { let k = 0; jets.forEach(([x, z, hh, vx, vz], j) => { const T = Math.sqrt(2 * hh / 9.8) * 2, v0 = 9.8 * T / 2; for (let i = 0; i < drops; i++) { const u = ((t / T + i / drops + j * .13) % 1) * T, y = v0 * u - 4.9 * u * u, s = .025 + .05 * (u / T); o.position.set(x + vx * u * 3 + Math.sin(i * 7) * .06 * u, Math.max(0, y), z + vz * u * 3 + Math.cos(i * 5) * .06 * u); o.scale.setScalar(s * (hh / 8 + .4)); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } }); im.count = k; im.instanceMatrix.needsUpdate = true; };
    g.update(0); return g; }
  // facades
  const _facade = {};
  function facadeTex(style, seed, lit) { const key = style + ':' + seed + ':' + lit; if (_facade[key]) return _facade[key]; const r = rng(seed);
    const pal = { glass: ['#5a7a98', '#86a4bf', '#c8d4dc'], beige: ['#d8cdb4', '#6a7f96', '#efe6d2'], white: ['#e6e8ea', '#4a5f78', '#f8f8f8'], teal: ['#3f7f86', '#9ac4c8', '#d8e8e8'], brown: ['#8a6a52', '#3a4a5a', '#c8b098'] }[style];
    const map = canvasTex(256, 512, (x, w, h) => { x.fillStyle = pal[0]; x.fillRect(0, 0, w, h); for (let fy = 0; fy < 16; fy++) for (let bx = 0; bx < 8; bx++) { const X = bx * 32, Y = fy * 32; if (style === 'glass') { x.fillStyle = pal[1]; x.fillRect(X + 1, Y + 3, 30, 27); x.fillStyle = 'rgba(255,255,255,' + (.05 + r() * .15) + ')'; x.fillRect(X + 1, Y + 3, 30, 12); } else { x.fillStyle = pal[2]; x.fillRect(X, Y + 22, 32, 10); x.fillStyle = pal[1]; x.fillRect(X + 5, Y + 4, 22, 17); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X + 5, Y + 4, 22, 5); } } });
    const em = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (let fy = 0; fy < 16; fy++) for (let bx = 0; bx < 8; bx++) if (r() < lit) { const c = r() < .7 ? '#ffd9a0' : '#e8f0ff'; x.fillStyle = c; style === 'glass' ? x.fillRect(bx * 32 + 1, fy * 32 + 3, 30, 27) : x.fillRect(bx * 32 + 5, fy * 32 + 4, 22, 17); } });
    return _facade[key] = { map, em }; }
  /** City tower w×d×h with facade, podium, rooftop kit. lit 0..1 share of lit windows; glow = emissive strength */
  function cityTower(w, d, h, { style = 'glass', seed = 1, lit = 0, glow = 1.2 } = {}) { const g = new THREE.Group(), r = rng(seed), F = facadeTex(style, seed % 4, lit > 0 ? Math.min(.8, lit) : 0);
    const mk = (fw) => { const mp = F.map.clone(), ep = F.em.clone(); [mp, ep].forEach(t => { t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(fw / 20, h / 56); }); return new THREE.MeshStandardMaterial({ map: mp, emissiveMap: ep, emissive: lit > 0 ? 0xffffff : 0x000000, emissiveIntensity: glow, roughness: style === 'glass' ? .2 : .7, metalness: style === 'glass' ? .55 : 0 }); };
    const mw = mk(w), md = mk(d), top = mat(0x7a7c80); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, top, top, mw, mw]); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    g.add(box(w + .6, 4, d + .6, 0x9aa0a6, 0, 2, 0, { roughness: .6 }), box(w + .3, 1.1, d + .3, 0xc8ccd0, 0, h + .55, 0));
    for (let i = 0; i < 3 + (r() * 4 | 0); i++) g.add(box(1.5 + r() * 2, 1 + r(), 1.5 + r() * 2, 0xb8bcc0, (r() - .5) * (w - 3), h + 1.1 + .5, (r() - .5) * (d - 3)));
    if (r() < .4) g.add(cyl(.12, .12, 6 + r() * 8, 0xd0d4d8, (r() - .5) * w * .4, h + 4, (r() - .5) * d * .4, 6)); if (r() < .3) { const hp = cyl(Math.min(w, d) * .3, Math.min(w, d) * .3, .3, 0x4a4c50, 0, h + 1.2, 0, 24); g.add(hp); }
    return g; }
  /** low hills on the horizon */
  function hills(scene, { z = -600, w = 2000, color = 0x5a7a5a, seed = 2, n = 9, hMin = 40, hMax = 120 } = {}) { const r = rng(seed); for (let i = 0; i < n; i++) { const hh = hMin + r() * (hMax - hMin), l = lumpy(1, { seg: 32, amp: .25, freq: 2, seed: i + seed, color, sx: hh * 3.5, sy: hh, sz: hh * 1.8, rough: 1, flatBottom: true }); l.position.set(-w / 2 + (i + r() * .5) * w / n, 0, z - r() * 150); scene.add(l); } }
  /** flock of birds (instanced, flapping); .update(t) */
  function birdFlock(n = 30, { center = [0, 30, -60], spread = [40, 10, 30], speed = 6, dir = [1, 0, .2], s = .5, seed = 3, color = 0x1a1c22 } = {}) {
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.12, 0, 0, .12, 1, 0, -.02], 3)); wg.computeVertexNormals();
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), L = new THREE.InstancedMesh(wg, m, n), Rr = new THREE.InstancedMesh(wg, m, n), o = new THREE.Object3D(), r = rng(seed), g = new THREE.Group(); g.add(L, Rr); L.frustumCulled = Rr.frustumCulled = false;
    const B = Array.from({ length: n }, () => [(r() - .5) * spread[0], (r() - .5) * spread[1], (r() - .5) * spread[2], r() * 6.28, .8 + r() * .4]); const yaw = Math.atan2(-dir[2], dir[0]);
    g.update = t => B.forEach(([x, y, z, p, sp], i) => { const px = center[0] + x + dir[0] * t * speed * sp, py = center[1] + y + Math.sin(t * 1.3 + p) * .8, pz = center[2] + z + dir[2] * t * speed * sp; const f = Math.sin(t * 11 * sp + p) * .7;
      [L, Rr].forEach((M, side) => { o.position.set(px, py, pz); o.rotation.set(0, yaw + (side ? Math.PI : 0), side ? -f : f, 'YXZ'); o.scale.setScalar(s * (.8 + .4 * (i % 3) / 2)); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); L.instanceMatrix.needsUpdate = Rr.instanceMatrix.needsUpdate = true; });
    g.update(0); return g; }
  /** news/police helicopter with searchlight; .update(t) spins the rotor */
  function helicopter(color = 0x2a4a8a, { light = true } = {}) { const g = new THREE.Group(); const body = mesh(new THREE.SphereGeometry(1, 24, 16), mat(color, { roughness: .35, metalness: .3 })); body.scale.set(1.6, 1, 1); g.add(body);
    g.add(mesh(new THREE.SphereGeometry(.75, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0x1a2430, roughness: .05, metalness: .2, clearcoat: 1 }), 1.0, .15, 0)); const tb = cyl(.18, .32, 3.6, color, -2.6, .2, 0, 12); tb.rotation.z = Math.PI / 2; g.add(tb); g.add(box(.1, .9, .5, color, -4.3, .6, 0));
    [-1, 1].forEach(m => { g.add(box(2.6, .08, .08, 0x2a2a2e, 0, -1.15, m * .7)); g.add(box(.08, .4, .08, 0x2a2a2e, .5, -.95, m * .7), box(.08, .4, .08, 0x2a2a2e, -.6, -.95, m * .7)); });
    const rot = new THREE.Group(); rot.position.y = 1.15; g.add(rot, cyl(.12, .12, .3, 0x2a2a2e, 0, 1.05, 0, 8)); [0, 1, 2, 3].forEach(i => { const b = box(7, .04, .28, 0x1a1a1e, 0, 0, 0); b.rotation.y = i * Math.PI / 2; b.position.set(0, 0, 0); const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; b.position.x = 3.5; p.add(b); rot.add(p); });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(7, 40), new THREE.MeshBasicMaterial({ color: 0x222226, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2; rot.add(disc);
    const tr = new THREE.Group(); tr.position.set(-4.3, .6, .3); g.add(tr); [0, 1].forEach(i => { const b = box(.04, 1.4, .12, 0x1a1a1e); b.rotation.z = i * Math.PI / 2; tr.add(b); });
    if (light) { const cone = new THREE.Mesh(new THREE.ConeGeometry(4, 30, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); cone.position.set(.8, -15.5, 0); g.add(cone); g.cone = cone;
      const sp = new THREE.SpotLight(0xfff0d0, 400, 80, .25, .5, 1.6); sp.position.set(.8, -1, 0); sp.target.position.set(.8, -40, 0); g.add(sp, sp.target); }
    g.update = t => { rot.rotation.y = t * 40; tr.rotation.z = t * 60; }; return g; }
  /** brown dust/smoke cloud from sprites; .update(t, k grow, a opacity) */
  function dustCloud(s = 10, seed = 5, color = 0xb8a088) { const g = new THREE.Group(), r = rng(seed); cloudTex = cloudTex || canvasTex(128, 128, x => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
    const sp = Array.from({ length: 40 }, () => { const m = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: .8 }); m.color.setHex(color).multiplyScalar(.7 + r() * .45); const o = new THREE.Sprite(m); o.o = [(r() - .5) * 2, r() * .6, (r() - .5) * 2, .5 + r() * .7, r() * 6]; g.add(o); return o; });
    g.update = (t, k = 1, a = 1) => sp.forEach(o => { const [x, y, z, sz, p] = o.o, e = Math.max(.001, k); o.position.set(x * s * e, (y * s * .8 + .2 * s) * e, z * s * e); o.scale.setScalar(sz * s * (.5 + e) * (1 + .05 * Math.sin(t + p))); o.material.opacity = .8 * a; o.material.rotation = p + t * .05; o.visible = a > .01; });
    g.update(0, 0, 0); return g; }
  Object.assign(K, { windTime, grassField, leafyTree, bush, waterMat, waterNormals, fountain, cityTower, hills, birdFlock, helicopter, dustCloud, facadeTex });
  /** KLCC park + city: twin towers at (0,0,-150) (s 1.6), Suria podium, lake with fountains in front (centre 0,-10),
   *  grass/trees/footpaths, city towers on both sides and behind, roads, hills, birds. mood: 'dusk' | 'storm'. Returns { towers, lake, fountain, update(t) } */
  function klccPark(sc, { mood = 'dusk', grassNear = [0, 110], seed = 3, grassDensity = 30, grassH = .26, grassSkip = null } = {}) { const r = rng(seed), lit = mood === 'storm' ? .55 : .35, out = {};
    const tw = (K.petronasHD || petronas)(1.6, { lit: mood === 'storm' ? 1 : mood === 'night' ? 1 : .35, crownGlow: mood === 'night' || mood === 'blue' ? 1 : 0 }); tw.position.set(0, 0, -150); sc.add(tw); out.towers = tw;
    // Suria podium (curved glass mall at the base, park side)
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 14, 64, 1, false, Math.PI * .15, Math.PI * .7), new THREE.MeshStandardMaterial({ color: 0xb8c6d2, metalness: .5, roughness: .25 })); pod.position.set(0, 7, -175); pod.rotation.y = Math.PI; sc.add(pod);
    sc.add(box(90, 1.2, 4, 0xe8e4dc, 0, 14.6, -131), box(90, .6, 3, 0xffd8a0, 0, 4.4, -131.5, { emissive: 0xffc880, emissiveIntensity: mood === 'storm' ? 1.5 : .6 }));
    // ground: park lawn texture + paths + plaza
    const lawn = texMat(noiseTex('lawn', '#5f8f3e', 22, 3000, 512, 5), 120, 120, { roughness: .95 }); const L = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), lawn); L.rotation.x = -Math.PI / 2; L.receiveShadow = true; sc.add(L);
    const pave = texMat(tileFloorTex('pv', '#cfc6b4', '#c2b8a4', '#a89e8a', 6), 8, 60, { roughness: .8 });
    [[-34, 18, 6, 230, .3], [34, 18, 6, 230, -.3], [0, -118, 140, 16, 0], [0, 75, 70, 5, 0]].forEach(([x, z, w, d, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pave); p.rotation.set(-Math.PI / 2, 0, ry); p.position.set(x, .02, z); p.receiveShadow = true; sc.add(p); });
    // lake with stone rim + fountain
    const lkShape = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.283, rr = 1 + .12 * Math.sin(a * 3 + 1) + .07 * Math.cos(a * 5); const x = Math.cos(a) * 30 * rr, z = Math.sin(a) * 42 * rr; i ? lkShape.lineTo(x, z) : lkShape.moveTo(x, z); }
    const wm = waterMat({ color: mood === 'storm' ? 0x1e3440 : 0x2a5a6a, rep: 14 }); const lake = new THREE.Mesh(new THREE.ShapeGeometry(lkShape, 64), wm); lake.rotation.x = Math.PI / 2; lake.position.set(0, .05, -20); lake.receiveShadow = true; sc.add(lake); out.lake = wm;
    const rimC = new THREE.CatmullRomCurve3(lkShape.getPoints(64).map(p => new THREE.Vector3(p.x, .25, p.y - 20)), true); sc.add(mesh(new THREE.TubeGeometry(rimC, 200, .45, 8, true), mat(0xd8d0c0, { roughness: .7 })));
    const ft = fountain(16, 9, 9, { seed: 7 }); ft.position.set(0, .1, -20); sc.add(ft); const ft2 = fountain(10, 4, 5, { seed: 9 }); ft2.position.set(0, .1, -52); sc.add(ft2); out.fountains = [ft, ft2];
    // trees: rows along paths + clusters
    for (let i = 0; i < 26; i++) { const z = 110 - i * 9; [-41, 41].forEach((x, j) => { const t = leafyTree(1.5 + r() * .5, (i + j) % 3); t.position.set(x + (r() - .5) * 3, 0, z); t.rotation.y = r() * 6; sc.add(t); }); }
    for (let i = 0; i < 70; i++) { const x = (r() < .5 ? -1 : 1) * (50 + r() * 70), z = -120 + r() * 240; const t = leafyTree(1.6 + r() * .7, i % 3); t.position.set(x, 0, z); t.rotation.y = r() * 6; sc.add(t); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, x = Math.cos(a) * (36 + r() * 6), z = -20 + Math.sin(a) * (50 + r() * 6); const b = bush(1.6 + r(), i, i % 4 === 0); b.position.set(x, 0, z); sc.add(b); }
    for (let i = 0; i < 14; i++) { const p = coconutTree(-75 + i * 11.5, 150 + (i % 2) * 6, 1.4, i + 2); sc.add(p); }
    // lamps + benches along paths
    for (let z = 100; z > -100; z -= 16) [-37, 37].forEach(x => { const l = lampPost(5, 0xffd8a0, mood === 'storm' ? 4 : 2); l.position.set(x, 0, z); sc.add(l); });
    // grass blades in the foreground band
    sc.add(grassField(120, grassNear[1] - grassNear[0], { cx: 0, cz: (grassNear[0] + grassNear[1]) / 2, density: grassDensity, h: grassH, colors: [0x2f5a1e, 0x3a6a24, 0x467a2a, 0x2a4f1a, 0x527f30], skip: (x, z) => Math.abs(Math.abs(x) - 34 - (z - 18) * (x > 0 ? -.3 : .3) * 0) < 3.2 || (z > 72 && z < 78 && Math.abs(x) < 35) || (grassSkip && grassSkip(x, z)), max: 160000 }));
    // city around
    const styles = ['glass', 'beige', 'white', 'teal', 'brown'];
    const place = (x, z, w, d, h, i) => { const b = cityTower(w, d, h, { style: styles[i % 5], seed: i + 40, lit, glow: mood === 'storm' ? 1.6 : 1.1 }); b.position.set(x, 0, z); sc.add(b); };
    let i = 0; for (let k = 0; k < 18; k++) { place(-135 - r() * 60, -260 + k * 22 + r() * 6, 18 + r() * 10, 18 + r() * 10, 30 + r() * 55, i++); place(135 + r() * 60, -260 + k * 22 + r() * 6, 18 + r() * 10, 18 + r() * 10, 30 + r() * 55, i++); }
    for (let k = 0; k < 26; k++) place(-260 + k * 21 + r() * 6, -280 - r() * 90, 16 + r() * 10, 16 + r() * 10, 25 + r() * 60, i++);
    for (let k = 0; k < 20; k++) place(-300 + k * 31, -440 - r() * 80, 20 + r() * 12, 20 + r() * 12, 35 + r() * 70, i++);
    const kt = klTower(2.0); kt.position.set(-190, 0, -380); sc.add(kt);
    // roads with traffic lights
    const asph = texMat(noiseTex('asph2', '#3c3e44', 22, 4000, 512, 7), 4, 80, { roughness: .6 }); [[-75, 18], [75, 18]].forEach(([x, z]) => { const rd = new THREE.Mesh(new THREE.PlaneGeometry(14, 560), asph); rd.rotation.x = -Math.PI / 2; rd.position.set(x, .015, z - 100); sc.add(rd); });
    hills(sc, { z: -1000, color: mood === 'storm' ? 0x2a3836 : 0x2e4a3e, n: 13, hMin: 30, hMax: 75 });
    out.update = t => { windTime(t); wm.tick(t); ft.update(t); ft2.update(t); };
    return out; }
  Object.assign(K, { klccPark });
  // ---------- street life: ampaian, tong sampah, piring satelit, papan tanda jalan, bonggol ----------
  /** ampaian: two steel T-posts with 3 lines and hanging clothes (baju, kain batik, tuala). Along x, length L. .update(t) sways */
  function clothesline(L = 2.4, seed = 1) { const g = new THREE.Group(), r = rng(seed), st = { metalness: .6, roughness: .35 };
    [-L / 2, L / 2].forEach(x => { g.add(cyl(.025, .025, 1.75, 0xb8bcc2, x, .875, 0, 8, st), box(.04, .04, .7, 0xb8bcc2, x, 1.72, 0, st)); });
    const cols = [0xd8333a, 0x2f6fd0, 0xf2f2ee, 0xe8b830, 0x2fa84a, 0x8a4ab8, 0xf08aa8, 0x1a1a22], items = [];
    [-.28, 0, .28].forEach((z, li) => { g.add(cyl(.004, .004, L, 0xe8e8e8, 0, 1.7, z, 4).rotateZ(Math.PI / 2)); let x = -L / 2 + .15;
      while (x < L / 2 - .3) { const k = r(), w = k < .4 ? .42 : k < .7 ? .55 : .32, h = k < .4 ? .55 : k < .7 ? .8 : .45, c = cols[(r() * cols.length) | 0];
        const cl = new THREE.Group(); cl.position.set(x + w / 2, 1.7, z); const m = mat(c, { side: THREE.DoubleSide, roughness: .9 });
        if (k < .4) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2 - .12, -.12); sh.lineTo(-w / 2 - .06, -.2); sh.lineTo(-w / 2 + .02, -.15); sh.lineTo(-w / 2 + .03, -h); sh.lineTo(w / 2 - .03, -h); sh.lineTo(w / 2 - .02, -.15); sh.lineTo(w / 2 + .06, -.2); sh.lineTo(w / 2 + .12, -.12); sh.lineTo(w / 2, 0); sh.lineTo(.07, 0); sh.quadraticCurveTo(0, -.05, -.07, 0); cl.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), m)); }
        else if (k < .7) { const tx = canvasTex(64, 128, (x2, W, H) => { x2.fillStyle = '#' + new THREE.Color(c).getHexString(); x2.fillRect(0, 0, W, H); x2.strokeStyle = 'rgba(255,240,200,.7)'; x2.lineWidth = 3; for (let i = 0; i < 12; i++) { x2.beginPath(); x2.arc((i * 37) % W, (i * 53) % H, 6 + i % 3 * 4, 0, 7); x2.stroke(); } x2.fillStyle = 'rgba(40,20,10,.5)'; x2.fillRect(0, H - 14, W, 14); });
          const pg = new THREE.PlaneGeometry(w, h, 6, 1); pg.translate(0, -h / 2, 0); const pa = pg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 14) * .02); pg.computeVertexNormals(); cl.add(new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: .9 }))); }
        else { const pg = new THREE.PlaneGeometry(w, h); pg.translate(0, -h / 2, 0); cl.add(new THREE.Mesh(pg, m)); }
        cl.children.forEach(o => { o.castShadow = true; }); [-.4, .4].forEach(s => cl.add(box(.015, .05, .015, 0xd8d8d8, s * w, -.01, 0))); g.add(cl); items.push(cl); x += w + .05 + r() * .08; } });
    g.update = t => items.forEach((c, i) => { c.rotation.x = Math.sin(t * 1.6 + i * 1.3) * .08; c.rotation.z = Math.sin(t * 1.1 + i) * .02; }); return g; }
  /** green wheelie bin with lid */
  function wheelieBin(color = 0x2f7a3a) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.36, .3, .95, 4, 1), mat(color, { roughness: .55 })); b.rotation.y = Math.PI / 4; b.scale.set(1, 1, .85); b.position.y = .5; b.castShadow = true; g.add(b);
    g.add(box(.56, .05, .5, color, 0, 1.0, -.01, { roughness: .5 }), box(.5, .04, .06, 0x1a1a1e, 0, .98, -.27)); [-1, 1].forEach(m => { const w = cyl(.09, .09, .05, 0x1a1a1e, m * .26, .09, -.2, 16); w.rotation.z = Math.PI / 2; g.add(w); }); return g; }
  /** satellite dish on a bracket */
  function satDish(s = 1) { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(.35, 28, 12, 0, Math.PI * 2, 0, .55), mat(0xeeeeec, { side: THREE.DoubleSide, roughness: .4 })); d.rotation.x = -Math.PI / 2 - .6; d.position.set(0, .45, 0); g.add(d);
    g.add(cyl(.02, .02, .45, 0x8a8e94, 0, .22, -.05, 6), box(.05, .05, .12, 0x2a2a2e, 0, .58, .3)); const arm = cyl(.01, .01, .4, 0x8a8e94, 0, .5, .15, 6); arm.rotation.x = 1.1; g.add(arm); g.scale.setScalar(s); return g; }
  /** Malaysian street name sign (blue board, white text) on a pole */
  function streetSign(text = 'JALAN MERPATI 2', sub = 'TAMAN BUKIT INDAH') { const g = new THREE.Group(); g.add(cyl(.04, .04, 2.6, 0xb8bcc2, 0, 1.3, 0, 8, { metalness: .5 }));
    const s = fitSign(text, 1.3, .3, { bg: '#1f4fa8', color: '#ffffff', weight: 800, sub, subColor: '#ffe14a' }); s.position.set(0, 2.55, .03); g.add(s); const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z = -.03; g.add(s2); return g; }
  /** yellow-black speed bump across a road of width w (along x) */
  function speedBump(w = 7) { const tx = canvasTex(256, 16, (x, W, H) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#1a1a1e' : '#f0c020'; x.fillRect(i * 16, 0, 16, H); } }); const g = new THREE.CylinderGeometry(.35, .35, w, 24, 1, false, 0, Math.PI); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, roughness: .7 })); m.rotation.set(0, 0, Math.PI / 2); m.scale.set(.14, 1, 1); m.rotation.x = 0; const o = new THREE.Group(); m.rotation.set(Math.PI / 2, 0, Math.PI / 2); o.add(m); m.scale.set(1, 1, .14); return o; }
  Object.assign(K, { clothesline, wheelieBin, satDish, streetSign, speedBump });
  Object.assign(K, { riceCooker, tudungSaji, ricePlate, nasiLemakPlate, potato, potatoStall, breadShelf, kopiah, pedestal, lightBeam });
  Object.assign(K, { lumpy, ayamGepuk, sambal, chili, ayamGepukSet, lesung, flames, warung, toiletBlock, chickenStall, newsTV, calendar, kopitiamSet, milkCarton, bottle, can, chips, shelfUnit, conbini, stockShop, powerPole, wire, cloud, pottedPlant, busStop });
  Object.assign(K, { fitSign, plasticChair, plasticStool, mamakTable, tehTarik, rotiCanai, maggiGoreng, nasiLemak, tvSet, ceilingFan, shoplot, mamakShop, breadPack, motorbike, helmet, scarf, chatPhone, wallClock, teaStream, teaPuddle, steam });
  Object.assign(K, { skyline, starDome, phone, fridge, aircond, candle, flats, sink, potStove, handFan, waterJug, fish, frog, larva, bird, bat, dragonfly, fireflies, moon, kampungHouse, coconutTree, mosquitoCoil, lotion, racket, lampPost, litWindows, blueHour, personHD, crowdHD, SNOW, snowfall, snowy, snowHouse, snowTree, snowman, twinTowers, klTower, flag, flagCanvas, clockHall, standFan, thermometer, shop, vegStall, durianTree, oilPalm, paddy, mosquito, sun, water, upArrow });
})();
