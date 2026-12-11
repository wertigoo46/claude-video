import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ChipGroup, ChoiceList } from '@/components/ui/ChoiceList';
import { DateField } from '@/components/ui/DateField';
import { Notice, StepProgress } from '@/components/ui/Feedback';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { signOut } from '@/features/auth/api';
import { friendlyError } from '@/features/auth/errors';
import { useCompleteOnboarding, useProfile } from '@/features/profile/api';
import { HeightField, TargetsSummary, UnitsControl } from '@/features/profile/components';
import { ACTIVITY_OPTIONS, EXPERIENCE_OPTIONS, GENDER_OPTIONS, GOAL_OPTIONS } from '@/features/profile/options';
import { ageOn, calculateTargets, splitMacros, type Targets } from '@/features/profile/targets';
import {
  emptyOnboardingForm,
  validateAboutYou,
  validateCustomTargets,
  validateHeight,
  validateWeights,
  type OnboardingForm,
} from '@/features/profile/validation';
import { parseISODate } from '@/lib/dates';
import { formatInt } from '@/lib/format';
import { spacing } from '@/theme';

const STEPS = [
  { title: 'About you', subtitle: 'So we can personalise your plan' },
  { title: 'Your body', subtitle: 'Used to estimate how much energy you burn' },
  { title: 'Activity level', subtitle: 'Outside of planned workouts too' },
  { title: 'Training experience', subtitle: 'We match volume and progression to this' },
  { title: 'Your main goal', subtitle: 'You can change this at any time' },
  { title: 'Your daily targets', subtitle: 'Calculated from your answers' },
] as const;

type Errors = Record<string, string | undefined>;

