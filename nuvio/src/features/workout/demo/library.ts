/**
 * Animated demos for the built-in exercises, keyed by exercise name (built-in names are unique).
 * Original NUVIO drawings: a side or front view with a start and an end pose. See geometry.ts
 * for the conventions (angles: 0 = up, 90 = facing direction; y grows downwards).
 */
import type { Demo, Pose, Segment, Target, Vec } from './geometry';

const A = 181; // ankle height when standing on the floor
const p = (x: number, y: number): Vec => ({ x, y });
const sh = (deg: number, d: number, followTorso = false): Target => ({ from: 'shoulder', deg, d, followTorso });
const hp = (deg: number, d: number): Target => ({ from: 'hip', deg, d });

const STAND: Pose = { hip: p(118, 103), torso: 0, hand: sh(178, 53), foot: p(120, A) };
const pose = (over: Partial<Pose>, base: Pose = STAND): Pose => ({ ...base, ...over });

const CHEST: Segment[] = ['torso'];
const BACK: Segment[] = ['torso'];
const CORE: Segment[] = ['torso'];
const ARMS: Segment[] = ['upperArm'];
const LEGS: Segment[] = ['thigh'];
const GLUTES: Segment[] = ['glutes'];

const flatBench = { kind: 'bench', a: p(52, 142), b: p(160, 142), legs: true } as const;
const benchPress = (hand: Vec, end: Vec): Pick<Demo, 'start' | 'end'> => ({
  start: { hip: p(132, 132), torso: -90, hand, foot: p(172, A) },
  end: { hip: p(132, 132), torso: -90, hand: end, foot: p(172, A) },
});
const curl = (endDeg: number, endD: number): Pick<Demo, 'start' | 'end'> => ({
  start: pose({ hand: sh(176, 53) }),
  end: pose({ hand: sh(endDeg, endD) }),
});

