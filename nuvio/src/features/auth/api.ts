import { getSupabase } from '@/lib/supabase';

/**
 * Account actions. Each throws on failure; screens show the message from friendlyError().
 * Returns whether the user is signed in afterwards (sign-up may require email confirmation).
 */
export async function signUp(input: { displayName: string; email: string; password: string }): Promise<{ signedIn: boolean }> {
  const { data, error } = await getSupabase().auth.signUp({
    email: input.email,
    password: input.password,
    // Copied into profiles.display_name by the handle_new_user trigger.
    options: { data: { display_name: input.displayName } },
  });
  if (error) throw error;
  // With "Confirm email" on, Supabase returns a user with no session, and for an address that
  // already has an account it returns a user with no identities (to avoid revealing accounts).
  if (!data.session && data.user && data.user.identities?.length === 0) {
    const e = new Error('An account with this email already exists. Sign in instead.');
    throw e;
  }
  return { signedIn: !!data.session };
}

export async function signIn(input: { email: string; password: string }): Promise<void> {
  const { error } = await getSupabase().auth.signInWithPassword(input);
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
}

/** Sends a password-reset email containing a 6-digit code (see docs/SETUP.md, step 6). */
export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await getSupabase().auth.resetPasswordForEmail(email);
  if (error) throw error;
}

/** Verifies the emailed code, which signs the user in, then sets the new password. */
export async function resetPasswordWithCode(input: { email: string; code: string; newPassword: string }): Promise<void> {
  const supabase = getSupabase();
  const { error: verifyError } = await supabase.auth.verifyOtp({ email: input.email, token: input.code, type: 'recovery' });
  if (verifyError) throw verifyError;
  const { error } = await supabase.auth.updateUser({ password: input.newPassword });
  if (error) throw error;
}