export default function OnboardingScreen() {
  const profile = useProfile();
  const complete = useCompleteOnboarding();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OnboardingForm>(() => ({
    ...emptyOnboardingForm,
    displayName: profile.data?.profile.display_name ?? '',
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [adjusting, setAdjusting] = useState(false);
  const [custom, setCustom] = useState({ calories: '', protein: '' });

  const update = (patch: Partial<OnboardingForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  // Everything the review step needs, derived from the form (null until all answers are valid).
  const derived = useMemo(() => {
    const about = validateAboutYou(form, new Date());
    const height = validateHeight(form);
    const weights = validateWeights(form, form.goal);
    if (!about.dateOfBirth || !height.heightCm || !weights.weightKg || !form.activity || !form.experience || !form.goal) return null;
    const targets = calculateTargets({
      sex: form.gender,
      ageYears: ageOn(parseISODate(about.dateOfBirth)!, new Date()),
      heightCm: height.heightCm,
      weightKg: weights.weightKg,
      targetWeightKg: weights.targetWeightKg,
      activity: form.activity,
      experience: form.experience,
      goal: form.goal,
    });
    return { dateOfBirth: about.dateOfBirth, heightCm: height.heightCm, weightKg: weights.weightKg, targetWeightKg: weights.targetWeightKg, targets };
  }, [form]);

  const customCheck = adjusting ? validateCustomTargets(custom.calories, custom.protein) : null;
  let finalTargets: Pick<Targets, 'calories' | 'proteinG' | 'carbsG' | 'fatG'> | null = derived?.targets ?? null;
  if (derived && customCheck && customCheck.calories !== null && customCheck.protein !== null) {
    finalTargets = {
      calories: customCheck.calories,
      ...splitMacros(customCheck.calories, customCheck.protein, derived.targetWeightKg ?? derived.weightKg),
    };
  }

  /** Validates the current step; returns true if the user may continue. */
  const validateStep = (): boolean => {
    let next: Errors = {};
    if (step === 0) next = validateAboutYou(form, new Date()).errors;
    if (step === 1) {
      next = { height: validateHeight(form).error, weight: validateWeights(form, null).errors.weight };
    }
    if (step === 2 && !form.activity) next.activity = 'Choose the option that fits you best';
    if (step === 3 && !form.experience) next.experience = 'Choose your experience level';
    if (step === 4) {
      if (!form.goal) next.goal = 'Choose a goal';
      else next.targetWeight = validateWeights(form, form.goal).errors.targetWeight;
    }
    if (step === 5 && customCheck) next = customCheck.errors;
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => !!v));
    setErrors(clean);
    return Object.keys(clean).length === 0;
  };

  const onContinue = () => {
    if (!validateStep()) return;
    if (step < STEPS.length - 1) {
      if (step === 4 && derived) {
        setAdjusting(false);
        setCustom({ calories: String(derived.targets.calories), protein: String(derived.targets.proteinG) });
      }
      setStep(step + 1);
      return;
    }
    if (!derived || !finalTargets) return;
    complete.mutate({
      displayName: form.displayName.trim(),
      dateOfBirth: derived.dateOfBirth,
      gender: form.gender,
      heightCm: derived.heightCm,
      units: form.units,
      weightKg: derived.weightKg,
      targetWeightKg: derived.targetWeightKg,
      goal: form.goal!,
      activity: form.activity!,
      experience: form.experience!,
      targets: finalTargets,
      custom: adjusting,
    });
    // On success the profile refetches, onboarding_completed_at is set and the root navigator opens the app.
  };

  const weightUnit = form.units === 'metric' ? 'kg' : 'lb';
  const current = STEPS[step]!;

  return (
    <Screen>
      <View style={styles.top}>
        <StepProgress step={step + 1} total={STEPS.length} />
        <Text variant="caption" color="textMuted">
          Step {step + 1} of {STEPS.length}
        </Text>
      </View>
      <View style={styles.heading}>
        <Text variant="title1" accessibilityRole="header">
          {current.title}
        </Text>
        <Text variant="callout" color="textSecondary">
          {current.subtitle}
        </Text>
      </View>

      {step === 0 ? (
        <View style={styles.fields}>
          <TextField label="Name" value={form.displayName} onChangeText={(t) => update({ displayName: t })} error={errors.displayName} autoComplete="name" />
          <DateField
            label="Date of birth"
            value={{ day: form.dobDay, month: form.dobMonth, year: form.dobYear }}
            onChange={(v) => update({ dobDay: v.day, dobMonth: v.month, dobYear: v.year })}
            error={errors.dob}
          />
          <View style={styles.fieldGroup}>
            <Text variant="subhead" color="textSecondary">
              Gender (optional)
            </Text>
            <ChipGroup accessibilityLabel="Gender" options={GENDER_OPTIONS} value={form.gender} onChange={(g) => update({ gender: g })} />
            <Text variant="footnote" color="textMuted">
              Used only to estimate your energy needs.
            </Text>
          </View>
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.fields}>
          <UnitsControl value={form.units} onChange={(u) => update({ units: u, weight: '', targetWeight: '' })} />
          <HeightField
            units={form.units}
            cm={form.heightCm}
            ft={form.heightFt}
            inches={form.heightIn}
            onChange={(v) => update({ heightCm: v.cm ?? form.heightCm, heightFt: v.ft ?? form.heightFt, heightIn: v.inches ?? form.heightIn })}
            error={errors.height}
          />
          <TextField
            label="Current weight"
            suffix={weightUnit}
            keyboardType="decimal-pad"
            placeholder={form.units === 'metric' ? '72.5' : '160'}
            value={form.weight}
            onChangeText={(t) => update({ weight: t })}
            error={errors.weight}
          />
        </View>
      ) : null}

      {step === 2 ? (
        <ChoiceList accessibilityLabel="Activity level" options={ACTIVITY_OPTIONS} value={form.activity} onChange={(a) => update({ activity: a })} error={errors.activity} />
      ) : null}

      {step === 3 ? (
        <ChoiceList accessibilityLabel="Training experience" options={EXPERIENCE_OPTIONS} value={form.experience} onChange={(e) => update({ experience: e })} error={errors.experience} />
      ) : null}

      {step === 4 ? (
        <View style={styles.fields}>
          <ChoiceList accessibilityLabel="Main goal" options={GOAL_OPTIONS} value={form.goal} onChange={(g) => update({ goal: g })} error={errors.goal} />
          {form.goal && form.goal !== 'maintain' ? (
            <TextField
              label="Target weight (optional)"
              suffix={weightUnit}
              keyboardType="decimal-pad"
              value={form.targetWeight}
              onChangeText={(t) => update({ targetWeight: t })}
              error={errors.targetWeight}
            />
          ) : null}
        </View>
      ) : null}

      {step === 5 && derived && finalTargets ? (
        <View style={styles.fields}>
          <Card variant="accent">
            <TargetsSummary targets={finalTargets} />
          </Card>
          <Text variant="footnote" color="textSecondary">
            Your body burns about {formatInt(derived.targets.tdee)} kcal a day (resting {formatInt(derived.targets.bmr)} kcal, estimated
            with the Mifflin-St Jeor formula). These are estimates to start from, not medical advice. Adjust them as you learn how your body responds.
          </Text>
          {adjusting ? (
            <Card style={styles.fields}>
              <TextField label="Daily calories" suffix="kcal" keyboardType="number-pad" value={custom.calories} onChangeText={(t) => { setCustom((c) => ({ ...c, calories: t })); setErrors({}); }} error={errors.calories} />
              <TextField label="Daily protein" suffix="g" keyboardType="number-pad" value={custom.protein} onChangeText={(t) => { setCustom((c) => ({ ...c, protein: t })); setErrors({}); }} error={errors.protein} helper="Carbs and fat are recalculated from these" />
              <Button label="Use calculated targets" variant="ghost" size="md" onPress={() => { setAdjusting(false); setErrors({}); }} />
            </Card>
          ) : (
            <Button label="Adjust calories and protein" variant="secondary" size="md" icon="sliders" onPress={() => setAdjusting(true)} />
          )}
          {complete.isError ? <Notice message={friendlyError(complete.error)} /> : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={step === STEPS.length - 1 ? 'Start NUVIO' : 'Continue'}
          icon={step === STEPS.length - 1 ? 'check' : 'chevron-right'}
          iconPosition="right"
          onPress={onContinue}
          loading={complete.isPending}
        />
        {step > 0 ? (
          <Button label="Back" variant="ghost" size="md" onPress={() => { setErrors({}); setStep(step - 1); }} disabled={complete.isPending} />
        ) : (
          <Button label="Sign out" variant="ghost" size="md" onPress={() => void signOut()} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: spacing.sm, marginTop: spacing.sm },
  heading: { gap: spacing.xs, marginBottom: spacing.xs },
  fields: { gap: spacing.lg },
  fieldGroup: { gap: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
});
