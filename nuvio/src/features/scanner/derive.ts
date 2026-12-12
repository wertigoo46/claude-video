/**
 * AI food scanner: pure helpers for the estimate the analyze-food Edge Function returns.
 * The shapes here must match supabase/functions/analyze-food/index.ts.
 */
import type { Macros } from '@/features/nutrition/derive';
import type { FoodDiaryEntryRow, MealType } from '@/types/database';

export type Confidence = 'low' | 'medium' | 'high';
export type ScanItem = {
  name: string;
  grams: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};
export type ScanResult = { is_food: boolean; items: ScanItem[]; confidence: Confidence; note: string };
export type ScanQuota = { used: number; quota: number; resets_at: string };

export const MAX_PHOTO_SIDE = 1024;
export const CONFIDENCE_LABELS: Record<Confidence, string> = {
  low: 'Low confidence',
  medium: 'Medium confidence',
  high: 'High confidence',
};

// ---------------------------------------------------------------------------
// Errors from the Edge Function
// ---------------------------------------------------------------------------

export type ScanErrorCode =
  | 'ai_not_configured'
  | 'quota_exceeded'
  | 'too_many_attempts'
  | 'ai_failed'
  | 'ai_declined'
  | 'ai_busy'
  | 'image_not_found'
  | 'image_too_large'
  | 'unauthorized'
  | 'function_missing'
  | 'network'
  | 'unknown';

const KNOWN: readonly ScanErrorCode[] = [
  'ai_not_configured', 'quota_exceeded', 'too_many_attempts', 'ai_failed', 'ai_declined', 'ai_busy',
  'image_not_found', 'image_too_large', 'unauthorized',
];

export class ScanError extends Error {
  constructor(public code: ScanErrorCode, public quota?: ScanQuota) {
    super(code);
    this.name = 'ScanError';
  }
}

/** Turns an Edge Function error response (status + JSON body) into a ScanError. */
export function scanErrorFrom(status: number, body: unknown): ScanError {
  const b = (body && typeof body === 'object' ? body : {}) as { error?: unknown; quota?: unknown };
  const quota = isQuota(b.quota) ? b.quota : undefined;
  if (typeof b.error === 'string' && (KNOWN as readonly string[]).includes(b.error)) {
    return new ScanError(b.error as ScanErrorCode, quota);
  }
  if (status === 404) return new ScanError('function_missing');
  if (status === 401) return new ScanError('unauthorized');
  return new ScanError('unknown', quota);
}

function isQuota(x: unknown): x is ScanQuota {
  const q = x as ScanQuota | null;
  return !!q && typeof q.used === 'number' && typeof q.quota === 'number' && typeof q.resets_at === 'string';
}

/** "1 Jan" style date for when the monthly allowance resets. */
export function resetDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function scansLeftLabel(q: ScanQuota): string {
  const left = Math.max(0, q.quota - q.used);
  return `${left} of ${q.quota} ${q.quota === 1 ? 'scan' : 'scans'} left this month`;
}

/** What to tell the user for each failure. */
export function scanErrorText(error: unknown): { title: string; message: string } {
  const code = error instanceof ScanError ? error.code : 'unknown';
  const quota = error instanceof ScanError ? error.quota : undefined;
  switch (code) {
    case 'ai_not_configured':
      return {
        title: 'AI scanning is not switched on yet',
        message: 'The server has no Anthropic API key, so no photo was analyzed. Log this meal with search or Quick add for now.',
      };
    case 'function_missing':
      return {
        title: 'AI scanning is not set up yet',
        message: 'The analyze-food function has not been deployed to the server. Log this meal with search or Quick add for now.',
      };
    case 'quota_exceeded':
      return {
        title: 'No scans left this month',
        message: quota ? `You've used all ${quota.quota} scans. They reset on ${resetDay(quota.resets_at)}.` : "You've used all your scans for this month.",
      };
    case 'too_many_attempts':
      return { title: 'Scanning paused', message: 'Several scans failed today. Please try again tomorrow, or log this meal by search.' };
    case 'ai_busy':
      return { title: 'The AI is busy', message: 'Please try again in a minute. This attempt was not counted.' };
    case 'ai_declined':
      return { title: "Couldn't analyze this photo", message: 'Try a clear photo of just the meal. This attempt was not counted.' };
    case 'ai_failed':
      return { title: "Couldn't read the result", message: 'Please try again. This attempt was not counted.' };
    case 'image_not_found':
    case 'image_too_large':
      return { title: 'Photo upload problem', message: 'Please choose the photo again.' };
    case 'unauthorized':
      return { title: 'Please sign in again', message: 'Your session has ended.' };
    case 'network':
      return { title: 'No connection', message: 'Check your internet connection and try again.' };
    default:
      return { title: 'Something went wrong', message: 'Please try again.' };
  }
}

