/* Dizzo add-on for the 3D Kaz kit: the Dizzo Guy (bald, muscular, black cap with the Dizzo
   logo, yellow shirt, dark shorts) with elbows/knees for exercise poses, lip-sync, and a gym set.
   Loaded after kit.js. Everything is a pure function of time. */
(function () {
  const K = window.KAZ, THREE = K.THREE, { mat, mesh, box, cyl, ball, clamp, lerp, ramp, smooth } = K;
  const SKIN = 0xd59b72, YELLOW = 0xffd320, ORANGE = 0xff4f1f, INK = 0x16161c, SHORTS = 0x2a2b33;
  const PI = Math.PI;

  // Dizzo logo drawn on a canvas (sync, no image loading): yellow tile, barbell, "dizzo".
  function logoCanvas(size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), u = size / 1080;
    g.fillStyle = '#ffd320'; g.fillRect(0, 0, size, size);
    g.fillStyle = '#151520';
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x * u, y * u, w * u, h * u, r * u); g.fill(); };
    rr(135, 364, 810, 28, 8);                       // bar
    rr(202, 256, 54, 243, 14); rr(824, 256, 54, 243, 14);   // big plates
    rr(307, 337, 22, 82, 6); rr(750, 337, 22, 82, 6);       // collars
    g.fillStyle = '#ff4f1f'; rr(264, 289, 36, 177, 10); rr(780, 289, 36, 177, 10);
    g.fillStyle = '#151520'; g.font = `800 ${300 * u}px Inter, "Helvetica Neue", Arial, sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('dizzo', size / 2, 766 * u);
    return c;
  }
  let logoTex = null;
  function logoMat() {
    if (!logoTex) { logoTex = new THREE.CanvasTexture(logoCanvas(512)); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8; }
    return new THREE.MeshStandardMaterial({ map: logoTex, roughness: .8 });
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

  // ---------- poses (all pure functions of t / k) ----------
  const D = {};
  /** reset joints to the neutral stance */
  D.reset = (g) => {
    const p = g.parts;
    ['legL', 'legR', 'kneeL', 'kneeR', 'armL', 'armR', 'elbowL', 'elbowR', 'head', 'torso'].forEach(n => p[n].rotation.set(0, 0, 0));
    p.armL.rotation.z = -.12; p.armR.rotation.z = .12; p.torso.position.y = 1.04; p.browL.rotation.z = p.browR.rotation.z = 0;
    p.browL.position.y = p.browR.position.y = .3; g.position.y = g.baseY;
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
  D.brows = (g, a) => { const p = g.parts; p.browL.rotation.z = -a * .35; p.browR.rotation.z = a * .35; p.browL.position.y = p.browR.position.y = .3 - Math.abs(a) * .01; };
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


  // =====================================================================
  // HD Dizzo Guy: smooth, high-poly, textured. Same joint names and sizes as dizzo(),
  // so every D.* pose works on both. Use K.dizzo({ hd: true }).
  // =====================================================================
  const texCache = {};
  /** canvas texture: kind 'skin' | 'fabric' | 'knit' ; returns { map, bump } */
  function surface(kind, base) {
    const key = kind + base; if (texCache[key]) return texCache[key];
    const N = 512, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
    const cm = mk(), cb = mk(), m = cm.getContext('2d'), b = cb.getContext('2d'), r = K.rng(kind.length * 977 + base);
    const col = new THREE.Color(base), hex = '#' + col.getHexString();
    m.fillStyle = hex; m.fillRect(0, 0, N, N); b.fillStyle = '#808080'; b.fillRect(0, 0, N, N);
    if (kind === 'skin') {            // soft blotches + pores
      for (let i = 0; i < 900; i++) {
        const x = r() * N, y = r() * N, rad = 6 + r() * 26, a = r() * .05;
        m.fillStyle = r() < .5 ? `rgba(120,40,20,${a})` : `rgba(255,220,190,${a})`; m.beginPath(); m.arc(x, y, rad, 0, 7); m.fill();
      }
      for (let i = 0; i < 9000; i++) { const v = 100 + r() * 60 | 0; b.fillStyle = `rgb(${v},${v},${v})`; b.fillRect(r() * N, r() * N, 1.5, 1.5); }
    } else {                          // woven cotton (fabric) or ribbed knit
      const step = kind === 'knit' ? 10 : 4;
      for (let y = 0; y < N; y += step) { b.fillStyle = `rgba(0,0,0,${kind === 'knit' ? .35 : .18})`; b.fillRect(0, y, N, step / 2); }
      if (kind === 'fabric') for (let x = 0; x < N; x += step) { b.fillStyle = 'rgba(255,255,255,.12)'; b.fillRect(x, 0, step / 2, N); }
      for (let i = 0; i < 2500; i++) { const a = r() * .06; m.fillStyle = r() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; m.fillRect(r() * N, r() * N, 2 + r() * 6, 1 + r() * 2); }
    }
    const map = new THREE.CanvasTexture(cm), bump = new THREE.CanvasTexture(cb);
    map.colorSpace = THREE.SRGBColorSpace;
    [map, bump].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kind === 'skin' ? 1 : 3, kind === 'skin' ? 1 : 3); t.anisotropy = 8; });
    return (texCache[key] = { map, bump });
  }
  function hdMat(kind, color, o = {}) {
    if (kind === 'plain') return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .6, metalness: 0 }, o));
    const t = surface(kind, color);
    const base = { map: t.map, bumpMap: t.bump, bumpScale: kind === 'skin' ? .6 : 1.2, roughness: kind === 'skin' ? .55 : .92, metalness: 0 };
    if (kind === 'skin') return new THREE.MeshPhysicalMaterial(Object.assign(base, { sheen: .35, sheenColor: 0xffc9a8, sheenRoughness: .6, clearcoat: .08, clearcoatRoughness: .6 }, o));
    return new THREE.MeshStandardMaterial(Object.assign(base, o));
  }
  const sh = o => { o.castShadow = o.receiveShadow = true; return o; };
  /** lathe body part hanging down from y=0: pts = [[radius, y], ...] (y <= 0) */
  const lathe = (pts, m, seg = 40) => { const q = pts[0][1] > pts[pts.length - 1][1] ? pts.slice().reverse() : pts;   // bottom->top = outward normals
    return sh(new THREE.Mesh(new THREE.LatheGeometry(q.map(([r, y]) => new THREE.Vector2(r, y)), seg), m)); };
  const sph = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = sh(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
  const cap = (r, len, m, x = 0, y = 0, z = 0) => { const o = sh(new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 24), m)); o.position.set(x, y, z); return o; };
  const tube = (rt, rb, h, m, x = 0, y = 0, z = 0) => { const o = sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 40), m)); o.position.set(x, y, z); return o; };

  function dizzoHD({ shirt = YELLOW, shorts = SHORTS, skin = SKIN } = {}) {
    const g = new THREE.Group(), p = {};
    const S = hdMat('skin', skin), T = hdMat('fabric', shirt), B = hdMat('fabric', shorts), RIB = hdMat('knit', shirt === YELLOW ? 0xe8bd10 : shirt);
    const BAND = hdMat('knit', INK), SHOE = hdMat('plain', 0xf4f4f2, { roughness: .45 }), SOLE = hdMat('plain', INK, { roughness: .8 });
    // ---- legs: hip -> thigh (shorts) -> knee ball -> calf -> trainer
    [['L', -.15], ['R', .15]].forEach(([s, x]) => {
      const hip = new THREE.Group(); hip.position.set(x, .9, 0);
      hip.add(sph(.15, B, 0, 0, 0, 1, .8, 1));
      hip.add(lathe([[0, .02], [.15, 0], [.158, -.12], [.152, -.26], [.14, -.3], [0, -.3]], B));            // shorts leg
      const thigh = lathe([[0, -.18], [.13, -.2], [.128, -.3], [.112, -.4], [.095, -.47], [0, -.48]], S); thigh.scale.z = 1.05; hip.add(thigh);
      const quad = sph(.06, S, 0, -.33, .045, 1, 1.5, .55); hip.add(quad);                                      // teardrop quad
      const knee = new THREE.Group(); knee.position.y = -.46;
      knee.add(sph(.09, S));                                                                                  // knee joint
      knee.add(lathe([[0, 0], [.088, -.02], [.1, -.12], [.092, -.2], [.07, -.32], [.062, -.38], [0, -.39]], S));
      knee.add(sph(.055, S, 0, -.13, -.03, 1, 1.6, .7));                                                    // calf
      knee.add(tube(.07, .072, .06, BAND, 0, -.37, 0));                                                        // sock
      const shoe = cap(.075, .17, SHOE, 0, -.425, .06); shoe.rotation.x = PI / 2; shoe.scale.set(1.1, 1, .62); knee.add(shoe);
      const sole = cap(.079, .18, SOLE, 0, -.462, .06); sole.rotation.x = PI / 2; sole.scale.set(1.14, 1, .22); knee.add(sole);
      hip.add(knee); g.add(hip); p['leg' + s] = hip; p['knee' + s] = knee;
    });
    g.add(sph(.27, B, 0, .93, 0, 1, .42, .78));                                                                // pelvis
    // ---- torso: V-taper lathe, pecs, hem rib, logo
    const torso = new THREE.Group(); torso.position.y = 1.04; g.add(torso); p.torso = torso;
    const chest = lathe([[0, -.02], [.25, -.02], [.262, .1], [.31, .28], [.375, .46], [.38, .54], [.33, .62], [.18, .67], [0, .68]], T);
    chest.scale.z = .62; torso.add(chest);
    [-1, 1].forEach(m => torso.add(sph(.15, T, .105 * m, .45, .17, 1.12, .58, .36)));
    torso.add(tube(.262, .255, .07, RIB, 0, .02, 0)).scale.z = .66;
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(.09, .09), logoMat()); badge.position.set(-.13, .48, .246); badge.rotation.y = -.15; torso.add(badge);
    // traps + neck
    torso.add(sph(.16, S, 0, .6, -.03, 1.15, .34, .7));
    torso.add(tube(.105, .125, .18, S, 0, .7, 0));
    // ---- arms: shoulder -> sleeve -> upper arm + biceps -> elbow ball -> forearm -> band -> fist
    [['L', -1], ['R', 1]].forEach(([s, m]) => {
      const shd = new THREE.Group(); shd.position.set(.4 * m, .58, 0);
      shd.add(sph(.128, T, 0, -.03, 0, 1, .85, .92));                                                            // deltoid in sleeve
      shd.add(lathe([[0, -.02], [.128, -.04], [.13, -.14], [.122, -.21], [0, -.215]], T));                         // sleeve
      shd.add(lathe([[0, -.15], [.105, -.16], [.11, -.24], [.095, -.33], [.078, -.39], [0, -.4]], S));          // upper arm
      shd.add(sph(.068, S, 0, -.24, .04, 1, 1.5, .9));                                                       // biceps
      shd.add(sph(.062, S, 0, -.25, -.035, 1, 1.5, .8));                                                        // triceps
      const el = new THREE.Group(); el.position.y = -.38;
      el.add(sph(.078, S));                                                                                    // elbow joint
      el.add(lathe([[0, 0], [.08, -.02], [.092, -.09], [.075, -.2], [.06, -.29], [0, -.3]], S));
      el.add(tube(.068, .068, .07, BAND, 0, -.3, 0));
      el.add(sph(.075, S, 0, -.38, .005, .95, 1.1, 1));                                                       // fist
      const th = cap(.022, .05, S, .05 * -m, -.36, .055); th.rotation.z = .5 * m; el.add(th);                // thumb
      shd.add(el); torso.add(shd); p['arm' + s] = shd; p['elbow' + s] = el; p['hand' + s] = el;
    });
    // ---- head: smooth bald skull, ears, nose, ink eyes and brows, mouth, cap with logo
    const head = new THREE.Group(); head.position.y = .7; torso.add(head); p.head = head;
    head.add(sph(.22, S, 0, .24, 0, 1.02, 1.12, 1.04));
    head.add(sph(.1, S, 0, .12, .07, 1.3, .7, 1.2));                                                           // jaw
    [-1, 1].forEach(m => head.add(sph(.05, S, .218 * m, .23, -.005, .45, 1, .8)));                             // ears
    head.add(sph(.03, S, 0, .2, .225, .9, 1.25, 1));                                                           // nose
    const ink = new THREE.MeshStandardMaterial({ color: 0x14110f, roughness: .3 });
    p.eyes = [-.075, .075].map(x => { const e = sh(new THREE.Mesh(new THREE.SphereGeometry(.024, 20, 14), ink)); e.position.set(x, .255, .205); head.add(e); return e; });
    p.eyes.forEach(e => { const hl = new THREE.Mesh(new THREE.SphereGeometry(.007, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(.008, .008, .02); e.add(hl); });
    const brow = x => { const o = cap(.012, .07, ink, x, .305, .208); o.rotation.z = PI / 2; return o; };
    p.browL = brow(-.075); p.browR = brow(.075); head.add(p.browL, p.browR);
    p.mouth = new THREE.Group(); p.mouth.position.set(0, .125, .218); head.add(p.mouth);
    const lip = cap(.011, .075, new THREE.MeshStandardMaterial({ color: 0x3a1410, roughness: .5 })); lip.rotation.z = PI / 2; lip.scale.z = .6; p.mouth.add(lip);
    const capG = new THREE.Group(); capG.position.set(0, .3, -.005); capG.rotation.x = -.12; head.add(capG); p.cap = capG;
    const capM = hdMat('fabric', INK, { roughness: .8 });
    const dome = sh(new THREE.Mesh(new THREE.SphereGeometry(.235, 48, 24, 0, PI * 2, 0, PI * .5), capM)); dome.scale.set(1, .78, 1.05); capG.add(dome);
    capG.add(tube(.237, .237, .035, hdMat('knit', 0x24242c), 0, .005, 0)).scale.z = 1.05;
    const brim = sh(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .02, 40, 1, false, -PI / 2, PI), capM)); brim.position.set(0, -.005, .16); brim.scale.set(1.08, 1, 1.45); brim.rotation.x = .22; capG.add(brim);
    capG.add(sph(.022, capM, 0, .185, 0));
    const lg = new THREE.Mesh(new THREE.PlaneGeometry(.13, .13), logoMat()); lg.position.set(0, .1, .216); lg.rotation.x = -.42; capG.add(lg);
    g.parts = p; g.baseY = 0; g.hd = true;
    p.armL.rotation.z = -.12; p.armR.rotation.z = .12;
    return g;
  }

  // ---------- extra movement: knees + elbows ----------
  /** natural standing life: soft knees, weight shift, relaxed elbows (call after D.reset / before talk) */
  D.alive = (g, t, amt = 1) => {
    const p = g.parts, w = Math.sin(t * .9), b = Math.sin(t * 2.1);
    const kL = (.1 + .07 * Math.max(0, w)) * amt, kR = (.1 + .07 * Math.max(0, -w)) * amt;
    p.legL.rotation.x -= kL * .5; p.kneeL.rotation.x += kL; p.legR.rotation.x -= kR * .5; p.kneeR.rotation.x += kR;
    p.torso.rotation.z += w * .025 * amt; p.torso.position.y = 1.04 + b * .006 - .012 * amt;
    p.elbowL.rotation.x -= (.22 + .05 * b) * amt; p.elbowR.rotation.x -= (.22 - .05 * b) * amt;
    g.position.y = g.baseY - .01 * amt;
  };
  /** talking hand gestures driven by the voice envelope (K.ENV) around absolute time T */
  D.gesture = (g, T, amt = 1, env) => {
    if (env === undefined) env = K.ENV;
    let e = 0;
    if (env) { const i = Math.round(T * 30); for (let j = -6; j <= 6; j++) e += env[clamp(i + j, 0, env.length - 1)] || 0; e /= 13; }
    else e = .5 + .3 * Math.sin(T * 2.3);
    const p = g.parts, a = Math.sin(T * 1.7), c = Math.sin(T * 2.6 + 1.3);
    p.armR.rotation.x -= (.35 + .25 * e + .12 * a) * amt; p.elbowR.rotation.x -= (.7 + .8 * e + .25 * c) * amt; p.armR.rotation.z += .12 * amt;
    p.armL.rotation.x -= (.25 + .2 * e - .1 * a) * amt; p.elbowL.rotation.x -= (.55 + .6 * e - .2 * c) * amt; p.armL.rotation.z -= .1 * amt;
    p.head.rotation.x += (e - .5) * .08 * amt; p.head.rotation.z += a * .03 * amt;
  };
  /** walk cycle with knee and elbow bend; phase = t * speed (about 6 for a stroll) */
  D.walk = (g, phase, amp = 1) => {
    const p = g.parts, s = Math.sin(phase), c = Math.cos(phase);
    p.legL.rotation.x = -.45 * s * amp; p.legR.rotation.x = .45 * s * amp;
    p.kneeL.rotation.x = Math.max(0, c) * .9 * amp + .08; p.kneeR.rotation.x = Math.max(0, -c) * .9 * amp + .08;
    p.armL.rotation.x = .4 * s * amp; p.armR.rotation.x = -.4 * s * amp;
    p.elbowL.rotation.x = -(.35 + .25 * Math.max(0, -s)) * amp; p.elbowR.rotation.x = -(.35 + .25 * Math.max(0, s)) * amp;
    p.torso.rotation.y = .08 * s * amp; p.torso.position.y = 1.04 + Math.abs(c) * .03 * amp;
    g.position.y = g.baseY + Math.abs(c) * .03 * amp - .02;
  };

  Object.assign(K, { dizzo: (o = {}) => o.hd ? dizzoHD(o) : dizzo(o), dizzoHD, D, dumbbell, barbell, bench, rack, gym, logoCanvas, YELLOW, ORANGE });
})();
