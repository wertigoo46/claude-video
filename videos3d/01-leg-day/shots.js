/* 01 — Why Leg Day Is the Secret to Muscle Growth (178.6 s voiceover, 33 shots)
   Lip-sync comes from envelope.json automatically (K.ENV). Captions are the script verbatim,
   timed from transcript.json; shots cut in the voice pauses. */
const K = KAZ, D = K.D, PI = Math.PI, THREE = K.THREE;
K.config({ leftLabel: 'REPS', rightLabel: 'MUSCLE', prefix: '', capIn: 0, capOut: 0 });

// ---------- captions: [global start s, text] ----------
const CAPS = [
  [0, 'You can train chest every Monday for a year…'],
  [3.1, 'and still look smaller than the guy<br>who never skips one thing.'],
  [7.2, 'Leg day.'],
  [8.5, 'And by the end of this video, you’ll know why skipping it<br>is quietly costing you gains everywhere else —'],
  [14.0, 'even your arms.'],
  [15.3, 'What’s up, I’m the Dizzo guy.'],
  [17.0, 'If you’re new here, I break down training science so you can<br>grow faster without wasting time in the gym.'],
  [22.0, 'If that sounds useful, tap subscribe.'],
  [24.1, 'It takes one second, and it helps me<br>make more of these.'],
  [27.1, 'Alright. Let’s talk legs.'],
  [29.1, 'Here’s a number most people don’t know.'],
  [31.3, 'About half of all the muscle on your body<br>is below your waist.'],
  [35.1, 'Your quads. Your hamstrings.<br>Your glutes. Your calves.'],
  [38.0, 'The glutes alone are the largest muscle<br>in the human body.'],
  [41.3, 'So if you only train your upper body,<br>you’re ignoring half your muscle.'],
  [45.4, 'That’s like trying to fill a bucket<br>with half the holes still open.'],
  [49.0, 'Now, you’ve probably heard this one.'],
  [50.6, '“Train legs, and your arms grow too,<br>because squats boost your hormones.”'],
  [54.4, 'Is that true?'],
  [55.8, 'Stick with me, because the real answer<br>is more interesting than the myth.'],
  [59.1, 'I’ll come back to it in a minute.'],
  [60.6, 'First, think about what a heavy squat<br>or deadlift actually asks of you.'],
  [64.7, 'Your legs drive the weight.'],
  [66.3, 'But your back, your core, your grip —<br>they all have to hold everything together.'],
  [70.7, 'That’s why people who train legs seriously<br>usually get stronger everywhere.'],
  [74.6, 'A stronger base means a heavier bench, a steadier overhead press,<br>and better posture all day long.'],
  [80.3, 'Quick pause.'],
  [81.5, 'If this is already changing how you see leg day,<br>hit subscribe and turn on notifications.'],
  [85.4, 'The next video is all about building<br>a leg workout that actually works.'],
  [89.0, 'Okay. Back to the hormone myth.'],
  [91.5, 'Yes, heavy leg training does raise hormones<br>like testosterone and growth hormone.'],
  [95.6, 'But the spike is small,<br>and it fades within about an hour.'],
  [99.4, 'When scientists actually tested it, that short spike<br>didn’t make arms grow any faster.'],
  [104.1, 'So what does make your arms grow?'],
  [106.2, 'Training your arms. Hard.<br>With progressive overload.'],
  [110.0, 'But here’s the twist.'],
  [112.4, 'Leg day still makes you look bigger.'],
  [114.9, 'Because a full, balanced physique — big legs, strong hips,<br>a solid lower body — makes your whole frame look more powerful.'],
  [123.2, 'Even your upper body looks bigger<br>next to strong legs.'],
  [126.6, 'And this one matters<br>long after your gym selfies.'],
  [129.9, 'Strong legs protect your knees<br>and your lower back.'],
  [133.2, 'They keep you fast, stable,<br>and hard to knock over.'],
  [136.6, 'Studies keep showing that leg strength is linked to<br>living longer and staying independent as you age.'],
  [143.3, 'Leg day isn’t just for looks.<br>It’s insurance for the rest of your life.'],
  [147.2, 'So let’s recap.'],
  [149.6, 'Half your muscle is in your legs.'],
  [151.6, 'Leg training makes you stronger everywhere.'],
  [154.4, 'It won’t magically grow your arms —<br>but it makes your whole physique look bigger.'],
  [158.7, 'And it keeps your body working for decades.'],
  [161.5, 'So next time you’re tempted<br>to skip leg day…'],
  [165.1, 'don’t.'],
  [165.7, 'Squat. Lunge. Deadlift.<br>Push yourself.'],
  [168.8, 'And if you want the exact leg workout to do next,<br>subscribe right now, so you don’t miss it.'],
  [174.8, 'I’m the Dizzo guy.'],
  [176.1, 'Train smart.<br>Never skip leg day.'],
];
const END = 179.6;
function capAt(T) {
  let i = 0; while (i + 1 < CAPS.length && CAPS[i + 1][0] <= T) i++;
  const a = CAPS[i][0], b = i + 1 < CAPS.length ? CAPS[i + 1][0] : END;
  const o = K.smooth((T - a) / .18) * (1 - K.smooth((T - (b - .12)) / .12));
  return `<span style="opacity:${o.toFixed(3)}">${CAPS[i][1]}</span>`;
}

