/* world.js — ep12+ kit: realistic camera rig, reference-accurate Petronas Twin Towers, textured Earth (Natural Earth data) with a layered
   cutaway, borehole tunnel, KL dig site + excavator, Kola borehole cap, granulated Sun, Amazon (Morona-Santiago) rainforest set. */
(() => {
  const K = window.KAZ, THREE = K.THREE, { mesh, mat, box, cyl, rng, clamp, smooth, lerp } = K;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ctex = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const hash = (i, j, s = 0) => { let h = (i * 374761393 + j * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const vnoise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, s = 0, o = 5) => { let t = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { t += a * vnoise(x * f, y * f, s + k * 17); a *= .5; f *= 2.02; } return t; };
  /** tileable fbm (period p in noise cells) */
  const tfbm = (x, y, p, s = 0, o = 5) => { let t = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { const P = p * f, xx = x * f, yy = y * f, i = Math.floor(xx), j = Math.floor(yy), fx = xx - i, fy = yy - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const m = q => ((q % P) + P) % P; const H = (a2, b2) => hash(m(a2), m(b2), s + k * 17); const A = H(i, j), B = H(i + 1, j), C = H(i, j + 1), D = H(i + 1, j + 1); t += a * (A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v); a *= .5; f *= 2; } return t; };
  const img = u => { const i = K.IMG && K.IMG[u]; if (!i) return null; const t = new THREE.Texture(i); t.needsUpdate = true; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  K.img = img; K.fbm = fbm; K.tfbm = tfbm;

  // =====================================================================================================================
  // Camera rig: handheld breathing, eased moves, orbit, crane, follow, impact shake, focus pull. All deterministic in t.
  // =====================================================================================================================
  const ease = { inOut: x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out: x => 1 - Math.pow(1 - clamp(x), 3), in: x => Math.pow(clamp(x), 3), smooth };
  const n1 = (t, s) => (vnoise(t, s * 7.3) - .5) * 2;
  const rig = {
    ease,
    /** subtle handheld: low-frequency drift + breathing; amp ~ .01 (tripod-ish) .. .05 (shoulder) .. .12 (run) */
    handheld(cam, t, amp = .02, seed = 1) { const f = .6; const dx = n1(t * f, seed) + .35 * n1(t * f * 2.7, seed + 3), dy = n1(t * f, seed + 1) + .35 * n1(t * f * 2.9, seed + 4) + .3 * Math.sin(t * 1.6);
      cam.position.x += dx * amp; cam.position.y += dy * amp * .7; cam.rotateX(n1(t * f * 1.3, seed + 5) * amp * .12); cam.rotateY(n1(t * f * 1.1, seed + 6) * amp * .12); cam.rotateZ(n1(t * f * .8, seed + 2) * amp * .22); },
    /** decaying impact shake starting at t0 */
    impact(cam, t, t0, amp = .12, decay = 5) { if (t < t0) return; const e = Math.exp(-(t - t0) * decay) * amp; cam.position.x += n1(t * 40, 11) * e; cam.position.y += n1(t * 43, 12) * e; cam.rotateZ(n1(t * 37, 13) * e * .5); },
    /** eased move from a to b looking at la -> lb (arrays), k 0..1 */
    move(cam, k, a, b, la, lb = la, e = ease.inOut) { const q = e(k); cam.position.set(lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)); const L = [lerp(la[0], lb[0], q), lerp(la[1], lb[1], q), lerp(la[2], lb[2], q)]; cam.lookAt(...L); cam.userData.focus = cam.position.distanceTo(V(...L)); return L; },
    /** orbit around c (array) from angle a0 to a1 (radians, 0 = +z), radius r0->r1, height h0->h1 */
    orbit(cam, k, c, a0, a1, r0, r1 = r0, h0 = 1.6, h1 = h0, look = c, e = ease.inOut) { const q = e(k), a = lerp(a0, a1, q), r = lerp(r0, r1, q); cam.position.set(c[0] + Math.sin(a) * r, lerp(h0, h1, q), c[2] + Math.cos(a) * r); cam.lookAt(...look); cam.userData.focus = cam.position.distanceTo(V(...look)); },
    /** follow a world point with an offset, critically damped (deterministic via sub-steps from t=0) */
    follow(cam, target, offset, look = target) { cam.position.set(target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]); cam.lookAt(...look); cam.userData.focus = cam.position.distanceTo(V(...look)); },
    /** rack focus between two distances */
    focus(cam, k, d0, d1) { cam.userData.focus = lerp(d0, d1, smooth(k)); },
    /** whip pan offset: fast yaw sweep peaking at t0 */
    whip(cam, t, t0, amp = .6, w = .12) { const x = (t - t0) / w; cam.rotateY(amp * Math.exp(-x * x) * Math.sign(x || 1) * Math.min(1, Math.abs(x))); },
  };
  K.rig = rig;

  // =====================================================================================================================
  // Petronas Twin Towers (reference-accurate, HD). 1 unit = 7.5 m at s = 1, total height 452 m = 60.3 units.
  // Plan: two squares rotated 45 deg (eight-pointed star, Rub el Hizb) with circular lobes filling the re-entrant corners.
  // Shaft to level ~60, then setbacks (tiers end in stainless rings), drum crown, 73.5 m pinnacle with ring ball (14 rings) + mast ball + spire.
  // Two-storey skybridge at levels 41-42 (170 m), 58.4 m long, carried by a two-hinged arch springing from level 29 at ~63 deg.
  // Each tower has a 44-storey circular bustle. Facade: stainless spandrels with sun visors + ribbon glazing (83,500 m2 of steel).
  // =====================================================================================================================
  function starOutline(a, lobe = .27, arcN = 10) {   // a = half-side of each square; returns [[x,z,smoothFlag], ...] counter-clockwise
    const pts = [], Rp = a * Math.SQRT2, Ri = a / Math.cos(Math.PI / 8);
    for (let k = 0; k < 8; k++) { const t0 = k * Math.PI / 4, P = [Math.cos(t0) * Rp, Math.sin(t0) * Rp], tn = (k + 1) * Math.PI / 4, Pn = [Math.cos(tn) * Rp, Math.sin(tn) * Rp];
      const tc = t0 + Math.PI / 8, C = [Math.cos(tc) * Ri, Math.sin(tc) * Ri], rho = a * lobe;
      const u1 = [P[0] - C[0], P[1] - C[1]], l1 = Math.hypot(...u1), u2 = [Pn[0] - C[0], Pn[1] - C[1]], l2 = Math.hypot(...u2);
      const A1 = Math.atan2(u1[1], u1[0]); let A2 = Math.atan2(u2[1], u2[0]); while (A2 > A1) A2 -= Math.PI * 2;   // sweep clockwise through the outward direction
      pts.push([P[0], P[1], 0]);
      for (let j = 0; j <= arcN; j++) { const A = lerp(A1, A2, j / arcN); pts.push([C[0] + Math.cos(A) * rho, C[1] + Math.sin(A) * rho, j > 0 && j < arcN ? 1 : 0]); } }
    // the sweep from P toward the lobe goes the long way if winding is wrong; ensure counter-clockwise overall
    let area = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; } if (area < 0) pts.reverse();
    return pts;
  }
  /** vertical prism from an outline with UVs in (modules along the perimeter, floors up); sharp normals at points, smooth on arcs */
  function prism(outline, y0, y1, module = .2, floorH = .533) {
    const n = outline.length, pos = [], nor = [], uv = [], idx = []; let per = 0; const cum = [0];
    for (let i = 0; i < n; i++) { const p = outline[i], q = outline[(i + 1) % n]; per += Math.hypot(q[0] - p[0], q[1] - p[1]); cum.push(per); }
    for (let i = 0; i < n; i++) { const p = outline[i], q = outline[(i + 1) % n]; const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez) || 1; const fn = [ez / l, -ex / l];
      const vn = (k) => { const o = outline[k]; if (!o[2]) return fn; const pr = outline[(k - 1 + n) % n], nx = outline[(k + 1) % n]; const a = [o[1] - pr[1], -(o[0] - pr[0])], b = [nx[1] - o[1], -(nx[0] - o[0])]; const s = [a[0] + b[0], a[1] + b[1]], L = Math.hypot(...s) || 1; return [s[0] / L, s[1] / L]; };
      const na = vn(i), nb = vn((i + 1) % n), b0 = pos.length / 3, ua = cum[i] / module, ub = cum[i + 1] / module;
      [[p, na, ua], [q, nb, ub]].forEach(([P, N, U]) => { pos.push(P[0], y0, P[1], P[0], y1, P[1]); nor.push(N[0], 0, N[1], N[0], 0, N[1]); uv.push(U, y0 / floorH, U, y1 / floorH); });
      idx.push(b0, b0 + 2, b0 + 1, b0 + 1, b0 + 2, b0 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    // make outward: if the first face normal points inward, flip winding
    return g;
  }
  function capGeo(outline, y, up = true) { const sh = new THREE.Shape(outline.map(p => new THREE.Vector2(p[0], -p[1]))); const g = new THREE.ShapeGeometry(sh, 2); g.rotateX(-Math.PI / 2); if (!up) g.rotateX(Math.PI); g.translate(0, y, 0); return g; }
  let _facade = null;
  function facadeMaps() { if (_facade) return _facade; const MW = 16, MH = 8, PX = 48, W = MW * PX, H = MH * PX, R = rng(7);   // 16 modules x 8 floors
    const lit = []; for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) lit.push(R());
    const draw = (x, kind) => { for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const X = i * PX, Y = j * PX;
        if (kind === 'map') { // spandrel (stainless, brushed), visor shadow line, ribbon glass (blue-green), mullions
          const g = x.createLinearGradient(0, Y, 0, Y + PX); g.addColorStop(0, '#f2f4f6'); g.addColorStop(.38, '#d6dce1'); g.addColorStop(.39, '#6d7a82'); g.addColorStop(.43, '#a9bcc6'); g.addColorStop(.86, '#8ea6b3'); g.addColorStop(.88, '#c4ccd2'); g.addColorStop(1, '#eef1f3');
          x.fillStyle = g; x.fillRect(X, Y, PX, PX); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(X, Y + PX * .35, PX, 2); x.fillStyle = '#8a959c'; x.fillRect(X + PX - 3, Y + PX * .39, 3, PX * .49); x.fillStyle = '#f0f3f5'; x.fillRect(X + PX / 2 - 1, Y + PX * .39, 2, PX * .49);
          for (let q = 0; q < 6; q++) { x.fillStyle = `rgba(${q % 2 ? 255 : 120},${q % 2 ? 255 : 130},${q % 2 ? 255 : 140},.06)`; x.fillRect(X, Y + R() * PX * .36, PX, 1); } }
        if (kind === 'rough') { x.fillStyle = '#6a6a6a'; x.fillRect(X, Y, PX, PX * .39); x.fillStyle = '#161616'; x.fillRect(X, Y + PX * .39, PX, PX * .49); x.fillStyle = '#5a5a5a'; x.fillRect(X, Y + PX * .88, PX, PX * .12); }
        if (kind === 'emit') { x.fillStyle = '#000'; x.fillRect(X, Y, PX, PX); const l = lit[j * MW + i]; if (l < .62) { x.fillStyle = l < .1 ? '#cfe4ff' : l < .5 ? '#ffe2b0' : '#ffd18a'; x.globalAlpha = .55 + l * .7; x.fillRect(X + 2, Y + PX * .41, PX - 5, PX * .45); x.globalAlpha = 1; } }
        if (kind === 'normal') { x.fillStyle = 'rgb(128,128,255)'; x.fillRect(X, Y, PX, PX); x.fillStyle = 'rgb(128,40,220)'; x.fillRect(X, Y + PX * .34, PX, 3); x.fillStyle = 'rgb(128,220,220)'; x.fillRect(X, Y + PX * .38, PX, 3); x.fillStyle = 'rgb(60,128,230)'; x.fillRect(X + PX - 4, Y + PX * .39, 2, PX * .49); x.fillStyle = 'rgb(200,128,230)'; x.fillRect(X + PX - 2, Y + PX * .39, 2, PX * .49); } } };
    const mk = (k, s) => { const t = ctex(W, H, x => draw(x, k), s); t.repeat.set(1 / MW, 1 / MH); return t; };
    _facade = { map: mk('map', true), rough: mk('rough', false), emit: mk('emit', true), normal: mk('normal', false) }; return _facade; }
  function petronasHD(s = 1, { lit = 0, crownGlow = 0, bustle = true } = {}) {
    const g = new THREE.Group(), F = facadeMaps();
    const fm = new THREE.MeshPhysicalMaterial({ map: F.map, roughnessMap: F.rough, roughness: .85, metalness: .55, normalMap: F.normal, normalScale: new THREE.Vector2(.6, .6), emissiveMap: F.emit, emissive: 0xffffff, emissiveIntensity: lit * 1.1, clearcoat: .6, clearcoatRoughness: .12, envMapIntensity: 1.35 });
    const steel = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e7, metalness: .92, roughness: .2, clearcoat: .4, emissive: 0xfff1d8, emissiveIntensity: crownGlow * .9 });
    const roofM = new THREE.MeshStandardMaterial({ color: 0x9aa3aa, metalness: .6, roughness: .5 });
    const FL = .533;   // one floor (4.0 m) in units
    const tiers = [[2.18, 0, 32.0], [1.95, 32.0, 38.4], [1.70, 38.4, 43.2], [1.44, 43.2, 46.4], [1.17, 46.4, 48.6], [.92, 48.6, 50.3]];   // [half-side a, y0, y1]
    const D = 6.82;   // half the centre-to-centre distance (~102 m between centres; 58.4 m bridge between faces)
    [-1, 1].forEach(m => { const t = new THREE.Group(); t.position.x = m * D; t.rotation.y = Math.PI / 8; g.add(t);   // a point faces the other tower's lobe like the real plan
      tiers.forEach(([a, y0, y1], i) => { const out = starOutline(a, .3); t.add(mesh(prism(out, y0, y1, .2, FL), fm));
        t.add(mesh(capGeo(out, y1 + .001), roofM));
        const ring = starOutline(a * 1.045, .3); const rg = mesh(prism(ring, y1 - .14, y1 + .1, .2, FL), steel); t.add(rg); t.add(mesh(capGeo(ring, y1 + .1), steel));
        if (i === 0) for (const yy of [8.0, 16.0, 24.0]) { const b = mesh(prism(starOutline(a * 1.012, .3), yy - .08, yy + .1, .2, FL), steel); t.add(b); }   // mechanical floor bands
      });
      // drum crown: stacked rings tapering into the pinnacle base
      let y = 50.4; for (let k = 0; k < 6; k++) { const r = .95 - k * .1; t.add(cyl(r, r + .04, .34, 0xdfe3e7, 0, y + .17, 0, 48, { metalness: .9, roughness: .22 })); t.add(cyl(r * .93, r * .93, .2, 0x6f8a96, 0, y + .44, 0, 48, { metalness: .6, roughness: .15 })); y += .54; }
      const cone = mesh(new THREE.CylinderGeometry(.18, .42, 1.6, 48), steel); cone.position.y = y + .8; t.add(cone); y += 1.6;
      // pinnacle (73.5 m = 9.8 units from the roof at 50.4): mast, ring ball a third of the way up (14 rings), mast ball, spire
      const pin = new THREE.Group(); pin.position.y = y; t.add(pin);
      pin.add(mesh(new THREE.CylinderGeometry(.06, .16, 6.2, 24), steel)); pin.children[0].position.y = 3.1;
      const rb = 1.2, rr = .42; for (let k = 0; k < 14; k++) { const yy = -rr + (k + .5) / 14 * rr * 2, rad = Math.sqrt(Math.max(0, rr * rr - yy * yy)); const tor = mesh(new THREE.TorusGeometry(Math.max(.05, rad), .022, 8, 40), steel); tor.rotation.x = Math.PI / 2; tor.position.y = rb + yy; pin.add(tor); }
      const mb = mesh(new THREE.SphereGeometry(.2, 32, 20), steel); mb.position.y = 4.0; pin.add(mb);
      [.9, 2.6, 4.9].forEach(yy => { const c = mesh(new THREE.TorusGeometry(.1 - yy * .008, .015, 6, 24), steel); c.rotation.x = Math.PI / 2; c.position.y = yy; pin.add(c); });
      const sp = mesh(new THREE.CylinderGeometry(.008, .05, 3.6, 12), steel); sp.position.y = 6.2 + 1.8; pin.add(sp);
      if (crownGlow) { const pl = new THREE.PointLight(0xfff0d8, 30 * crownGlow, 30, 1.6); pl.position.y = 47; t.add(pl); }
      // bustle: 44-storey round annex, diagonally behind and outward
      if (bustle) { const bg = new THREE.Group(); const ang = -Math.PI / 8 + (m > 0 ? -Math.PI / 4 : -3 * Math.PI / 4); bg.position.set(Math.cos(ang) * 2.75, 0, -Math.sin(ang) * 2.75); bg.rotation.y = -Math.PI / 8; t.add(bg);
        const circ = r => { const o = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; o.push([Math.cos(a) * r, Math.sin(a) * r, 1]); } return o; };
        [[1.32, 0, 21.0], [1.15, 21.0, 22.9], [.98, 22.9, 23.9]].forEach(([r, y0, y1]) => { const o = circ(r); bg.add(mesh(prism(o, y0, y1, .2, FL), fm)); bg.add(mesh(capGeo(o, y1 + .001), roofM)); const rgO = circ(r * 1.05); bg.add(mesh(prism(rgO, y1 - .12, y1 + .08, .2, FL), steel)); bg.add(mesh(capGeo(rgO, y1 + .08), steel)); }); }
      // ground lobby canopy
      const can = mesh(new THREE.CylinderGeometry(1.4, 1.4, .1, 40, 1, false, -Math.PI * .3, Math.PI * .6), steel); can.position.set(0, 1.9, 0); t.add(can);
    });
    // skybridge: two decks (levels 41-42) between the faces; arch legs from level 29 meeting under the middle
    const yb = 170 / 7.5, faceX = D - 2.18 * 1.05; const br = new THREE.Group(); g.add(br);
    const deckL = faceX * 2 + .6; br.add(box(deckL, 1.07, 1.2, 0x9fb2bc, 0, yb + .53, 0, { metalness: .7, roughness: .12 }));
    [yb, yb + .53, yb + 1.07].forEach(yy => br.add(box(deckL, .12, 1.32, 0xdfe3e7, 0, yy, 0, { metalness: .9, roughness: .2 })));
    for (let x = -faceX; x <= faceX; x += .55) br.add(box(.05, 1.07, 1.34, 0xd0d6da, x, yb + .53, 0, { metalness: .9, roughness: .25 }));
    const yLeg = 29 * FL + .9; [-1, 1].forEach(m => { const a = V(m * faceX, yLeg, 0), b = V(0, yb - .08, 0); [-.4, .4].forEach(z => { const l = mesh(new THREE.CylinderGeometry(.09, .12, a.distanceTo(b), 16), steel); const d = b.clone().sub(a); l.position.copy(a).addScaledVector(d, .5).add(V(0, 0, z)); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); br.add(l); }); });
    br.add(mesh(new THREE.SphereGeometry(.22, 24, 16), steel)); br.children[br.children.length - 1].position.set(0, yb - .1, 0);
    g.scale.setScalar(s); g.height = 60.3 * s; g.halfGap = D * s; return g;
  }
  K.petronasHD = petronasHD;

  // =====================================================================================================================
  // Earth: Natural Earth albedo (tools/make_earth.js), ocean gloss, clouds, atmosphere rim, Malaysia/Ecuador highlight; optional wedge cutaway
  // (interior layers to scale: crust, mantle to 2,890 km, liquid outer core to 5,150 km, solid inner core 1,221 km radius).
  // =====================================================================================================================
  K.PRELOAD_EARTH = ['/assets/earth/earth_day.jpg', '/assets/earth/earth_ocean.jpg', '/assets/earth/earth_hl.png'];
  const llVec = (lat, lon, r = 1) => { const phi = (lon + 180) / 360 * Math.PI * 2, th = (90 - lat) / 180 * Math.PI; return V(-Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r); };
  K.llVec = llVec; K.KL = [3.14, 101.69]; K.ECUADOR = [-3.14, -78.31];
  let _clouds = null;
  function cloudTex() { if (_clouds) return _clouds; _clouds = ctex(1024, 512, (x, W, H) => { const d = x.createImageData(W, H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const la = 90 - j / H * 180, band = .55 + .25 * Math.cos(la / 90 * Math.PI * 3) * (Math.abs(la) < 70 ? 1 : .4);
        let v = tfbm(i / W * 24, j / H * 12, 24, 3, 6) * .7 + tfbm(i / W * 6, j / H * 3, 6, 9, 3) * .45; v = clamp((v - (.66 - band * .16)) * 3.4); const k = (j * W + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = 255; d.data[k + 3] = v * 235; }
      x.putImageData(d, 0, 0); }); return _clouds; }
  let _layers = null;
  function layerTex() { if (_layers) return _layers; _layers = ctex(1024, 1024, (x, W) => { const c = W / 2, d = x.createImageData(W, W);
      for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const dx = (i - c) / c, dy = (j - c) / c, r = Math.hypot(dx, dy), k = (j * W + i) * 4; if (r > 1) { d.data[k + 3] = 0; continue; }
        const a = Math.atan2(dy, dx), n = fbm(Math.cos(a) * 3 + r * 6, Math.sin(a) * 3 + r * 6, 5, 4); let col;
        if (r < .192) col = [255, 250, 222].map((v, q) => v - r / .192 * [10, 30, 70][q]);                                   // inner core: white-hot solid iron
        else if (r < .546) { const u = (r - .192) / .354; col = [255, 210 - u * 70, 70 - u * 50]; col = col.map(v => v * (.88 + n * .25)); }   // liquid outer core: yellow -> orange
        else if (r < .985) { const u = (r - .546) / .439; col = [235 - u * 90, 90 - u * 40 + n * 30, 30 + u * 10]; col = col.map(v => v * (.8 + n * .35)); }   // mantle: convecting orange-red -> dark red
        else col = [120 + n * 40, 92 + n * 30, 70];                                                                       // crust
        if (Math.abs(r - .192) < .004 || Math.abs(r - .546) < .004 || Math.abs(r - .985) < .003) col = col.map(v => v * .7);
        d.data[k] = col[0]; d.data[k + 1] = col[1]; d.data[k + 2] = col[2]; d.data[k + 3] = 255; }
      x.putImageData(d, 0, 0); }); _layers.wrapS = _layers.wrapT = THREE.ClampToEdgeWrapping; return _layers; }
  function earth(r = 1, { klUp = false, cut = false, clouds = true, atmo = true, hl = 0 } = {}) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    if (cut) K.renderer.localClippingEnabled = true;
    const planes = cut ? [new THREE.Plane(V(-1, 0, 0), 0), new THREE.Plane(V(0, 0, -1), 0)] : null;   // remove the quarter x>0, z>0 (facing +x+z)
    const day = img('/assets/earth/earth_day.jpg'), ocean = img('/assets/earth/earth_ocean.jpg'), hlT = img('/assets/earth/earth_hl.png'); if (ocean) ocean.colorSpace = THREE.NoColorSpace;
    const em = new THREE.MeshPhysicalMaterial({ map: day, color: day ? 0xffffff : 0x2a6ab0, roughnessMap: ocean, roughness: 1, metalness: 0, clearcoat: .35, clearcoatRoughness: .3, emissiveMap: hlT, emissive: 0xffc24a, emissiveIntensity: hl,
      clippingPlanes: planes, clipIntersection: true, clipShadows: true, side: cut ? THREE.DoubleSide : THREE.FrontSide });
    const sph = mesh(new THREE.SphereGeometry(r, 160, 100), em); body.add(sph); g.surface = sph; g.mat = em;
    if (clouds) { const cm = new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false, roughness: 1, clippingPlanes: planes, clipIntersection: true }); const cs = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 128, 80), cm); body.add(cs); g.clouds = cs; }
    if (atmo) { const am = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(0x5aa8ff) }, p: { value: 3.2 } },
        vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
        fragmentShader: 'uniform vec3 c; uniform float p; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(1.0 - abs(dot(vN, vV)) , 0., 1.), .6); float i = pow(clamp(dot(-vN, vV) + .35, 0., 1.), p); gl_FragColor = vec4(c * i * 1.6, i); }' });
      const at = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 96, 64), am); g.add(at); g.atmo = at;
      const rim = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(0x7fc0ff) } },
        vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
        fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - clamp(dot(vN, vV), 0., 1.), 3.0); gl_FragColor = vec4(c * f * 1.2, f); }' });
      body.add(new THREE.Mesh(new THREE.SphereGeometry(r * 1.002, 96, 64), rim)); }
    if (cut) {   // interior: layer discs on both cut faces + glowing inner spheres
      const lm = new THREE.MeshStandardMaterial({ map: layerTex(), emissiveMap: layerTex(), emissive: 0xffffff, emissiveIntensity: .85, roughness: .8, side: THREE.DoubleSide });
      const f1 = new THREE.Mesh(new THREE.CircleGeometry(r * .999, 128, -Math.PI / 2, Math.PI), lm); f1.rotation.y = -Math.PI / 2; g.add(f1);   // plane x = 0, z >= 0
      const f2 = new THREE.Mesh(new THREE.CircleGeometry(r * .999, 128, -Math.PI / 2, Math.PI), lm); g.add(f2);                                  // plane z = 0, x >= 0
      g.faces = [f1, f2]; g.layerMat = lm;
    }
    if (klUp) body.quaternion.setFromUnitVectors(llVec(...K.KL).normalize(), V(0, 1, 0));
    g.body = body; g.r = r;
    g.pin = (lat, lon, color = 0xffd84a, s = .05) => { const p = new THREE.Group(); const v = llVec(lat, lon, r); p.position.copy(v); p.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize());
      p.add(mesh(new THREE.CylinderGeometry(s * .08, s * .02, s * 1.2, 12), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5 }), 0, s * .6, 0));
      p.add(mesh(new THREE.SphereGeometry(s * .28, 24, 16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 }), 0, s * 1.3, 0));
      const ringM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }); const rg = new THREE.Mesh(new THREE.RingGeometry(s * .4, s * .5, 48), ringM); rg.rotation.x = -Math.PI / 2; rg.position.y = .002; p.add(rg); p.ring = rg;
      body.add(p); return p; };
    g.update = t => { if (g.clouds) g.clouds.rotation.y = t * .012; if (cut && planes) { /* planes are in world space; keep the earth at the origin of its scene when cut */ } };
    return g;
  }
  K.earth = earth;

  /** glowing straight tunnel line between two points (world), with travelling pulse; .set(k) grows it */
  function beam(a, b, color = 0xffd84a, r = .01) { const d = b.clone().sub(a), L = d.length(); const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .95, toneMapped: false });
    const c = mesh(new THREE.CylinderGeometry(r, r, 1, 16), m); c.castShadow = false; const g = new THREE.Group(); g.add(c); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    g.set = k => { k = Math.max(.0001, k); c.scale.set(1, L * k, 1); c.position.copy(a).addScaledVector(d, k / 2); c.quaternion.copy(q); }; g.set(1); return g; }
  K.beam = beam;

  // =====================================================================================================================
  // Borehole tunnel (inside view): wall material per depth zone, scrolls with speed; markers; speed streaks.
  // Zones (refs: USGS / Wikipedia internal structure): soil (KL laterite + alluvium), granite (KL granite bedrock), mantle (hot peridotite,
  // glowing cracks), outer core (liquid iron, swirling, emissive), inner core (white-hot solid iron crystals).
  // =====================================================================================================================
  const ZONES = {
    soil: { c: ['#8a4a2a', '#a8623a', '#6a3a22', '#c08050', '#5a4030'], emit: 0, rough: .95 },
    rock: { c: ['#7a7672', '#8e8a84', '#5e5a56', '#a29c94', '#6a645e'], emit: 0, rough: .7 },
    mantle: { c: ['#4a1a10', '#6a2412', '#2a0e08', '#8a3416', '#3a120a'], emit: 1.4, ec: ['#ff5a10', '#ff8a20'], rough: .8 },
    outer: { c: ['#ff8a20', '#ffb030', '#e06010', '#ffd060', '#c04a08'], emit: .9, ec: ['#ffa030', '#ffe080'], rough: .3 },
    inner: { c: ['#fff4d0', '#ffe8a8', '#ffffff', '#ffd890', '#fff8e8'], emit: .8, ec: ['#fff0c0', '#ffffff'], rough: .25 } };
  const _zt = {};
  function zoneMaps(z) { if (_zt[z]) return _zt[z]; const Z = ZONES[z], W = 512, H = 1024;
    const draw = (x, emit) => { const d = x.createImageData(W, H), col = Z.c.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, u = i / W, v = j / H; let c;
        if (z === 'rock') { const w = tfbm(u * 5, v * 10, 5, 4, 5), g = tfbm(u * 48, v * 96, 48, 7, 3), bnd = .5 + .5 * Math.sin(v * 40 + tfbm(u * 3, v * 3, 3, 2, 3) * 8); const base = [118, 114, 108].map((q, n) => q * (.72 + w * .5 + g * .18) * (.94 + bnd * .08)); c = base; const sp = hash(i, j, 3); if (sp > .975) c = [226, 222, 214]; else if (sp < .03) c = [36, 34, 32]; else if (sp < .06) c = [150, 120, 100]; }
        else if (z === 'soil') { const strata = tfbm(u * 2, v * 22, 2, 4, 3) * 4 + v * 0, band = Math.floor(strata * 1.6 + tfbm(u * 6, v * 6, 6, 2, 2)) % col.length; const g = tfbm(u * 40, v * 80, 40, 7, 3); c = col[Math.abs(band)].map(q => q * (.75 + g * .5));
          if (z === 'rock') { const sp = hash(i, j, 3); if (sp > .985) c = [230, 228, 220]; else if (sp < .02) c = [40, 38, 36]; } }   // granite: feldspar / mica speckles
        else { const w = tfbm(u * 4 + tfbm(u * 3, v * 3, 3, 1, 3) * 1.5, v * 8, 4, 5, 5), cr = Math.abs(tfbm(u * 6, v * 12, 6, 9, 4) - .5);
          if (z === 'mantle') { const crack = clamp(1 - cr * 18); c = emit ? [255 * crack, 90 * crack, 16 * crack] : col[Math.floor(w * 4.99)].map(q => q * (.7 + w * .6)).map((q, n) => q + crack * [180, 70, 10][n]); }
          else if (z === 'outer') { const f = clamp(w * 1.4 - .1), dk = clamp(1 - cr * 9) ; c = (emit ? [255, 110 + 110 * f, 20 + 60 * f] : [230, 120 + 90 * f, 30 + 60 * f]).map(q => q * (.45 + .55 * f) * (1 - dk * .5)); }
          else { const cx = u * 30 + tfbm(u * 4, v * 4, 4, 3, 3) * 3, cy = v * 60, cell = Math.abs(Math.sin(cx) * Math.sin(cy * .7 + Math.floor(cx / 3.14))), edge = clamp(1 - cell * 6); c = (emit ? [255, 236, 190] : [255, 238, 200]).map((q, n) => q * (.7 + .3 * w) * (1 - edge * .35)); } }
        d.data[k] = c[0]; d.data[k + 1] = c[1]; d.data[k + 2] = c[2]; d.data[k + 3] = 255; }
      x.putImageData(d, 0, 0); };
    _zt[z] = { map: ctex(W, H, x => draw(x, false)), emit: Z.emit ? ctex(W, H, x => draw(x, true)) : null }; return _zt[z]; }
  /** tunnel tube around the y axis from y=+L/2 to -L/2, radius r. .zone(name) swaps the wall, .scroll(dist) moves the walls up, .heat(k) */
  function tunnel(r = 1.6, L = 60, zone = 'soil') { const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(r, r, L, 96, 60, true); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x); const n = 1 + (fbm(a * 3, y * .4, 8, 3) - .5) * .18; pa.setX(i, x * n); pa.setZ(i, z * n); } geo.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ side: THREE.BackSide, roughness: .9, emissive: 0xffffff, emissiveIntensity: 0 }); const w = new THREE.Mesh(geo, m); w.receiveShadow = true; g.add(w);
    const rep = [3, L / (r * 2 * Math.PI) * 3]; let cur = null;
    g.zone = z => { if (z === cur) return; cur = z; const Z = zoneMaps(z); m.map = Z.map; m.emissiveMap = Z.emit; m.emissiveIntensity = ZONES[z].emit; m.roughness = ZONES[z].rough; [Z.map, Z.emit].forEach(t => t && t.repeat.set(rep[0], rep[1] / 3)); m.needsUpdate = true; };
    g.scroll = d => { [m.map, m.emissiveMap].forEach(t => t && (t.offset.y = -d / L * rep[1] / 3)); };
    g.heat = k => { m.emissiveIntensity = (ZONES[cur].emit || 0) * k; };
    // speed streaks: thin bright lines near the wall, moving up
    const N = 160, sg = new THREE.InstancedMesh(new THREE.CylinderGeometry(.006, .006, 1, 4), new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: .55, toneMapped: false, depthWrite: false }), N); sg.frustumCulled = false; g.add(sg);
    const R = rng(4), st = Array.from({ length: N }, () => ({ a: R() * 6.283, rr: r * (.55 + R() * .4), y: R() * L - L / 2, l: .5 + R() * 2.5 })), M = new THREE.Matrix4();
    g.streaks = (t, speed, k = 1) => { st.forEach((q, i) => { const y = ((q.y + t * speed) % L + L) % L - L / 2; M.makeScale(1, q.l * Math.min(3, .2 + speed / 30) * k + .001, 1); M.setPosition(Math.cos(q.a) * q.rr, y, Math.sin(q.a) * q.rr); sg.setMatrixAt(i, M); }); sg.instanceMatrix.needsUpdate = true; sg.visible = k > .01; };
    g.zone(zone); g.wall = w; g.mat = m; return g; }
  K.tunnel = tunnel;
  /** glowing depth marker ring with a label (inside the tunnel) */
  function depthRing(r, text, color = '#ffd84a') { const g = new THREE.Group(); const tor = new THREE.Mesh(new THREE.TorusGeometry(r, .05, 12, 96), new THREE.MeshBasicMaterial({ color, toneMapped: false })); tor.rotation.x = Math.PI / 2; g.add(tor);
    const sgn = K.fitSign(text, r * 1.1, r * .3, { bg: '#16161c', color }); sgn.position.set(0, 0, -r * .92); g.add(sgn); g.sign = sgn; return g; }
  K.depthRing = depthRing;

  // =====================================================================================================================
  // KL dig site: shaft with concrete collar and strata walls, guard rails, green hoarding (private works), excavator, cones, water-filled barriers,
  // floodlight tower, site cabin, signboard. Origin = shaft centre at ground level. Shaft radius r.
  // =====================================================================================================================
  function excavator(color = 0xf2b51a) { const g = new THREE.Group(), y = color, dk = 0x2a2a2e, st = { metalness: .3, roughness: .5 };
    [-1, 1].forEach(m => { const tr = new THREE.Group(); tr.position.set(m * 1.05, .42, 0); g.add(tr); tr.add(box(.55, .62, 3.4, dk, 0, 0, 0, { roughness: .9 })); [-1.45, 1.45].forEach(z => { const w = cyl(.31, .31, .56, dk, 0, 0, z, 12, { roughness: .9 }); w.rotation.z = Math.PI / 2; tr.add(w); });
      for (let i = 0; i < 22; i++) tr.add(box(.58, .05, .1, 0x3a3a3e, 0, .32, -1.6 + i * .152, { roughness: .8 })); });
    g.add(box(1.5, .3, 1.5, dk, 0, .85, 0)); const up = new THREE.Group(); up.position.y = 1.0; g.add(up); g.upper = up;
    up.add(box(2.4, .9, 2.9, y, 0, .5, -.25, st), box(2.42, .08, 2.92, dk, 0, .96, -.25), box(2.3, .5, .9, 0x3a3a3e, 0, .3, -1.6, { roughness: .6 }));   // body, trim, counterweight
    const cab = new THREE.Group(); cab.position.set(-.62, .95, .55); up.add(cab); cab.add(box(1.0, 1.4, 1.2, y, 0, .7, 0, st)); cab.add(box(.92, .95, 1.22, 0x203040, 0, .85, .01, { metalness: .5, roughness: .1, transparent: true, opacity: .85 })); cab.add(box(1.04, .06, 1.24, dk, 0, 1.42, 0));
    up.add(cyl(.08, .08, .7, 0x2a2a2e, .8, 1.3, -1.2, 8)); // exhaust
    const boom = new THREE.Group(); boom.position.set(.35, .9, .9); up.add(boom); g.boom = boom; boom.add(box(.36, .5, 3.2, y, 0, 1.0, 1.45, st)); boom.children[0].rotation.x = -.62;
    const stick = new THREE.Group(); stick.position.set(0, 1.95, 2.75); boom.add(stick); g.stick = stick; stick.add(box(.3, .38, 2.4, y, 0, -.9, .5, st)); stick.children[0].rotation.x = -1.95;
    const bk = new THREE.Group(); bk.position.set(0, -1.9, 1.1); stick.add(bk); g.bucket = bk; bk.add(box(.9, .55, .6, 0x3a3a3e, 0, -.15, .2, { roughness: .6 })); for (let i = 0; i < 5; i++) bk.add(box(.08, .2, .12, 0x8a8a8e, -.36 + i * .18, -.48, .45, { metalness: .6 }));
    [-1, 1].forEach(m => { const h = cyl(.07, .07, 1.6, 0xd8dde2, m * .12, 1.2, .9, 8, { metalness: .8, roughness: .2 }); h.rotation.x = .9; boom.add(h); });
    const sgn = K.fitSign('JCB-ish 220', .8, .16, { bg: '#f2b51a', color: '#16161c' }); sgn.visible = false; up.add(sgn);
    g.pose = (b = 0, s = 0, k = 0, yaw = 0) => { boom.rotation.x = b; stick.rotation.x = s; bk.rotation.x = k; up.rotation.y = yaw; }; return g; }
  K.excavator = excavator;
  function cone(s = 1) { const g = new THREE.Group(); g.add(box(.36 * s, .03 * s, .36 * s, 0xe04a1a, 0, .015 * s, 0)); g.add(cyl(.02 * s, .14 * s, .62 * s, 0xff5a1a, 0, .34 * s, 0, 12, { roughness: .6 })); [.26, .44].forEach(y => g.add(cyl(.14 * s - y * .19 * s, .14 * s - y * .19 * s + .01, .07 * s, 0xf4f4f0, 0, y * s, 0, 12, { roughness: .3 }))); return g; }
  function jersey(color = 0xd8333a) { const g = new THREE.Group(); const sh = new THREE.Shape([[-.3, 0], [.3, 0], [.22, .25], [.12, .8], [-.12, .8], [-.22, .25]].map(([a, b]) => new THREE.Vector2(a, b))); const ge = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }); ge.translate(0, 0, -.6);
    g.add(mesh(ge, new THREE.MeshPhysicalMaterial({ color, roughness: .45, clearcoat: .3 }))); return g; }
  function hoarding(len, h = 2.4, color = 0x2f7a4a, text = '') { const g = new THREE.Group(); const t = ctex(1024, 256, (x, W, H) => { x.fillStyle = '#' + color.toString(16).padStart(6, '0'); x.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 32) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i, 0, 3, H); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i + 3, 0, 2, H); } x.fillStyle = '#f2f2ee'; x.fillRect(0, H - 22, W, 22); x.fillStyle = '#e0c020'; for (let i = 0; i < W; i += 40) { x.beginPath(); x.moveTo(i, H - 22); x.lineTo(i + 20, H - 22); x.lineTo(i + 8, H); x.lineTo(i - 12, H); x.fill(); } }); t.repeat.set(len / 8, 1);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(len, h), new THREE.MeshStandardMaterial({ map: t, metalness: .4, roughness: .55, side: THREE.DoubleSide })); p.position.y = h / 2; p.castShadow = true; p.receiveShadow = true; g.add(p);
    for (let x = -len / 2; x <= len / 2; x += 2) g.add(box(.08, h + .1, .08, 0x5a5a5e, x, (h + .1) / 2, -.06, { metalness: .5 })); return g; }
  function floodTower(on = 1) { const g = new THREE.Group(); g.add(box(1.2, .4, 1.8, 0xe8c020, 0, .35, 0), cyl(.06, .08, 6, 0xc8ccd0, 0, 3.4, 0, 8, { metalness: .6 })); for (let i = 0; i < 4; i++) { const l = box(.36, .3, .12, 0x2a2a2e, -.6 + i * .4, 6.4, .1); g.add(l); const f = box(.3, .24, .02, 0xfff4e0, -.6 + i * .4, 6.4, .17, { emissive: 0xfff4e0, emissiveIntensity: on * 6 }); g.add(f); }
    g.add(box(1.7, .06, .1, 0x5a5a5e, 0, 6.2, .05)); if (on) { const sl = new THREE.SpotLight(0xfff0d8, 400 * on, 40, .7, .5, 1.4); sl.position.set(0, 6.4, .3); g.add(sl); g.add(sl.target); sl.target.position.set(0, 0, 8); g.spot = sl; } return g; }
  function siteCabin() { const g = new THREE.Group(); g.add(box(5, 2.5, 2.4, 0xe8e4da, 0, 1.45, 0, { roughness: .6 }), box(5.1, .12, 2.5, 0x8a8a8e, 0, 2.76, 0), box(5, .2, 2.4, 0x5a5a5e, 0, .1, 0));
    for (let x = -1.6; x <= 1.6; x += 1.6) g.add(box(.9, .7, .05, 0x2a3a4a, x, 1.8, 1.22, { metalness: .5, roughness: .1 })); g.add(box(.8, 1.9, .05, 0x7a6a5a, 2.0, 1.2, 1.22)); g.add(box(1.0, .45, .1, 0x2a2a2e, -2.2, 2.35, 1.0)); return g; }
  function digSite(r = 3, { mood = 'golden', lights = 0 } = {}) { const g = new THREE.Group();
    // ground ring + exposed laterite apron
    const ap = new THREE.Mesh(new THREE.RingGeometry(r + .5, r + 6, 96, 1), new THREE.MeshStandardMaterial({ map: zoneMaps('soil').map, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 })); ap.rotation.x = -Math.PI / 2; ap.position.y = .004; ap.receiveShadow = true; g.add(ap);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 60, 96, 1, true), new THREE.MeshStandardMaterial({ map: zoneMaps('soil').map.clone(), side: THREE.BackSide, roughness: 1 })); shaft.material.map.repeat.set(3, 6); shaft.material.map.needsUpdate = true; shaft.position.y = -30; g.add(shaft);
    const dark = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: 0x000000 })); dark.rotation.x = -Math.PI / 2; dark.position.y = -18; g.add(dark);
    // depth gradient: dark fog rings inside the shaft
    for (let i = 1; i < 12; i++) { const d = new THREE.Mesh(new THREE.RingGeometry(r * .02, r * .999, 64), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .12 + i * .02, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.y = -i * 1.4; g.add(d); }
    const collar = mesh(new THREE.TorusGeometry(r + .18, .22, 16, 96), new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: .85 })); collar.rotation.x = Math.PI / 2; collar.position.y = .12; collar.scale.z = .6; g.add(collar);
    const ringTop = mesh(new THREE.RingGeometry(r, r + .45, 96), new THREE.MeshStandardMaterial({ color: 0xc8c2b6, roughness: .8 })); ringTop.rotation.x = -Math.PI / 2; ringTop.position.y = .25; g.add(ringTop);
    // guard rail: posts + yellow/black top rail (gap at the front for the jump)
    const rail = new THREE.Group(); g.add(rail); const rr = r + 1.0; const gap = [-.35, .35];
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 18) { if (Math.abs(((a + Math.PI) % (Math.PI * 2)) - Math.PI - 0) < .01) {} const ang = a - Math.PI / 2; const ax = Math.cos(ang), az = Math.sin(ang); const front = Math.atan2(az, ax); if (az > 0 && Math.abs(ax) < Math.sin(.4)) continue;
      rail.add(cyl(.035, .035, 1.1, 0xd8dde2, ax * rr, .55, az * rr, 8, { metalness: .7, roughness: .3 })); }
    const railTex = ctex(256, 16, (x, W, H) => { for (let i = 0; i < W; i += 32) { x.fillStyle = '#f2c81a'; x.fillRect(i, 0, 16, H); x.fillStyle = '#16161c'; x.fillRect(i + 16, 0, 16, H); } }); railTex.repeat.set(rr * 4, 1);
    const arc = new THREE.TorusGeometry(rr, .04, 8, 160, Math.PI * 2 - .82); [1.08, .6].forEach(y => { const t = mesh(arc, new THREE.MeshStandardMaterial({ map: railTex, roughness: .5 })); t.rotation.set(Math.PI / 2, 0, Math.PI / 2 + .41); t.position.y = y; rail.add(t); });
    // hoarding around the site (green = private project) with signboard
    const H = r + 9; [[0, -H, 0], [-H, 0, Math.PI / 2], [H, 0, -Math.PI / 2]].forEach(([x, z, ry]) => { const h = hoarding(2 * H, 2.4); h.position.set(x, 0, z); h.rotation.y = ry; g.add(h); });
    const sb = new THREE.Group(); sb.position.set(-5, 0, -H + .3); g.add(sb); [-1.6, 1.6].forEach(x => sb.add(box(.1, 4.6, .1, 0x8a8a8e, x, 2.3, -.05, { metalness: .5 })));
    const st = ctex(1024, 560, (x, W, Hh) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#1f5fbf'; x.fillRect(0, 0, W, 120); x.fillStyle = '#fff'; x.font = 'bold 62px Inter, Arial'; x.textAlign = 'center'; x.fillText('PROJEK LUBANG TEMBUS BUMI', W / 2, 82);
      x.fillStyle = '#16161c'; x.font = 'bold 54px Inter, Arial'; x.fillText('KUALA LUMPUR  ➜  ECUADOR', W / 2, 210); x.font = '38px Inter, Arial'; x.fillText('Kedalaman: 12,742 km   ·   Tempoh: 38 minit', W / 2, 290);
      x.fillText('Kontraktor: Dizzo Gali-Gali Sdn. Bhd.', W / 2, 360); x.fillStyle = '#d8333a'; x.fillRect(0, 430, W, 130); x.fillStyle = '#fff'; x.font = 'bold 56px Inter, Arial'; x.fillText('AWAS! JANGAN TERJUN', W / 2, 515); });
    sb.add(mesh(new THREE.PlaneGeometry(3.4, 1.86), new THREE.MeshStandardMaterial({ map: st, roughness: .6 }), 0, 3.6, 0));
    const ex = excavator(); ex.position.set(r + 4.2, 0, -2.5); ex.rotation.y = -2.2; ex.pose(-.2, .35, .4, 0); g.add(ex); g.excavator = ex;
    // spoil heap of laterite
    const heap = K.lumpy(2.4, { seg: 40, amp: .25, freq: 2.2, seed: 9, color: 0xa0542e, sy: .45, rough: 1, flatBottom: true }); heap.position.set(-r - 4.5, 0, -3.5); g.add(heap);
    [[r + 1.8, 2.2], [-r - 1.6, 2.6], [r + 2.6, -.4], [-1.5, r + 2.4], [1.6, r + 2.5], [-r - 2.4, -.8]].forEach(([x, z], i) => { const c = cone(); c.position.set(x, 0, z); c.rotation.y = i; g.add(c); });
    [[-4.5, 4.6, .2], [4.5, 4.4, -.2]].forEach(([x, z, ry], i) => { const j = jersey(i ? 0xf4f4f0 : 0xd8333a); j.position.set(x, 0, z); j.rotation.y = Math.PI / 2 + ry; g.add(j); const j2 = jersey(i ? 0xd8333a : 0xf4f4f0); j2.position.set(x + (i ? 1.3 : -1.3), 0, z + .1); j2.rotation.y = Math.PI / 2 + ry; g.add(j2); });
    const ft = floodTower(lights); ft.position.set(-r - 3, 0, 3.2); ft.rotation.y = 2.4; g.add(ft); const cab = siteCabin(); cab.position.set(r + 5.5, 0, -H + 2); cab.rotation.y = -.1; g.add(cab);
    const aw = K.fitSign('AWAS! KAWASAN PEMBINAAN', 1.4, .32, { bg: '#ffd84a', color: '#16161c' }); aw.position.set(H - .1, 1.7, 3); aw.rotation.y = -Math.PI / 2; g.add(aw);
    g.r = r; return g; }
  K.digSite = digSite; K.cone = cone; K.jersey = jersey; K.hoarding = hoarding; K.floodTower = floodTower; K.siteCabin = siteCabin;
  /** worker kit: safety helmet + reflective vest on a personHD */
  function workerKit(p, helmet = 0xf4f4f0) { const h = new THREE.Group(); const dome = mesh(new THREE.SphereGeometry(.25, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: helmet, roughness: .35, clearcoat: .6 })); dome.scale.set(1.02, .85, 1.1); h.add(dome);
    const brim = mesh(new THREE.CylinderGeometry(.27, .29, .02, 40), new THREE.MeshPhysicalMaterial({ color: helmet, roughness: .35 })); brim.scale.z = 1.15; h.add(brim); h.add(mesh(new THREE.TorusGeometry(.2, .012, 6, 40, Math.PI), mat(helmet), 0, .17, 0)); h.position.set(0, .34, -.005); p.parts.head.add(h);
    const vest = new THREE.Group(); const vm = new THREE.MeshPhysicalMaterial({ color: 0xff7a10, roughness: .6, sheen: .5, emissive: 0xff5a00, emissiveIntensity: .12 }); const strip = new THREE.MeshStandardMaterial({ color: 0xe8eef2, metalness: .9, roughness: .25, emissive: 0x9aa4aa, emissiveIntensity: .3 });
    p.parts.torso.updateMatrixWorld(true); const tb = new THREE.Box3().setFromObject(p.parts.torso); return { helmet: h }; }
  K.workerKit = workerKit;

  // =====================================================================================================================
  // Kola Superdeep Borehole today (refs: ZME Science, Wikipedia): rusty welded steel cap (hole 23 cm), bolted to a concrete pad, in snowy tundra
  // near the ruined drilling building. 12,262 m deep.
  // =====================================================================================================================
  function kolaCap() { const g = new THREE.Group(); const rust = ctex(512, 512, (x, W, H) => { const d = x.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = tfbm(i / W * 6, j / H * 6, 6, 3, 5), m = tfbm(i / W * 24, j / H * 24, 24, 8, 3), k = (j * W + i) * 4;
        const c = n > .55 ? [120 + m * 40, 52 + m * 20, 24] : n > .42 ? [150 + m * 40, 80 + m * 26, 36] : [90 + m * 30, 84 + m * 26, 80]; d.data[k] = c[0]; d.data[k + 1] = c[1]; d.data[k + 2] = c[2]; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); });
    const rm = new THREE.MeshStandardMaterial({ map: rust, roughness: .85, metalness: .35 }); const conc = K.texMat(K.noiseTex('kolaConc', '#9a968e', 22, 2500, 512, 4), 2, 2, { roughness: .95 });
    g.add(mesh(new THREE.CylinderGeometry(1.1, 1.2, .25, 64), conc, 0, .12, 0)); g.add(mesh(new THREE.CylinderGeometry(.42, .44, .12, 48), rm, 0, .31, 0)); g.add(mesh(new THREE.CylinderGeometry(.34, .36, .06, 48), rm, 0, .4, 0));
    g.add(mesh(new THREE.TorusGeometry(.43, .025, 8, 64), rm, 0, .3, 0)); g.children[g.children.length - 1].rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(mesh(new THREE.CylinderGeometry(.025, .025, .06, 6), rm, Math.cos(a) * .39, .39, Math.sin(a) * .39)); }
    g.add(mesh(new THREE.CylinderGeometry(.06, .06, .05, 16), rm, 0, .45, 0)); const plate = K.fitSign('12,262 m', .5, .14, { bg: '#3a3a3a', color: '#e8e4da' }); plate.position.set(0, .26, 1.21); g.add(plate); return g; }
  K.kolaCap = kolaCap;

  // =====================================================================================================================
  // Sun with granulation, limb darkening, prominences (shader); 5,500 C photosphere for the comparison.
  // =====================================================================================================================
  function sunBall(r = 1) { const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, toneMapped: false,
      vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: `uniform float t; varying vec3 vP; varying vec3 vN; varying vec3 vV;
        float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
        float vor(vec3 p){ vec3 i = floor(p), f = fract(p); float d = 1.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 o = vec3(x,y,z); vec3 c = o + vec3(h(i+o), h(i+o+17.), h(i+o+31.)) * .9 + .05*sin(t+6.28*h(i+o)); d = min(d, length(f - c)); } return d; }
        void main(){ vec3 p = normalize(vP); float g = vor(p*18. + t*.05); float g2 = vor(p*42. - t*.08); float cells = smoothstep(.0,.6,g)*.6 + smoothstep(.0,.5,g2)*.4;
          float mu = clamp(dot(vN, vV), 0., 1.); float limb = .35 + .65*pow(mu, .55);
          vec3 c = mix(vec3(1.5,.62,.12), vec3(2.6,1.5,.42), 1.-cells) * limb; gl_FragColor = vec4(c, 1.); }` });
    const g = new THREE.Group(), s = new THREE.Mesh(new THREE.SphereGeometry(r, 128, 80), m); g.add(s);
    const cor = new THREE.Mesh(new THREE.SphereGeometry(r * 1.25, 64, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, toneMapped: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float i = pow(clamp(dot(-vN, vV) + .2, 0., 1.), 4.); gl_FragColor = vec4(vec3(1.4,.6,.15)*i, i); }' })); g.add(cor);
    g.update = t => { m.uniforms.t.value = t; }; return g; }
  K.sunBall = sunBall;

  // =====================================================================================================================
  // Amazon rainforest, Morona-Santiago, Ecuador (refs: Upano river valley, Andes foothills; kapok/ceibo with buttress roots, bromeliads,
  // heliconia, tree ferns, aroids; 2,500-3,200 mm rain/yr -> misty, wet). Origin = clearing centre; the exit hole at (0, 0, 0).
  // =====================================================================================================================
  function kapok(s = 1, seed = 1) { const g = new THREE.Group(), R = rng(seed); const bark = new THREE.MeshStandardMaterial({ map: zoneMaps('rock').map, color: 0xb8ac98, roughness: .95 });
    const tr = mesh(new THREE.CylinderGeometry(.55 * s, .8 * s, 26 * s, 24, 8), bark, 0, 13 * s, 0); g.add(tr);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + R() * .3, L = (2.2 + R() * 1.2) * s, H = (2.6 + R() * 1.4) * s; const sh = new THREE.Shape([[0, 0], [L, 0], [L * .25, H * .35], [.1, H]].map(([x, y]) => new THREE.Vector2(x, y)));
      const fin = mesh(new THREE.ExtrudeGeometry(sh, { depth: .16 * s, bevelEnabled: true, bevelSize: .06 * s, bevelThickness: .06 * s, bevelSegments: 2, curveSegments: 6 }), bark); fin.position.set(Math.cos(a) * .5 * s, 0, Math.sin(a) * .5 * s); fin.rotation.y = -a; g.add(fin); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + R(); const b = mesh(new THREE.CylinderGeometry(.12 * s, .28 * s, 8 * s, 10), bark); b.position.set(Math.cos(a) * 3 * s, 26.5 * s, Math.sin(a) * 3 * s); b.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); g.add(b); }
    const crown = K.leafyTree(3.2 * s, 2); crown.position.y = 17 * s; crown.scale.set(3.4 * s, 1.1 * s, 3.4 * s); g.add(crown);
    return g; }
  function heliconia(s = 1, seed = 1) { const g = new THREE.Group(), R = rng(seed); const lm = new THREE.MeshPhysicalMaterial({ color: 0x2f7a2a, roughness: .5, side: THREE.DoubleSide, sheen: .3 });
    for (let i = 0; i < 6; i++) { const a = R() * 6.28, h = (1.2 + R() * .9) * s; g.add(cyl(.02 * s, .03 * s, h, 0x3f6a2a, Math.cos(a) * .15 * s, h / 2, Math.sin(a) * .15 * s, 6));
      const lf = new THREE.PlaneGeometry(.38 * s, 1.3 * s, 2, 8); const pa = lf.attributes.position; for (let k = 0; k < pa.count; k++) { const y = pa.getY(k), x = pa.getX(k); pa.setZ(k, -Math.pow((y / (1.3 * s) + .5), 2) * .45 * s + Math.abs(x) * .3); pa.setX(k, x * Math.sin((y / (1.3 * s) + .5) * Math.PI) * 1.1); } lf.computeVertexNormals();
      const l = mesh(lf, lm, Math.cos(a) * .3 * s, h + .55 * s, Math.sin(a) * .3 * s); l.rotation.set(-.6, a, 0); g.add(l); }
    for (let i = 0; i < 3; i++) { const a = R() * 6.28, h = (1.0 + R() * .5) * s; const st = new THREE.Group(); st.position.set(Math.cos(a) * .25 * s, h, Math.sin(a) * .25 * s); st.rotation.y = a; g.add(st);   // lobster-claw bracts
      for (let k = 0; k < 6; k++) { const b = mesh(new THREE.ConeGeometry(.045 * s, .22 * s, 10), new THREE.MeshPhysicalMaterial({ color: 0xe8261a, roughness: .35, clearcoat: .5 }), (k % 2 ? .07 : -.07) * s, -k * .085 * s, 0); b.rotation.z = (k % 2 ? -1 : 1) * 1.1; st.add(b);
        st.add(mesh(new THREE.SphereGeometry(.018 * s, 8, 6), mat(0xf2d21a), (k % 2 ? .16 : -.16) * s, -k * .085 * s + .04 * s, 0)); } }
    return g; }
  function bromeliad(s = 1, seed = 1, center = 0xd8263a) { const g = new THREE.Group(), R = rng(seed); const lm = new THREE.MeshPhysicalMaterial({ color: 0x4a8a2a, roughness: .45, clearcoat: .4, side: THREE.DoubleSide });
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + R() * .2, L = (.35 + R() * .15) * s; const lf = new THREE.PlaneGeometry(.07 * s, L, 1, 6); lf.translate(0, L / 2, 0); const pa = lf.attributes.position; for (let k = 0; k < pa.count; k++) { const y = pa.getY(k) / L; pa.setZ(k, y * y * .25 * s); pa.setX(k, pa.getX(k) * (1 - y * .8)); } lf.computeVertexNormals();
      const l = new THREE.Mesh(lf, i < 6 ? new THREE.MeshPhysicalMaterial({ color: center, roughness: .4, clearcoat: .5, side: THREE.DoubleSide }) : lm); l.rotation.set(0, a, 0); l.rotateX(-(.25 + (i % 3) * .2)); g.add(l); }
    return g; }
  function treeFern(s = 1, seed = 1) { const g = new THREE.Group(), R = rng(seed); g.add(cyl(.09 * s, .13 * s, 2.6 * s, 0x4a3a2a, 0, 1.3 * s, 0, 12, { roughness: 1 }));
    const fm = new THREE.MeshPhysicalMaterial({ color: 0x3f8a2e, roughness: .55, side: THREE.DoubleSide, sheen: .4 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + R() * .2, L = (1.4 + R() * .4) * s; const fr = new THREE.PlaneGeometry(.5 * s, L, 10, 14); fr.translate(0, L / 2, 0); const pa = fr.attributes.position;
      for (let k = 0; k < pa.count; k++) { const y = pa.getY(k) / L, x = pa.getX(k) / (.25 * s); const leaflet = Math.abs(Math.sin(y * 28)) > .3 ? 1 : .45; pa.setX(k, pa.getX(k) * (1 - y) * leaflet); pa.setZ(k, y * y * .9 * s - Math.abs(x) * .05 * s); } fr.computeVertexNormals();
      const f = new THREE.Mesh(fr, fm); f.position.y = 2.6 * s; f.rotation.y = a; f.rotateX(-.9 - R() * .2); f.castShadow = true; g.add(f); }
    return g; }
  function liana(a, b, sag = 2, r = .03) { const c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, .5).add(V(0, -sag, 0)), b); return mesh(new THREE.TubeGeometry(c, 40, r, 6), new THREE.MeshStandardMaterial({ color: 0x4a5a2a, roughness: .9 })); }
  function toucan(s = 1) { const g = new THREE.Group(); const blk = new THREE.MeshPhysicalMaterial({ color: 0x121214, roughness: .4, sheen: .6, sheenColor: new THREE.Color(0x3a4a6a) });
    const body = mesh(new THREE.SphereGeometry(.12 * s, 32, 20), blk); body.scale.set(.9, 1.25, 1); g.add(body); g.add(mesh(new THREE.SphereGeometry(.075 * s, 24, 16), mat(0xf4f0e0), 0, .07 * s, .055 * s));   // white throat/bib
    const head = mesh(new THREE.SphereGeometry(.075 * s, 24, 16), blk, 0, .16 * s, .02 * s); g.add(head); [-1, 1].forEach(m => { g.add(mesh(new THREE.SphereGeometry(.03 * s, 16, 10), mat(0x7ad0e8), m * .05 * s, .17 * s, .05 * s)); g.add(mesh(new THREE.SphereGeometry(.013 * s, 10, 8), mat(0x101010), m * .062 * s, .175 * s, .06 * s)); });
    const bill = new THREE.Group(); bill.position.set(0, .16 * s, .07 * s); g.add(bill); const up = mesh(new THREE.ConeGeometry(.055 * s, .26 * s, 24), new THREE.MeshPhysicalMaterial({ color: 0xff9a1a, roughness: .3, clearcoat: .7 })); up.rotation.x = Math.PI / 2 + .25; up.position.set(0, -.01 * s, .13 * s); up.scale.set(.8, 1, 1.3); bill.add(up);
    const tip = mesh(new THREE.ConeGeometry(.02 * s, .06 * s, 12), mat(0xd8261a)); tip.rotation.x = Math.PI / 2 + .35; tip.position.set(0, -.04 * s, .26 * s); bill.add(tip);
    const tail = mesh(new THREE.BoxGeometry(.08 * s, .2 * s, .02 * s), blk, 0, -.18 * s, -.08 * s); tail.rotation.x = .3; g.add(tail); g.add(mesh(new THREE.SphereGeometry(.03 * s, 10, 8), mat(0xd8261a), 0, -.11 * s, .04 * s)); return g; }
  function morpho(s = 1) { const g = new THREE.Group(); const wm = new THREE.MeshPhysicalMaterial({ color: 0x2a7aff, emissive: 0x1a4aff, emissiveIntensity: .4, metalness: .3, roughness: .2, iridescence: 1, side: THREE.DoubleSide }); g.wings = [-1, 1].map(m => { const w = new THREE.Mesh(new THREE.CircleGeometry(.07 * s, 16), wm); w.position.x = m * .06 * s; w.scale.set(1.2, .9, 1); const p = new THREE.Group(); p.add(w); g.add(p); p.m = m; return p; }); g.add(mesh(new THREE.CylinderGeometry(.008 * s, .008 * s, .1 * s, 6), mat(0x101010))); g.children[g.children.length - 1].rotation.x = Math.PI / 2;
    g.flap = t => g.wings.forEach(p => p.rotation.z = p.m * Math.sin(t * 18) * .9); return g; }
  function amazonSet({ mood = 'morning' } = {}) {
    const sc = K.outdoor({ skyTop: '#8fb0c8', skyBottom: '#e8eee8', fog: 0xc8d4cc, fogNear: 12, fogFar: 140, grass: 0x3a5a26 });
    sc.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.4; o.color.setHex(0xfff0d0); o.position.set(-12, 22, 8); o.shadow && o.shadow.mapSize && o.shadow.mapSize.set(4096, 4096); } if (o.isHemisphereLight) { o.intensity = .9; o.color.setHex(0xcfe8d8); } });
    K.envLight(sc, { top: 0xb8d8c8, bottom: 0x3a4a2a, strength: .3 });
    // forest floor: leaf litter + moss
    const litter = ctex(1024, 1024, (x, W, H) => { x.fillStyle = '#4a3a22'; x.fillRect(0, 0, W, H); const R = rng(5); for (let i = 0; i < 5000; i++) { const px = R() * W, py = R() * H, a = R() * 6.28, l = 6 + R() * 16; x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = ['#6a4a24', '#8a6a34', '#5a4a2a', '#3f5a22', '#7a5a2a', '#4f6a2a'][Math.floor(R() * 6)]; x.beginPath(); x.ellipse(0, 0, l, l * .38, 0, 0, 6.28); x.fill(); x.restore(); } });
    litter.repeat.set(14, 14); const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: litter, roughness: .95, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })); fl.rotation.x = -Math.PI / 2; fl.position.y = .001; fl.receiveShadow = true; sc.add(fl);
    sc.add(K.grassField(26, 26, { cx: 0, cz: 0, density: 50, h: .22, colors: [0x2f5a1e, 0x3a6a22, 0x4a7a2a, 0x2a4a1a], max: 26000, skip: (x, z) => Math.hypot(x, z) < 2.6 }));
    // the exit hole: broken soil rim
    const hole = new THREE.Group(); sc.add(hole); sc.hole = hole; const hr = 1.6;
    hole.add(mesh(new THREE.CylinderGeometry(hr, hr, 30, 64, 1, true), new THREE.MeshStandardMaterial({ map: zoneMaps('soil').map, side: THREE.BackSide, roughness: 1 }), 0, -15, 0)); const dk = new THREE.Mesh(new THREE.CircleGeometry(hr, 48), new THREE.MeshBasicMaterial({ color: 0x050302 })); dk.rotation.x = -Math.PI / 2; dk.position.y = -6; hole.add(dk);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, rr = hr + .25 + (i % 3) * .12; const c = K.lumpy(.3 + (i % 4) * .08, { seg: 14, amp: .3, freq: 2.5, seed: i + 3, color: i % 3 ? 0x6a4a2a : 0x7a5a32, sy: .55, rough: 1, flatBottom: true }); c.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); hole.add(c); }
    // Andes foothills in the mist + Upano river behind
    K.hills(sc, { z: -160, w: 700, color: 0x3e5a44, seed: 12, n: 14, hMin: 30, hMax: 70 }); K.hills(sc, { z: -320, w: 900, color: 0x6a8478, seed: 3, n: 10, hMin: 60, hMax: 130 });
    const rv = new THREE.Mesh(new THREE.PlaneGeometry(240, 14, 1, 1), K.waterMat({ color: 0x5a6a4a, rep: 30 })); rv.rotation.x = -Math.PI / 2; rv.position.set(0, .03, -34); sc.add(rv); sc.river = rv;
    for (let i = 0; i < 30; i++) { const R = rng(i + 40); const st = K.lumpy(.4 + R() * .6, { seg: 16, amp: .2, freq: 2, seed: i + 60, color: 0x8a8a80, sy: .5, rough: .7, flatBottom: true }); st.position.set(-60 + i * 4 + R() * 2, 0, -27.5 - R() * 13); sc.add(st); }
    // canopy: kapoks, mid-story trees, palms, tree ferns, heliconia, bromeliads, lianas
    const R = rng(21), life = [];
    [[-9, -8, 1.1], [11, -10, 1.0], [-18, 6, .95], [17, 4, 1.05], [2, -20, 1.2], [-24, -18, 1.0]].forEach(([x, z, s], i) => { const k = kapok(s * .8, i + 1); k.position.set(x, 0, z); k.rotation.y = R() * 6; sc.add(k); });
    for (let i = 0; i < 34; i++) { const a = R() * 6.28, d = 7 + R() * 22; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 4 && Math.abs(x) < 6) continue; const t = K.leafyTree(1.1 + R() * .8, i % 3); t.position.set(x, 0, z); t.rotation.y = R() * 6; sc.add(t); }
    for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = 6 + R() * 14; const p = K.coconutTree(Math.cos(a) * d, Math.sin(a) * d, .8 + R() * .3, i + 70); sc.add(p); }
    for (let i = 0; i < 14; i++) { const a = R() * 6.28, d = 3.8 + R() * 9; const f = treeFern(.8 + R() * .5, i); f.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); sc.add(f); }
    for (let i = 0; i < 22; i++) { const a = R() * 6.28, d = 3 + R() * 7; const h = heliconia(.9 + R() * .4, i); h.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); sc.add(h); }
    for (let i = 0; i < 18; i++) { const a = R() * 6.28, d = 2.8 + R() * 6; const b = bromeliad(1 + R(), i, [0xd8263a, 0xff7a1a, 0xe83a8a][i % 3]); b.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); sc.add(b); }
    for (let i = 0; i < 16; i++) { const a = R() * 6.28, d = 4 + R() * 10; const b = K.bush(.8 + R() * .5, i + 80, false); b.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); sc.add(b); }
    [[V(-9, 18, -8), V(-2, 14, -12)], [V(11, 17, -10), V(4, 13, -6)], [V(-18, 16, 6), V(-10, 15, 2)], [V(17, 15, 4), V(9, 12, 9)], [V(2, 20, -20), V(-6, 16, -14)]].forEach(([a, b]) => sc.add(liana(a, b, 4 + R() * 3)));
    const tc = toucan(1.4); tc.position.set(-3.4, 2.55, -2.6); tc.rotation.y = .7; sc.add(tc); sc.toucan = tc;
    const bf = [0, 1, 2].map(i => { const m = morpho(1.3); sc.add(m); return m; }); sc.butterflies = bf;
    // mist sheets
    const mt = ctex(256, 256, (x, W) => { const gr = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, W); });
    const mists = []; for (let i = 0; i < 18; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, transparent: true, opacity: .35, depthWrite: false, color: 0xe8f0ea })); sp.scale.set(30, 8, 1); sp.position.set(-60 + R() * 120, 3 + R() * 10, -20 - R() * 60); sc.add(sp); mists.push(sp); }
    const motes = K.dustMotes(sc, { count: 380, w: 10, h: 6, d: 10, size: .025, color: 0xf8ffe8, opacity: .5 });
    sc.tick = (t, cam) => { K.windTime(t); rv.material.tick && rv.material.tick(t); mists.forEach((m, i) => m.position.x += Math.sin(t * .1 + i) * .004); bf.forEach((b, i) => { b.position.set(Math.sin(t * .7 + i * 2) * 3 + i - 1, 1.2 + Math.sin(t * 1.3 + i) * .5 + i * .3, Math.cos(t * .5 + i) * 2.5 + 1); b.rotation.y = t * .7 + i; b.flap(t + i); }); motes.update(t, cam); };
    return sc; }
  K.amazonSet = amazonSet; K.kapok = kapok; K.heliconia = heliconia; K.bromeliad = bromeliad; K.treeFern = treeFern; K.toucan = toucan; K.morpho = morpho; K.liana = liana;

  /** cut round holes into every big ground plane of a scene (so a shaft can be seen below ground). holes: [[x, z, r], ...] */
  function cutGround(scene, holes) { scene.updateMatrixWorld(true); scene.traverse(o => { const P = o.geometry && o.geometry.parameters; if (!o.isMesh || !P || o.geometry.type !== 'PlaneGeometry' || P.width < 60 || Math.abs(o.rotation.x + Math.PI / 2) > .01 || Math.abs(o.position.y) > .05) return;
      const w = P.width, h = P.height, sh = new THREE.Shape([V(-w / 2, -h / 2), V(w / 2, -h / 2), V(w / 2, h / 2), V(-w / 2, h / 2)].map(v => new THREE.Vector2(v.x, v.y)));
      holes.forEach(([x, z, r]) => { const lx = x - o.position.x, ly = -(z - o.position.z); const hp = new THREE.Path(); hp.absarc(lx, ly, r, 0, Math.PI * 2, true); sh.holes.push(hp); });
      const g = new THREE.ShapeGeometry(sh, 64); const pa = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pa.count; i++) uv.setXY(i, pa.getX(i) / w + .5, pa.getY(i) / h + .5); o.geometry.dispose(); o.geometry = g; }); }
  K.cutGround = cutGround;
})();
