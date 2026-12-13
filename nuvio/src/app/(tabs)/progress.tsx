import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Screen, ScreenHeader } from '@/components/ui/Screen';

export default function ProgressScreen() {
  return (
    <Screen>
      <ScreenHeader title="Progress" subtitle="Weight, measurements and reports" />
      <UpcomingFeature
        phase={6}
        icon="trend"
        title="Progress"
        description="See how your body, training and eating change over time."
        items={[
          'Free: body weight, workout history, nutrition history and a 30-day overview',
          'Premium: 3-month, 1-year and all-time trends, consistency and comparisons',
          'Premium: weekly and monthly reports',
        ]}
      />
    </Screen>
  );
}
