import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Screen, ScreenHeader } from '@/components/ui/Screen';

export default function ProgressScreen() {
  return (
    <Screen>
      <ScreenHeader title="Progress" subtitle="Weight, measurements and reports" />
      <UpcomingFeature
        phase={7}
        icon="trend"
        title="Progress analytics"
        description="See how your body and training change over weeks and months."
        items={[
          'Body weight log and trend chart',
          'Body measurements',
          'Workout consistency, calorie and protein history',
          'Weekly and monthly reports',
          'Private transformation photos you can compare side by side',
        ]}
      />
    </Screen>
  );
}
