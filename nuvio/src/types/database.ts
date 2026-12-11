/**
 * Database types for supabase-js, in the same shape `supabase gen types typescript` produces.
 * Hand-written for the tables the app uses so far; replace with generated types once the
 * Supabase CLI is linked to the project. Must match supabase/migrations exactly.
 */
type Gender = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
type UnitSystem = 'metric' | 'imperial';
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
type GoalType = 'lose_fat' | 'maintain' | 'build_muscle';
type TargetsSource = 'calculated' | 'custom';
type PlanTier = 'free' | 'premium';
type SessionStatus = 'in_progress' | 'completed' | 'abandoned';
type SubscriptionStatus = 'active' | 'in_grace_period' | 'billing_issue' | 'cancelled' | 'expired';
type SubscriptionStore = 'app_store' | 'play_store' | 'promotional' | 'none';

export type ProfileRow = {
  id: string;
  display_name: string | null;
  date_of_birth: string | null;
  gender: Gender | null;
  height_cm: number | null;
  unit_system: UnitSystem;
  timezone: string;
  onboarding_completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type FitnessGoalRow = {
  id: string;
  user_id: string;
  goal_type: GoalType;
  activity_level: ActivityLevel;
  experience_level: ExperienceLevel;
  start_weight_kg: number | null;
  target_weight_kg: number | null;
  calorie_target: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  targets_source: TargetsSource;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type WeightLogRow = {
  id: string;
  user_id: string;
  measured_on: string;
  weight_kg: number;
  body_fat_pct: number | null;
  note: string | null;
  created_at: string;
};

export type SubscriptionRow = {
  user_id: string;
  tier: PlanTier;
  status: SubscriptionStatus;
  store: SubscriptionStore;
  product_id: string | null;
  original_transaction_id: string | null;
  current_period_end: string | null;
  will_renew: boolean;
  updated_at: string;
};

export type WorkoutSessionRow = {
  id: string;
  user_id: string;
  plan_id: string | null;
  name: string;
  status: SessionStatus;
  started_at: string;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
};

/** Daily totals derived from food_diary_entries (view, security_invoker). */
export type DailyNutritionRow = {
  user_id: string;
  logged_on: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  entry_count: number;
};

type GoalArgs = {
  p_goal_type: GoalType;
  p_activity_level: ActivityLevel;
  p_experience_level: ExperienceLevel;
  p_start_weight_kg: number | null;
  p_target_weight_kg: number | null;
  p_calorie_target: number;
  p_protein_g: number;
  p_carbs_g: number;
  p_fat_g: number;
  p_targets_source?: TargetsSource;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & { id: string };
        Update: Partial<Omit<ProfileRow, 'id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      fitness_goals: {
        Row: FitnessGoalRow;
        Insert: Omit<FitnessGoalRow, 'id' | 'created_at' | 'updated_at' | 'is_active' | 'targets_source'> &
          Partial<Pick<FitnessGoalRow, 'id' | 'is_active' | 'targets_source'>>;
        Update: Partial<Omit<FitnessGoalRow, 'id' | 'user_id' | 'created_at' | 'updated_at'>>;
        Relationships: [];
      };
      weight_logs: {
        Row: WeightLogRow;
        Insert: Pick<WeightLogRow, 'user_id' | 'measured_on' | 'weight_kg'> &
          Partial<Pick<WeightLogRow, 'body_fat_pct' | 'note'>>;
        Update: Partial<Pick<WeightLogRow, 'measured_on' | 'weight_kg' | 'body_fat_pct' | 'note'>>;
        Relationships: [];
      };
      workout_sessions: {
        Row: WorkoutSessionRow;
        Insert: Pick<WorkoutSessionRow, 'user_id' | 'name'> &
          Partial<Pick<WorkoutSessionRow, 'id' | 'plan_id' | 'status' | 'started_at' | 'completed_at' | 'notes'>>;
        Update: Partial<Pick<WorkoutSessionRow, 'name' | 'status' | 'completed_at' | 'notes'>>;
        Relationships: [];
      };
      subscriptions: {
        Row: SubscriptionRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      daily_nutrition: {
        Row: DailyNutritionRow;
        Relationships: [];
      };
    };
    Functions: {
      set_fitness_goal: { Args: GoalArgs; Returns: string };
      complete_onboarding: {
        Args: Omit<GoalArgs, 'p_start_weight_kg'> & {
          p_display_name: string;
          p_date_of_birth: string;
          p_gender: Gender | null;
          p_height_cm: number;
          p_unit_system: UnitSystem;
          p_timezone: string;
          p_today: string;
          p_weight_kg: number;
        };
        Returns: string;
      };
    };
    Enums: {
      gender: Gender;
      unit_system: UnitSystem;
      activity_level: ActivityLevel;
      experience_level: ExperienceLevel;
      goal_type: GoalType;
    };
    CompositeTypes: Record<never, never>;
  };
};
