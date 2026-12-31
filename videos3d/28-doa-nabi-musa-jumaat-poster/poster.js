// IG story poster plate: Madyan at dusk. The acacia and the stone well against the sunset, the flock drinking, the lit house behind.
// No person is shown (the prophet is never depicted). The type is added in poster.py.
K.shot({ dur: 1, caption: '', cine: { fstop: 1.4, bokehBoost: 3, bloom: .6, streak: .45, maxBlur: 20 }, setup() {
  const scene = madyan('dusk'), cam = K.camera(44); const sunG = glowSprite(40, '255,200,120', .9); sunG.position.set(-30, 9, -95); scene.add(sunG); const sunC = glowSprite(8, '255,240,210', 1); sunC.position.copy(sunG.position); scene.add(sunC), [X, Z] = MD.well; scene.sheep.forEach(s => s.anim(4.2));
  return { scene, camera: cam, update(t) { scene.life && scene.life(4.2); cam.position.set(6.5, 1.0, 12.5); cam.lookAt(V3(1.2, 3.0, -8)); cam.userData.focusPt = V3(3.2, 2.2, -7); setT('', 0); } };
} });
