// ---------- TikTok cover, Episod 1: Haziq calm in front, the BMW key raised; behind him Firdaus and Aina laugh at "the Grab driver" ----------
S(st => ({ caption: '', setup() {
  const scene = dewan(), cam = K.camera(40), h = haziq(), f = firdaus(), a = aina(), key = bmwKey(2.1); scene.add(h, f, a, key);
  at(h, .2, 3.0, -.18); at(f, -.55, .9, .55); at(a, -1.05, .25, .45);
  const gs = standGuests(scene, [[-2.4, -1.4], [1.9, -1.2], [1.1, -2.6], [-1.6, -2.8]], 380, 0, 1.6);
  const fill = new T.PointLight(0xffe2b0, 6, 4, 1.6); fill.position.set(1.2, 2.0, 4.0); scene.add(fill);
  return { scene, camera: cam, update(t, k) { const T0 = 7.3;
    P.reset(h); P.reset(f); P.reset(a); smirk(h, .75, 1); P.brows(h, .25); h.parts.head.rotation.set(-.04, .1, .04);
    holdObj(h, 'armR', LW(h, .22, 1.5, .36), key, V3(0, .09, .03)); key.rotation.set(-.08, h.rotation.y + .2, -.12);
    laugh(f, T0, 0, .7); reach(f, 'armR', LW(f, .5, 1.42, .42));   // Firdaus points and laughs
    laugh(a, T0, 1.3, .55); reach(a, 'armR', LW(a, .05, 1.38, .18));   // Aina, hand at her mouth
    gs.forEach((g, i) => { P.reset(g); laugh(g, T0, i * 2, .6); });
    camTo(cam, [0, 1.52, 6.3], [-.08, 1.5, 1.5]); } };
} }));
