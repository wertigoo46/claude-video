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
export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'forearms'
  | 'core' | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'full_body' | 'cardio';
export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell' | 'band' | 'other';
export type SplitType = 'push' | 'pull' | 'legs' | 'upper' | 'lower' | 'full_body' | 'custom';
type ContentSource = 'system' | 'user' | 'ai';
type SubscriptionStatus = 'active' | 'in_grace_period' | 'billing_issue' | 'cancelled' | 'expired';
type SubscriptionStore = 'app_store' | 'play_store' | 'promotional' | 'none';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type EntrySource = 'manual' | 'search' | 'ai_scan' | 'meal_plan';
export type ScanStatus = 'pending' | 'completed' | 'failed';
export type AiFeature = 'food_scan' | 'workout_generation' | 'meal_plan';

/**
 * One AI analysis of a meal photo. The scanner is switched off (docs/AI_SCANNER_RESTORE.md): the
 * table is kept so earlier rows survive, but nothing in the app writes or reads it now.
 */
export type FoodScanRow = {
  id: string;
  user_id: string;
  image_path: string;
  status: ScanStatus;
  model: string | null;
  /** The validated estimate, or null. */
  result: unknown;
  error_code: string | null;
  /** Tokens and estimated cost of the Claude call (null when no call was made). */
  input_tokens: number | null;
  output_tokens: number | null;
  cost_usd: number | null;
  created_at: string;
};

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
  exercise_ids: string[];
  created_at: string;
};

export type ExerciseRow = {
  id: string;
  owner_id: string | null;
  name: string;
  primary_muscle: MuscleGroup;
  secondary_muscles: MuscleGroup[];
  equipment: Equipment;
  instructions: string[];
  tips: string[];
  is_unilateral: boolean;
  created_at: string;
};

export type WorkoutPlanRow = {
  id: string;
  user_id: string | null;
  name: string;
  description: string | null;
  split_type: SplitType;
  source: ContentSource;
  archived_at: string | null;
  /** Set when the plan is a day of a Premium training programme. */
  program_id: string | null;
  program_day: number | null;
  created_at: string;
  updated_at: string;
};

export type ProgramEquipmentChoice = 'gym' | 'dumbbells' | 'bodyweight';

/** A Premium training programme: its days are workout_plans with this program_id. */
export type TrainingProgramRow = {
  id: string;
  user_id: string;
  name: string;
  goal_type: GoalType;
  experience_level: ExperienceLevel;
  days_per_week: number;
  session_minutes: number;
  equipment: ProgramEquipmentChoice;
  created_at: string;
};

export type WorkoutPlanExerciseRow = {
  id: string;
  plan_id: string;
  exercise_id: string;
  position: number;
  target_sets: number;
  rep_min: number;
  rep_max: number;
  target_weight_kg: number | null;
  rest_seconds: number;
  notes: string | null;
};

export type WorkoutSetRow = {
  id: string;
  session_id: string;
  user_id: string;
  exercise_id: string;
  set_index: number;
  reps: number;
  weight_kg: number;
  rpe: number | null;
  is_warmup: boolean;
  completed_at: string;
};

/** One exercise in a plan, as save_workout_plan takes it. */
export type PlanItemInput = {
  exercise_id: string;
  target_sets: number;
  rep_min: number;
  rep_max: number;
  rest_seconds: number;
  target_weight_kg?: number | null;
  notes?: string | null;
};

