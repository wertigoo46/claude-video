import { decodeBase64 } from '@/lib/base64';

import {
  entriesFromItems,
  fitWithin,
  isScanResult,
  itemError,
  itemMacros,
  parseGrams,
  resetDay,
  ScanError,
  scanErrorFrom,
  scanErrorText,
  scanPhotoPath,
  scansLeftLabel,
  toEditable,
  totalMacros,
  type ScanResult,
} from './derive';

const RESULT: ScanResult = {
  is_food: true,
  items: [
    { name: 'Nasi lemak', grams: 350, calories: 650, protein_g: 18, carbs_g: 80, fat_g: 28 },
    { name: 'Teh tarik', grams: 250, calories: 180, protein_g: 4, carbs_g: 30, fat_g: 5 },
  ],
  confidence: 'medium',
  note: 'Oil in the sambal is hard to judge.',
};
const UID = '11111111-1111-4111-8111-111111111111';

describe('decodeBase64', () => {
  it('decodes padded, unpadded and URL-safe input', () => {
    expect(Array.from(decodeBase64('aGVsbG8='))).toEqual([104, 101, 108, 108, 111]);
    expect(Array.from(decodeBase64('aGVsbG8'))).toEqual([104, 101, 108, 108, 111]);
    expect(Array.from(decodeBase64('/+8='))).toEqual([255, 239]);
    expect(Array.from(decodeBase64('_-8'))).toEqual([255, 239]);
    expect(decodeBase64('').length).toBe(0);
  });
  it('round-trips binary data', () => {
    const bytes = Uint8Array.from({ length: 1000 }, (_, i) => (i * 37) % 256);
    const b64 = Buffer.from(bytes).toString('base64');
    expect(Buffer.from(decodeBase64(b64)).equals(Buffer.from(bytes))).toBe(true);
  });
  it('rejects junk', () => {
    expect(() => decodeBase64('ab$d')).toThrow();
    expect(() => decodeBase64('abcde')).toThrow();
  });
});

describe('photos', () => {
  it('shrinks the longer side to 1024', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 1024, height: 768 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 768, height: 1024 });
    expect(fitWithin(800, 600)).toBeNull();
    expect(fitWithin(0, 0)).toBeNull();
  });
  it('stores photos in the user folder with a safe name', () => {
    const p = scanPhotoPath(UID, 1765500000000, 0.5);
    expect(p.startsWith(`${UID}/`)).toBe(true);
    expect(p).toMatch(/^[0-9a-f-]{36}\/[A-Za-z0-9_-]{1,64}\.jpg$/);
    expect(scanPhotoPath(UID, 1, 0.1)).not.toBe(scanPhotoPath(UID, 1, 0.2));
  });
});

describe('errors', () => {
  it('reads the function error body', () => {
    const q = { used: 10, quota: 10, resets_at: '2027-01-01T00:00:00Z' };
    const e = scanErrorFrom(429, { error: 'quota_exceeded', quota: q });
    expect(e.code).toBe('quota_exceeded');
    expect(e.quota).toEqual(q);
    expect(scanErrorFrom(503, { error: 'ai_not_configured' }).code).toBe('ai_not_configured');
    expect(scanErrorFrom(404, { message: 'Function not found' }).code).toBe('function_missing');
    expect(scanErrorFrom(401, null).code).toBe('unauthorized');
    expect(scanErrorFrom(500, { error: 'hack_the_planet' }).code).toBe('unknown');
  });
  it('explains each failure honestly', () => {
    expect(scanErrorText(new ScanError('ai_not_configured')).message).toMatch(/no photo was analyzed/);
    expect(scanErrorText(new ScanError('quota_exceeded', { used: 10, quota: 10, resets_at: '2027-01-01T00:00:00Z' })).message)
      .toBe("You've used all 10 scans. They reset on 1 Jan.");
    expect(scanErrorText(new ScanError('ai_busy')).message).toMatch(/not counted/);
    expect(scanErrorText(new Error('x')).title).toBe('Something went wrong');
  });
  it('labels the allowance', () => {
    expect(scansLeftLabel({ used: 3, quota: 10, resets_at: '' })).toBe('7 of 10 scans left this month');
    expect(scansLeftLabel({ used: 12, quota: 10, resets_at: '' })).toBe('0 of 10 scans left this month');
    expect(resetDay('2027-02-01T00:00:00Z')).toBe('1 Feb');
    expect(resetDay('nope')).toBe('');
  });
});

describe('results', () => {
  it('recognises stored results', () => {
    expect(isScanResult(RESULT)).toBe(true);
    expect(isScanResult({ ...RESULT, confidence: 'sure' })).toBe(false);
    expect(isScanResult({ ...RESULT, items: [{ name: 'x' }] })).toBe(false);
    expect(isScanResult(null)).toBe(false);
  });
  it('rescales an item from the estimate when grams change', () => {
    const [rice] = toEditable(RESULT);
    expect(itemMacros(rice!)).toEqual({ calories: 650, protein_g: 18, carbs_g: 80, fat_g: 28 });
    expect(itemMacros({ ...rice!, gramsText: '175' })).toEqual({ calories: 325, protein_g: 9, carbs_g: 40, fat_g: 14 });
    expect(itemMacros({ ...rice!, gramsText: '0' })).toBeNull();
  });
  it('validates grams and names', () => {
    expect(parseGrams('250')).toBe(250);
    expect(parseGrams('12,6')).toBe(13);
    expect(parseGrams('')).toBeNull();
    expect(parseGrams('4000')).toBeNull();
    const [rice] = toEditable(RESULT);
    expect(itemError(rice!)).toBeNull();
    expect(itemError({ ...rice!, name: ' ' })).toBe('Enter a name');
    expect(itemError({ ...rice!, gramsText: 'abc' })).toBe('Enter grams between 1 and 3000');
  });
  it('totals the items that have valid grams', () => {
    const items = toEditable(RESULT);
    expect(totalMacros(items)).toEqual({ calories: 830, protein_g: 22, carbs_g: 110, fat_g: 33 });
    expect(totalMacros([items[0]!, { ...items[1]!, gramsText: '' }]).calories).toBe(650);
  });
  it('builds diary entries marked as AI estimates', () => {
    const items = toEditable(RESULT);
    items[0] = { ...items[0]!, name: ' Nasi lemak ayam ', gramsText: '400' };
    const rows = entriesFromItems(items, { userId: UID, scanId: 'scan-1', dateISO: '2026-12-12', meal: 'lunch' })!;
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      user_id: UID, logged_on: '2026-12-12', meal_type: 'lunch', scan_id: 'scan-1', name: 'Nasi lemak ayam',
      servings: 1, serving_label: '400 g (AI estimate)', serving_grams: 400,
      calories: 743, protein_g: 20.6, carbs_g: 91.4, fat_g: 32, source: 'ai_scan',
    });
    expect((rows[1]!.serving_label ?? '').length).toBeLessThanOrEqual(40);
    expect(entriesFromItems([{ ...items[0]!, gramsText: '' }], { userId: UID, scanId: 's', dateISO: 'd', meal: 'lunch' })).toBeNull();
    expect(entriesFromItems([], { userId: UID, scanId: 's', dateISO: 'd', meal: 'lunch' })).toBeNull();
  });
});
