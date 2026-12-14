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

  Object.assign(K, { lampPost, litWindows, blueHour, personHD, crowdHD, SNOW, snowfall, snowy, snowHouse, snowTree, snowman, twinTowers, klTower, flag, flagCanvas, clockHall, standFan, thermometer, shop, vegStall, durianTree, oilPalm, paddy, mosquito, sun, water, upArrow });
})();
