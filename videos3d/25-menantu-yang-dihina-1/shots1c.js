// ================= Episod 1: the cliffhanger =================
// 39. "Izzah." — the hall: Izzah lifts her head and looks toward the kitchen door, as if she heard her name
S(st => ({ caption: 'Izzah.', cine: { fstop: 1.1, bokehBoost: 3 }, setup() { const c = hallSet({ mak: false }), scene = c.scene, cam = K.camera(30), z = c.f.izzah, re = redEyes(scene, z); c.d.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [z] }); turnSeat(c, z, -2.2); sitLife(z, T0, { look: .002 }); hands6(z, .3, .72, .05, T0);
    const u = es(T0, 115.95, .5); z.parts.head.rotation.x += .32 * (1 - u); lookAt(z, V3(KDOOR[0], 1.7, KDOOR[1]), .7 * u); P.brows(z, .45); re(T0, .7, 0);
    closeCam(cam, z, k, { d0: 1.9, d1: 1.75, side: .25, up: -.2 }); camAlive(cam, T0, .06); } };
} }));
// 40. "Kenapa isteri aku sendiri… jual tanah aku…" — from the kitchen doorway, long lens across the hall: Izzah at the family table
S(st => ({ caption: 'Kenapa isteri aku sendiri…<br>jual tanah aku…', noSafe: true, cine: { fstop: 1.4, bokehBoost: 3, focus: () => hd5(SC40.f.izzah) }, setup() { const c = hallSet({ mak: false }), scene = c.scene, cam = K.camera(16), z = c.f.izzah; c.d.visible = false; window.SC40 = c;
  const leaf = box(.72, 2.2, .06, 0x6a5038, KDOOR[0] - .3, 1.1, KDOOR[1] + .62, { roughness: .6 }); leaf.rotation.y = .9; scene.add(leaf);
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [z] }); turnSeat(c, z, -2.2); sitLife(z, T0, { look: .002 }); hands6(z, .3, .72, .05, T0); z.parts.head.rotation.x += .25; P.brows(z, .45);
    const H = hd5(z); cam6(cam, [KDOOR[0] - .45, 2.75, KDOOR[1] + .25], H.clone().add(V3(0, -.12, 0)), H); cam.fov = lerp(16, 12, ease(k)); cam.updateProjectionMatrix(); camAlive(cam, T0, .05); } };
} }));
// 41. "…pada lelaki yang hina aku?" — Arif beside her, his arm along the back of her chair, glass raised, grinning; she won't look at him
S(st => ({ caption: 'pada lelaki<br>yang hina aku?', noSafe: true, cine: { fstop: 1.3, bokehBoost: 3 }, setup() { const c = hallSet({ mak: false }), scene = c.scene, cam = K.camera(32), z = c.f.izzah, a = c.f.arif, gl = K.mesh(new T.CylinderGeometry(.035, .03, .13, 20), new T.MeshStandardMaterial({ color: 0xe8f0f8, transparent: true, opacity: .5, roughness: .05 })); scene.add(gl); c.d.visible = false;
  return { scene, camera: cam, update(t, k) { const T0 = st + t; hallPose(c, T0, { free: [z, a] }); turnSeat(c, z, -2.2); sitLife(z, T0, { look: .002 }); hands6(z, .3, .72, .05, T0); z.parts.head.rotation.x += .3; P.brows(z, .5);
    turnSeat(c, a, -2.4); sitLife(a, T0); const back = z.localToWorld ? LW(z, 0, 1.38, -.3) : null; reach(a, nearArm(a, back), back);
    const ga = other(nearArm(a, back)), gp = front6(a, .28, 1.35 + .12 * es(T0, 122.0, .6), ga === 'armR' ? .12 : -.12); reach(a, ga, gp); gl.position.copy(gp).add(V3(0, .05, 0));
    smirk(a, .9); lookAt(a, V3(2, 1.6, 0), .5); P.brows(a, .3);
    if (T0 > 123.4) setT(chip6('BERSAMBUNG…', sm(T0, 123.5, .6), '#ffd24a'), 1);
    const M = FACE(z).lerp(FACE(a), .5); cam6(cam, [M.x + lerp(3.4, 3.0, ease(k)), M.y - .25, M.z + .9], M.clone().add(V3(0, -.2, 0)), FACE(z)); camAlive(cam, T0, .1); } };
} }));
