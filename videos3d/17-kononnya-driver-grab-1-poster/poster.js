// ---------- IG story poster, Episod 1: the hotel car park at night — Haziq beside the black BMW, key raised, the indicators flashing amber ----------
S(st => ({ caption: '', setup() {
  const scene = hotelLuar(), cam = K.camera(42), h = haziq(), b = bmw5(), key = bmwKey(2.1); scene.add(h, b, key);
  b.position.set(10.15, 0, 3.3); b.rotation.y = -.3; at(h, 11.2, 9.2, -.12);
  [-1, 1].forEach(sx => { const l = new T.PointLight(0xffa030, 7, 4, 1.5); l.position.set(sx * .85, .9, 3.0); b.add(l);
    b.add(box(.06, .05, .2, 0xff9a20, sx * .85, .74, 2.86, { emissive: 0xff8a10, emissiveIntensity: 3 })); });
  const fill = new T.PointLight(0xffe0b0, 5, 5, 1.6); fill.position.set(11.8, 2.2, 10.4); scene.add(fill);
  return { scene, camera: cam, update(t, k) {
    P.reset(h); smirk(h, .7, -1); P.brows(h, .22); h.parts.head.rotation.set(-.03, -.08, .03);
    holdObj(h, 'armL', LW(h, -.22, 1.5, .36), key, V3(0, .09, .03)); key.rotation.set(-.08, h.rotation.y - .2, .12);
    camTo(cam, [10.75, 1.3, 14.4], [10.6, 1.42, 6.6]); } };
} }));
