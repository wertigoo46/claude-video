import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { signUp } from '@/features/auth/api';
import { friendlyError } from '@/features/auth/errors';
import { parseForm, signUpSchema } from '@/features/profile/validation';
import { spacing } from '@/theme';

export default function SignUpScreen() {
  const router = useRouter();
  const [values, setValues] = useState({ displayName: '', email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  const set = (key: keyof typeof values) => (text: string) => {
    setValues((v) => ({ ...v, [key]: text }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  const submit = async () => {
    setFormError(null);
    const parsed = parseForm(signUpSchema, values);
    if (!parsed.ok) return setErrors(parsed.errors);
    setSubmitting(true);
    try {
      const { signedIn } = await signUp(parsed.data);
      // When signed in, the root navigator moves to onboarding by itself.
      if (!signedIn) setCheckEmail(true);
    } catch (e) {
      setFormError(friendlyError(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (checkEmail) {
    return (
      <Screen>
        <ScreenHeader title="Check your email" back />
        <Notice
          tone="success"
          title="Almost there"
          message={`We sent a confirmation link to ${values.email.trim()}. Open it, then come back and sign in.`}
        />
        <Button label="Go to sign in" onPress={() => router.replace('/sign-in')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Create account" subtitle="Start training smarter" back />
      {formError ? <Notice message={formError} /> : null}
      <View style={styles.form}>
        <TextField
          label="Name"
          placeholder="Your first name"
          autoComplete="name"
          textContentType="givenName"
          value={values.displayName}
          onChangeText={set('displayName')}
          error={errors.displayName}
          returnKeyType="next"
        />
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
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          value={values.password}
          onChangeText={set('password')}
          error={errors.password}
          helper="Use at least 8 characters, with a letter and a number"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </View>
      <Button label="Create account" onPress={submit} loading={submitting} />
      <View style={styles.footer}>
        <Text variant="callout" color="textSecondary">
          Already have an account?
        </Text>
        <Button label="Sign in" variant="ghost" size="md" fullWidth={false} onPress={() => router.replace('/sign-in')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
});
