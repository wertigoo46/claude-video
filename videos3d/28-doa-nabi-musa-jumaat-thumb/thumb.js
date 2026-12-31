// Thumbnail plate: Amir from behind, hands raised in doa against the sunset window and the masjid dome; the type is added in thumbpost.py
K.shot({ dur: 1, caption: '', cine: { fstop: 1.8, bokehBoost: 3, bloom: .6, streak: .4, maxBlur: 22 }, setup() {
  const scene = flatNY('sunset'), cam = K.camera(40), p = amirOnMat(scene); scene.sun.intensity = 4.4; const rim = new T.PointLight(0xffb060, 5, 3, 1.5); rim.position.set(-.5, 1.6, -2.2); scene.add(rim);
  return { scene, camera: cam, update(t) { doaA(p, 3.0, 1, .02); cam.position.set(1.0, 1.3, 1.55); cam.lookAt(V3(-.12, 1.02, -2.4)); cam.userData.focusPt = V3(0, 1.0, -1.15);
    setT('', 0); } };
} });
