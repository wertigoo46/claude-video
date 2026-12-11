/**
 * Geometry for the animated exercise figures. Pure TypeScript (no React, no imports), so it is
 * unit tested and can also be rendered outside the app for visual checks.
 *
 * A demo describes two key poses (start and end) of a simple figure seen from the side or the
 * front. Hands and feet are targets; elbows and knees are solved with two-bone inverse
 * kinematics, so a foot that stays put in both poses stays planted during the whole movement.
 *
 * Angles are in degrees: 0 = straight up, 90 = towards the way the figure faces (+x),
 * 180 = straight down, -90 = behind. Screen coordinates: y grows downwards.
 */

export type Vec = { x: number; y: number };

/** An absolute point, or a direction and distance from the shoulder or hip. */
export type Target = Vec | { from: 'shoulder' | 'hip'; deg: number; d: number; followTorso?: boolean };

export type Pose = {
  hip: Vec;
  /** Direction from hip to shoulder. */
  torso: number;
  /** Extra head tilt relative to the torso. */
  head?: number;
  hand: Target;
  foot: Target;
  /** Far-side limbs. Default: the near target, shifted (side view) or mirrored (front view). */
  farHand?: Target;
  farFoot?: Target;
  /** Direction from ankle to toes. Default 90 (pointing forward). */
  toe?: number;
  farToe?: number;
};

export type Prop =
  | { kind: 'barbell' }
  | { kind: 'dumbbell'; hands?: 'both' | 'near' }
  | { kind: 'kettlebell' }
  | { kind: 'wheel' }
  | { kind: 'bench'; a: Vec; b: Vec; legs?: boolean }
  | { kind: 'rail'; a: Vec; b: Vec }
  /** A fixed bar seen end-on; `frame` draws its support: a post to the floor or a beam. */
  | { kind: 'bar'; at: Vec; frame?: 'post' | 'beam' }
  | { kind: 'cable'; anchor: Vec; handle?: 'bar' | 'rope' }
  | { kind: 'lever'; pivot: Vec }
  | { kind: 'roller'; side: 'front' | 'back' }
  | { kind: 'footplate' };

export type Segment = 'torso' | 'upperArm' | 'forearm' | 'thigh' | 'shin' | 'glutes';

export type Demo = {
  view: 'side' | 'front';
  start: Pose;
  end: Pose;
  props?: Prop[];
  /** Draw the floor line (false for hanging exercises). Default true. */
  floor?: boolean;
  /** Which side elbows and knees bend towards (a direction, not a point). */
  hints?: { elbow?: Vec; knee?: Vec; farElbow?: Vec; farKnee?: Vec };
  /** Front view only: shortens the torso and neck for a figure bent towards the viewer. */
  torsoScale?: number;
  /** Highlighted in gold as the main working muscle. */
  muscle?: Segment[];
};

export const BODY = {
  torso: 50,
  neck: 7,
  headR: 11,
  upperArm: 30,
  forearm: 28,
  thigh: 41,
  shin: 39,
  foot: 13,
  /** Half the distance between the shoulders / hips in the front view. */
  shoulderHalf: 17,
  hipHalf: 9,
} as const;

export const FLOOR_Y = 186;
/** Side view: where the far limbs sit relative to the near ones, so both are visible. */
const FAR_OFFSET: Vec = { x: -5, y: -3 };

// ---------------------------------------------------------------------------
// Vector helpers
// ---------------------------------------------------------------------------

const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: Vec, b: Vec): Vec => ({ x: a.x - b.x, y: a.y - b.y });
const scale = (a: Vec, k: number): Vec => ({ x: a.x * k, y: a.y * k });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpVec = (a: Vec, b: Vec, k: number): Vec => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** Unit vector for an angle in this file's convention (0 = up, 90 = forward). */
export function dir(deg: number): Vec {
  const r = (deg * Math.PI) / 180;
  return { x: Math.sin(r), y: -Math.cos(r) };
}
const polar = (from: Vec, deg: number, d: number) => add(from, scale(dir(deg), d));

