// ================= Cinematic lens pass (Episod 5) =================
// Every shot is drawn into an HDR target with depth, then:
//   depth of field with round bokeh (focus on the camera's look point unless a shot gives cine.focus),
//   bloom on practical lights, a soft anamorphic streak through bright highlights,
//   and an optional lens flare (ghosts + halo) from a light the shot names (cine.flare), occluded by the scene's depth.
// The image is then tone mapped and converted exactly as the plain renderer did (ACES, sRGB), so the colour stays the same.
// Pure function of the frame: no history, no noise, so it cannot flicker.
const CINE = (() => {
  const R = K.renderer, sz = new T.Vector2();
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), oscene = new T.Scene(), quad = new T.Mesh(tri); quad.frustumCulled = false; oscene.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  const mk = (fs, u, final) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!final });
  const LIN = `uniform float cN, cF; float linZ(float d){ float z = d * 2. - 1.; return 2. * cN * cF / (cF + cN - z * (cF - cN)); }
    float cocOf(float z){ float sl = .14 + .09 * zf; float dz = z - zf; dz = sign(dz) * max(abs(dz) - sl, 0.); return clamp(ap * dz / (z * zf), -.55 * mr, mr); }`;
  let W = 0, H = 0, rt = {};
  const tgt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, Object.assign({ type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }, o));
  function alloc() { R.getDrawingBufferSize(sz); if (sz.x === W && sz.y === H) return; W = sz.x; H = sz.y; Object.values(rt).forEach(r => r.dispose());
    const dt = new T.DepthTexture(W, H); dt.type = T.UnsignedIntType;
    rt.main = tgt(W, H, { depthBuffer: true, depthTexture: dt, samples: 4 });
    const hw = Math.ceil(W / 2), hh = Math.ceil(H / 2), qw = Math.ceil(W / 4), qh = Math.ceil(H / 4);
    rt.half = tgt(hw, hh); rt.bok = tgt(hw, hh); rt.bok2 = tgt(hw, hh); rt.br = tgt(qw, qh); rt.b1 = tgt(qw, qh); rt.b2 = tgt(qw, qh); rt.st = tgt(qw, qh); }
  // 1. half res: colour (4-tap box) + signed circle of confusion in half-res pixels (negative = in front of focus)
  const mHalf = mk(`varying vec2 vUv; uniform sampler2D tC, tD; uniform vec2 px; uniform float zf, ap, mr; ${LIN}
    void main(){ vec3 c = .25 * (texture2D(tC, vUv + px * vec2(-.5, -.5)).rgb + texture2D(tC, vUv + px * vec2(.5, -.5)).rgb + texture2D(tC, vUv + px * vec2(-.5, .5)).rgb + texture2D(tC, vUv + px * vec2(.5, .5)).rgb);
      float z = linZ(texture2D(tD, vUv).r); gl_FragColor = vec4(c, cocOf(z)); }`,
    { tC: { value: null }, tD: { value: null }, px: { value: new T.Vector2() }, zf: { value: 2 }, ap: { value: 10 }, mr: { value: 12 }, cN: { value: .05 }, cF: { value: 400 } });
  // 2. bokeh gather: golden-angle disc, a tap counts where its own blur disc reaches us; bright taps weigh more so highlights bloom into round discs
  const N = 64, mBok = mk(`varying vec2 vUv; uniform sampler2D tH; uniform vec2 px; uniform float mr, hb;
    void main(){ vec4 c0 = texture2D(tH, vUv); float r0 = abs(c0.a); vec3 acc = vec3(0.); float wsum = 0.;
      float w0 = 1. / max(r0 * r0, 1.); acc += c0.rgb * w0; wsum += w0;
      for (int i = 1; i < ${N}; i++) { float fi = float(i); float rr = mr * sqrt(fi / ${N}.); float th = fi * 2.39996323;
        vec2 o = vec2(cos(th), sin(th)) * rr; vec4 s = texture2D(tH, vUv + o * px);
        float rs = s.a < 0. ? -s.a : min(s.a, max(c0.a, 0.) + 1.);   // background never spreads onto something sharper in front of it
        float cover = smoothstep(rr - 1., rr + .5, rs); float l = dot(s.rgb, vec3(.3, .59, .11));
        float w = cover / max(rs * rs, 1.) * (1. + (s.a > 0. ? hb : .1 * hb) * min(l * l, 4.)); acc += s.rgb * w; wsum += w; }
      gl_FragColor = vec4(acc / wsum, c0.a); }`, { tH: { value: null }, px: { value: new T.Vector2() }, mr: { value: 12 }, hb: { value: 2 } });
  // 2b. smooth the gathered bokeh with a ring of taps scaled to the blur, so sparse taps never read as streaks
  const mSm = mk(`varying vec2 vUv; uniform sampler2D tB; uniform vec2 px;
    void main(){ vec4 c0 = texture2D(tB, vUv); float r = abs(c0.a) * .4; if (r < 1.) { gl_FragColor = c0; return; }
      vec3 a = c0.rgb; float n = 1.; for (int i = 0; i < 12; i++) { float th = float(i) * .5235988 + .26; vec4 s = texture2D(tB, vUv + vec2(cos(th), sin(th)) * r * px);
        float w = smoothstep(.5, 2., abs(s.a) * .4); a += s.rgb * w; n += w; } gl_FragColor = vec4(a / n, c0.a); }`, { tB: { value: null }, px: { value: new T.Vector2() } });
  // 3. bright pass (soft knee) at quarter res
  const mBr = mk(`varying vec2 vUv; uniform sampler2D tH; uniform vec2 px; uniform float th, kn;
    void main(){ vec3 c = .25 * (texture2D(tH, vUv + px * vec2(-.5)).rgb + texture2D(tH, vUv + px * vec2(.5, -.5)).rgb + texture2D(tH, vUv + px * vec2(-.5, .5)).rgb + texture2D(tH, vUv + px * vec2(.5)).rgb);
      float l = max(c.r, max(c.g, c.b)); float s = clamp(l - th + kn, 0., 2. * kn); s = s * s / (4. * kn + 1e-4); float w = max(s, l - th) / max(l, 1e-4);
      gl_FragColor = vec4(min(c * w, vec3(8.)), 1.); }`, { tH: { value: null }, px: { value: new T.Vector2() }, th: { value: 1 }, kn: { value: .4 } });
  // 4. separable gaussian (bloom) and a long horizontal streak (anamorphic)
  const mBlur = mk(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 dir;
    void main(){ vec3 a = vec3(0.); float ws = 0.; for (int i = -8; i <= 8; i++) { float fi = float(i); float w = exp(-fi * fi / 18.); a += texture2D(tS, vUv + dir * fi).rgb * w; ws += w; } gl_FragColor = vec4(a / ws, 1.); }`,
    { tS: { value: null }, dir: { value: new T.Vector2() } });
  const mStr = mk(`varying vec2 vUv; uniform sampler2D tS; uniform vec2 px;
    void main(){ vec3 a = vec3(0.); float ws = 0.; for (int i = -24; i <= 24; i++) { float fi = float(i); float w = exp(-abs(fi) / 7.); a += texture2D(tS, vUv + vec2(px.x * fi * 4., 0.)).rgb * w; ws += w; } gl_FragColor = vec4(a / ws, 1.); }`,
    { tS: { value: null }, px: { value: new T.Vector2() } });
  // 5. final: sharp/blurred mix by CoC, bloom + streak, lens flare, then the renderer's own tone mapping and colour space
  const mFin = mk(`varying vec2 vUv; uniform sampler2D tC, tD, tB, tBl, tSt; uniform vec2 px; uniform float zf, ap, mr, bk, sk, asp;
    uniform vec3 lp; uniform float fl, lz; uniform vec3 ftint; ${LIN}
    float disc(vec2 p, vec2 c, float r, float soft){ return 1. - smoothstep(r - soft, r, length((p - c) * vec2(asp, 1.))); }
    void main(){ vec3 sharp = texture2D(tC, vUv).rgb; float z = linZ(texture2D(tD, vUv).r); float coc = cocOf(z);
      vec3 blur = texture2D(tB, vUv).rgb; float m = smoothstep(.35, 1.6, abs(coc)); vec3 c = mix(sharp, blur, m);
      c += texture2D(tBl, vUv).rgb * bk + texture2D(tSt, vUv).rgb * sk * vec3(.55, .75, 1.25);
      if (fl > 0.) { vec2 L = lp.xy * .5 + .5; float vis = 0.;
        for (int i = 0; i < 9; i++) { vec2 o = vec2(float(i - (i / 3) * 3) - 1., float(i / 3) - 1.) * .006; float dz = linZ(texture2D(tD, L + o).r); vis += step(lz - .15, dz); }
        vis /= 9.; float onS = smoothstep(1.25, .95, max(abs(lp.x), abs(lp.y))) * step(0., lp.z); float f = fl * vis * onS;
        vec2 p = vUv, Cc = vec2(.5), d = Cc - L; vec3 g = vec3(0.);
        g += ftint * .5 * exp(-pow(length((p - L) * vec2(asp, 1.)) / .05, 2.));                               // glow at the source
        g += ftint * .22 * exp(-pow(abs(p.y - L.y) / .0035, 2.)) * exp(-abs(p.x - L.x) * 2.2);                   // thin anamorphic line
        g += vec3(.25, .55, 1.) * .1 * disc(p, L + d * .55, .045, .02);
        g += vec3(1., .65, .3) * .07 * disc(p, L + d * 1.25, .08, .05);
        g += vec3(.4, 1., .6) * .05 * disc(p, L + d * 1.6, .03, .015);
        g += vec3(.8, .45, 1.) * .06 * disc(p, L + d * 2.1, .12, .09);
        float hr = length((p - L) * vec2(asp, 1.)); g += ftint * .05 * exp(-pow((hr - .2) / .012, 2.));      // faint halo ring
        c += g * f; }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { tC: { value: null }, tD: { value: null }, tB: { value: null }, tBl: { value: null }, tSt: { value: null }, px: { value: new T.Vector2() },
    zf: { value: 2 }, ap: { value: 10 }, mr: { value: 12 }, bk: { value: .35 }, sk: { value: .25 }, asp: { value: 1 }, lp: { value: new T.Vector3() }, fl: { value: 0 }, lz: { value: 0 },
    ftint: { value: new T.Color(1, .85, .6) }, cN: { value: .05 }, cF: { value: 400 } }, true);
  function pass(m, target) { quad.material = m; R.setRenderTarget(target); R.render(oscene, ocam); }
  const _f = new T.Vector3(), _v = new T.Vector3();
  /** draw one frame of shot L with options o (per-shot cine: focus, fstop, maxBlur, bloom, streak, threshold, flare, flareTint, flareGain) */
  function render(renderer, L, o, T0) {
    alloc(); const cam = L.camera, scene = L.scene, ss = W / (+new URLSearchParams(location.search).get('w') || W);
    const fv = x => typeof x === 'function' ? x(T0) : x;
    // focus distance along the view axis: the shot's focus point, else the camera's look point
    cam.updateMatrixWorld(); cam.getWorldDirection(_f); const fp = fv(o.focus) || cam.userData.focusPt || cam.userData.look;
    const zf = Math.max(.25, (fp ? _v.copy(fp).sub(cam.position).dot(_f) : 3) - (o.focusBias ?? .08));
    const outPx = W / ss / 1080;                                       // 1 at 1080 wide output
    const ap = (o.fstop ?? 1) * 22 * outPx * ss / 2, mr = (o.maxBlur ?? 15) * outPx * ss / 2;   // in half-res pixels
    renderer.setRenderTarget(rt.main); renderer.render(scene, cam);
    const cn = cam.near, cf = cam.far;
    Object.assign(mHalf.uniforms, {}); mHalf.uniforms.tC.value = rt.main.texture; mHalf.uniforms.tD.value = rt.main.depthTexture; mHalf.uniforms.px.value.set(1 / W, 1 / H);
    for (const m of [mHalf, mFin]) { m.uniforms.zf.value = zf; m.uniforms.ap.value = ap; m.uniforms.mr.value = mr; m.uniforms.cN.value = cn; m.uniforms.cF.value = cf; }
    pass(mHalf, rt.half);
    mBok.uniforms.tH.value = rt.half.texture; mBok.uniforms.px.value.set(1 / rt.half.width, 1 / rt.half.height); mBok.uniforms.mr.value = mr; mBok.uniforms.hb.value = o.bokehBoost ?? 2.5;
    pass(mBok, rt.bok);
    mSm.uniforms.tB.value = rt.bok.texture; mSm.uniforms.px.value.set(1 / rt.half.width, 1 / rt.half.height); pass(mSm, rt.bok2);
    mBr.uniforms.tH.value = rt.half.texture; mBr.uniforms.px.value.set(1 / rt.half.width, 1 / rt.half.height); mBr.uniforms.th.value = o.threshold ?? 1.5;
    pass(mBr, rt.br);
    mBlur.uniforms.tS.value = rt.br.texture; mBlur.uniforms.dir.value.set(1.5 / rt.br.width, 0); pass(mBlur, rt.b1);
    mBlur.uniforms.tS.value = rt.b1.texture; mBlur.uniforms.dir.value.set(0, 1.5 / rt.br.height); pass(mBlur, rt.b2);
    mStr.uniforms.tS.value = rt.br.texture; mStr.uniforms.px.value.set(1 / rt.br.width, 1 / rt.br.height); pass(mStr, rt.st);
    const u = mFin.uniforms; u.tC.value = rt.main.texture; u.tD.value = rt.main.depthTexture; u.tB.value = rt.bok2.texture; u.tBl.value = rt.b2.texture; u.tSt.value = rt.st.texture;
    u.bk.value = o.bloom ?? .3; u.sk.value = o.streak ?? .25; u.asp.value = W / H;
    const fl = fv(o.flare); u.fl.value = 0;
    if (fl) { _v.copy(fl).project(cam); u.lp.value.set(_v.x, _v.y, _v.z < 1 ? 1 : -1); u.lz.value = _v.copy(fl).sub(cam.position).dot(_f); u.fl.value = fv(o.flareGain) ?? 1; if (o.flareTint) u.ftint.value.set(o.flareTint); }
    pass(mFin, null);
  }
  return { render };
})();
// every shot registered from here on films through the lens pass (a shot can opt out with cine: false)
{ const ks = K.shot; K.shot = def => { if (def.cine !== false) { const su = def.setup; def.setup = (...x) => { const L = su(...x); L.post = (r, t) => CINE.render(r, L, def.cine || {}, t); return L; }; } ks(def); }; }
