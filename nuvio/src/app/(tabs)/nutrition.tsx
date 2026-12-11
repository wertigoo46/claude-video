import { UpcomingFeature } from '@/components/dev/UpcomingFeature';
import { Screen, ScreenHeader } from '@/components/ui/Screen';

export default function NutritionScreen() {
  return (
    <Screen>
      <ScreenHeader title="Nutrition" subtitle="Food diary and daily targets" />
      <UpcomingFeature
        phase={5}
        icon="nutrition"
        title="Nutrition tracker"
        description="Log what you eat by meal. Daily totals update automatically as you add, edit or delete food."
        items={[
          'Breakfast, lunch, dinner and snacks',
          'Food search and manual entry',
          'Calorie, protein, carb and fat targets',
          'Meal history',
        ]}
      />
      <UpcomingFeature
        phase={6}
        icon="scan"
        title="AI Food Scanner and Meal Planner"
        description="Photograph a meal to get estimated nutrition you can edit before saving. Get meal plans for bulking, cutting or maintenance."
        items={[
          'Results are always shown as estimates',
          'Edit any value before Save to Diary',
          'Meal plans built from your body stats, goal and preferences',
        ]}
      />
    </Screen>
  );
}
