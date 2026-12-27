// ---------- teaser poster "Dah ready?": one empty gold pelamin chair under a spotlight in a dark hall; the kitchen apron hangs over its
// back and a plastic plate of rice sits on the gold seat (the servant's things on the owner's chair). Out-of-focus fairy lights behind.
S(st => ({ caption: '', noSafe: true, cine: { fstop: 1.1, bokehBoost: 6, focus: () => V3(0, .9, 0) }, setup() {
  const scene = new T.Scene(), cam = K.camera(16); scene.background = new T.Color(0x000000);
  scene.add(new T.AmbientLight(0x30343c, .12));
  const sp = new T.SpotLight(0xfff0d8, 110, 14, .26, .6, 1.5); sp.position.set(.3, 6.2, .8); sp.target.position.set(0, .4, 0); sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); scene.add(sp, sp.target);
  const fill = new T.SpotLight(0xffe2c0, 14, 20, .12, .8, 1.2); fill.position.set(-1.5, 2.2, 8); fill.target.position.set(0, 1.1, 0); scene.add(fill, fill.target);
  const back = new T.DirectionalLight(0xc8302a, 1.4); back.position.set(-2, 2.5, -4); scene.add(back);
  // floor: dark glossy, a round rug of deep red under the chair
  const fl = K.mesh(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .32, metalness: .2 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; scene.add(fl);
  const rug = K.mesh(new T.CircleGeometry(1.15, 64), new T.MeshStandardMaterial({ color: 0x4a0e14, roughness: .95 })); rug.rotation.x = -PI / 2; rug.position.y = .003; rug.receiveShadow = true; scene.add(rug);
  const rim = K.mesh(new T.RingGeometry(1.1, 1.15, 64), K.mat(0xc8a050, { metalness: .8, roughness: .3 })); rim.rotation.x = -PI / 2; rim.position.y = .005; scene.add(rim);
  // the chair: a tall pelamin chair, padded cream back in a gold frame with a crown, gold arms and legs
  const GM = K.mat(0xf2c860, { metalness: .55, roughness: .3 }), CM = K.mat(0xf2ead8, { roughness: .75 }), th = new T.Group(); th.rotation.y = .28; scene.add(th);
  const arch = (w, h, r) => { const sh = new T.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, h - r); sh.absarc(0, h - r, w / 2, PI, 0, true); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0); return sh; };
  const pad = K.mesh(new T.ExtrudeGeometry(arch(.56, .92, .28), { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 6, curveSegments: 48 }), CM, 0, .62, -.27); th.add(pad);
  const fr = arch(.66, 1.0, .33); fr.holes.push(arch(.56, .92, .28)); const frame = K.mesh(new T.ExtrudeGeometry(fr, { depth: .06, bevelEnabled: true, bevelThickness: .015, bevelSize: .012, bevelSegments: 3, curveSegments: 48 }), GM, 0, .58, -.24); th.add(frame);
  for (let i = 0; i < 9; i++) { const b = K.mesh(new T.SphereGeometry(.018, 12, 8), GM); const a = PI * i / 8; b.position.set(Math.cos(a) * .2, .62 + .64 + Math.sin(a) * .2, -.17); th.add(b); }   // tufting buttons
  const crown = new T.Group(); crown.position.set(0, 1.62, -.22); th.add(crown); crown.add(K.mesh(new T.SphereGeometry(.05, 20, 14), GM, 0, .04, 0));
  for (const sx of [-1, 1]) { const l = K.mesh(new T.TorusGeometry(.07, .014, 8, 24, PI * .9), GM, sx * .07, 0, 0); l.rotation.z = sx > 0 ? 0 : PI * .1; crown.add(l); }
  const seat = K.mesh(new T.BoxGeometry(.66, .12, .56), CM, 0, .48, 0); th.add(seat); th.add(K.mesh(new T.BoxGeometry(.7, .05, .6), GM, 0, .4, 0));
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) { const lg = K.mesh(new T.CylinderGeometry(.03, .02, .38, 12), GM, sx * .3, .19, sz * .25); lg.rotation.z = sx * .08; th.add(lg); }
    th.add(K.mesh(new T.BoxGeometry(.05, .05, .5), GM, sx * .36, .74, .0)); th.add(K.mesh(new T.CylinderGeometry(.02, .02, .3, 10), GM, sx * .36, .58, .2)); th.add(K.mesh(new T.SphereGeometry(.035, 12, 8), GM, sx * .36, .76, .25)); }
  th.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  // the apron hung over the top of the backrest: bib down the front, the rest down the back, ties hanging loose
  const am = K.mat(0x3c4c68, { roughness: .85, side: T.DoubleSide }), ap = new T.Group(); th.add(ap);
  const bib = K.mesh(new T.BoxGeometry(.3, .42, .014), am, .03, 1.37, -.155); bib.rotation.set(-.04, 0, -.03); ap.add(bib);
  const fold = K.mesh(new T.CylinderGeometry(.045, .045, .3, 16), am, .03, 1.58, -.2); fold.rotation.z = PI / 2; ap.add(fold);
  const behind = K.mesh(new T.BoxGeometry(.3, .4, .014), am, .03, 1.38, -.26); ap.add(behind);
  const pocket = K.mesh(new T.BoxGeometry(.17, .08, .016), K.mat(0x232b3a, { roughness: .9 }), .03, 1.3, -.145); ap.add(pocket);
  for (const sx of [-1, 1]) { const t = K.mesh(new T.BoxGeometry(.016, .46, .01), am, .03 + sx * .17, 1.2, -.15); t.rotation.z = sx * .12; ap.add(t); }
  ap.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // a plastic plate of rice on the seat
  const pp = plasticPlate(); pp.position.set(.02, .545, .08); pp.rotation.y = -.6; pp.traverse(o => { if (o.isMesh) o.castShadow = true; }); th.add(pp);
  // fairy lights far behind (they become bokeh), and the faint silhouette of the pelamin arch
  const r = rng(7);
  for (let i = 0; i < 160; i++) { const x = (r() - .5) * 18, y = .3 + r() * 6.5, z = -5 - r() * 7; const b = new T.Mesh(new T.SphereGeometry(.05, 8, 6), new T.MeshBasicMaterial({ color: r() < .75 ? 0xffc878 : 0xffe8c8, toneMapped: false })); b.position.set(x, y, z); scene.add(b); }
  
  return { scene, camera: cam, update() { cam6(cam, [.0, 1.5, 14.6], [0, .8, 0], V3(0, .9, 0)); } };
} }));
