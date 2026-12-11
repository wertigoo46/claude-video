/**
 * DEVELOPMENT SAMPLE DATA. Used only by the design-system gallery (src/app/design-system.tsx)
 * to show components with realistic numbers. Never import this from a feature screen: real
 * screens read the signed-in user's data from Supabase.
 */
export const sampleToday = {
  calories: { value: 620, target: 850 },
  protein: { value: 98, target: 150 },
  carbs: { value: 72, target: 120 },
  fat: { value: 24, target: 40 },
};

export const sampleWeightTrend = {
  values: [70.0, 70.6, 70.9, 71.4, 71.8, 72.1, 72.5],
  labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
};

export const sampleWeekCalories = [
  { label: 'Mon', value: 2150 },
  { label: 'Tue', value: 2380 },
  { label: 'Wed', value: 1920 },
  { label: 'Thu', value: 2460 },
  { label: 'Fri', value: 2210 },
  { label: 'Sat', value: 2600 },
  { label: 'Sun', value: 1480 },
];
