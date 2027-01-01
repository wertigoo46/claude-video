// ---------- IG story poster, Menantu Yang Dihina Episod 4 ("Kerusi Aku"): one full 3D frame, composited by onesheet.py ----------
// Unlike the Ep3 one-sheet (keyed cast line-up, gold on blue), this is a single cinematic frame from Din's place: down the long board
// table, the board on both sides, Arif in the big chair, Mak at his shoulder; the police report (blurred) in front of us on the table.
S(st => ({ caption: '', noSafe: true, cine: { fstop: 2.2, bokehBoost: 3, bloom: .9, focus: () => V3(0, 1.35, -3.0) }, setup() { const c = boardCast({ mak: true }), scene = c.scene, cam = K.camera(40);
  c.file.sheet.material.map = blurTex(policeTex(1), 5); c.file.sheet.material.needsUpdate = true;
  return { scene, camera: cam, update() { poseBoard(c, 1, { look: V3(0, 1.6, 3.3), lookT: -9, smirk: 1.1 }); P.brows(c.a, .6); lookAt(c.a, V3(.1, 1.5, 3.1), .9);
    const m = c.m; lookAt(m, V3(.1, 1.5, 3.1), .8); smirk(m, .9); P.brows(m, .7);
    c.d.visible = false;
    c.ds.forEach(d => { if (d.getWorldPosition(V3()).x > 0) d.visible = false; }); c.file.position.set(.3, .905, .9); c.file.rotation.y = PI - .3;
    cam6(cam, V3(.22, 1.62, 3.05), V3(.38, .98, -3.15), V3(0, 1.35, -3.0)); } };
} }));