export const DEMOS: Record<string, Demo> = {
  // ---------------------------------------------------------------- Chest
  'barbell bench press': {
    view: 'side',
    ...benchPress(p(84, 80), p(92, 118)),
    props: [flatBench, { kind: 'barbell' }],
    hints: { elbow: p(0, 1) },
    muscle: CHEST,
  },
  'dumbbell bench press': {
    view: 'side',
    ...benchPress(p(84, 80), p(86, 122)),
    props: [flatBench, { kind: 'dumbbell' }],
    hints: { elbow: p(0, 1) },
    muscle: CHEST,
  },
  'incline dumbbell press': {
    view: 'side',
    start: { hip: p(128, 140), torso: -60, hand: p(90, 62), foot: p(170, A) },
    end: { hip: p(128, 140), torso: -60, hand: p(92, 104), foot: p(170, A) },
    props: [
      { kind: 'rail', a: p(100, 146), b: p(100, 186) },
      { kind: 'bench', a: p(127, 150), b: p(66, 115) },
      { kind: 'bench', a: p(108, 150), b: p(150, 150), legs: true },
      { kind: 'dumbbell' },
    ],
    hints: { elbow: p(-0.3, 1) },
    muscle: CHEST,
  },
  'push-up': {
    view: 'side',
    start: { hip: p(123.6, 146.8), torso: 67, hand: p(170, 183), foot: p(50, 178), toe: 150 },
    end: { hip: p(129.6, 169.9), torso: 84, hand: p(170, 183), foot: p(50, 178), toe: 150 },
    hints: { elbow: p(-1, -1), knee: p(0, -1) },
    muscle: CHEST,
  },
  'cable fly': {
    view: 'front',
    start: { hip: p(120, 103), torso: 0, hand: p(186, 62), foot: p(130, A), toe: 150 },
    end: { hip: p(120, 103), torso: 0, hand: p(126, 80), foot: p(130, A), toe: 150 },
    props: [{ kind: 'cable', anchor: p(234, 58) }],
    hints: { elbow: p(0.2, 1) },
    muscle: CHEST,
  },
  'chest press machine': {
    view: 'side',
    start: { hip: p(102, 128), torso: 0, hand: p(126, 84), foot: p(152, A) },
    end: { hip: p(102, 128), torso: 0, hand: p(156, 84), foot: p(152, A) },
    props: [
      { kind: 'bench', a: p(90, 140), b: p(90, 62) },
      { kind: 'bench', a: p(84, 136), b: p(124, 136), legs: true },
      { kind: 'lever', pivot: p(100, 22) },
    ],
    hints: { elbow: p(-0.2, 1) },
    muscle: CHEST,
  },

  // ---------------------------------------------------------------- Back
  deadlift: {
    view: 'side',
    start: { hip: p(98, 128), torso: 76, hand: p(133, 171), foot: p(120, A) },
    end: { hip: p(114, 103), torso: 0, hand: p(120, 106), foot: p(118, A) },
    props: [{ kind: 'barbell' }],
    muscle: BACK,
  },
  'barbell row': {
    view: 'side',
    start: { hip: p(98, 108), torso: 60, hand: p(143, 137), foot: p(120, A) },
    end: { hip: p(98, 108), torso: 60, hand: p(118, 108), foot: p(120, A) },
    props: [{ kind: 'barbell' }],
    hints: { elbow: p(-1, -0.6) },
    muscle: BACK,
  },
  'pull-up': {
    view: 'side',
    floor: false,
    start: { hip: p(126, 142), torso: 0, hand: p(130, 38), foot: p(104, 184), toe: 165 },
    end: { hip: p(124, 96), torso: 0, hand: p(130, 38), foot: p(102, 138), toe: 165 },
    props: [{ kind: 'bar', at: p(130, 36), frame: 'beam' }],
    hints: { knee: p(1, 0.3), elbow: p(0.4, 1) },
    muscle: BACK,
  },
  'lat pulldown': {
    view: 'side',
    start: { hip: p(112, 140), torso: -10, hand: p(110, 38), foot: p(150, A) },
    end: { hip: p(112, 140), torso: -10, hand: p(118, 92), foot: p(150, A) },
    props: [
      { kind: 'bench', a: p(92, 147), b: p(132, 147), legs: true },
      { kind: 'cable', anchor: p(110, -8), handle: 'bar' },
    ],
    hints: { elbow: p(-0.5, 1) },
    muscle: BACK,
  },
  'seated cable row': {
    view: 'side',
    start: { hip: p(90, 150), torso: 0, hand: p(144, 104), foot: p(155, 160), toe: 10 },
    end: { hip: p(90, 150), torso: 0, hand: p(104, 122), foot: p(155, 160), toe: 10 },
    props: [
      { kind: 'bench', a: p(62, 158), b: p(118, 158), legs: true },
      { kind: 'cable', anchor: p(204, 140), handle: 'bar' },
      { kind: 'footplate' },
    ],
    hints: { elbow: p(-1, 0.2) },
    muscle: BACK,
  },
  'one-arm dumbbell row': {
    view: 'side',
    start: { hip: p(90, 116), torso: 85, hand: p(141, 165), foot: p(122, A), farHand: p(144, 154), farFoot: p(52, 152), farToe: -90 },
    end: { hip: p(90, 116), torso: 85, hand: p(112, 118), foot: p(122, A), farHand: p(144, 154), farFoot: p(52, 152), farToe: -90 },
    props: [{ kind: 'bench', a: p(46, 160), b: p(152, 160), legs: true }, { kind: 'dumbbell', hands: 'near' }],
    hints: { elbow: p(-0.3, -1), farElbow: p(-0.3, 1), farKnee: p(0, 1) },
    muscle: BACK,
  },
  'inverted row': {
    view: 'side',
    start: { hip: p(117.5, 160.3), torso: 75.7, hand: p(168, 94), foot: p(40, 180), toe: 20 },
    end: { hip: p(106.6, 135.7), torso: 56.4, hand: p(168, 94), foot: p(40, 180), toe: 20 },
    props: [{ kind: 'bar', at: p(168, 92), frame: 'post' }],
    hints: { elbow: p(-0.6, 1), knee: p(0, -1) },
    muscle: BACK,
  },

  // ---------------------------------------------------------------- Shoulders
  'overhead press': {
    view: 'side',
    start: pose({ hand: p(130, 56) }),
    end: pose({ hand: p(121, -1) }),
    props: [{ kind: 'barbell' }],
    hints: { elbow: p(0.6, 1) },
    muscle: ['upperArm'],
  },
  'dumbbell shoulder press': {
    view: 'side',
    start: { hip: p(110, 128), torso: 0, hand: p(117, 74), foot: p(156, A) },
    end: { hip: p(110, 128), torso: 0, hand: p(114, 25), foot: p(156, A) },
    props: [
      { kind: 'bench', a: p(99, 140), b: p(99, 70) },
      { kind: 'bench', a: p(90, 136), b: p(130, 136), legs: true },
      { kind: 'dumbbell' },
    ],
    hints: { elbow: p(0.3, 1) },
    muscle: ['upperArm'],
  },
  'lateral raise': {
    view: 'front',
    start: { hip: p(120, 103), torso: 0, hand: p(141, 106), foot: p(129, A), toe: 150 },
    end: { hip: p(120, 103), torso: 0, hand: p(188, 60), foot: p(129, A), toe: 150 },
    props: [{ kind: 'dumbbell' }],
    hints: { elbow: p(0.2, 1) },
    muscle: ['upperArm'],
  },
  'face pull': {
    view: 'side',
    start: pose({ hand: p(171, 52) }),
    end: pose({ hand: p(126, 40) }),
    props: [{ kind: 'cable', anchor: p(236, 50), handle: 'rope' }],
    hints: { elbow: p(-1, -0.3) },
    muscle: ['upperArm'],
  },
  'rear delt fly': {
    view: 'front',
    torsoScale: 0.45,
    start: { hip: p(120, 108), torso: 0, hand: p(132, 138), foot: p(129, A), toe: 150 },
    end: { hip: p(120, 108), torso: 0, hand: p(186, 92), foot: p(129, A), toe: 150 },
    props: [{ kind: 'dumbbell' }],
    hints: { elbow: p(0.3, 1) },
    muscle: ['upperArm'],
  },

  // ---------------------------------------------------------------- Arms
  'barbell curl': { view: 'side', ...curl(70, 17), props: [{ kind: 'barbell' }], muscle: ARMS },
  'dumbbell curl': { view: 'side', ...curl(70, 17), props: [{ kind: 'dumbbell' }], muscle: ARMS },
  'hammer curl': { view: 'side', ...curl(75, 19), props: [{ kind: 'dumbbell' }], muscle: ARMS },
  'triceps pushdown': {
    view: 'side',
    start: pose({ hip: p(116, 103), torso: 10, hand: sh(137, 40) }),
    end: pose({ hip: p(116, 103), torso: 10, hand: sh(172, 54) }),
    props: [{ kind: 'cable', anchor: p(150, -24), handle: 'bar' }],
    muscle: ARMS,
  },
  'overhead triceps extension': {
    view: 'side',
    start: pose({ hand: sh(8, 53) }),
    end: pose({ hand: sh(-58, 21) }),
    props: [{ kind: 'dumbbell', hands: 'near' }],
    hints: { elbow: p(0.2, -1) },
    muscle: ARMS,
  },
  dips: {
    view: 'side',
    floor: false,
    start: { hip: p(115.3, 91.2), torso: 10, hand: p(128, 95), foot: p(95, 141), toe: 160 },
    end: { hip: p(113, 130), torso: 15, hand: p(128, 95), foot: p(93, 180), toe: 160 },
    props: [{ kind: 'bar', at: p(128, 97), frame: 'post' }],
    hints: { knee: p(1, 0.3), elbow: p(-1, 0.2) },
    muscle: ARMS,
  },

  // ---------------------------------------------------------------- Legs
  'back squat': {
    view: 'side',
    start: { hip: p(116, 103), torso: 5, hand: sh(-90, 7, true), foot: p(122, A) },
    end: { hip: p(96, 148), torso: 40, hand: sh(-90, 7, true), foot: p(122, A) },
    props: [{ kind: 'barbell' }],
    hints: { elbow: p(-0.5, 1) },
    muscle: LEGS,
  },
  'goblet squat': {
    view: 'side',
    start: { hip: p(116, 103), torso: 3, hand: sh(155, 22), foot: p(122, A) },
    end: { hip: p(98, 150), torso: 25, hand: sh(155, 22), foot: p(122, A) },
    props: [{ kind: 'dumbbell', hands: 'near' }],
    hints: { elbow: p(0, 1) },
    muscle: LEGS,
  },
  'bodyweight squat': {
    view: 'side',
    start: { hip: p(116, 103), torso: 3, hand: sh(95, 54), foot: p(122, A) },
    end: { hip: p(98, 148), torso: 30, hand: sh(95, 54), foot: p(122, A) },
    muscle: LEGS,
  },
  'leg press': {
    view: 'side',
    start: { hip: p(80, 140), torso: -50, hand: sh(150, 50), foot: p(146, 98), toe: 35 },
    end: { hip: p(80, 140), torso: -50, hand: sh(150, 50), foot: p(125, 108), toe: 35 },
    props: [
      { kind: 'rail', a: p(110, 168), b: p(200, 100) },
      { kind: 'bench', a: p(86, 150), b: p(32, 104) },
      { kind: 'bench', a: p(68, 150), b: p(104, 150), legs: true },
      { kind: 'footplate' },
    ],
    muscle: LEGS,
  },
  'leg extension': {
    view: 'side',
    start: { hip: p(100, 130), torso: -5, hand: p(108, 132), foot: p(140, 169), toe: 90 },
    end: { hip: p(100, 130), torso: -5, hand: p(108, 132), foot: p(179, 124), toe: 10 },
    props: [
      { kind: 'bench', a: p(86, 142), b: p(84, 74) },
      { kind: 'bench', a: p(84, 138), b: p(140, 138), legs: true },
      { kind: 'roller', side: 'front' },
    ],
    muscle: LEGS,
  },
  'walking lunge': {
    view: 'side',
    start: { hip: p(118, 105), torso: 0, hand: sh(178, 53), foot: p(120, A), farFoot: p(116, A) },
    end: { hip: p(112, 140), torso: 0, hand: sh(178, 53), foot: p(150, A), farFoot: p(78, 176), farToe: 160 },
    props: [{ kind: 'dumbbell' }],
    hints: { farKnee: p(0.3, 1) },
    muscle: LEGS,
  },
  'reverse lunge': {
    view: 'side',
    start: { hip: p(126, 105), torso: 0, hand: hp(40, 12), foot: p(130, A), farFoot: p(123, A) },
    end: { hip: p(114, 140), torso: 0, hand: hp(40, 12), foot: p(130, A), farFoot: p(72, 176), farToe: 160 },
    hints: { farKnee: p(0.3, 1), elbow: p(-1, 0) },
    muscle: LEGS,
  },
  'bulgarian split squat': {
    view: 'side',
    start: { hip: p(114, 106), torso: 8, hand: sh(178, 53), foot: p(138, A), farFoot: p(64, 134), farToe: -100 },
    end: { hip: p(106, 142), torso: 12, hand: sh(178, 53), foot: p(138, A), farFoot: p(64, 134), farToe: -100 },
    props: [{ kind: 'bench', a: p(28, 142), b: p(76, 142), legs: true }, { kind: 'dumbbell' }],
    hints: { farKnee: p(0.3, 1) },
    muscle: LEGS,
  },
  'romanian deadlift': {
    view: 'side',
    start: { hip: p(114, 103), torso: 0, hand: p(120, 106), foot: p(122, A) },
    end: { hip: p(100, 106), torso: 75, hand: p(130, 145), foot: p(122, A) },
    props: [{ kind: 'barbell' }],
    muscle: LEGS,
  },
  'dumbbell romanian deadlift': {
    view: 'side',
    start: { hip: p(114, 103), torso: 0, hand: p(120, 106), foot: p(122, A) },
    end: { hip: p(100, 106), torso: 75, hand: p(132, 142), foot: p(122, A) },
    props: [{ kind: 'dumbbell' }],
    muscle: LEGS,
  },
  'leg curl': {
    view: 'side',
    start: { hip: p(100, 130), torso: -10, hand: p(106, 132), foot: p(178, 140), toe: 5 },
    end: { hip: p(100, 130), torso: -10, hand: p(106, 132), foot: p(130, 170), toe: 80 },
    props: [
      { kind: 'bench', a: p(86, 142), b: p(82, 74) },
      { kind: 'bench', a: p(84, 138), b: p(138, 138), legs: true },
      { kind: 'roller', side: 'back' },
    ],
    muscle: LEGS,
  },
  'hip thrust': {
    view: 'side',
    start: { hip: p(122, 172), torso: -36.9, hand: hp(0, 9), foot: p(168, A) },
    end: { hip: p(142, 132), torso: -90, hand: hp(0, 9), foot: p(168, A) },
    props: [{ kind: 'bench', a: p(36, 142), b: p(94, 142), legs: true }, { kind: 'barbell' }],
    hints: { elbow: p(0, 1) },
    muscle: GLUTES,
  },
  'glute bridge': {
    view: 'side',
    start: { hip: p(120, 176), torso: -90, hand: p(126, 182), foot: p(158, A) },
    end: { hip: p(113, 151), torso: -120.2, hand: p(126, 182), foot: p(158, A) },
    hints: { elbow: p(0, 1) },
    muscle: GLUTES,
  },
  'kettlebell swing': {
    view: 'side',
    start: { hip: p(98, 110), torso: 55, hand: p(122, 132), foot: p(120, A) },
    end: { hip: p(116, 103), torso: -3, hand: sh(95, 54), foot: p(120, A) },
    props: [{ kind: 'kettlebell' }],
    muscle: GLUTES,
  },
  'standing calf raise': {
    view: 'side',
    start: pose({ toe: 92 }),
    end: pose({ hip: p(118, 92), foot: p(121, 170), toe: 140 }),
    props: [{ kind: 'dumbbell' }],
    muscle: ['shin'],
  },

  // ---------------------------------------------------------------- Core
  'hanging leg raise': {
    view: 'side',
    floor: false,
    start: { hip: p(124, 140), torso: 0, hand: p(128, 36), foot: hp(178, 79), toe: 170 },
    end: { hip: p(124, 140), torso: -4, hand: p(128, 36), foot: hp(88, 79), toe: 80 },
    props: [{ kind: 'bar', at: p(128, 34), frame: 'beam' }],
    hints: { elbow: p(0, 1) },
    muscle: CORE,
  },
  'cable crunch': {
    view: 'side',
    start: { hip: p(100, 139), torso: 15, hand: sh(10, 24, true), foot: p(60, 180), toe: -95 },
    end: { hip: p(100, 139), torso: 70, hand: sh(10, 24, true), foot: p(60, 180), toe: -95 },
    props: [{ kind: 'cable', anchor: p(128, -24), handle: 'rope' }],
    hints: { knee: p(0.3, 1), elbow: p(1, 0.6) },
    muscle: CORE,
  },
  'ab wheel rollout': {
    view: 'side',
    start: { hip: p(98, 140), torso: 70, hand: p(148, 178), foot: p(60, 180), toe: -95 },
    end: { hip: p(118, 160), torso: 82, hand: p(214, 178), foot: p(60, 180), toe: -95 },
    props: [{ kind: 'wheel' }],
    hints: { knee: p(0.3, 1), elbow: p(-0.5, -1) },
    muscle: CORE,
  },
  'dead bug': {
    view: 'side',
    start: { hip: p(120, 170), torso: -90, hand: p(72, 116), foot: p(158, 130), toe: 80, farHand: p(67, 113), farFoot: p(153, 127) },
    end: { hip: p(120, 170), torso: -90, hand: p(18, 165), foot: p(196, 160), toe: 100, farHand: p(67, 113), farFoot: p(153, 127) },
    hints: { knee: p(-0.5, -1), farKnee: p(-0.5, -1), elbow: p(0, -1) },
    muscle: CORE,
  },
};

/** The demo for an exercise, or null (custom exercises have none). */
export function demoFor(exercise: { name: string; owner_id: string | null }): Demo | null {
  if (exercise.owner_id !== null) return null;
  return DEMOS[exercise.name.toLowerCase()] ?? null;
}

