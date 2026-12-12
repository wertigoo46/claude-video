/**
 * AI food scanner data. The photo is shrunk on the phone, uploaded to the user's own folder in
 * the private `food-scans` bucket, then the `analyze-food` Edge Function (which holds the AI
 * key) estimates it. Nothing is analyzed until the user taps Analyze, and nothing reaches the
 * diary until they tap Save.
 */
import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError } from '@supabase/supabase-js';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { useAuth } from '@/features/auth/AuthProvider';
import { dashboardKey } from '@/features/dashboard/api';
import { nutritionKey } from '@/features/nutrition/api';
import { decodeBase64 } from '@/lib/base64';
import { getSupabase } from '@/lib/supabase';
import type { MealType } from '@/types/database';

import {
  entriesFromItems,
  fitWithin,
  isScanResult,
  ScanError,
  scanErrorFrom,
  scanPhotoPath,
  type EditableItem,
  type ScanQuota,
  type ScanResult,
} from './derive';

export const scannerKey = (userId: string | undefined) => ['scanner', userId] as const;
const BUCKET = 'food-scans';

function useUserId(): string | undefined {
  return useAuth().session?.user.id;
}

/** This month's scan allowance. */
export function useScanQuota() {
  const userId = useUserId();
  return useQuery({
    queryKey: [...scannerKey(userId), 'quota'],
    enabled: !!userId,
    queryFn: async (): Promise<ScanQuota | null> => {
      const { data, error } = await getSupabase().rpc('ai_quota', { p_feature: 'food_scan' });
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
}

export type PickedPhoto = { uri: string; width: number; height: number };

/** Shrinks the photo (longest side 1024 px) and re-encodes it as JPEG. */
async function preparePhoto(photo: PickedPhoto): Promise<Uint8Array> {
  const ctx = ImageManipulator.manipulate(photo.uri);
  const size = fitWithin(photo.width, photo.height);
  if (size) ctx.resize(size);
  const image = await ctx.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  if (!saved.base64) throw new Error('Could not read the photo');
  return decodeBase64(saved.base64);
}

async function functionError(error: unknown): Promise<ScanError> {
  if (error instanceof FunctionsHttpError) {
    const res = error.context as Response;
    const body = await res.json().catch(() => null);
    return scanErrorFrom(res.status, body);
  }
  if (error instanceof FunctionsFetchError || error instanceof FunctionsRelayError) return new ScanError('network');
  return new ScanError('unknown');
}

export type AnalyzeResponse = { scan_id: string; result: ScanResult; quota: ScanQuota };

/** Upload, then analyze. Resolves with the new scan's id; throws ScanError on failure. */
export function useAnalyzePhoto() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (photo: PickedPhoto): Promise<AnalyzeResponse> => {
      if (!userId) throw new ScanError('unauthorized');
      const supabase = getSupabase();
      const bytes = await preparePhoto(photo);
      const path = scanPhotoPath(userId);
      const upload = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
      if (upload.error) throw upload.error;

      const { data, error } = await supabase.functions.invoke<AnalyzeResponse>('analyze-food', { body: { imagePath: path } });
      if (error || !data) {
        // Don't keep photos that were never analyzed.
        await supabase.storage.from(BUCKET).remove([path]);
        throw error ? await functionError(error) : new ScanError('unknown');
      }
      return data;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: [...scannerKey(userId), 'quota'] }),
  });
}

export type ScanView = { id: string; result: ScanResult; photoUrl: string | null; createdAt: string };

/** A completed scan of the signed-in user, with a short-lived link to its photo. */
export function useScan(scanId: string | undefined) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...scannerKey(userId), 'scan', scanId],
    enabled: !!userId && !!scanId,
    staleTime: Infinity,
    queryFn: async (): Promise<ScanView | null> => {
      const supabase = getSupabase();
      const { data, error } = await supabase.from('food_scans').select('*').eq('id', scanId!).maybeSingle();
      if (error) throw error;
      if (!data || data.status !== 'completed' || !isScanResult(data.result)) return null;
      const signed = await supabase.storage.from(BUCKET).createSignedUrl(data.image_path, 60 * 60);
      return { id: data.id, result: data.result, photoUrl: signed.data?.signedUrl ?? null, createdAt: data.created_at };
    },
  });
}

export type SaveScanInput = { scanId: string; items: EditableItem[]; meal: MealType; dateISO: string };

/** Saves the edited estimate to the diary, one entry per item. */
export function useSaveScan() {
  const userId = useUserId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ scanId, items, meal, dateISO }: SaveScanInput) => {
      const rows = entriesFromItems(items, { userId: userId!, scanId, dateISO, meal });
      if (!rows) throw new Error('Check the items before saving.');
      const { error } = await getSupabase().from('food_diary_entries').insert(rows);
      if (error) throw error;
    },
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: nutritionKey(userId) }),
        qc.invalidateQueries({ queryKey: dashboardKey(userId) }),
      ]),
  });
}
