// ================= Kononnya Driver Grab — Episod 6: shoulder fix =================
// The arm pivots sat at y 1.38 with a shoulder ball of r .081: the ball and the shoulder capsule stood ~3 cm above the top of the
// torso (1.43), so every character wore "pads" and a raised arm made a hump over the collar. Now the pivot sits lower (1.35), the
// ball is a touch smaller and ends just under the torso top, the shoulder capsule is flush with it, and a soft slope runs from the
// neck to the shoulders. The IK reads the pivot position live, so every reach() adapts.
function shoulderFix(p) {
  const q = p.parts; if (!q || p.userData.shFixed) return p; p.userData.shFixed = true;
  for (const a of [q.armL, q.armR]) { a.position.y = 1.35; const sh = a.userData.sh; if (sh) sh.scale.setScalar(.95); }
  if (q.yoke) { q.yoke.position.y = 1.358; q.yoke.scale.set(1, .95, .97);
    const tr = new T.Mesh(new T.SphereGeometry(1, 48, 24), q.torso.material); tr.scale.set(.17, .042, .11); tr.position.set(0, 1.432, -.01); tr.castShadow = tr.receiveShadow = true; p.add(tr); }
  return p;
}
{ const W = f => (...a) => shoulderFix(f(...a));
  haziq = W(haziq); firdaus = W(firdaus); tansri = W(tansri); aina = W(aina); rina = W(rina); staffer = W(staffer); director = W(director); }
