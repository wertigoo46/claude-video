import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { signIn } from '@/features/auth/api';
import { friendlyError } from '@/features/auth/errors';
import { parseForm, signInSchema } from '@/features/profile/validation';
import { spacing } from '@/theme';

export default function SignInScreen() {
  const router = useRouter();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof values) => (text: string) => {
    setValues((v) => ({ ...v, [key]: text }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  const submit = async () => {
    setFormError(null);
    const parsed = parseForm(signInSchema, values);
    if (!parsed.ok) return setErrors(parsed.errors);
    setSubmitting(true);
    try {
      await signIn(parsed.data);
      // The root navigator moves to the app (or onboarding) once the session arrives.
    } catch (e) {
      setFormError(friendlyError(e));
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Welcome back" subtitle="Sign in to continue" back />
      {formError ? <Notice message={formError} /> : null}
      <View style={styles.form}>
        <TextField
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          value={values.email}
          onChangeText={set('email')}
          error={errors.email}
          returnKeyType="next"
        />
        <TextField
          label="Password"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          value={values.password}
          onChangeText={set('password')}
          error={errors.password}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
        <Button
          label="Forgot password?"
          variant="ghost"
          size="md"
          fullWidth={false}
          style={styles.forgot}
          onPress={() => router.push({ pathname: '/forgot-password', params: { email: values.email.trim() } })}
        />
      </View>
      <Button label="Sign in" onPress={submit} loading={submitting} />
      <View style={styles.footer}>
        <Text variant="callout" color="textSecondary">
          New to NUVIO?
        </Text>
        <Button label="Create account" variant="ghost" size="md" fullWidth={false} onPress={() => router.replace('/sign-up')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  forgot: { alignSelf: 'flex-end', paddingHorizontal: spacing.sm },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
});
