import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';

import { friendlyError } from './errors';

describe('friendlyError', () => {
  it('maps Auth error codes, with a fallback for servers that send only a message', () => {
    expect(friendlyError(new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'))).toMatch(/don’t match/);
    expect(friendlyError(new AuthApiError('Invalid login credentials', 400, undefined))).toMatch(/don’t match/);
    expect(friendlyError(new AuthApiError('User already registered', 422, 'user_already_exists'))).toMatch(/already exists/);
    expect(friendlyError(new AuthApiError('Something odd', 500, 'unexpected_failure'))).toBe('Something odd');
  });

  it('explains network and database errors', () => {
    expect(friendlyError(new AuthRetryableFetchError('Failed to fetch', 0))).toMatch(/internet connection/);
    expect(friendlyError(new TypeError('Network request failed'))).toMatch(/internet connection/);
    expect(friendlyError({ message: 'violates check constraint', code: '23514' })).toMatch(/outside the allowed range/);
    expect(friendlyError({ message: 'permission denied', code: '42501' })).toMatch(/permission/);
    expect(friendlyError(null)).toBe('Something went wrong. Try again.');
  });
});
