import { isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

/** Turns Supabase / network errors into short messages a user can act on. */
export function friendlyError(error: unknown): string {
  if (isAuthRetryableFetchError(error)) return "Can't reach the server. Check your internet connection and try again.";
  if (isAuthError(error)) {
    // Older Auth servers send no error code, only the message.
    const code = error.code ?? (/invalid login credentials/i.test(error.message) ? 'invalid_credentials' : undefined);
    switch (code) {
      case 'invalid_credentials':
        return 'That email and password don’t match. Check them and try again.';
      case 'user_already_exists':
      case 'email_exists':
        return 'An account with this email already exists. Sign in instead.';
      case 'email_not_confirmed':
        return 'Confirm your email first: open the link we sent you, then sign in.';
      case 'weak_password':
        return 'That password is too easy to guess. Use a longer one with letters and numbers.';
      case 'over_email_send_rate_limit':
      case 'over_request_rate_limit':
        return 'Too many attempts. Wait a few minutes and try again.';
      case 'otp_expired':
        return 'That code has expired or is wrong. Request a new one.';
      case 'same_password':
        return 'Choose a password different from your old one.';
      case 'email_address_invalid':
        return 'That email address can’t be used. Check it for typos.';
      case 'email_address_not_authorized':
        return 'The server can’t send email to this address yet (email sending isn’t set up for this project).';
      case 'signup_disabled':
        return 'New sign-ups are currently turned off.';
    }
    return error.message || 'Something went wrong. Try again.';
  }
  if (error instanceof TypeError && /network|fetch/i.test(error.message)) {
    return "Can't reach the server. Check your internet connection and try again.";
  }
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    // PostgREST / Postgres errors (e.g. a check constraint) carry a message and code.
    const code = 'code' in error ? String(error.code) : '';
    if (code === '23514' || code === '22023') return 'Some of the values are outside the allowed range. Check them and try again.';
    if (code === 'NV403' || error.message === 'premium_required') return 'This needs NUVIO Premium.';
    if (code === '42501') return 'You don’t have permission to do that. Try signing in again.';
    return error.message;
  }
  return 'Something went wrong. Try again.';
}
