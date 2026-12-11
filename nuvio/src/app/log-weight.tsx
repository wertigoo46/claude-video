import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { friendlyError } from '@/features/auth/errors';
import { useLogWeight } from '@/features/dashboard/api';
import { useProfile, type ProfileBundle } from '@/features/profile/api';
import { currentWeightKg, weightToInput } from '@/features/profile/forms';
import { formatWeight } from '@/features/profile/units';
import { validateWeights } from '@/features/profile/validation';
import { todayISO } from '@/lib/dates';
import { spacing } from '@/theme';

export default function LogWeightScreen() {
  const { data } = useProfile();
  if (!data) return null;
  return <LogWeightForm bundle={data} />;
}

function LogWeightForm({ bundle }: { bundle: ProfileBundle }) {
  const router = useRouter();
  const log = useLogWeight();
  const units = bundle.profile.unit_system;
  const today = todayISO();
  const previous = currentWeightKg(bundle);
  const loggedToday = bundle.latestWeight?.measured_on === today;
  const [weight, setWeight] = useState(() => (loggedToday ? weightToInput(previous, units) : ''));
  const [error, setError] = useState<string | undefined>();

  const onSave = () => {
    const check = validateWeights({ units, weight, targetWeight: '' }, null);
    if (check.weightKg === null) {
      setError(check.errors.weight);
      return;
    }
    log.mutate({ weightKg: check.weightKg, dateISO: today, bundle }, { onSuccess: () => router.back() });
  };

  return (
    <Screen>
      <ScreenHeader title={loggedToday ? 'Update today’s weight' : 'Log today’s weight'} back />
      <View style={styles.fields}>
        <TextField
          label="Weight"
          suffix={units === 'metric' ? 'kg' : 'lb'}
          keyboardType="decimal-pad"
          placeholder={previous !== null ? weightToInput(previous, units) : undefined}
          value={weight}
          onChangeText={(t) => {
            setWeight(t);
            setError(undefined);
          }}
          error={error}
          autoFocus
          helper={previous !== null && !loggedToday ? `Last time: ${formatWeight(previous, units)}` : undefined}
        />
        <Text variant="footnote" color="textMuted">
          {bundle.goal?.targets_source === 'calculated'
            ? 'Your daily targets are recalculated from your new weight. '
            : ''}
          For a fair trend, weigh yourself at the same time of day, ideally in the morning before eating.
        </Text>
        {log.isError ? <Notice message={friendlyError(log.error)} /> : null}
        <Button label="Save weight" icon="check" onPress={onSave} loading={log.isPending} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.lg },
});
