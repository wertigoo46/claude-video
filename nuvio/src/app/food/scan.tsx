import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Platform, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icons/Icon';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { dayParam, dayTitle, isMealType } from '@/features/nutrition/derive';
import { useAnalyzePhoto, useScanQuota, type PickedPhoto } from '@/features/scanner/api';
import { AiEstimateNote } from '@/features/scanner/components';
import { resetDay, ScanError, scanErrorText, scansLeftLabel } from '@/features/scanner/derive';
import { todayISO } from '@/lib/dates';
import { colors, radius, spacing } from '@/theme';

function tell(title: string, message: string) {
  if (Platform.OS === 'web') globalThis.alert?.(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

/** Take or choose a meal photo, then send it for an AI estimate. */
export default function ScanScreen() {
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const router = useRouter();
  const today = todayISO();
  const date = dayParam(params.date, today);
  const meal = isMealType(params.meal) ? params.meal : undefined;
  const quota = useScanQuota();
  const analyze = useAnalyzePhoto();
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);

  const noneLeft = !!quota.data && quota.data.used >= quota.data.quota;

  const pick = async (source: 'camera' | 'library') => {
    if (source === 'camera' && Platform.OS !== 'web') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        tell('Camera access needed', 'Allow camera access for NUVIO in Settings, or choose a photo from your library.');
        return;
      }
    }
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, exif: false };
    const result =
      source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    const asset = result.canceled ? null : result.assets[0];
    if (!asset) return;
    analyze.reset();
    setPhoto({ uri: asset.uri, width: asset.width, height: asset.height });
  };

  const onAnalyze = () => {
    if (!photo) return;
    analyze.mutate(photo, {
      onSuccess: (data) =>
        router.replace({ pathname: '/food/scan-result/[id]', params: { id: data.scan_id, date, ...(meal ? { meal } : {}) } }),
    });
  };

  const err = analyze.isError ? scanErrorText(analyze.error) : null;
  const setupProblem =
    analyze.error instanceof ScanError && (analyze.error.code === 'ai_not_configured' || analyze.error.code === 'function_missing');

  return (
    <Screen
      footer={
        photo ? (
          <>
            <Button
              label={analyze.isPending ? 'Analyzing…' : 'Analyze photo'}
              icon="sparkle"
              onPress={onAnalyze}
              loading={analyze.isPending}
              disabled={noneLeft}
            />
            <Button label="Choose another photo" variant="ghost" onPress={() => void pick('library')} disabled={analyze.isPending} />
          </>
        ) : undefined
      }
    >
      <ScreenHeader title="Scan a meal" subtitle={dayTitle(date, today)} back />

      {photo ? (
        <View style={[styles.photoBox, { aspectRatio: photo.width > 0 && photo.height > 0 ? photo.width / photo.height : 4 / 3 }]}>
          <Image source={{ uri: photo.uri }} style={styles.photo} resizeMode="cover" accessibilityLabel="Your meal photo" />
        </View>
      ) : (
        <Card>
          <View style={styles.hero}>
            <View style={styles.halo}>
              <Icon name="scan" size={30} color={colors.accentLight} />
            </View>
            <Text variant="title3" align="center">
              Photograph your meal
            </Text>
            <Text variant="callout" color="textSecondary" align="center">
              The AI estimates each food, its portion and its calories, protein, carbs and fat. You can change anything before
              it goes in your diary.
            </Text>
          </View>
          <View style={styles.actions}>
            <Button label="Take photo" icon="camera" onPress={() => void pick('camera')} disabled={noneLeft} />
            <Button label="Choose from library" variant="secondary" onPress={() => void pick('library')} disabled={noneLeft} />
          </View>
        </Card>
      )}

      {quota.data ? (
        <Text variant="footnote" color={noneLeft ? 'warning' : 'textSecondary'} align="center">
          {noneLeft ? `No scans left this month. They reset on ${resetDay(quota.data.resets_at)}.` : scansLeftLabel(quota.data)}
        </Text>
      ) : null}

      {analyze.isPending ? (
        <Notice tone="info" message="Looking at your meal. This usually takes 10 to 30 seconds." />
      ) : null}

      {err ? (
        <>
          <Notice title={err.title} message={err.message} />
          {setupProblem ? (
            <Button
              label="Log by search instead"
              icon="search"
              variant="secondary"
              onPress={() => router.replace({ pathname: '/food/add', params: { date, ...(meal ? { meal } : {}) } })}
            />
          ) : null}
        </>
      ) : null}

      <Notice tone="info" message="Your photo is sent to the AI only when you tap Analyze. It is stored privately in your account." />
      <AiEstimateNote />
    </Screen>
  );
}

const styles = StyleSheet.create({
  photoBox: { width: '100%', maxHeight: 420, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surface },
  photo: { width: '100%', height: '100%' },
  hero: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  halo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  actions: { gap: spacing.sm },
});
