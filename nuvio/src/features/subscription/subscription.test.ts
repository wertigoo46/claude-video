import { friendlyError } from '@/features/auth/errors';

import { FREE_FEATURES, isPremiumRequired, planDetail, planState, planTitle, PREMIUM_FEATURES, type PlanInfo } from './derive';

const base: PlanInfo = {
  tier: 'free',
  status: 'active',
  store: 'none',
  current_period_end: null,
  will_renew: false,
  is_premium: false,
};

describe('planState', () => {
  it('treats a missing plan and a new account as Free', () => {
    expect(planState(null)).toEqual({ kind: 'free' });
    expect(planState(undefined)).toEqual({ kind: 'free' });
    expect(planState(base)).toEqual({ kind: 'free' });
  });

  it('follows the server: a premium row that the server says is not Premium has ended', () => {
    const s = planState({ ...base, tier: 'premium', status: 'expired', store: 'promotional', current_period_end: '2026-12-01T10:00:00Z' });
    expect(s.kind).toBe('ended');
    expect(planTitle(s)).toBe('Premium ended');
    expect(planDetail(s)).toBe('Ended on 1 Dec 2026. Everything you saved is kept.');
  });

  it('never grants Premium on its own, even if the row looks active', () => {
    const s = planState({ ...base, tier: 'premium', status: 'active', current_period_end: '2099-01-01T00:00:00Z', is_premium: false });
    expect(s.kind).toBe('ended');
  });

  it('describes a promotional grant without promising renewal or charges', () => {
    const s = planState({ ...base, tier: 'premium', store: 'promotional', current_period_end: '2027-01-13T09:00:00Z', will_renew: false, is_premium: true });
    expect(s).toMatchObject({ kind: 'premium', promotional: true, renews: false });
    expect(planTitle(s)).toBe('NUVIO Premium');
    expect(planDetail(s)).toBe("Granted by NUVIO until 13 Jan 2027. It doesn't renew and nothing is charged.");
  });

  it('describes renewing and cancelled store subscriptions', () => {
    const renewing = planState({ ...base, tier: 'premium', store: 'app_store', current_period_end: '2027-01-13T09:00:00Z', will_renew: true, is_premium: true });
    expect(planDetail(renewing)).toBe('Renews on 13 Jan 2027.');
    const cancelled = planState({
      ...base,
      tier: 'premium',
      status: 'cancelled',
      store: 'play_store',
      current_period_end: '2027-01-13T09:00:00Z',
      will_renew: true,
      is_premium: true,
    });
    expect(planDetail(cancelled)).toBe("Active until 13 Jan 2027. It won't renew.");
  });

  it('handles a grant with no end date', () => {
    expect(planDetail(planState({ ...base, tier: 'premium', store: 'promotional', is_premium: true }))).toBe('Granted by NUVIO, with no end date.');
  });
});

describe('feature lists', () => {
  it('lists only built features as available, and never the paused AI scanner', () => {
    expect(FREE_FEATURES.every((f) => f.available)).toBe(true);
    const text = [...FREE_FEATURES, ...PREMIUM_FEATURES].map((f) => `${f.title} ${f.text}`).join(' ');
    expect(text).not.toMatch(/\bAI\b|scan/i);
  });

  it('lists every Premium feature as built (Phase 7 complete)', () => {
    expect(PREMIUM_FEATURES.length).toBeGreaterThan(0);
    expect(PREMIUM_FEATURES.filter((f) => f.available).map((f) => f.title)).toEqual([
      'Personalised programmes',
      'Progression suggestions',
      'Meal planner',
      'Advanced analytics',
      'Reports',
    ]);
  });
});

describe('isPremiumRequired', () => {
  it('recognises the server gate error', () => {
    const err = { code: 'NV403', message: 'premium_required', details: null, hint: 'This needs NUVIO Premium.' };
    expect(isPremiumRequired(err)).toBe(true);
    expect(isPremiumRequired({ message: 'premium_required' })).toBe(true);
    expect(friendlyError(err)).toBe('This needs NUVIO Premium.');
  });

  it('ignores other errors', () => {
    expect(isPremiumRequired({ code: '42501', message: 'permission denied' })).toBe(false);
    expect(isPremiumRequired(null)).toBe(false);
    expect(isPremiumRequired('premium_required')).toBe(false);
  });
});