/** A food in the library: built-in (owner_id null) or the user's own. Values are per serving. */
/** One food inside a planned meal, with its values when the plan was saved. */
export type MealPlanIngredient = {
  food_id: string;
  name: string;
  servings: number;
  serving_label: string;
  serving_grams: number | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type MealPlanRow = {
  id: string;
  user_id: string;
  name: string;
  goal_type: GoalType;
  calorie_target: number;
  protein_g: number;
  preferences: { days?: number; snacks?: boolean; diet?: string; carbs_g?: number; fat_g?: number; seed?: number };
  source: ContentSource;
  is_saved: boolean;
  created_at: string;
};

export type MealPlanItemRow = {
  id: string;
  meal_plan_id: string;
  day_index: number;
  meal_type: MealType;
  position: number;
  name: string;
  ingredients: MealPlanIngredient[];
  serving_description: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

/** A food the user starred for quick logging (built-in or their own). */
export type FavouriteFoodRow = { user_id: string; food_id: string; created_at: string };

export type FoodRow = {
  id: string;
  owner_id: string | null;
  name: string;
  brand: string | null;
  serving_label: string;
  serving_grams: number | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number | null;
  barcode: string | null;
  source: ContentSource;
  created_at: string;
};

/** What the user ate. Totals are for the whole entry (servings applied) and copied at logging time. */
export type FoodDiaryEntryRow = {
  id: string;
  user_id: string;
  logged_on: string;
  meal_type: MealType;
  food_id: string | null;
  scan_id: string | null;
  name: string;
  servings: number;
  serving_label: string | null;
  serving_grams: number | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  source: EntrySource;
  created_at: string;
  updated_at: string;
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
        Update: Partial<Pick<WorkoutSessionRow, 'name' | 'notes' | 'exercise_ids'>>;
        Relationships: [];
      };
      exercises: {
        Row: ExerciseRow;
        Insert: Pick<ExerciseRow, 'owner_id' | 'name' | 'primary_muscle' | 'equipment'> &
          Partial<Pick<ExerciseRow, 'secondary_muscles' | 'instructions' | 'tips' | 'is_unilateral'>>;
        Update: Partial<Pick<ExerciseRow, 'name' | 'primary_muscle' | 'secondary_muscles' | 'equipment' | 'instructions' | 'tips' | 'is_unilateral'>>;
        Relationships: [];
      };
      workout_plans: {
        Row: WorkoutPlanRow;
        Insert: never;
        Update: Partial<Pick<WorkoutPlanRow, 'archived_at'>>;
        Relationships: [];
      };
      training_programs: {
        Row: TrainingProgramRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      workout_plan_exercises: {
        Row: WorkoutPlanExerciseRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      workout_sets: {
        Row: WorkoutSetRow;
        Insert: Pick<WorkoutSetRow, 'session_id' | 'user_id' | 'exercise_id' | 'set_index' | 'reps' | 'weight_kg'> &
          Partial<Pick<WorkoutSetRow, 'rpe' | 'is_warmup'>>;
        Update: Partial<Pick<WorkoutSetRow, 'reps' | 'weight_kg' | 'rpe' | 'is_warmup'>>;
        Relationships: [];
      };
      foods: {
        Row: FoodRow;
        Insert: Pick<FoodRow, 'owner_id' | 'name' | 'calories'> &
          Partial<Pick<FoodRow, 'brand' | 'serving_label' | 'serving_grams' | 'protein_g' | 'carbs_g' | 'fat_g' | 'fiber_g'>>;
        Update: Partial<Pick<FoodRow, 'name' | 'brand' | 'serving_label' | 'serving_grams' | 'calories' | 'protein_g' | 'carbs_g' | 'fat_g' | 'fiber_g'>>;
        Relationships: [];
      };
      meal_plans: {
        Row: MealPlanRow;
        Insert: never;
        Update: Partial<Pick<MealPlanRow, 'name'>>;
        Relationships: [];
      };
      meal_plan_items: {
        Row: MealPlanItemRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      favourite_foods: {
        Row: FavouriteFoodRow;
        Insert: Pick<FavouriteFoodRow, 'user_id' | 'food_id'>;
        Update: never;
        Relationships: [];
      };
      food_diary_entries: {
        Row: FoodDiaryEntryRow;
        Insert: Pick<FoodDiaryEntryRow, 'user_id' | 'logged_on' | 'meal_type' | 'name' | 'calories'> &
          Partial<Pick<FoodDiaryEntryRow, 'food_id' | 'scan_id' | 'servings' | 'serving_label' | 'serving_grams' | 'protein_g' | 'carbs_g' | 'fat_g' | 'source'>>;
        Update: Partial<Pick<FoodDiaryEntryRow, 'logged_on' | 'meal_type' | 'name' | 'servings' | 'calories' | 'protein_g' | 'carbs_g' | 'fat_g'>>;
        Relationships: [];
      };
      food_scans: {
        Row: FoodScanRow;
        Insert: never;
        Update: never;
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
      save_workout_plan: {
        Args: { p_plan_id: string | null; p_name: string; p_description: string | null; p_split_type: SplitType; p_items: PlanItemInput[] };
        Returns: string;
      };
      copy_workout_plan: { Args: { p_source_id: string }; Returns: string };
      start_workout_session: { Args: { p_plan_id: string | null; p_name?: string | null }; Returns: string };
      finish_workout_session: { Args: { p_session_id: string }; Returns: undefined };
      ai_quota: { Args: { p_feature: AiFeature }; Returns: { used: number; quota: number; resets_at: string }[] };
      my_plan: {
        Args: Record<string, never>;
        Returns: {
          tier: PlanTier;
          status: SubscriptionStatus;
          store: SubscriptionStore;
          current_period_end: string | null;
          will_renew: boolean;
          is_premium: boolean;
        }[];
      };
      has_premium: { Args: Record<string, never>; Returns: boolean };
      save_training_program: {
        Args: {
          p_name: string;
          p_settings: { session_minutes: number; equipment: ProgramEquipmentChoice };
          p_days: { name: string; split_type: SplitType; items: { exercise_id: string; target_sets: number; rep_min: number; rep_max: number; rest_seconds: number }[] }[];
        };
        Returns: string;
      };
      save_meal_plan: {
        Args: {
          p_name: string;
          p_preferences: MealPlanRow['preferences'];
          p_meals: { day_index: number; meal_type: MealType; position: number; name: string; foods: { food_id: string; servings: number }[] }[];
        };
        Returns: string;
      };
      require_premium: { Args: Record<string, never>; Returns: undefined };
      analytics_series: {
        Args: { p_bucket: 'week' | 'month' | 'quarter' | 'year'; p_from?: string | null; p_to?: string | null };
        Returns: {
          period_start: string;
          workouts: number;
          active_days: number;
          sets: number;
          volume_kg: number;
          minutes: number;
          nutrition_days: number;
          avg_calories: number | null;
          avg_protein_g: number | null;
          days_near_target: number;
          days_protein_hit: number;
          weigh_ins: number;
          avg_weight_kg: number | null;
          last_weight_kg: number | null;
        }[];
      };
      analytics_lifts: {
        Args: { p_from?: string | null; p_to?: string | null };
        Returns: {
          exercise_id: string;
          name: string;
          primary_muscle: MuscleGroup;
          equipment: Equipment;
          workouts: number;
          sets: number;
          volume_kg: number;
          first_e1rm: number;
          last_e1rm: number;
          best_e1rm: number;
          best_weight_kg: number;
          best_reps: number;
          best_on: string;
          previous_best_e1rm: number | null;
        }[];
      };
      search_foods: { Args: { p_query: string; p_limit?: number }; Returns: FoodRow[] };
      copy_meal: {
        Args: { p_from_date: string; p_from_meal: MealType; p_to_date: string; p_to_meal: MealType };
        Returns: number;
      };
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
      meal_type: MealType;
      ai_feature: AiFeature;
      scan_status: ScanStatus;
    };
    CompositeTypes: Record<never, never>;
  };
};
