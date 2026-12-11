import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Feedback';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { requestPasswordReset, resetPasswordWithCode } from '@/features/auth/api';
import { friendlyError } from '@/features/auth/errors';
import { emailSchema, signUpSchema } from '@/features/profile/validation';
import { spacing } from '@/theme';

/**
 * Two steps: request a code by email, then enter the code with a new password.
 * A code (instead of a link) works inside the app without deep-link setup.
 */
export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState(params.email ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const sendCode = async () => {
    setFormError(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setErrors({ email: parsed.error.issues[0]?.message ?? 'Enter your email' });
    setErrors({});
    setBusy(true);
    try {
      await requestPasswordReset(parsed.data);
      setEmail(parsed.data);
      setStep('reset');
    } catch (e) {
      setFormError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setFormError(null);
    const next: Record<string, string> = {};
    if (!/^\d{6,10}$/.test(code.trim())) next.code = 'Enter the code from the email';
    const pw = signUpSchema.shape.password.safeParse(password);
    if (!pw.success) next.password = pw.error.issues[0]?.message ?? 'Choose a new password';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await resetPasswordWithCode({ email, code: code.trim(), newPassword: password });
      // Signed in with the new password: the root navigator opens the app.
    } catch (e) {
      setFormError(friendlyError(e));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Reset password" subtitle={step === 'request' ? 'We’ll email you a code' : `Code sent to ${email}`} back />
      {formError ? <Notice message={formError} /> : null}
      {step === 'request' ? (
        <View style={styles.form}>
          <TextField
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            onSubmitEditing={sendCode}
          />
          <Button label="Send code" onPress={sendCode} loading={busy} />
        </View>
      ) : (
        <View style={styles.form}>
          <Notice tone="info" message="Check your inbox (and spam folder) for the email from NUVIO, then enter the code below." />
          <TextField
            label="Code"
            placeholder="123456"
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={10}
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
            error={errors.code}
          />
          <TextField
            label="New password"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            helper="At least 8 characters, with a letter and a number"
            onSubmitEditing={reset}
          />
          <Button label="Save new password" onPress={reset} loading={busy} />
          <Button label="Send a new code" variant="ghost" size="md" onPress={sendCode} disabled={busy} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});
