import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChoiceList';
import { DateField } from '@/components/ui/DateField';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useProfile, useUpdateProfile, useUpdateTargets, type ProfileBundle } from '@/features/profile/api';
import { HeightField, UnitsControl } from '@/features/profile/components';
import { targetsFromBundle } from '@/features/profile/derive';
import { profileToForm } from '@/features/profile/forms';
import { GENDER_OPTIONS } from '@/features/profile/options';
import { validateAboutYou, validateHeight, type ProfileForm } from '@/features/profile/validation';
import { spacing } from '@/theme';

export default function DetailsScreen() {
  const { data } = useProfile();
  // The root navigator only shows this screen once the profile has loaded.
  if (!data) return null;
  return <DetailsForm bundle={data} />;
}

function DetailsForm({ bundle }: { bundle: ProfileBundle }) {
  const router = useRouter();
  const updateProfile = useUpdateProfile();
  const updateTargets = useUpdateTargets();
  const [form, setForm] = useState<ProfileForm>(() => profileToForm(bundle.profile));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [failure, setFailure] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  const update = (patch: Partial<ProfileForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const recalculates = bundle.goal?.targets_source === 'calculated';

  const onSave = async () => {
    const about = validateAboutYou(form, new Date());
    const height = validateHeight(form);
    const next = { ...about.errors, height: height.error };
    if (Object.values(next).some(Boolean)) {
      setErrors(next);
      return;
    }
    setSaving(true);
    setFailure(null);
    try {
      await updateProfile.mutateAsync({
        display_name: form.displayName.trim(),
        date_of_birth: about.dateOfBirth,
        gender: form.gender,
        height_cm: height.heightCm,
        unit_system: form.units,
      });
      // Age, height and sex feed the calorie estimate: keep calculated targets in step.
      if (bundle.goal && recalculates) {
        const targets = targetsFromBundle(bundle, {
          heightCm: height.heightCm!,
          dateOfBirth: about.dateOfBirth!,
          gender: form.gender,
        });
        if (targets) await updateTargets.mutateAsync({ goalId: bundle.goal.id, targets, custom: false });
      }
      router.back();
    } catch (e) {
      setFailure(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Personal details" back />
      <View style={styles.fields}>
        <TextField label="Name" value={form.displayName} onChangeText={(t) => update({ displayName: t })} error={errors.displayName} autoComplete="name" />
        <DateField
          label="Date of birth"
          value={{ day: form.dobDay, month: form.dobMonth, year: form.dobYear }}
          onChange={(v) => update({ dobDay: v.day, dobMonth: v.month, dobYear: v.year })}
          error={errors.dob}
        />
        <View style={styles.group}>
          <Text variant="subhead" color="textSecondary">
            Gender (optional)
          </Text>
          <ChipGroup accessibilityLabel="Gender" options={GENDER_OPTIONS} value={form.gender} onChange={(g) => update({ gender: g })} />
        </View>
        <View style={styles.group}>
          <Text variant="subhead" color="textSecondary">
            Units
          </Text>
          <UnitsControl value={form.units} onChange={(u) => update({ units: u })} />
        </View>
        <HeightField
          units={form.units}
          cm={form.heightCm}
          ft={form.heightFt}
          inches={form.heightIn}
          onChange={(v) => update({ heightCm: v.cm ?? form.heightCm, heightFt: v.ft ?? form.heightFt, heightIn: v.inches ?? form.heightIn })}
          error={errors.height}
        />
        <Text variant="footnote" color="textMuted">
          {recalculates
            ? 'Your daily targets are recalculated when you save.'
            : 'You set your own daily targets, so they stay as they are. You can recalculate them under Daily targets.'}
        </Text>
        {failure ? <Notice message={friendlyError(failure)} /> : null}
        <Button label="Save" icon="check" onPress={() => void onSave()} loading={saving} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.lg },
  group: { gap: spacing.sm },
});
