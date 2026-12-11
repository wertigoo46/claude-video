/**
 * Lets a screen ask the exercise library for a choice and wait for the answer:
 *
 *   const ids = await pickExercises();   // opens the library in pick mode
 *
 * The library calls finishPick(ids) when the user confirms, or finishPick([]) when it closes
 * without a choice. Only one request is open at a time; a new one cancels the old one.
 */
import { router } from 'expo-router';

type Resolver = (ids: string[]) => void;

let pending: Resolver | null = null;

export function pickExercises(): Promise<string[]> {
  pending?.([]);
  return new Promise((resolve) => {
    pending = resolve;
    router.push({ pathname: '/training/exercises', params: { pick: '1' } });
  });
}

/** Called by the library screen. Safe to call more than once; only the first call counts. */
export function finishPick(ids: string[]) {
  const resolve = pending;
  pending = null;
  resolve?.(ids);
}

export const isPickOpen = () => pending !== null;
