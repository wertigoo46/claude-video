/* Dizzo add-on for the 3D Kaz kit: the Dizzo Guy (bald, muscular, black cap with the Dizzo
   logo, yellow shirt, dark shorts) with elbows/knees for exercise poses, lip-sync, and a gym set.
   Loaded after kit.js. Everything is a pure function of time. */
(function () {
  const K = window.KAZ, THREE = K.THREE, { mat, mesh, box, cyl, ball, clamp, lerp, ramp, smooth } = K;
  const SKIN = 0xd59b72, YELLOW = 0xffd320, ORANGE = 0xff4f1f, INK = 0x16161c, SHORTS = 0x2a2b33;

  // Dizzo logos drawn on a canvas (sync, no image loading). Design units are 1080 x 1080.
  // 'gym' is the original fitness logo; the others are What If designs (some have a transparent background).
  const BLACK = '#151520', Y = '#ffd320', OR = '#ff4f1f', FONT = 'Inter, "Inter Display", Arial, sans-serif';
  /** Colour palettes for the What If logos: m = main, i = ink (text/outline), a = accent. */
  const PALETTES = {
    kuning: { m: '#ffd320', i: '#151520', a: '#ff4f1f', shirt: 0xffd320 },
    biru:   { m: '#2f7bff', i: '#ffffff', a: '#ffd320', shirt: 0x2f6fe0 },
    ungu:   { m: '#8a4dff', i: '#ffffff', a: '#3df5c8', shirt: 0x7a45e6 },
    merah:  { m: '#ff4757', i: '#ffffff', a: '#ffd320', shirt: 0xe8414f },
    hijau:  { m: '#b8ff3c', i: '#151520', a: '#8a4dff', shirt: 0x9ee02f },
    putih:  { m: '#f4f1ea', i: '#151520', a: '#ff4f1f', shirt: 0xf0ede6 },
    // orange shirt variants (w = colour of the WHAT IF? line)
    oren1:  { m: '#ffd320', i: '#151520', a: '#ff7a1a', w: '#ffd320', shirt: 0xff7a1a },
    oren2:  { m: '#ff7a1a', i: '#151520', a: '#ffd320', w: '#ff7a1a', shirt: 0xff7a1a },
    oren3:  { m: '#f4f1ea', i: '#151520', a: '#ff7a1a', w: '#ff7a1a', shirt: 0xff7a1a },
  };
  const LOGOS = {
    gym(g) {
      g.fillStyle = Y; g.fillRect(0, 0, 1080, 1080); g.fillStyle = BLACK;
      const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      rr(135, 364, 810, 28, 8); rr(202, 256, 54, 243, 14); rr(824, 256, 54, 243, 14); rr(307, 337, 22, 82, 6); rr(750, 337, 22, 82, 6);
      g.fillStyle = OR; rr(264, 289, 36, 177, 10); rr(780, 289, 36, 177, 10);
      g.fillStyle = BLACK; g.font = `800 300px ${FONT}`; g.textAlign = 'center'; g.fillText('dizzo', 540, 766);
    },
    /** A: wordmark whose last "o" is a ringed planet, on a yellow tile */
    orbit(g, onShirt, c) {
      g.fillStyle = c.m; g.beginPath(); g.roundRect(40, 160, 1000, 760, 150); g.fill();
      g.font = `900 270px ${FONT}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      const w = g.measureText('dizz').width, R = 88, gap = 48, x0 = 540 - (w + gap + 2 * R + 50) / 2, cx = x0 + w + gap + R, cy = 545;
      g.fillStyle = c.i; g.fillText('dizz', x0, 640);
      const ring = (front) => { g.save(); g.translate(cx, cy); g.rotate(-.38); g.beginPath(); g.ellipse(0, 0, R * 1.6, R * .46, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); g.lineWidth = 26; g.strokeStyle = c.a; g.lineCap = 'round'; g.stroke(); g.restore(); };
      ring(false); g.fillStyle = c.i; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill(); ring(true);
      g.fillStyle = c.m; g.beginPath(); g.arc(cx - 34, cy - 36, 20, 0, Math.PI * 2); g.fill();
      g.font = `800 64px ${FONT}`; g.textAlign = 'center'; g.fillStyle = c.i; g.letterSpacing = '22px'; g.fillText('WHAT IF?', 540 + 11, 800); g.letterSpacing = '0px';
    },
    /** B: round badge, a big question mark whose dot is a planet, wordmark below */
    question(g, onShirt, c) {
      g.fillStyle = c.m; g.beginPath(); g.arc(540, 540, 520, 0, Math.PI * 2); g.fill();
      g.strokeStyle = c.i; g.lineWidth = 26; g.beginPath(); g.arc(540, 540, 470, 0, Math.PI * 2); g.stroke();
      g.lineCap = 'round'; g.lineWidth = 92; g.beginPath(); g.arc(540, 360, 150, Math.PI * 1.05, Math.PI * .45); g.lineTo(540, 560); g.stroke();
      g.fillStyle = c.a; g.beginPath(); g.arc(540, 680, 56, 0, Math.PI * 2); g.fill();
      g.strokeStyle = c.i; g.lineWidth = 14; g.save(); g.translate(540, 680); g.rotate(-.35); g.beginPath(); g.ellipse(0, 0, 100, 26, 0, 0, Math.PI * 2); g.stroke(); g.restore();
      g.fillStyle = c.i; g.font = `900 150px ${FONT}`; g.textAlign = 'center'; g.fillText('dizzo', 540, 880);
    },
    /** C: thought bubble with the wordmark */
    bubble(g, onShirt, c) {
      const cloud = [[300, 470, 190], [520, 380, 220], [760, 450, 200], [830, 600, 150], [600, 640, 190], [360, 630, 170], [230, 590, 130]];
      const draw = (pad, col) => { g.fillStyle = col; cloud.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + pad, 0, Math.PI * 2); g.fill(); }); [[250, 840, 62], [150, 960, 38]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r + pad, 0, Math.PI * 2); g.fill(); }); };
      draw(24, c.i); draw(0, c.m);
      g.fillStyle = c.i; g.font = `900 250px ${FONT}`; g.textAlign = 'center'; g.fillText('dizzo', 540, 590);
      g.fillStyle = c.a; g.font = `800 70px ${FONT}`; g.letterSpacing = '14px'; g.fillText('WHAT IF', 547, 700); g.letterSpacing = '0px';
    },
    /** D: yellow wordmark straight on the cap, the "o" is a dizzy spiral */
    spiral(g, onShirt, c) {
      if (onShirt) { g.fillStyle = c.i; g.beginPath(); g.roundRect(30, 250, 1020, 580, 120); g.fill(); }
      g.font = `900 300px ${FONT}`; g.textAlign = 'left';
      const w = g.measureText('dizz').width, R = 110, x0 = 540 - (w + 2 * R + 24) / 2, cx = x0 + w + 24 + R, cy = 540;
      g.fillStyle = c.m; g.fillText('dizz', x0, 640);
      g.strokeStyle = c.m; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath();
      for (let a = 0; a <= Math.PI * 6.2; a += .05) { const r = 8 + a / (Math.PI * 6.2) * (R - 8); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      g.stroke(); g.fillStyle = c.a; g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI * 2); g.fill();
    },
    /** E: retro label: DIZZO over WHAT IF? in a bordered tile */
    stamp(g, onShirt, c) {
      g.fillStyle = c.i; g.beginPath(); g.roundRect(60, 230, 960, 620, 90); g.fill();
      g.fillStyle = c.m; g.beginPath(); g.roundRect(90, 260, 900, 560, 64); g.fill();
      g.fillStyle = c.i; g.font = `900 250px ${FONT}`; g.textAlign = 'center'; g.fillText('DIZZO', 540, 560);
      g.fillRect(190, 615, 700, 16);
      g.fillStyle = c.i; g.beginPath(); g.roundRect(280, 660, 520, 110, 55); g.fill();
      g.fillStyle = c.m; g.font = `800 62px ${FONT}`; g.letterSpacing = '10px'; g.fillText('WHAT IF?', 545, 737); g.letterSpacing = '0px';
    },
  };
  /** Ringed planet whose face is a spiral (Orbit + Spiral). body = disc fill or null, line = spiral colour, ring = ring colour. */
  function spiralPlanet(g, cx, cy, R, body, line, ring, lw = 22) {
    const half = (front) => { g.save(); g.translate(cx, cy); g.rotate(-.38); g.beginPath(); g.ellipse(0, 0, R * 1.62, R * .46, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); g.lineWidth = lw * 1.15; g.strokeStyle = ring; g.lineCap = 'round'; g.stroke(); g.restore(); };
    half(false);
    if (body) { g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill(); }
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
    g.strokeStyle = line; g.lineWidth = lw * (body ? .7 : 1); g.lineCap = 'round'; g.beginPath();
    const turns = body ? 3.2 : 2.3, r0 = body ? R * .72 : R - lw / 2;
    for (let t = 0; t <= Math.PI * 2 * turns; t += .04) { const r = 4 + t / (Math.PI * 2 * turns) * r0; g.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); }
    g.stroke(); g.restore();
    half(true);
  }
  Object.assign(LOGOS, {
    /** A+D 1: orbit tile, the planet "o" has a spiral face */
    orbitSpiral(g, onShirt, c) {
      g.fillStyle = c.m; g.beginPath(); g.roundRect(40, 160, 1000, 760, 150); g.fill();
      g.font = `900 270px ${FONT}`; g.textAlign = 'left';
      const w = g.measureText('dizz').width, R = 92, gap = 46, x0 = 540 - (w + gap + 2 * R + 50) / 2, cx = x0 + w + gap + R, cy = 545;
      g.fillStyle = c.i; g.fillText('dizz', x0, 640);
      spiralPlanet(g, cx, cy, R, c.i, c.m, c.a, 26);
      g.font = `800 64px ${FONT}`; g.textAlign = 'center'; g.fillStyle = c.i; g.letterSpacing = '22px'; g.fillText('WHAT IF?', 551, 800); g.letterSpacing = '0px';
    },
    /** A+D 2: no tile, coloured wordmark straight on the cap, spiral planet with a ring */
    orbitSpiralClean(g, onShirt, c) {
      if (onShirt) { g.fillStyle = '#151520'; g.beginPath(); g.roundRect(30, 200, 1020, 680, 120); g.fill(); }
      g.font = `900 280px ${FONT}`; g.textAlign = 'left';
      const w = g.measureText('dizz').width, R = 100, gap = 44, x0 = 540 - (w + gap + 2 * R + 60) / 2, cx = x0 + w + gap + R, cy = 535;
      g.fillStyle = c.m; g.fillText('dizz', x0, 635);
      spiralPlanet(g, cx, cy, R, null, c.m, c.a, 21);
      g.font = `800 66px ${FONT}`; g.textAlign = 'center'; g.fillStyle = c.w || c.m; g.letterSpacing = '22px'; g.fillText('WHAT IF?', 551, 800); g.letterSpacing = '0px';
    },
    /** A+D 3: round icon badge (also works as a profile picture) */
    orbitSpiralBadge(g, onShirt, c) {
      g.fillStyle = c.m; g.beginPath(); g.arc(540, 540, 520, 0, Math.PI * 2); g.fill();
      g.strokeStyle = c.i; g.lineWidth = 24; g.beginPath(); g.arc(540, 540, 472, 0, Math.PI * 2); g.stroke();
      spiralPlanet(g, 540, 430, 185, c.i, c.m, c.a, 40);
      g.fillStyle = c.i; g.font = `900 175px ${FONT}`; g.textAlign = 'center'; g.fillText('dizzo', 540, 835);
    },
  });

  function logoCanvas(size = 256, name = 'gym', onShirt = false, palette = 'kuning') {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.scale(size / 1080, size / 1080); (LOGOS[name] || LOGOS.gym)(g, onShirt, PALETTES[palette] || palette); return c;
  }
  /** Wide logos (no tile) cropped to their artwork, for a bigger print on the cap front. */
  const WIDE = { orbitSpiralClean: [40, 330, 1000, 520], spiral: [40, 380, 1000, 330] };
  function capLogoMat(name, palette) {
    const [x, y, w, h] = WIDE[name], full = logoCanvas(1600, name, false, palette), k = 1600 / 1080;
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
    c.getContext('2d').drawImage(full, x * k, y * k, w * k, h * k, 0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: t, roughness: .8, transparent: true, alphaTest: .4 });
  }
  const logoTex = {};
  function logoMat(name = 'gym', onShirt = false, palette = 'kuning') {
    const key = name + (onShirt ? '+s' : '') + JSON.stringify(palette);
    if (!logoTex[key]) { logoTex[key] = new THREE.CanvasTexture(logoCanvas(1024, name, onShirt, palette)); logoTex[key].colorSpace = THREE.SRGBColorSpace; logoTex[key].anisotropy = 8; }
    return new THREE.MeshStandardMaterial({ map: logoTex[key], roughness: .8, transparent: true, alphaTest: .4 });
  }

  /** The Dizzo Guy. ~2.0 m tall, faces +z. parts: legL/R kneeL/R armL/R elbowL/R head eyes mouth browL/R torso cap */
  function dizzo({ shirt = YELLOW, shorts = SHORTS, skin = SKIN } = {}) {
    const g = new THREE.Group(), p = {};
    const seg = (rt, rb, len, c, s = 8) => { const m = cyl(rt, rb, len, c, 0, -len / 2, 0, s); return m; };
    // legs: hip pivot -> thigh (shorts over top) -> knee pivot -> shin -> shoe
    [['L', -.15], ['R', .15]].forEach(([s, x]) => {
      const hip = new THREE.Group(); hip.position.set(x, .9, 0);
      hip.add(seg(.135, .12, .3, shorts)); hip.add(cyl(.115, .1, .46, skin, 0, -.23, 0, 8));
      const knee = new THREE.Group(); knee.position.y = -.46;
      knee.add(cyl(.1, .075, .4, skin, 0, -.2, 0, 8));
      knee.add(box(.17, .1, .32, 0xf2f2f2, 0, -.43, .06)); knee.add(box(.18, .04, .33, INK, 0, -.47, .06));
      hip.add(knee); g.add(hip); p['leg' + s] = hip; p['knee' + s] = knee;
    });
    // pelvis + V-taper torso
    g.add(cyl(.27, .25, .22, shorts, 0, .95, 0, 10)).scale;
    const torso = new THREE.Group(); torso.position.y = 1.04; g.add(torso); p.torso = torso;
    const chest = cyl(.38, .26, .6, shirt, 0, .3, 0, 10); chest.scale.z = .62; torso.add(chest);
    const pecs = box(.5, .2, .1, shirt, 0, .44, .17); torso.add(pecs);
    torso.add(cyl(.27, .25, .12, YELLOW === shirt ? 0xe8bd10 : shirt, 0, .02, 0, 10)).scale.z = .7; // hem band
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(.09, .09), logoMat()); badge.position.set(-.14, .47, .222); torso.add(badge);
    // traps + neck
    const trap = cyl(.07, .2, .16, skin, 0, .64, -.01, 8); trap.scale.z = .7; torso.add(trap);
    torso.add(cyl(.11, .13, .16, skin, 0, .68, 0, 8));
    // arms: shoulder pivot -> deltoid ball + sleeve + upper arm -> elbow pivot -> forearm, wristband, fist
    [['L', -1], ['R', 1]].forEach(([s, m]) => {
      const sh = new THREE.Group(); sh.position.set(.4 * m, .58, 0);
      sh.add(ball(.13, shirt, 0, -.02, 0, 1));
      sh.add(cyl(.125, .115, .2, shirt, 0, -.09, 0, 8));
      sh.add(cyl(.105, .085, .36, skin, 0, -.2, 0, 8));
      const bicep = ball(.085, skin, 0, -.2, .04, 1); bicep.scale.set(1, 1.4, 1); sh.add(bicep);
      const el = new THREE.Group(); el.position.y = -.38;
      el.add(cyl(.085, .065, .34, skin, 0, -.17, 0, 8));
      el.add(cyl(.072, .072, .07, INK, 0, -.3, 0, 8));
      el.add(ball(.08, skin, 0, -.38, 0, 1));
      sh.add(el); torso.add(sh); p['arm' + s] = sh; p['elbow' + s] = el; p['hand' + s] = el;
    });
    // head (bald) + cap with logo
    const head = new THREE.Group(); head.position.y = .68; torso.add(head); p.head = head;
    const skull = mesh(new THREE.SphereGeometry(.22, 20, 14), mat(skin, { flatShading: false }), 0, .24, 0); skull.scale.set(1.02, 1.12, 1.04); head.add(skull);
        [-1, 1].forEach(m => { const e = ball(.05, skin, .215 * m, .23, 0, 1); e.scale.set(.6, 1, 1); head.add(e); });
    const ink = new THREE.MeshBasicMaterial({ color: 0x14110f });
    p.eyes = [-.075, .075].map(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.024, 8, 6), ink); e.position.set(x, .25, .21); head.add(e); return e; });
    p.browL = new THREE.Mesh(new THREE.BoxGeometry(.09, .022, .02), ink); p.browL.position.set(-.075, .3, .205); head.add(p.browL);
    p.browR = new THREE.Mesh(new THREE.BoxGeometry(.09, .022, .02), ink); p.browR.position.set(.075, .3, .205); head.add(p.browR);
    p.mouth = new THREE.Mesh(new THREE.BoxGeometry(.1, .02, .012), new THREE.MeshBasicMaterial({ color: 0x3a1410 })); p.mouth.position.set(0, .12, .215); head.add(p.mouth);
    const cap = new THREE.Group(); cap.position.set(0, .3, -.005); cap.rotation.x = -.12; head.add(cap); p.cap = cap;
    const dome = mesh(new THREE.SphereGeometry(.235, 18, 10, 0, Math.PI * 2, 0, Math.PI * .5), mat(INK, { flatShading: false, roughness: .7 })); dome.scale.set(1, .78, 1.05); cap.add(dome);
    const band = cyl(.237, .237, .035, 0x24242c, 0, .005, 0, 18); band.scale.z = 1.05; cap.add(band);
    const brim = mesh(new THREE.CylinderGeometry(.2, .2, .02, 18, 1, false, -Math.PI / 2, Math.PI), mat(0x202028, { roughness: .7 }), 0, -.005, .16); brim.scale.set(1.08, 1, 1.45); brim.rotation.x = .22; cap.add(brim);
    cap.add(ball(.022, 0x24242c, 0, .185, 0, 1));
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(.13, .13), logoMat()); lg.position.set(0, .1, .215); lg.rotation.x = -.42; cap.add(lg);
    g.parts = p; g.baseY = 0;
    p.armL.rotation.z = -.12; p.armR.rotation.z = .12;
    return g;
  }


  /** Smooth high-poly Dizzo Guy with a normal (non-muscular) build, for What If videos.
      Same joints and parts as dizzo(), so every K.D pose, lip-sync and prop works on it.
      opts: shirt, shorts, skin, pants (long trousers instead of shorts), shoes */
  function lerp01(a, b, k) { return a + (b - a) * k; }
  /** a soft tapered lock of hair along points (width w0 -> w1, thickness t), cross-section flattened against the skull. */
  function hairLock(pts, w0, w1, t, m, blunt = 0) {
    const c = new THREE.CatmullRomCurve3(pts), n = 40, r = 14, pos = [], idx = [], C = new THREE.Vector3(0, .24, 0);
    for (let i = 0; i <= n; i++) { const u = i / n, P = c.getPoint(u), T = c.getTangent(u), N = P.clone().sub(C).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, N);
      const tip = blunt ? 1 - blunt * Math.max(0, (u - .9) / .1) ** 2 * .5 : Math.min(1, (1 - u) * 6) ** .6, w = (w0 + (w1 - w0) * u) * tip * .5, th = t * .5 * Math.max(.25, tip);
      for (let j = 0; j < r; j++) { const a = j / r * Math.PI * 2, q = P.clone().addScaledVector(B, Math.cos(a) * w).addScaledVector(N, Math.sin(a) * th * (Math.sin(a) < 0 ? .4 : 1)); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { const a = i * r + j, b = i * r + (j + 1) % r, c2 = a + r, d = b + r; idx.push(a, c2, b, b, c2, d); }
    const uv = []; for (let i = 0; i <= n; i++) for (let j = 0; j < r; j++) uv.push(j / r * w0 * 4, i / n * 1.6);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; return mesh;
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  /** hair: fine strand streaks (colour + normal), anisotropic highlight along the strands, soft sheen. Strands run along v. */
  const _hairTex = {};
  function hairTextures() { if (_hairTex.map) return _hairTex; const W = 512, H = 512, R = (() => { let a = 99; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, W, H);
    const h = new Float32Array(W); for (let i = 0; i < W; i++) h[i] = .78 + R() * .3; for (let k = 0; k < 3; k++) for (let i = 0; i < W; i++) h[i] = (h[i] + h[(i + 1) % W] * .5 + h[(i + W - 1) % W] * .5) / 2;
    for (let i = 0; i < W; i++) { const v = Math.round(255 * Math.min(1, h[i] * (R() < .08 ? 1.18 : 1))); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, H); }
    for (let k = 0; k < 260; k++) { const x0 = R() * W, w = .6 + R() * 1.2; x.strokeStyle = R() < .5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.18)'; x.lineWidth = w; x.beginPath(); x.moveTo(x0, 0); x.bezierCurveTo(x0 + (R() - .5) * 10, H * .33, x0 + (R() - .5) * 10, H * .66, x0 + (R() - .5) * 6, H); x.stroke(); }
    const n = document.createElement('canvas'); n.width = W; n.height = 8; const nx = n.getContext('2d'); for (let i = 0; i < W; i++) { const d = (h[(i + 1) % W] - h[(i + W - 1) % W]) * 4; const r = Math.round(128 + Math.max(-1, Math.min(1, d)) * 110); nx.fillStyle = `rgb(${r},128,255)`; nx.fillRect(i, 0, 1, 8); }
    const t1 = new THREE.CanvasTexture(c), t2 = new THREE.CanvasTexture(n); t1.colorSpace = THREE.SRGBColorSpace; [t1, t2].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }); t1.repeat.set(3, 1); t2.repeat.set(3, 1);
    _hairTex.map = t1; _hairTex.normal = t2; return _hairTex; }
  function hairMat(color, o = {}) { const T = hairTextures(); return new THREE.MeshPhysicalMaterial(Object.assign({ color, map: T.map, normalMap: T.normal, normalScale: new THREE.Vector2(.55, .55), roughness: .42, metalness: 0,
    anisotropy: .75, anisotropyRotation: Math.PI / 2, sheen: .35, sheenRoughness: .4, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .35), clearcoat: .15, clearcoatRoughness: .4 }, o)); }
  /** tudung fabric: fine plain-weave normal map, soft sheen at grazing angles, matte core. */
  let _weave = null;
  function weaveTex() { if (_weave) return _weave; const W = 256, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d');
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const cell = ((i >> 2) + (j >> 2)) & 1, u = (i % 4) / 3 - .5, v = (j % 4) / 3 - .5; const nx = cell ? Math.cos(u * Math.PI) * u * .9 : 0, ny = cell ? 0 : Math.cos(v * Math.PI) * v * .9;
      x.fillStyle = `rgb(${Math.round(128 + nx * 120)},${Math.round(128 + ny * 120)},255)`; x.fillRect(i, j, 1, 1); }
    _weave = new THREE.CanvasTexture(c); _weave.wrapS = _weave.wrapT = THREE.RepeatWrapping; _weave.repeat.set(10, 10); _weave.anisotropy = 8; return _weave; }
  function fabricMat(color, o = {}) { return new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: .78, metalness: 0, normalMap: weaveTex(), normalScale: new THREE.Vector2(.35, .35),
    sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .5) }, o)); }
  K.hairMat = hairMat; K.fabricMat = fabricMat;
  function dizzoHD({ shirt, shorts = SHORTS, skin = SKIN, pants = false, shoes = 0xff7a1a, soles = 0x16161c, watch = 0x16161c, logo = 'orbitSpiralClean', palette = 'oren3', dizzoCap = true, badge = true, hair = 0x2a1d14, longHair = false, hijab = null, longSleeves = false } = {}) {
    if (shirt === undefined) shirt = (PALETTES[palette] && PALETTES[palette].shirt) || YELLOW;
    const g = new THREE.Group(), p = {};
    const sm = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .58, metalness: 0 }, o));
    const put = (geo, m, x = 0, y = 0, z = 0) => mesh(geo, m, x, y, z);
    const cap = (r, len, c, x, y, z) => put(new THREE.CapsuleGeometry(r, len, 12, 32), sm(c), x, y, z);  // vertical capsule centred at y
    const tube = (rt, rb, len, c, y, o) => put(new THREE.CylinderGeometry(rt, rb, len, 40, 1, !!o), sm(c, o ? { side: THREE.DoubleSide } : {}), 0, y, 0);
    const lathe = (pts, c, y = 0) => put(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 64), sm(c), 0, y, 0);
    const legC = pants ? (pants === true ? shorts : pants) : skin;

    // legs: hip pivot -> shorts leg + thigh -> knee pivot -> shin -> rounded sneaker
    [['L', -1], ['R', 1]].forEach(([s, m]) => {
      const hip = new THREE.Group(); hip.position.set(.125 * m, .9, 0);
      hip.add(cap(.083, .38, legC, 0, -.23, 0));
      hip.add(lathe([[0, -.3], [.112, -.3], [.118, -.2], [.122, -.05], [.12, .03], [0, .04]], shorts));
      const knee = new THREE.Group(); knee.position.y = -.46;
      knee.add(cap(.07, .30, legC, 0, -.18, 0));
      const shoe = put(new THREE.CapsuleGeometry(.075, .16, 10, 28), sm(shoes, { roughness: .45 }), 0, -.38, .055); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.05, 1, .72); knee.add(shoe);
      const sole = put(new THREE.CapsuleGeometry(.078, .17, 6, 28), sm(soles, { roughness: .8 }), 0, -.415, .055); sole.rotation.x = Math.PI / 2; sole.scale.set(1.08, 1, .3); knee.add(sole);
      const lace = put(new THREE.SphereGeometry(.04, 20, 12), sm(0x16161c), 0, -.335, .1); lace.scale.set(1, .35, 1.2); knee.add(lace);
      hip.add(knee); g.add(hip); p['leg' + s] = hip; p['knee' + s] = knee;
    });
    // pelvis (shorts) + relaxed torso, no taper/pecs
    const pelvis = lathe([[0, -.13], [.2, -.12], [.245, -.04], [.25, .06], [.24, .12], [0, .12]], shorts, .95); pelvis.scale.z = .68; g.add(pelvis);
    const torso = new THREE.Group(); torso.position.y = 1.04; g.add(torso); p.torso = torso;
    const body = lathe([[0, -.04], [.245, -.04], [.255, .06], [.262, .2], [.272, .36], [.27, .48], [.24, .57], [.16, .63], [.07, .655], [0, .66]], shirt); body.scale.z = .66; torso.add(body);
    const collar = put(new THREE.TorusGeometry(.075, .014, 10, 40), sm(new THREE.Color(shirt).multiplyScalar(.85).getHex()), 0, .645, .005); collar.rotation.x = Math.PI / 2; torso.add(collar);
    if (badge) { const bd = new THREE.Mesh(new THREE.PlaneGeometry(.12, .12), logoMat(logo, true, palette)); bd.position.set(-.115, .44, .183); bd.rotation.y = -.25; torso.add(bd); }
    torso.add(put(new THREE.CylinderGeometry(.062, .07, .14, 32), sm(skin), 0, .69, 0));
    // arms: shoulder pivot -> sleeve -> upper arm -> elbow pivot -> forearm -> hand with thumb
    [['L', -1], ['R', 1]].forEach(([s, m]) => {
      const sh = new THREE.Group(); sh.position.set(.275 * m, .55, 0);
      sh.add(put(new THREE.SphereGeometry(.094, 32, 20), sm(shirt), 0, -.01, 0));
      sh.add(put(new THREE.CylinderGeometry(.087, .079, .17, 40), sm(shirt), 0, -.085, 0));
      sh.add(cap(longSleeves ? .066 : .058, .26, longSleeves ? shirt : skin, 0, -.2, 0));
      const el = new THREE.Group(); el.position.y = -.38;
      el.add(cap(longSleeves ? .06 : .052, .24, longSleeves ? shirt : skin, 0, -.15, 0));
      if (longSleeves) { const cuff = put(new THREE.TorusGeometry(.056, .012, 10, 32), sm(new THREE.Color(shirt).multiplyScalar(.82).getHex()), 0, -.285, 0); cuff.rotation.x = Math.PI / 2; el.add(cuff); }
      const hand = new THREE.Group(); hand.position.y = -.34; el.add(hand);
      hand.add(put(new THREE.SphereGeometry(.064, 40, 28), sm(skin), 0, 0, 0));   // simple round hand, no fingers
      if (watch && s === 'L') {   // black watch on the left wrist, face on the outside of the wrist
        const wt = new THREE.Group(); wt.position.y = -.27; el.add(wt);
        wt.add(put(new THREE.CylinderGeometry(.058, .058, .03, 40), sm(watch, { roughness: .5 })));
        const face = put(new THREE.CylinderGeometry(.036, .036, .018, 40), sm(0x2a2a32, { roughness: .3, metalness: .6 }), -.06, 0, 0); face.rotation.z = Math.PI / 2; wt.add(face);
        const glass = put(new THREE.CylinderGeometry(.029, .029, .004, 40), new THREE.MeshStandardMaterial({ color: 0x07070a, roughness: .08, metalness: .2 }), -.07, 0, 0); glass.rotation.z = Math.PI / 2; wt.add(glass);
        wt.add(put(new THREE.SphereGeometry(.006, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff7a1a }), -.072, .012, 0));
        p.watch = wt;
      }
      sh.add(el); torso.add(sh); p['arm' + s] = sh; p['elbow' + s] = el; p['hand' + s] = el;
    });
    // head: bald, ears, nose, eye whites + pupils, rounded brows, ellipse mouth
    const head = new THREE.Group(); head.position.y = .68; torso.add(head); p.head = head;
    const skull = put(new THREE.SphereGeometry(.22, 64, 48), sm(skin, { roughness: .5 }), 0, .24, 0); skull.scale.set(1, 1.12, 1.03); head.add(skull);
    [-1, 1].forEach(m => { const e = put(new THREE.SphereGeometry(.05, 24, 16), sm(skin), .213 * m, .22, -.01); e.scale.set(.45, .85, .7); head.add(e); });
    const nose = put(new THREE.SphereGeometry(.026, 24, 16), sm(skin, { roughness: .5 }), 0, .17, .222); nose.scale.set(.95, .9, .8); head.add(nose);
    const white = sm(0xfbfaf6, { roughness: .25 }), pupil = new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: .15 });
    p.eyes = [-.078, .078].map(x => {
      const e = new THREE.Group(); e.position.set(x, .225, .192); head.add(e);
      const w = put(new THREE.SphereGeometry(.042, 32, 24), white); w.scale.set(1, 1.15, .7); e.add(w);
      const pu = put(new THREE.SphereGeometry(.022, 24, 16), pupil, 0, -.002, .027); pu.scale.z = .5; e.add(pu);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(.0065, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(.008, .009, .038); e.add(hl);
      return e;
    });
    const browM = sm(0x2a1d16, { roughness: .9 });
    const brow = x => { const b = put(new THREE.CapsuleGeometry(.011, .055, 6, 16), browM, x, .283, .214); b.rotation.z = Math.PI / 2; const w = new THREE.Group(); w.position.set(x, .283, .212); b.position.set(0, 0, 0); w.add(b); head.add(w); return w; };
    p.browL = brow(-.078); p.browR = brow(.078);
    const mg = new THREE.SphereGeometry(.042, 32, 16); mg.scale(1, .2, .35);
    p.mouth = put(mg, sm(0x5a1f18, { roughness: .4 }), 0, .105, .205); head.add(p.mouth);
    if (!dizzoCap) {   // extras: short hair, long hair or a tudung instead of the Dizzo cap
      if (hijab !== null) {   // tudung bawal: smooth shell framing the face, anak tudung band, labuh drape (longer in front), kerongsang
        const hm = fabricMat(hijab, { side: THREE.DoubleSide }), hc = new THREE.Color(hijab), inner = fabricMat(hc.clone().multiplyScalar(hc.getHSL({}).l > .7 ? .82 : 1.35).getHex(), { roughness: .7 });
        const shell = put(new THREE.SphereGeometry(.245, 64, 40, Math.PI / 2 + .95, Math.PI * 2 - 1.9, Math.PI * .2, Math.PI * .62), hm, 0, .24, -.01); shell.scale.set(1.03, 1.15, 1.07); head.add(shell);
        const crown = put(new THREE.SphereGeometry(.245, 64, 24, 0, Math.PI * 2, 0, Math.PI * .22), hm, 0, .24, -.01); crown.scale.copy(shell.scale); head.add(crown);
        // anak tudung: a thin band across the forehead, framing the face opening
        const band = put(new THREE.TorusGeometry(.2, .016, 12, 64, Math.PI * .62), inner, 0, .245, .03); band.rotation.z = Math.PI / 2 - Math.PI * .31; band.scale.set(1.02, 1.16, 1); band.rotation.x = -.18; head.add(band);
        // face rim: soft fold where the shell meets the face
        const rim = put(new THREE.TorusGeometry(.215, .022, 14, 80, Math.PI * 1.25), hm, 0, .2, .05); rim.rotation.z = -Math.PI * .125 - Math.PI / 2 + Math.PI; rim.scale.set(.98, 1.18, 1); rim.rotation.x = -.12; head.add(rim);
        // chin wrap + labuh drape over the shoulders and chest, a little longer in front
        const chin = put(new THREE.CylinderGeometry(.13, .19, .2, 48, 1, true), hm, 0, .03, -.005); chin.scale.z = .9; head.add(chin);
        const prof = [[.18, .1], [.235, .035], [.345, -.02], [.405, -.07], [.422, -.14], [.418, -.27], [.41, -.38]].map(([r, y]) => new THREE.Vector2(r, y));
        const dg = new THREE.LatheGeometry(prof, 72); const pa = dg.attributes.position;
        for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const f = clamp01((-.04 - y) / .34); const zs = lerp01(.82, .62, clamp01((-.02 - y) / .16)); const an = Math.atan2(z, x), fold = 1 + f * f * (.05 * Math.sin(an * 9 + 1.3) + .025 * Math.sin(an * 17 + .4)); pa.setX(i, x * fold); pa.setY(i, y - f * .07 * Math.max(0, z / .42) - f * .025 * Math.max(0, -z / .42) + f * f * .012 * Math.sin(an * 9 + 1.3)); pa.setZ(i, z * fold * zs + .012 * f); }
        dg.computeVertexNormals(); const drape = put(dg, hm, 0, 0, -.01); head.add(drape);
        const hem = put(new THREE.TorusGeometry(.42, .012, 8, 96), sm(hc.clone().multiplyScalar(.85).getHex(), { roughness: .8 }), 0, -.4, -.01); hem.rotation.x = Math.PI / 2; hem.scale.y = .74; hem.visible = false; head.add(hem);
        const pin = put(new THREE.SphereGeometry(.018, 20, 14), sm(0xe8c46a, { roughness: .25, metalness: .8 }), .085, .02, .16); head.add(pin);
      } else {
        const hc = hairMat(hair, longHair ? {} : { roughness: .6, anisotropy: .5, clearcoat: 0 });
        const top = put(new THREE.SphereGeometry(.232, 48, 32, 0, Math.PI * 2, 0, Math.PI * (longHair ? .34 : .42)), hc, 0, .25, -.012); top.scale.set(1.02, 1.12, 1.05); head.add(top);
        const back = put(new THREE.SphereGeometry(.226, 40, 28, Math.PI, Math.PI, 0, Math.PI * .7), hc, 0, .24, -.01); back.scale.set(1.03, 1.12, 1.06); head.add(back);
        if (longHair) {   // neat long free hair: high hairline, side-swept fringe, sides over the ears, long fall down the back
          const sg = new THREE.SphereGeometry(.236, 64, 40, Math.PI / 2 + .72, Math.PI * 2 - 1.44, Math.PI * .1, Math.PI * .64); { const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const y = sp.getY(i), k = clamp01((.02 - y) / .2); sp.setX(i, sp.getX(i) * (1 + .12 * k)); sp.setZ(i, sp.getZ(i) * (1 + .1 * k)); } sg.computeVertexNormals(); } const sides = put(sg, hc, 0, .245, -.012); sides.scale.set(1.05, 1.14, 1.07); head.add(sides);
          // side part: one soft swept fringe from the part across the forehead to the temple, plus two face-framing locks
          const SK = (x, y, z, o = .018) => { const v = new THREE.Vector3(x, y, z).normalize(); return new THREE.Vector3(v.x * (.22 + o), .24 + v.y * (.22 + o) * 1.12, v.z * (.22 + o) * 1.03); };
          head.add(hairLock([SK(.1, 1, .1, .02), SK(.04, .8, .5, .022), SK(-.16, .5, .8, .02), SK(-.42, .34, .8, .022), SK(-.66, .14, .62, .026)], .22, .08, .05, hc));
          head.add(hairLock([SK(.3, .95, .45, .014), SK(.3, .7, .7, .016), SK(.5, .4, .72, .02), SK(.66, .14, .62, .026)], .13, .05, .035, hc));
          // long fall down the back: one wide soft sheet from the crown, hugging the head then hanging over the upper back
          const SKb = (x, y, z, o) => { const v = new THREE.Vector3(x, y, z).normalize(); return new THREE.Vector3(v.x * (.22 + o), .24 + v.y * (.22 + o) * 1.12, v.z * (.22 + o) * 1.03); };
          head.add(hairLock([SKb(0, .7, -.7, .0), SKb(0, .1, -1, .025), SKb(0, -.45, -.9, .03), new THREE.Vector3(0, -.08, -.235), new THREE.Vector3(0, -.3, -.25), new THREE.Vector3(0, -.46, -.25)], .44, .36, .09, hc, .9));
        }
      }
      head.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
      g.parts = p; g.baseY = 0; g.hd = true; p.browY = .283; p.armL.rotation.z = -.12; p.armR.rotation.z = .12;
      return g;
    }
    // cap with the Dizzo logo
    const capG = new THREE.Group(); capG.position.set(0, .325, -.005); capG.rotation.x = -.12; head.add(capG); p.cap = capG;
    const dome = put(new THREE.SphereGeometry(.232, 64, 32, 0, Math.PI * 2, 0, Math.PI * .5), sm(INK, { roughness: .75 })); dome.scale.set(1, .8, 1.06); capG.add(dome);
    const band = put(new THREE.CylinderGeometry(.234, .236, .035, 64), sm(0x24242c, { roughness: .8 }), 0, .005, 0); band.scale.z = 1.06; capG.add(band);
    const brim = put(new THREE.CylinderGeometry(.2, .2, .02, 64, 1, false, -Math.PI / 2, Math.PI), sm(0x202028, { roughness: .75 }), 0, -.005, .16); brim.scale.set(1.08, 1, 1.5); brim.rotation.x = .32; capG.add(brim);
    capG.add(put(new THREE.SphereGeometry(.022, 20, 14), sm(0x24242c), 0, .187, 0));
    // logo as a curved patch that hugs the front of the dome (same sphere, a hair larger)
    const wide = !!WIDE[logo], lm = wide ? capLogoMat(logo, palette) : logoMat(logo, false, palette); lm.polygonOffset = true; lm.polygonOffsetFactor = -2;
    const [pl, tl] = wide ? [1.5, 1.5 / (WIDE[logo][2] / WIDE[logo][3]) * .86] : [.76, .82], t0 = wide ? 1.3 - tl : .58;
    const patch = new THREE.Mesh(new THREE.SphereGeometry(.2335, 48, 24, Math.PI / 2 - pl / 2, pl, t0, tl), lm); patch.scale.copy(dome.scale); capG.add(patch);
    // no self-shadow blotches on the face: the head parts don't receive shadows
    head.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    g.parts = p; g.baseY = 0; g.hd = true; p.browY = .283;
    p.armL.rotation.z = -.12; p.armR.rotation.z = .12;
    return g;
  }

  // ---------- poses (all pure functions of t / k) ----------
  const D = {};
  /** reset joints to the neutral stance */
  D.reset = (g) => {
    const p = g.parts;
    ['legL', 'legR', 'kneeL', 'kneeR', 'armL', 'armR', 'elbowL', 'elbowR', 'head', 'torso'].forEach(n => p[n].rotation.set(0, 0, 0));
    p.armL.rotation.z = -.12; p.armR.rotation.z = .12; p.torso.position.y = 1.04; p.browL.rotation.z = p.browR.rotation.z = 0;
    p.browL.position.y = p.browR.position.y = p.browY ?? .3; g.position.y = g.baseY;
  };
  /** breathing, gentle sway, blinking */
  D.idle = (g, t, look = .25) => {
    const p = g.parts;
    p.torso.position.y = 1.04 + Math.sin(t * 2.2) * .006;
    p.head.rotation.y += Math.sin(t * .8) * look; p.head.rotation.x += Math.sin(t * 1.3) * .03;
    p.armL.rotation.z += Math.sin(t * 2.2) * .02; p.armR.rotation.z -= Math.sin(t * 2.2) * .02;
    const b = (t + .4) % 3.3 < .13 ? .1 : 1; p.eyes.forEach(e => e.scale.y = b);
  };
  /** mouth from a loudness envelope (array at 30 fps, absolute video time T) or a fake talk pattern.
      env defaults to K.ENV (the project's envelope.json, loaded by render.js); pass false to force the fake pattern. */
  D.talk = (g, T, env) => {
    if (env === undefined) env = K.ENV;
    let o;
    if (env) o = env[clamp(Math.round(T * 30), 0, env.length - 1)] || 0;
    else o = Math.max(0, Math.sin(T * 17) * .5 + Math.sin(T * 7.3) * .45);
    g.parts.mouth.scale.y = 1 + o * 3.2; g.parts.mouth.scale.x = 1 - o * .25;
  };
  D.brows = (g, a) => { const p = g.parts; p.browL.rotation.z = -a * .35; p.browR.rotation.z = a * .35; p.browL.position.y = p.browR.position.y = (p.browY ?? .3) - Math.abs(a) * .01; };
  /** wave with right hand; a = 0..1 raise amount */
  D.wave = (g, t, a = 1) => {
    const p = g.parts; p.armR.rotation.z = lerp(.12, 2.5, a); p.elbowR.rotation.z = lerp(0, .5 + Math.sin(t * 9) * .45, a);
  };
  /** point toward screen-left (character's right hand) at height h (-1..1) */
  D.point = (g, a = 1, h = 0) => { const p = g.parts; p.armR.rotation.z = lerp(.12, 1.45 + h * .4, a); p.armR.rotation.y = lerp(0, -.3, a); };
  /** double-biceps flex */
  D.flex = (g, a = 1) => {
    const p = g.parts; p.armL.rotation.z = lerp(-.12, -1.5, a); p.armR.rotation.z = lerp(.12, 1.5, a);
    p.elbowL.rotation.z = lerp(0, -1.9, a); p.elbowR.rotation.z = lerp(0, 1.9, a); D.brows(g, a * .8);
  };
  /** bicep curl; c = 0 (arm down) .. 1 (top). side 'R' | 'L' | 'both' */
  D.curl = (g, c, side = 'both') => {
    const p = g.parts;
    ['L', 'R'].forEach(s => { if (side !== 'both' && side !== s) return; p['arm' + s].rotation.x = -.15 * c; p['elbow' + s].rotation.x = -2.3 * c; p['arm' + s].rotation.z = s === 'L' ? -.08 : .08; });
  };
  /** bodyweight/barbell squat; d = 0 standing .. 1 deep */
  D.squat = (g, d, armsForward = true) => {
    const p = g.parts, hip = 1.55 * d, knee = 2.0 * d;
    p.legL.rotation.x = p.legR.rotation.x = -hip; p.kneeL.rotation.x = p.kneeR.rotation.x = knee;
    p.torso.rotation.x = .55 * d;
    const drop = .9 - (.46 * Math.cos(hip) + .44 * Math.cos(hip - knee));
    g.position.y = g.baseY - drop;
    if (armsForward) { p.armL.rotation.x = p.armR.rotation.x = -1.5 * d - .1 * d; }
  };
  /** cyclic rep value 0..1..0 with a pause at the bottom: period seconds */
  D.rep = (t, period = 1.6, start = 0) => { if (t < start) return 0; const x = ((t - start) % period) / period; return x < .45 ? smooth(x / .45) : x < .55 ? 1 : 1 - smooth((x - .55) / .45); };
  D.reps = (t, period = 1.6, start = 0) => t < start ? 0 : Math.floor((t - start) / period + .5);

  // ---------- gym props + set ----------
  function dumbbell(len = .32, plate = INK) {
    const g = new THREE.Group(); g.add(cyl(.022, .022, len, 0x9a9aa2, 0, 0, 0, 8));
    [-1, 1].forEach(m => { const h = cyl(.07, .07, .09, plate, 0, m * len * .42, 0, 6); g.add(h); });
    g.rotation.z = Math.PI / 2; const w = new THREE.Group(); w.add(g); return w;
  }
  function barbell(len = 2.2) {
    const g = new THREE.Group(); g.add(cyl(.02, .02, len, 0xb5b5bd, 0, 0, 0, 8));
    [-1, 1].forEach(m => { g.add(cyl(.22, .22, .06, INK, 0, m * (len / 2 - .28), 0, 14)); g.add(cyl(.17, .17, .05, ORANGE, 0, m * (len / 2 - .36), 0, 14)); g.add(cyl(.04, .04, .05, 0x777, 0, m * (len / 2 - .42), 0, 8)); });
    g.rotation.z = Math.PI / 2; const w = new THREE.Group(); w.add(g); return w;
  }
  function bench() {
    const g = new THREE.Group();
    g.add(box(.36, .1, 1.3, INK, 0, .45, 0)); g.add(box(.34, .02, 1.28, 0x2c2c34, 0, .51, 0));
    [-.5, .5].forEach(z => { g.add(box(.08, .42, .08, 0x55555e, 0, .2, z)); g.add(box(.42, .05, .08, 0x55555e, 0, .02, z)); });
    return g;
  }
  function rack() {
    const g = new THREE.Group();
    g.add(box(2.4, .08, .5, 0x3a3a42, 0, .55, 0)); g.add(box(2.4, .08, .5, 0x3a3a42, 0, .95, 0));
    [-1.15, 1.15].forEach(x => g.add(box(.08, 1.1, .5, 0x3a3a42, x, .5, 0)));
    for (let i = 0; i < 6; i++) { const d = dumbbell(.28, i % 2 ? INK : 0x33333b); d.position.set(-.95 + i * .38, 1.05, 0); d.rotation.y = Math.PI / 2; g.add(d); const e = dumbbell(.26); e.position.set(-.95 + i * .38, .65, 0); e.rotation.y = Math.PI / 2; g.add(e); }
    return g;
  }
  /** Warm Kaz-style gym room: rubber floor, painted walls, brand stripe, racks, a window. */
  function gym({ mood } = {}) {
    const sc = K.indoor({ wall: mood === 'night' ? 0x3a3f5a : 0xd8cdb8, floor: 0x3b3d44, window: true, mood });
    sc.add(box(30, .5, .22, YELLOW, 0, 1.3, -3.86));
    sc.add(box(.22, .5, 30, YELLOW, -5.86, 1.3, 0));
    for (let i = -6; i <= 6; i++) sc.add(box(.02, .005, 30, 0x34363c, i * 1.2, .003, 0));
    const r = rack(); r.position.set(-2.6, 0, -3.4); sc.add(r);
    const b = bench(); b.position.set(3.2, 0, -1.6); b.rotation.y = .4; sc.add(b);
    const s = K.sign('DIZZO GYM', 2.6, .5, { bg: '#16161c', color: '#ffd320' }); s.position.set(0, 3.1, -3.85); sc.add(s);
    const plt = cyl(.22, .22, .06, INK, 4.5, .22, -3.2, 14); plt.rotation.x = Math.PI / 2 - .2; sc.add(plt);
    const plt2 = cyl(.17, .17, .05, ORANGE, 4.1, .17, -3.25, 14); plt2.rotation.x = Math.PI / 2 - .15; sc.add(plt2);
    return sc;
  }

  Object.assign(K, { dizzo, dizzoHD, LOGOS, PALETTES, D, dumbbell, barbell, bench, rack, gym, logoCanvas, YELLOW, ORANGE });
})();
