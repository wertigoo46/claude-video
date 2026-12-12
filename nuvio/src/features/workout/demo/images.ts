import type { ImageSourcePropType } from 'react-native';

/**
 * Start and end pictures for each built-in exercise, keyed by lower-case exercise name.
 * Generated from assets/exercises (see design/exercise-art/README.md). Metro needs static
 * require() calls, so every file is listed here.
 */
export const EXERCISE_IMAGES: Record<string, { start: ImageSourcePropType; end: ImageSourcePropType }> = {
  'barbell bench press': {
    start: require('../../../../assets/exercises/barbell-bench-press-start.jpg'),
    end: require('../../../../assets/exercises/barbell-bench-press-end.jpg'),
  },
  'dumbbell bench press': {
    start: require('../../../../assets/exercises/dumbbell-bench-press-start.jpg'),
    end: require('../../../../assets/exercises/dumbbell-bench-press-end.jpg'),
  },
  'incline dumbbell press': {
    start: require('../../../../assets/exercises/incline-dumbbell-press-start.jpg'),
    end: require('../../../../assets/exercises/incline-dumbbell-press-end.jpg'),
  },
  'push-up': {
    start: require('../../../../assets/exercises/push-up-start.jpg'),
    end: require('../../../../assets/exercises/push-up-end.jpg'),
  },
  'cable fly': {
    start: require('../../../../assets/exercises/cable-fly-start.jpg'),
    end: require('../../../../assets/exercises/cable-fly-end.jpg'),
  },
  'chest press machine': {
    start: require('../../../../assets/exercises/chest-press-machine-start.jpg'),
    end: require('../../../../assets/exercises/chest-press-machine-end.jpg'),
  },
  'deadlift': {
    start: require('../../../../assets/exercises/deadlift-start.jpg'),
    end: require('../../../../assets/exercises/deadlift-end.jpg'),
  },
  'barbell row': {
    start: require('../../../../assets/exercises/barbell-row-start.jpg'),
    end: require('../../../../assets/exercises/barbell-row-end.jpg'),
  },
  'pull-up': {
    start: require('../../../../assets/exercises/pull-up-start.jpg'),
    end: require('../../../../assets/exercises/pull-up-end.jpg'),
  },
  'lat pulldown': {
    start: require('../../../../assets/exercises/lat-pulldown-start.jpg'),
    end: require('../../../../assets/exercises/lat-pulldown-end.jpg'),
  },
  'seated cable row': {
    start: require('../../../../assets/exercises/seated-cable-row-start.jpg'),
    end: require('../../../../assets/exercises/seated-cable-row-end.jpg'),
  },
  'one-arm dumbbell row': {
    start: require('../../../../assets/exercises/one-arm-dumbbell-row-start.jpg'),
    end: require('../../../../assets/exercises/one-arm-dumbbell-row-end.jpg'),
  },
  'inverted row': {
    start: require('../../../../assets/exercises/inverted-row-start.jpg'),
    end: require('../../../../assets/exercises/inverted-row-end.jpg'),
  },
  'overhead press': {
    start: require('../../../../assets/exercises/overhead-press-start.jpg'),
    end: require('../../../../assets/exercises/overhead-press-end.jpg'),
  },
  'dumbbell shoulder press': {
    start: require('../../../../assets/exercises/dumbbell-shoulder-press-start.jpg'),
    end: require('../../../../assets/exercises/dumbbell-shoulder-press-end.jpg'),
  },
  'lateral raise': {
    start: require('../../../../assets/exercises/lateral-raise-start.jpg'),
    end: require('../../../../assets/exercises/lateral-raise-end.jpg'),
  },
  'face pull': {
    start: require('../../../../assets/exercises/face-pull-start.jpg'),
    end: require('../../../../assets/exercises/face-pull-end.jpg'),
  },
  'rear delt fly': {
    start: require('../../../../assets/exercises/rear-delt-fly-start.jpg'),
    end: require('../../../../assets/exercises/rear-delt-fly-end.jpg'),
  },
  'barbell curl': {
    start: require('../../../../assets/exercises/barbell-curl-start.jpg'),
    end: require('../../../../assets/exercises/barbell-curl-end.jpg'),
  },
  'dumbbell curl': {
    start: require('../../../../assets/exercises/dumbbell-curl-start.jpg'),
    end: require('../../../../assets/exercises/dumbbell-curl-end.jpg'),
  },
  'hammer curl': {
    start: require('../../../../assets/exercises/hammer-curl-start.jpg'),
    end: require('../../../../assets/exercises/hammer-curl-end.jpg'),
  },
  'triceps pushdown': {
    start: require('../../../../assets/exercises/triceps-pushdown-start.jpg'),
    end: require('../../../../assets/exercises/triceps-pushdown-end.jpg'),
  },
  'overhead triceps extension': {
    start: require('../../../../assets/exercises/overhead-triceps-extension-start.jpg'),
    end: require('../../../../assets/exercises/overhead-triceps-extension-end.jpg'),
  },
  'dips': {
    start: require('../../../../assets/exercises/dips-start.jpg'),
    end: require('../../../../assets/exercises/dips-end.jpg'),
  },
  'back squat': {
    start: require('../../../../assets/exercises/back-squat-start.jpg'),
    end: require('../../../../assets/exercises/back-squat-end.jpg'),
  },
  'goblet squat': {
    start: require('../../../../assets/exercises/goblet-squat-start.jpg'),
    end: require('../../../../assets/exercises/goblet-squat-end.jpg'),
  },
  'bodyweight squat': {
    start: require('../../../../assets/exercises/bodyweight-squat-start.jpg'),
    end: require('../../../../assets/exercises/bodyweight-squat-end.jpg'),
  },
  'leg press': {
    start: require('../../../../assets/exercises/leg-press-start.jpg'),
    end: require('../../../../assets/exercises/leg-press-end.jpg'),
  },
  'leg extension': {
    start: require('../../../../assets/exercises/leg-extension-start.jpg'),
    end: require('../../../../assets/exercises/leg-extension-end.jpg'),
  },
  'walking lunge': {
    start: require('../../../../assets/exercises/walking-lunge-start.jpg'),
    end: require('../../../../assets/exercises/walking-lunge-end.jpg'),
  },
  'reverse lunge': {
    start: require('../../../../assets/exercises/reverse-lunge-start.jpg'),
    end: require('../../../../assets/exercises/reverse-lunge-end.jpg'),
  },
  'bulgarian split squat': {
    start: require('../../../../assets/exercises/bulgarian-split-squat-start.jpg'),
    end: require('../../../../assets/exercises/bulgarian-split-squat-end.jpg'),
  },
  'romanian deadlift': {
    start: require('../../../../assets/exercises/romanian-deadlift-start.jpg'),
    end: require('../../../../assets/exercises/romanian-deadlift-end.jpg'),
  },
  'dumbbell romanian deadlift': {
    start: require('../../../../assets/exercises/dumbbell-romanian-deadlift-start.jpg'),
    end: require('../../../../assets/exercises/dumbbell-romanian-deadlift-end.jpg'),
  },
  'leg curl': {
    start: require('../../../../assets/exercises/leg-curl-start.jpg'),
    end: require('../../../../assets/exercises/leg-curl-end.jpg'),
  },
  'hip thrust': {
    start: require('../../../../assets/exercises/hip-thrust-start.jpg'),
    end: require('../../../../assets/exercises/hip-thrust-end.jpg'),
  },
  'glute bridge': {
    start: require('../../../../assets/exercises/glute-bridge-start.jpg'),
    end: require('../../../../assets/exercises/glute-bridge-end.jpg'),
  },
  'kettlebell swing': {
    start: require('../../../../assets/exercises/kettlebell-swing-start.jpg'),
    end: require('../../../../assets/exercises/kettlebell-swing-end.jpg'),
  },
  'standing calf raise': {
    start: require('../../../../assets/exercises/standing-calf-raise-start.jpg'),
    end: require('../../../../assets/exercises/standing-calf-raise-end.jpg'),
  },
  'hanging leg raise': {
    start: require('../../../../assets/exercises/hanging-leg-raise-start.jpg'),
    end: require('../../../../assets/exercises/hanging-leg-raise-end.jpg'),
  },
  'cable crunch': {
    start: require('../../../../assets/exercises/cable-crunch-start.jpg'),
    end: require('../../../../assets/exercises/cable-crunch-end.jpg'),
  },
  'ab wheel rollout': {
    start: require('../../../../assets/exercises/ab-wheel-rollout-start.jpg'),
    end: require('../../../../assets/exercises/ab-wheel-rollout-end.jpg'),
  },
  'dead bug': {
    start: require('../../../../assets/exercises/dead-bug-start.jpg'),
    end: require('../../../../assets/exercises/dead-bug-end.jpg'),
  },
};