/**
 * Two-bone IK: places the middle joint so the chain reaches from `root` towards `target`,
 * bending towards `hint`. If the target is out of reach the limb points straight at it.
 */
export function solveLimb(root: Vec, target: Vec, l1: number, l2: number, hint: Vec): { joint: Vec; end: Vec } {
  const v = sub(target, root);
  const d = Math.hypot(v.x, v.y) || 0.0001;
  const u = scale(v, 1 / d);
  const reach = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const cos = (l1 * l1 + reach * reach - l2 * l2) / (2 * l1 * reach);
  const a = Math.acos(Math.min(1, Math.max(-1, cos)));
  const rot = (s: number): Vec => ({ x: u.x * Math.cos(s) - u.y * Math.sin(s), y: u.x * Math.sin(s) + u.y * Math.cos(s) });
  const c1 = rot(a);
  const c2 = rot(-a);
  const pick = c1.x * hint.x + c1.y * hint.y >= c2.x * hint.x + c2.y * hint.y ? c1 : c2;
  return { joint: add(root, scale(pick, l1)), end: add(root, scale(u, reach)) };
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

export type Side = { shoulder: Vec; elbow: Vec; hand: Vec; hip: Vec; knee: Vec; ankle: Vec; toe: Vec };
export type Skeleton = {
  view: 'side' | 'front';
  hipC: Vec;
  shoulderC: Vec;
  head: Vec;
  near: Side;
  far: Side;
  torsoDeg: number;
  /** How far the furthest hand or foot falls short of its target (0 when every limb reaches). */
  shortfall: number;
};

function resolve(t: Target, shoulder: Vec, hip: Vec, torso: number): Vec {
  if ('x' in t) return t;
  const base = t.from === 'shoulder' ? shoulder : hip;
  return polar(base, t.deg + (t.followTorso ? torso : 0), t.d);
}

function blendTarget(a: Target, b: Target, k: number, shoulder: Vec, hip: Vec, torso: number): Vec {
  if (!('x' in a) && !('x' in b) && a.from === b.from && !!a.followTorso === !!b.followTorso) {
    return resolve({ from: a.from, deg: lerp(a.deg, b.deg, k), d: lerp(a.d, b.d, k), followTorso: a.followTorso }, shoulder, hip, torso);
  }
  return lerpVec(resolve(a, shoulder, hip, torso), resolve(b, shoulder, hip, torso), k);
}

const mirror = (p: Vec, cx: number): Vec => ({ x: 2 * cx - p.x, y: p.y });
const mirrorDir = (v: Vec): Vec => ({ x: -v.x, y: v.y });

const DEFAULT_ELBOW: Vec = { x: -0.3, y: 1 };
const DEFAULT_KNEE: Vec = { x: 0.5, y: -1 };

/** The figure at progress k (0 = start pose, 1 = end pose). */
export function skeletonAt(demo: Demo, k: number): Skeleton {
  const { start: s, end: e } = demo;
  const front = demo.view === 'front';
  const tScale = front ? (demo.torsoScale ?? 1) : 1;
  const hipC = lerpVec(s.hip, e.hip, k);
  const torsoDeg = lerp(s.torso, e.torso, k);
  const shoulderC = polar(hipC, torsoDeg, BODY.torso * tScale);
  const head = polar(shoulderC, torsoDeg + lerp(s.head ?? 0, e.head ?? 0, k), (BODY.neck + BODY.headR) * tScale);

  const nearShoulder = front ? add(shoulderC, { x: BODY.shoulderHalf, y: 0 }) : shoulderC;
  const nearHip = front ? add(hipC, { x: BODY.hipHalf, y: 0 }) : hipC;
  const farShoulder = front ? add(shoulderC, { x: -BODY.shoulderHalf, y: 0 }) : add(shoulderC, FAR_OFFSET);
  const farHip = front ? add(hipC, { x: -BODY.hipHalf, y: 0 }) : add(hipC, FAR_OFFSET);

  const hand = blendTarget(s.hand, e.hand, k, nearShoulder, nearHip, torsoDeg);
  const foot = blendTarget(s.foot, e.foot, k, nearShoulder, nearHip, torsoDeg);
  const explicitFar = (a?: Target, b?: Target) => (a && b ? blendTarget(a, b, k, farShoulder, farHip, torsoDeg) : null);
  const derive = (p: Vec) => (front ? mirror(p, hipC.x) : add(p, FAR_OFFSET));
  const farHand = explicitFar(s.farHand, e.farHand) ?? derive(hand);
  const farFoot = explicitFar(s.farFoot, e.farFoot) ?? derive(foot);

  const h = demo.hints ?? {};
  const elbowHint = h.elbow ?? DEFAULT_ELBOW;
  const kneeHint = h.knee ?? DEFAULT_KNEE;
  const farElbowHint = h.farElbow ?? (front ? mirrorDir(elbowHint) : elbowHint);
  const farKneeHint = h.farKnee ?? (front ? mirrorDir(kneeHint) : kneeHint);

  const toeDeg = lerp(s.toe ?? 90, e.toe ?? 90, k);
  const farToeDeg = lerp(s.farToe ?? s.toe ?? 90, e.farToe ?? e.toe ?? 90, k);
  const footLen = front ? BODY.foot * 0.55 : BODY.foot;

  const side = (shoulder: Vec, hip: Vec, handT: Vec, footT: Vec, eh: Vec, kh: Vec, toe: number, mirrored: boolean): Side => {
    const arm = solveLimb(shoulder, handT, BODY.upperArm, BODY.forearm, eh);
    const leg = solveLimb(hip, footT, BODY.thigh, BODY.shin, kh);
    const toeDir = dir(toe);
    return {
      shoulder,
      elbow: arm.joint,
      hand: arm.end,
      hip,
      knee: leg.joint,
      ankle: leg.end,
      toe: add(leg.end, scale(mirrored ? mirrorDir(toeDir) : toeDir, footLen)),
    };
  };

  const near = side(nearShoulder, nearHip, hand, foot, elbowHint, kneeHint, toeDeg, false);
  const farSide = side(farShoulder, farHip, farHand, farFoot, farElbowHint, farKneeHint, farToeDeg, front);
  const shortfall = Math.max(dist(near.hand, hand), dist(near.ankle, foot), dist(farSide.hand, farHand), dist(farSide.ankle, farFoot));

  return {
    view: demo.view,
    shortfall,
    hipC,
    shoulderC,
    head,
    torsoDeg,
    near,
    far: farSide,
  };
}

// ---------------------------------------------------------------------------
// Drawing primitives
// ---------------------------------------------------------------------------

export type Role = 'near' | 'far' | 'muscle' | 'muscleFar' | 'equipment' | 'plate' | 'bench' | 'cable' | 'floor';
export type Prim =
  | { kind: 'line'; a: Vec; b: Vec; w: number; role: Role }
  | { kind: 'circle'; c: Vec; r: number; role: Role; stroke?: Role; sw?: number };

const W = { limb: 9, torso: 14, foot: 7 } as const;

/** Everything to draw for one frame, back to front. */
export function framePrims(demo: Demo, k: number): Prim[] {
  const sk = skeletonAt(demo, k);
  const out: Prim[] = [];
  const muscle = new Set(demo.muscle ?? []);
  const props = demo.props ?? [];
  const line = (a: Vec, b: Vec, w: number, role: Role) => out.push({ kind: 'line', a, b, w, role });
  const circle = (c: Vec, r: number, role: Role, stroke?: Role, sw?: number) => out.push({ kind: 'circle', c, r, role, stroke, sw });
  // In the front view both sides are equally close, so they share one colour.
  const shade = (far: boolean) => far && demo.view === 'side';
  const tone = (seg: Segment, far: boolean): Role => (muscle.has(seg) ? (shade(far) ? 'muscleFar' : 'muscle') : shade(far) ? 'far' : 'near');

  // Fixed props behind the figure
  for (const p of props) {
    if (p.kind === 'bench') {
      if (p.legs) {
        const inset = 0.12;
        for (const t of [inset, 1 - inset]) {
          const top = lerpVec(p.a, p.b, t);
          line(top, { x: top.x, y: FLOOR_Y }, 4, 'bench');
        }
      }
      line(p.a, p.b, 9, 'bench');
    } else if (p.kind === 'rail') line(p.a, p.b, 3, 'bench');
    else if (p.kind === 'bar') {
      if (p.frame === 'post') line(p.at, { x: p.at.x, y: demo.floor === false ? p.at.y + 70 : FLOOR_Y }, 5, 'bench');
      if (p.frame === 'beam') line(p.at, { x: p.at.x - 60, y: p.at.y }, 5, 'bench');
      circle(p.at, 5, 'plate', 'equipment', 3);
    }
    else if (p.kind === 'lever') {
      line(p.pivot, sk.far.hand, 4, 'bench');
      line(p.pivot, sk.near.hand, 5, 'bench');
      circle(p.pivot, 4, 'bench');
    } else if (p.kind === 'cable') {
      const anchors = demo.view === 'front' ? [p.anchor, mirror(p.anchor, sk.hipC.x)] : [p.anchor];
      const hands = demo.view === 'front' ? [sk.near.hand, sk.far.hand] : [sk.near.hand];
      anchors.forEach((a, i) => {
        line(a, hands[i] ?? sk.near.hand, 1.5, 'cable');
        circle(a, 5, 'plate', 'equipment', 2);
      });
    }
  }

  // Far side (behind the body)
  const far = sk.far;
  line(far.hip, far.knee, W.limb, tone('thigh', true));
  line(far.knee, far.ankle, W.limb, tone('shin', true));
  line(far.ankle, far.toe, W.foot, shade(true) ? 'far' : 'near');
  const weights = (s: Side, which: 'near' | 'far', layer: 'under' | 'over') => {
    for (const p of props) {
      if (p.kind === 'barbell' && layer === 'under' && which === 'near') {
        circle(s.hand, 13, 'plate', 'equipment', 2.5);
        circle(s.hand, 3, 'equipment');
      } else if (p.kind === 'dumbbell' && layer === 'over' && (p.hands !== 'near' || which === 'near')) {
        const along = sub(s.hand, s.elbow);
        const n = scale(along, 1 / (Math.hypot(along.x, along.y) || 1));
        const perp = { x: -n.y, y: n.x };
        line(add(s.hand, scale(perp, -7)), add(s.hand, scale(perp, 7)), 3, 'equipment');
        circle(add(s.hand, scale(perp, -7)), 5.5, 'plate', 'equipment', 2);
        circle(add(s.hand, scale(perp, 7)), 5.5, 'plate', 'equipment', 2);
      } else if (p.kind === 'kettlebell' && layer === 'over' && which === 'near') {
        const along = sub(s.hand, s.elbow);
        const n = scale(along, 1 / (Math.hypot(along.x, along.y) || 1));
        circle(add(s.hand, scale(n, 10)), 9, 'plate', 'equipment', 2.5);
        circle(add(s.hand, scale(n, 2)), 3.5, 'plate', 'equipment', 2);
      } else if (p.kind === 'wheel' && layer === 'under' && which === 'near') {
        circle(s.hand, 8, 'plate', 'equipment', 2.5);
        circle(s.hand, 2, 'equipment');
      } else if (p.kind === 'cable' && layer === 'over' && (demo.view === 'front' || which === 'near')) {
        if (p.handle === 'rope') {
          line(s.hand, add(s.hand, { x: 0, y: 7 }), 3, 'equipment');
        } else if (p.handle === 'bar') {
          circle(s.hand, 3.5, 'equipment');
        } else circle(s.hand, 3, 'equipment');
      }
    }
  };
  line(far.shoulder, far.elbow, W.limb, tone('upperArm', true));
  line(far.elbow, far.hand, W.limb, tone('forearm', true));
  weights(far, 'far', 'over');

  // Body
  if (demo.view === 'front') {
    line(far.hip, sk.near.hip, W.torso, tone('torso', false));
    line(far.shoulder, sk.near.shoulder, W.torso, tone('torso', false));
  }
  line(sk.hipC, sk.shoulderC, W.torso, tone('torso', false));
  if (muscle.has('glutes')) circle(demo.view === 'front' ? sk.hipC : add(sk.hipC, scale(dir(sk.torsoDeg - 90), 3)), 8.5, 'muscle');
  circle(sk.head, BODY.headR * (demo.view === 'front' ? Math.max(0.8, demo.torsoScale ?? 1) : 1), 'near');

  // Near side
  const near = sk.near;
  line(near.hip, near.knee, W.limb, tone('thigh', false));
  line(near.knee, near.ankle, W.limb, tone('shin', false));
  line(near.ankle, near.toe, W.foot, 'near');
  for (const p of props) {
    if (p.kind === 'roller') {
      const toe = sub(near.toe, near.ankle);
      const n = scale(toe, 1 / (Math.hypot(toe.x, toe.y) || 1));
      circle(add(near.ankle, scale(n, p.side === 'front' ? 9 : -9)), 6.5, 'plate', 'equipment', 2);
    } else if (p.kind === 'footplate') {
      const toe = sub(near.toe, near.ankle);
      const n = scale(toe, 1 / (Math.hypot(toe.x, toe.y) || 1));
      let perp = { x: -n.y, y: n.x };
      const shin = sub(near.knee, near.ankle);
      if (perp.x * shin.x + perp.y * shin.y > 0) perp = scale(perp, -1);
      const a = add(add(near.ankle, scale(n, -8)), scale(perp, 6));
      const b = add(add(near.ankle, scale(n, 24)), scale(perp, 6));
      line(a, b, 5, 'equipment');
    }
  }
  weights(near, 'near', 'under');
  line(near.shoulder, near.elbow, W.limb, tone('upperArm', false));
  line(near.elbow, near.hand, W.limb, tone('forearm', false));
  weights(near, 'near', 'over');
  return out;
}

/** A viewBox that fits every frame of the demo, with some padding. */
export function demoViewBox(demo: Demo): { x: number; y: number; w: number; h: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const grow = (p: Vec, r: number) => {
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
  };
  for (const k of [0, 0.25, 0.5, 0.75, 1]) {
    for (const p of framePrims(demo, k)) {
      if (p.kind === 'line') {
        grow(p.a, p.w / 2);
        grow(p.b, p.w / 2);
      } else grow(p.c, p.r + (p.sw ?? 0));
    }
  }
  if (demo.floor !== false) maxY = Math.max(maxY, FLOOR_Y + 2);
  const pad = 10;
  let x = minX - pad, y = minY - pad, w = maxX - minX + 2 * pad, h = maxY - minY + 2 * pad;
  const minW = 170, minH = 150;
  if (w < minW) { x -= (minW - w) / 2; w = minW; }
  if (h < minH) { y -= (minH - h) / 2; h = minH; }
  return { x, y, w, h };
}

/** 0 -> 1 -> 0 over one cycle, with short pauses at each end. */
export function cycleProgress(t: number): number {
  const p = ((t % 1) + 1) % 1;
  const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
  if (p < 0.12) return 0;
  if (p < 0.47) return ease((p - 0.12) / 0.35);
  if (p < 0.6) return 1;
  if (p < 0.95) return 1 - ease((p - 0.6) / 0.35);
  return 0;
}

