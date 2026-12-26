/* Render profile "optimized" (approved after the rendering-demo A/B test, see rendering-demo/comparison-report.md).
   Over 4 scene types: 1.55x faster, SSIM >= 0.9917 on every frame, no shadow lost. Two render-only changes:
   1. lensPatch(): the cine.js lens chain sized to the OUTPUT (bokeh at 1/2 output, bloom/streak at 1/2 output) instead of to the
      supersampled buffer, with blur radii and CoC thresholds rescaled so the blur reads the same in output pixels. Applied to the
      served copy of shots.js only; all or nothing (if cine.js ever changes and a target is not found exactly once, nothing is
      patched and the original lens code runs, which is correct at any supersampling).
   2. CULL: light-aware shadow caster culling. A mesh keeps casting if, for any shadow-casting light, the path its shadow travels
      along (away from the light, up to 40 m or the light's range) passes within 1.5 m of a widened view frustum. Shadow map sizes,
      lights, materials, models and animation are untouched.
   With supersampling 1.5 (render.js default for this profile). KAZ_PROFILE=original turns all of it off.                        */
function lensPatch(src) {
  const reps = [
    ['const hw = Math.ceil(W / 2), hh = Math.ceil(H / 2), qw = Math.ceil(W / 4), qh = Math.ceil(H / 4);',
     'const _q = new URLSearchParams(location.search), OW = +_q.get("w") || W, OH = +_q.get("h") || H; const hw = Math.ceil(OW * .5), hh = Math.ceil(OH * .5), qw = Math.ceil(OW / 2), qh = Math.ceil(OH / 2);'],
    ['const ap = (o.fstop ?? 1) * 22 * outPx * ss / 2, mr = (o.maxBlur ?? 15) * outPx * ss / 2;',
     'const KS = rt.half.width / (W / ss), ap = (o.fstop ?? 1) * 22 * outPx * KS, mr = (o.maxBlur ?? 15) * outPx * KS;'],
    ['mHalf.uniforms.px.value.set(1 / W, 1 / H);', 'mHalf.uniforms.px.value.set((W / rt.half.width) / 2 / W, (H / rt.half.height) / 2 / H);'],
    ['float w0 = 1. / max(r0 * r0, 1.);', 'float w0 = 1. / max(r0 * r0, .25);'],
    ['float cover = smoothstep(rr - 1., rr + .5, rs);', 'float cover = smoothstep(rr - .5, rr + .25, rs);'],
    ['float w = cover / max(rs * rs, 1.) *', 'float w = cover / max(rs * rs, .25) *'],
    ['float r = abs(c0.a) * .4; if (r < 1.) {', 'float r = abs(c0.a) * .4; if (r < .5) {'],
    ['float w = smoothstep(.5, 2., abs(s.a) * .4);', 'float w = smoothstep(.25, 1., abs(s.a) * .4);'],
    ['float m = smoothstep(.35, 1.6, abs(coc));', 'float m = smoothstep(.175, .8, abs(coc));'],
  ];
  if (!src.includes('const CINE')) return { src, status: 'no lens pass in shots.js' };
  for (const [a] of reps) { const n = src.split(a).length - 1; if (n !== 1) return { src, status: `NOT applied (lens code changed: target found ${n}x), original lens code used` }; }
  for (const [a, b] of reps) src = src.replace(a, () => b);
  return { src, status: 'applied' };
}

const CULL = `(() => { if (typeof CINE === 'undefined') return 'off (no lens pass to hook)';
  const T = KAZ.THREE, fr = new T.Frustum(), m = new T.Matrix4(), sp = new T.Sphere(), wide = new T.PerspectiveCamera(), d = new T.Vector3(), lp = new T.Vector3(), lt = new T.Vector3(), c = new T.Vector3();
  const oc = CINE.render.bind(CINE); CINE.render = (r, L, o, t) => { const cam = L.camera; cam.updateMatrixWorld();
    wide.copy(cam); wide.fov = Math.min(150, cam.fov * 1.8); wide.aspect = cam.aspect * 1.4; wide.far = cam.far; wide.updateProjectionMatrix(); wide.updateMatrixWorld();
    m.multiplyMatrices(wide.projectionMatrix, wide.matrixWorldInverse); fr.setFromProjectionMatrix(m); L.scene.updateMatrixWorld();
    const lights = []; L.scene.traverse(x => { if (x.isLight && x.castShadow && x.visible) { x.getWorldPosition(lp); const e = { pos: lp.clone(), dir: null, range: Math.min(40, x.distance || 40) };
      if (x.isDirectionalLight) { x.target.updateMatrixWorld(); x.target.getWorldPosition(lt); e.dir = lt.clone().sub(lp).normalize(); } lights.push(e); } });
    L.scene.traverse(x => { if (!x.isMesh) return; if (x.userData._cs0 === undefined) x.userData._cs0 = x.castShadow; if (!x.userData._cs0) return;
      if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); sp.copy(x.geometry.boundingSphere).applyMatrix4(x.matrixWorld); c.copy(sp.center); const R = sp.radius + 1.5;
      let keep = false;
      for (const e of lights) { if (e.dir) d.copy(e.dir); else d.copy(c).sub(e.pos).normalize(); const len = e.dir ? 40 : Math.max(0, e.range - c.distanceTo(e.pos)) + R;
        for (let s = 0; s <= len && !keep; s += 1) { sp.center.copy(c).addScaledVector(d, s); sp.radius = R; keep = fr.intersectsSphere(sp); } if (keep) break; }
      x.castShadow = keep; });
    oc(r, L, o, t); }; return 'on'; })()`;

module.exports = { lensPatch, CULL };