// ---------- shot timeline (cuts sit in voice pauses) ----------
const CUTS = [0, 7.06, 8.29, 15.10, 21.85, 27.01, 28.93, 34.87, 37.82, 41.10, 48.71, 54.22, 60.33, 64.58, 70.55,
  80.03, 88.84, 91.35, 99.18, 103.91, 110.52, 112.16, 122.98, 126.35, 129.70, 136.41, 142.99, 146.98, 149.25,
  161.17, 164.72, 168.88, 174.59, END];
let N = 0;
/** S(def, make): next shot in CUTS; make(st) returns {scene, camera, update(t, k)}; st = absolute start. */
function S(def, make) {
  const i = N++, st = CUTS[i], dur = +(CUTS[i + 1] - st).toFixed(3);
  K.shot(Object.assign({ dur, hud: false, caption: t => capAt(st + t) }, def, { setup: () => make(st) }));
}

// ---------- helpers ----------
const YEL = '#ffd320', ORG = '#ff4f1f';
const R = K.ramp, sm = K.smooth;
function guy(scene, { legs = 1, x = 0, z = 0, ry = 0 } = {}) {
  const g = K.dizzo(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  if (legs !== 1) ['legL', 'legR'].forEach(n => g.parts[n].scale.set(legs, 1, legs));
  return g;
}
/** barbell resting on the upper back, hands on the bar */
function backBar(g) {
  const bb = K.barbell(); bb.position.set(0, .6, -.24); g.parts.torso.add(bb); return bb;
}
function barHands(g) {
  const p = g.parts; p.armL.rotation.z = -1.25; p.armR.rotation.z = 1.25; p.armL.rotation.x = p.armR.rotation.x = .35;
  p.elbowL.rotation.z = -1.65; p.elbowR.rotation.z = 1.65;
}
/** deadlift hinge; d = 0 lockout .. 1 bar on floor */
function deadlift(g, d) {
  const p = g.parts, hip = .95 * d, knee = .75 * d;
  p.legL.rotation.x = p.legR.rotation.x = -hip; p.kneeL.rotation.x = p.kneeR.rotation.x = knee;
  p.torso.rotation.x = 1.05 * d; p.armL.rotation.x = p.armR.rotation.x = -1.05 * d;
  p.armL.rotation.z = -.05; p.armR.rotation.z = .05;
  g.position.y = g.baseY - (.9 - (.46 * Math.cos(hip) + .44 * Math.cos(hip - knee)));
}
/** forward lunge; d = 0 standing .. 1 bottom */
function lunge(g, d) {
  const p = g.parts;
  p.legL.rotation.x = -1.25 * d; p.kneeL.rotation.x = 1.3 * d;
  p.legR.rotation.x = .55 * d; p.kneeR.rotation.x = 1.35 * d;
  g.position.y = g.baseY - .36 * d;
}
/** keep a barbell in both hands (deadlift) */
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function barInHands(g, bar) {
  g.updateMatrixWorld(true);
  g.parts.handL.localToWorld(_v.set(0, -.38, 0)); g.parts.handR.localToWorld(_w.set(0, -.38, 0));
  bar.position.copy(_v).add(_w).multiplyScalar(.5); bar.rotation.y = g.rotation.y;
}
const card = (h, b) => `<h4>${h}</h4><b>${b}</b>`;
const list = (h, items, t, times) => `<h4>${h}</h4>` + items.map((s, i) => {
  const a = R(t, times[i], .35);
  return `<div style="font-family:Georgia,serif;font-size:1.35em;color:#fff;margin:.35em 0;opacity:${a};transform:translateX(${(1 - a) * 1.2}em)"><span style="color:${YEL}">✓</span> ${s}</div>`;
}).join('');
const sub = (h) => `<h4>${h}</h4><div style="display:inline-block;background:${ORG};color:#fff;font-weight:800;letter-spacing:.12em;padding:.45em 1.3em;border-radius:.3em;font-size:1.4em">SUBSCRIBE</div>`;

// =====================================================================
// 0  0.00–7.06  chest-only guy with skinny legs
S({}, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { legs: .5 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.4, 1.3, 6.2], [.6, 1.2, 4.8], [0, 1.05, 0]);
    D.reset(g); D.idle(g, t, .08); D.flex(g, R(t, .6, .5) * .9 + Math.sin(t * 3) * .04); D.talk(g, st + t);
  } };
});
// 1  7.06–8.29  LEG DAY title over a barbell squat
S({ title: 'LEG DAY' }, st => {
  const scene = K.gym(), cam = K.camera(30), g = guy(scene, { ry: .5 }); backBar(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-1.6, .5, 4.4], [-1.3, .45, 3.9], [0, 1.1, 0]);
    D.reset(g); barHands(g); D.squat(g, D.rep(t, 1.6, 0) * .9, false); D.talk(g, st + t);
  } };
});
// 2  8.29–15.10  talking, flexes on "even your arms"
S({}, st => {
  const scene = K.gym(), cam = K.camera(32), g = guy(scene, { ry: -.15 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.5, 1.75, 3.6], [-.3, 1.7, 2.9], [0, 1.6, 0]);
    D.reset(g); D.idle(g, t, .12); D.brows(g, .4 * R(t, 3.2, .4)); D.flex(g, R(st + t, 14.0, .45)); D.talk(g, st + t);
  } };
});
// 3  15.10–21.85  intro wave
S({}, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { ry: .15 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [2.6, 1.9, 7.5], [1.4, 1.65, 5.2], [0, 1.35, 0]);
    D.reset(g); D.idle(g, t, .1); D.wave(g, t, R(t, .2, .4) * (1 - R(t, 2.2, .4))); D.talk(g, st + t);
  } };
});
// 4  21.85–27.01  soft subscribe
S({ card: t => sub('New here?') }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { x: 1.4, ry: -.3 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.5, 6], [.4, 1.5, 5.4], [.4, 1.3, 0]);
    D.reset(g); D.idle(g, t, .06); D.point(g, R(t, .4, .4) * (1 - R(t, 4.3, .4)), .3); D.talk(g, st + t);
  } };
});
// 5  27.01–28.93  "Let's talk legs" — bodyweight squats
S({ title: 'LET’S TALK LEGS' }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { ry: PI / 2 - .3 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.0, 5.6], [.2, .9, 5.0], [0, .9, 0]);
    D.reset(g); D.squat(g, D.rep(t, 1.4, .1) * .85); D.talk(g, st + t);
  } };
});
// 6  28.93–34.87  half of your muscle is below the waist
S({ card: t => `<h4>Muscle below the waist</h4><b style="color:${YEL}">≈ ${Math.round(50 * sm((t - 2.4) / 1.4))}%</b>` }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: -2.3, ry: .4 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.2, 1.4, 6.6], [-.5, 1.1, 5.8], [-.6, 1.0, 0]);
    D.reset(g); D.idle(g, t, .08); D.talk(g, st + t);
  } };
});
// 7  34.87–37.82  quads, hamstrings, glutes, calves (lunges)
S({ hud: true, leftLabel: 'MUSCLE', rightLabel: 'WORKING', value: (t) => ['QUADS', 'HAMSTRINGS', 'GLUTES', 'CALVES'][Math.min(3, Math.floor(Math.max(0, t + 34.87 - 35.1) / .62))], status: 'LEGS' }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { ry: PI / 2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.0, 5.6], [.3, 1.0, 5.0], [0, .9, 0]);
    D.reset(g); lunge(g, D.rep(t, 1.5, .1)); D.talk(g, st + t);
  } };
});
// 8  37.82–41.10  glutes are the largest muscle
S({ card: () => card('Largest muscle in the body', 'Glutes') }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { x: 2.4, ry: PI / 2 + .6 }); backBar(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.2, 1.3, 6.4], [1.0, 1.2, 5.8], [.8, 1.0, 0]);
    D.reset(g); barHands(g); D.squat(g, D.rep(t, 1.6, .2) * .9, false); D.talk(g, st + t);
  } };
});
// 9  41.10–48.71  upper body only = half your muscle ignored
S({ hud: true, leftLabel: 'MUSCLE TRAINED', value: '50%', rightLabel: 'LEGS', status: 'SKIPPED', statusColor: '#ff6b4a' }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { legs: .5, ry: -.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.4, 1.2, 5.6], [-.2, 1.1, 4.4], [0, .95, 0]);
    D.reset(g); D.idle(g, t, .1); D.flex(g, R(t, .5, .5) * (1 - R(t, 3.9, .4))); D.brows(g, -.5 * R(t, 4.3, .4)); D.talk(g, st + t);
  } };
});
// 10  48.71–54.22  the hormone myth (curls in the background)
S({ card: t => t > 1.7 ? card('Gym myth', '“Squats boost hormones,<br>so your arms grow”') : '' }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: 1.9, ry: -.5 });
  const dl = K.dumbbell(), dr = K.dumbbell(); scene.add(dl, dr); const v = new THREE.Vector3();
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.5, 6.4], [.3, 1.45, 5.8], [.6, 1.3, 0]);
    D.reset(g); D.idle(g, t, 0); D.curl(g, D.rep(t, 1.5, .3)); D.talk(g, st + t);
    g.updateMatrixWorld(true);
    [[dl, 'elbowL'], [dr, 'elbowR']].forEach(([d, e]) => { const el = g.parts[e]; el.localToWorld(v.set(0, -.38, 0)); d.position.copy(v); d.quaternion.copy(el.getWorldQuaternion(new THREE.Quaternion())); d.rotateY(PI / 2); });
  } };
});
// 11  54.22–60.33  "Is that true?" — close-up, raised brows
S({ hud: true, leftLabel: 'CLAIM', value: 'ARMS GROW', rightLabel: 'VERDICT', status: '???', statusColor: YEL }, st => {
  const scene = K.gym(), cam = K.camera(30), g = guy(scene, { ry: .2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 2.0, 3.0], [.5, 1.95, 2.3], [0, 1.82, 0]);
    D.reset(g); D.idle(g, t, .1); D.brows(g, -.7 * R(t, .2, .3) * (1 - R(t, 1.6, .4)) + .5 * R(t, 4.9, .3));
    g.parts.head.rotation.z = .12 * R(t, .2, .3) * (1 - R(t, 1.6, .4)); D.talk(g, st + t);
  } };
});
// 12  60.33–64.58  heavy barbell squat
S({ hud: true, value: t => String(D.reps(t, 1.8, .3)), status: 'SQUAT', sub: 'HEAVY' }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { ry: PI / 2 - .35 }); backBar(g);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.9, 1.3, 6.2], [.5, 1.1, 5.0], [0, 1.0, 0]);
    D.reset(g); barHands(g); D.squat(g, D.rep(t, 1.8, .3) * .92, false); D.talk(g, st + t);
  } };
});
// 13  64.58–70.55  deadlift: legs, back, core, grip
S({ hud: true, leftLabel: 'DEADLIFT', value: t => String(D.reps(t, 2.0, .3)), rightLabel: 'WORKING',
  status: t => { const T = t + 64.58; return T < 66.4 ? 'LEGS' : T < 67.3 ? 'BACK' : T < 67.9 ? 'CORE' : 'GRIP'; } }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { ry: PI / 2 - .3 });
  const bar = K.barbell(); scene.add(bar);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.6, 1.0, 5.4], [.3, .95, 4.6], [0, .85, 0]);
    D.reset(g); deadlift(g, 1 - D.rep(t, 2.0, .3)); D.talk(g, st + t); barInHands(g, bar);
  } };
});
// 14  70.55–80.03  stronger everywhere
S({ card: t => list('Stronger everywhere', ['Heavier bench', 'Steadier overhead press', 'Better posture'], t + 70.55, [75.5, 76.6, 78.3]) }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: 2.8, ry: -.45 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.5, 6.8], [.5, 1.45, 6.2], [.7, 1.3, 0]);
    D.reset(g); D.idle(g, t, .08); D.flex(g, R(t, .6, .5) * (1 - R(t, 4.0, .5))); D.talk(g, st + t);
  } };
});
// 15  80.03–88.84  mid-video subscribe
S({ card: t => sub('Quick pause') + `<div style="margin-top:.6em;font-size:.9em;opacity:.85">+ turn on notifications</div>` }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: -2.6, ry: .45 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.2, 1.6, 6.6], [-.5, 1.55, 5.6], [-.6, 1.3, 0]);
    D.reset(g); D.idle(g, t, .08); D.wave(g, t, R(t, .3, .4) * (1 - R(t, 2.6, .4))); D.talk(g, st + t);
  } };
});
// 16  88.84–91.35  back to the hormone myth
S({ title: 'THE HORMONE MYTH' }, st => {
  const scene = K.gym(), cam = K.camera(32), g = guy(scene, { ry: -.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.8, 1.8, 3.8], [-.5, 1.75, 3.2], [0, 1.6, 0]);
    D.reset(g); D.idle(g, t, .08); D.talk(g, st + t);
  } };
});
// 17  91.35–99.18  the spike is small and fades within an hour
function spikeChart(t) {
  const W = 420, H = 170, pts = [];
  for (let m = 0; m <= 90; m += 2) { const y = m < 8 ? 0 : m < 18 ? (m - 8) / 10 : Math.max(0, 1 - (m - 18) / 44) ** 1.4; pts.push([20 + m / 90 * (W - 40), H - 30 - y * (H - 60)]); }
  const n = Math.max(2, Math.round(pts.length * sm(t / 4.2)));
  const d = pts.slice(0, n).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const lab = a => `opacity:${a};font:600 13px Inter,Arial,sans-serif;fill:#f3ead8`;
  return `<h4>Hormones after heavy leg training</h4><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="width:24em;height:auto">
    <line x1="20" y1="${H - 30}" x2="${W - 20}" y2="${H - 30}" stroke="#f3ead8" stroke-opacity=".4"/>
    <path d="${d}" fill="none" stroke="${YEL}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    <text x="20" y="${H - 10}" style="${lab(1)}">0 min</text><text x="${W - 70}" y="${H - 10}" style="${lab(1)}">90 min</text>
    <text x="${20 + 60 / 90 * (W - 40) - 20}" y="${H - 42}" style="${lab(R(t, 4.4, .4))}">back to normal</text></svg>`;
}
S({ card: t => spikeChart(t) }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: 2.9, ry: -.5 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.4, 1.5, 6.6], [.7, 1.5, 6.0], [.9, 1.3, 0]);
    D.reset(g); D.idle(g, t, .08); D.talk(g, st + t);
  } };
});
// 18  99.18–103.91  tested: no extra arm growth
function bars(t) {
  const b = (lbl, a) => `<div style="width:7em;text-align:center"><div style="height:${6 * a}em;background:${YEL};border-radius:.2em .2em 0 0;margin:0 auto;width:4em"></div><div style="font-size:.75em;margin-top:.5em;opacity:.85">${lbl}</div></div>`;
  const a = sm((t - .6) / 1.2);
  return `<h4>Arm growth when tested</h4><div style="display:flex;gap:2em;justify-content:center;align-items:flex-end;height:8.2em">${b('Arms only', a)}${b('Arms + legs first', a)}</div><div style="margin-top:.6em;font-size:1.05em;color:${YEL};opacity:${R(t, 2.2, .4)}">No difference</div>`;
}
S({ card: t => bars(t) }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: -2.9, ry: .5 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.4, 1.5, 6.6], [-.7, 1.5, 6.0], [-.9, 1.3, 0]);
    D.reset(g); D.idle(g, t, .08); D.talk(g, st + t);
  } };
});
// 19  103.91–110.52  what grows arms: training arms
S({ hud: true, value: t => String(D.reps(t, 1.4, .4)), status: 'BICEPS', sub: 'PROGRESSIVE OVERLOAD' }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { ry: -.5 });
  const dl = K.dumbbell(), dr = K.dumbbell(); scene.add(dl, dr); const v = new THREE.Vector3();
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-2.8, 1.6, 4.4], [-2.1, 1.5, 3.4], [0, 1.3, 0]);
    D.reset(g); D.idle(g, t, 0); const c = D.rep(t, 1.4, .4); D.curl(g, c); D.brows(g, c * .7); D.talk(g, st + t);
    g.updateMatrixWorld(true);
    [[dl, 'elbowL'], [dr, 'elbowR']].forEach(([d, e]) => { const el = g.parts[e]; el.localToWorld(v.set(0, -.38, 0)); d.position.copy(v); d.quaternion.copy(el.getWorldQuaternion(new THREE.Quaternion())); d.rotateY(PI / 2); });
  } };
});
// 20  110.52–112.16  the twist
S({ title: 'THE TWIST' }, st => {
  const scene = K.gym(), cam = K.camera(30), g = guy(scene);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.9, 3.4], [0, 1.85, 2.9], [0, 1.7, 0]);
    D.reset(g); D.idle(g, t, .05); D.brows(g, .6); D.talk(g, st + t);
  } };
});
// 21  112.16–122.98  balanced physique: slow orbit, strong legs
S({}, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { legs: 1.25 });
  return { scene, camera: cam, update(t, k) {
    const a = -.7 + 1.4 * sm(k), r = 5.4 - .8 * sm(k);
    cam.position.set(Math.sin(a) * r, 1.1 + .3 * sm(k), Math.cos(a) * r); cam.lookAt(0, 1.05, 0);
    D.reset(g); D.idle(g, t, .06); D.flex(g, R(t, .8, .6) * (1 - R(t, 9.8, .5))); D.talk(g, st + t);
  } };
});
// 22  122.98–126.35  skipped legs vs trained legs
S({ hud: true, leftLabel: 'LEFT', value: 'SKIPS LEGS', rightLabel: 'RIGHT', status: 'TRAINS LEGS', statusColor: YEL }, st => {
  const scene = K.gym(), cam = K.camera(36);
  const a = guy(scene, { legs: .5, x: -1.1, ry: .2 }), b = guy(scene, { legs: 1.25, x: 1.1, ry: -.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, 1.35, 7.0], [0, 1.3, 6.2], [0, 1.25, 0]);
    [a, b].forEach(g => { D.reset(g); D.idle(g, t, .05); D.flex(g, R(t, .2, .4)); });
    D.talk(b, st + t);
  } };
});
// 23  126.35–129.70  long after gym selfies — outdoors at dusk
function park(scene) {
  [[-5, -6, 1.3, 3], [6, -8, 1.5, 7], [-9, -14, 1.6, 11], [11, -12, 1.4, 5], [-3, -18, 1.4, 9]].forEach(a => scene.add(K.tree(...a)));
  scene.add(K.mountain(-14, -40, 2.2), K.mountain(16, -46, 2.6));
}
S({}, st => {
  const scene = K.outdoor({ mood: 'dusk' }), cam = K.camera(36); park(scene); const g = guy(scene, { ry: PI - .4 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1.8, 1.4, 3.6], [1.2, 1.5, 2.8], [0, 1.5, -2]);
    D.reset(g); D.idle(g, t, .15); D.talk(g, st + t);
  } };
});
// 24  129.70–136.41  knees, lower back, stable
S({ hud: true, leftLabel: 'PROTECTS', value: t => t + 129.7 < 131.9 ? 'KNEES' : t + 129.7 < 133.2 ? 'LOWER BACK' : 'BALANCE', rightLabel: 'LEGS', status: 'STRONG' }, st => {
  const scene = K.outdoor({ mood: 'dusk' }), cam = K.camera(34); park(scene); const g = guy(scene, { ry: PI / 2 - .4 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.8, 1.1, 5.8], [.4, 1.0, 4.8], [0, .95, 0]);
    D.reset(g); D.squat(g, D.rep(t, 1.8, .3) * .85); D.talk(g, st + t);
  } };
});
// 25  136.41–142.99  studies: leg strength and longevity
S({ card: t => card('What the research shows', 'Stronger legs →<br>longer, more independent life') }, st => {
  const scene = K.outdoor({ mood: 'dusk' }), cam = K.camera(36); park(scene); const g = guy(scene, { x: -2.9, ry: .45 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.4, 1.5, 6.8], [-.6, 1.5, 6.2], [-.8, 1.3, 0]);
    D.reset(g); D.idle(g, t, .08); D.talk(g, st + t);
  } };
});
// 26  142.99–146.98  insurance for life
S({}, st => {
  const scene = K.outdoor({ mood: 'dusk' }), cam = K.camera(32); park(scene); const g = guy(scene, { ry: .1 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.5, 1.6, 4.6], [.2, 1.7, 3.4], [0, 1.5, 0]);
    D.reset(g); D.idle(g, t, .08); g.parts.head.rotation.x += .12 * Math.max(0, Math.sin(Math.max(0, t - 1.3) * 5)) * (1 - R(t, 2.6, .3)); D.talk(g, st + t);
  } };
});
// 27  146.98–149.25  recap title
S({ title: 'RECAP' }, st => {
  const scene = K.gym(), cam = K.camera(32), g = guy(scene, { ry: .2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [1, 1.7, 4.4], [.7, 1.65, 3.8], [0, 1.4, 0]);
    D.reset(g); D.idle(g, t, .08); D.talk(g, st + t);
  } };
});
// 28  149.25–161.17  recap list
S({ card: t => list('Recap', ['Half your muscle is in your legs', 'Stronger everywhere', 'A bigger-looking physique', 'Healthy for decades'], t + 149.25, [149.7, 151.7, 154.5, 158.8]) }, st => {
  const scene = K.gym(), cam = K.camera(36), g = guy(scene, { x: 3.0, ry: -.5, legs: 1.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.3, 1.5, 6.8], [.7, 1.5, 6.2], [.9, 1.3, 0]);
    D.reset(g); D.idle(g, t, .08); D.point(g, .5 * (R(t, .4, .3) * (1 - R(t, 1.4, .3)) + R(t, 2.4, .3) * (1 - R(t, 3.4, .3)) + R(t, 5.2, .3) * (1 - R(t, 6.2, .3)) + R(t, 9.5, .3) * (1 - R(t, 10.5, .3)))); D.talk(g, st + t);
  } };
});
// 29  161.17–164.72  tempted to skip
S({}, st => {
  const scene = K.gym(), cam = K.camera(32), g = guy(scene, { ry: -.1 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [-.3, 1.8, 4.2], [-.2, 1.75, 3.2], [0, 1.6, 0]);
    D.reset(g); D.idle(g, t, .1); D.brows(g, -.6 * R(t, 1.6, .4)); D.talk(g, st + t);
  } };
});
// 30  164.72–168.88  don't. squat, lunge, deadlift, push yourself
S({ hud: true, leftLabel: 'DON’T SKIP', value: t => { const T = t + 164.72; return T < 165.78 ? '' : T < 166.86 ? 'SQUAT' : T < 167.62 ? 'LUNGE' : T < 168.3 ? 'DEADLIFT' : 'PUSH'; }, rightLabel: 'LEG DAY', status: 'GO' }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { ry: PI / 2 - .35 });
  const bar = K.barbell(); scene.add(bar);
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.8, 1.2, 5.8], [.4, 1.1, 4.8], [0, .95, 0]);
    const T = st + t; D.reset(g); bar.visible = false;
    if (T < 165.78) D.idle(g, t, .05);
    else if (T < 166.86) D.squat(g, Math.sin(PI * (T - 165.78) / 1.08) * .85);
    else if (T < 167.62) lunge(g, Math.sin(PI * (T - 166.86) / .76));
    else if (T < 168.3) { bar.visible = true; deadlift(g, 1 - Math.sin(PI * .5 * Math.min(1, (T - 167.62) / .5))); }
    else D.flex(g, R(T, 168.3, .3));
    D.talk(g, T); if (bar.visible) barInHands(g, bar);
  } };
});
// 31  168.88–174.59  final subscribe
S({ card: t => sub('Next: the leg workout') }, st => {
  const scene = K.gym(), cam = K.camera(34), g = guy(scene, { x: 1.4, ry: -.3, legs: 1.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [.2, 1.5, 6], [.4, 1.5, 5.3], [.4, 1.3, 0]);
    D.reset(g); D.idle(g, t, .06); D.point(g, R(t, 3.4, .4), .3); D.talk(g, st + t);
  } };
});
// 32  174.59–179.60  sign-off at sunset
S({}, st => {
  const scene = K.outdoor({ mood: 'dusk' }), cam = K.camera(36); park(scene); const g = guy(scene, { legs: 1.2 });
  return { scene, camera: cam, update(t, k) {
    K.dolly(cam, k, [0, .9, 6.8], [0, 1.15, 5.0], [0, 1.4, 0]);
    D.reset(g); D.idle(g, t, .05); const f = R(t, 1.7, .45);
    if (f > 0) D.flex(g, f); else D.wave(g, t, R(t, .2, .3) * (1 - R(t, 1.3, .3))); D.talk(g, st + t);
  } };
});
