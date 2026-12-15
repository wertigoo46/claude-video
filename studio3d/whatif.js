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
  function clockHall() {
    const g = new THREE.Group(), brick = 0xb5603a, cream = 0xf0e2c6, copper = 0x3f8f7a;
    g.add(box(22, 5, 4, brick, 0, 2.5, 0), box(22.4, .4, 4.4, cream, 0, 5.1, 0), box(22.4, .35, 4.4, cream, 0, 1.6, 0));
    for (let i = -9; i <= 9; i += 2) g.add(box(.9, 1.6, .1, 0x3a2a24, i, 3.3, 2.02), box(1.1, .2, .12, cream, i, 4.2, 2.03));
    g.add(box(3.4, 11, 3.4, brick, 0, 5.5, .4), box(3.6, .4, 3.6, cream, 0, 11.1, .4));
    const face = cyl(.9, .9, .1, 0xfaf6ee, 0, 9.4, 2.15, 32); face.rotation.x = Math.PI / 2; g.add(face);
    const hand = box(.08, .7, .04, 0x16161c, 0, 9.6, 2.22); g.add(hand);
    const dome = mesh(new THREE.SphereGeometry(1.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(copper), 0, 11.3, .4); dome.scale.y = 1.3; g.add(dome);
    g.add(mesh(new THREE.SphereGeometry(1.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 4), mat(SNOW), 0, 11.3, .4));
    [-8, 8].forEach(x => { const d = mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(copper), x, 5.3, 0); g.add(d); g.add(box(2.2, .25, 2.2, SNOW, x, 5.35, 0)); });
    g.add(box(22.2, .25, 4.2, SNOW, 0, 5.4, 0));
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
    o = Object.assign({ pants: PANTS[0] }, o);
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

  Object.assign(K, { fish, frog, larva, bird, bat, dragonfly, fireflies, moon, kampungHouse, coconutTree, mosquitoCoil, lotion, racket, lampPost, litWindows, blueHour, personHD, crowdHD, SNOW, snowfall, snowy, snowHouse, snowTree, snowman, twinTowers, klTower, flag, flagCanvas, clockHall, standFan, thermometer, shop, vegStall, durianTree, oilPalm, paddy, mosquito, sun, water, upArrow });
})();