// ---------------------------------------------------------------------------
// Photos
// ---------------------------------------------------------------------------

/** New size so the longer side is at most `max`, or null when the photo is already small enough. */
export function fitWithin(width: number, height: number, max = MAX_PHOTO_SIDE): { width: number; height: number } | null {
  if (!(width > 0 && height > 0) || Math.max(width, height) <= max) return null;
  const scale = max / Math.max(width, height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** Storage path inside the private food-scans bucket: always the user's own folder. */
export function scanPhotoPath(userId: string, now = Date.now(), random = Math.random()): string {
  return `${userId}/${now.toString(36)}-${Math.floor(random * 1e9).toString(36)}.jpg`;
}

// ---------------------------------------------------------------------------
// Results
// ---------------------------------------------------------------------------

/** Light check of a stored result (the server already validated it). */
export function isScanResult(x: unknown): x is ScanResult {
  const r = x as ScanResult | null;
  return (
    !!r &&
    typeof r.is_food === 'boolean' &&
    Array.isArray(r.items) &&
    (r.confidence === 'low' || r.confidence === 'medium' || r.confidence === 'high') &&
    typeof r.note === 'string' &&
    r.items.every((i) => i && typeof i.name === 'string' && [i.grams, i.calories, i.protein_g, i.carbs_g, i.fat_g].every((n) => typeof n === 'number'))
  );
}

/** An item the user can edit: the AI's estimate stays as the base for rescaling. */
export type EditableItem = { key: string; name: string; gramsText: string; base: ScanItem };

export function toEditable(result: ScanResult): EditableItem[] {
  return result.items.map((base, i) => ({ key: `item-${i}`, name: base.name, gramsText: String(base.grams), base }));
}

export function parseGrams(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() !== '' && Number.isFinite(n) && n >= 1 && n <= 3000 ? Math.round(n) : null;
}

/** Values for the grams the user entered, scaled from the AI's estimate. */
export function itemMacros(item: EditableItem): Macros | null {
  const grams = parseGrams(item.gramsText);
  if (grams === null) return null;
  const f = grams / item.base.grams;
  return {
    calories: Math.round(item.base.calories * f),
    protein_g: Math.round(item.base.protein_g * f * 10) / 10,
    carbs_g: Math.round(item.base.carbs_g * f * 10) / 10,
    fat_g: Math.round(item.base.fat_g * f * 10) / 10,
  };
}

export function itemError(item: EditableItem): string | null {
  if (!item.name.trim()) return 'Enter a name';
  if (item.name.trim().length > 80) return 'Use 80 characters or fewer';
  if (parseGrams(item.gramsText) === null) return 'Enter grams between 1 and 3000';
  return null;
}

export function totalMacros(items: EditableItem[]): Macros {
  return items.reduce<Macros>(
    (t, it) => {
      const m = itemMacros(it);
      if (!m) return t;
      return {
        calories: t.calories + m.calories,
        protein_g: Math.round((t.protein_g + m.protein_g) * 10) / 10,
        carbs_g: Math.round((t.carbs_g + m.carbs_g) * 10) / 10,
        fat_g: Math.round((t.fat_g + m.fat_g) * 10) / 10,
      };
    },
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  );
}

type EntryInsert = Pick<FoodDiaryEntryRow,
  'user_id' | 'logged_on' | 'meal_type' | 'scan_id' | 'name' | 'servings' | 'serving_label' | 'serving_grams' |
  'calories' | 'protein_g' | 'carbs_g' | 'fat_g' | 'source'>;

/** One diary entry per item, marked as an AI estimate. Returns null if any item is invalid. */
export function entriesFromItems(
  items: EditableItem[],
  ctx: { userId: string; scanId: string; dateISO: string; meal: MealType },
): EntryInsert[] | null {
  if (items.length === 0 || items.some((i) => itemError(i) !== null)) return null;
  return items.map((it) => {
    const grams = parseGrams(it.gramsText)!;
    const m = itemMacros(it)!;
    return {
      user_id: ctx.userId,
      logged_on: ctx.dateISO,
      meal_type: ctx.meal,
      scan_id: ctx.scanId,
      name: it.name.trim(),
      servings: 1,
      serving_label: `${grams} g (AI estimate)`,
      serving_grams: grams,
      ...m,
      source: 'ai_scan',
    };
  });
}
