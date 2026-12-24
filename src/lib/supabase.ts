import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { KidStackStore } from './storage';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const PRODUCT_SLUG = 'kidstack';

export const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabase);
}

export function getMayarCheckoutUrl(): string {
  return (import.meta.env.VITE_MAYAR_CHECKOUT_URL as string | undefined) || '';
}

export async function checkKidStackAccess(email: string): Promise<boolean> {
  if (!supabase || !email) return false;

  const { data, error } = await supabase
    .from('user_entitlements')
    .select('id, status')
    .eq('product_slug', PRODUCT_SLUG)
    .eq('status', 'active')
    .ilike('email', email.trim())
    .maybeSingle();

  if (error) {
    return false;
  }
  return Boolean(data);
}

export async function loadCloudKidStackState(userId: string): Promise<KidStackStore | null> {
  if (!supabase || !userId) return null;

  const { data, error } = await supabase
    .from('kidstack_state')
    .select('profiles, active_profile_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data || !Array.isArray(data.profiles) || data.profiles.length === 0) {
    return null;
  }

  // Extract optional parent metadata stored without needing DB schema migration
  const first = data.profiles[0] as Record<string, unknown>;
  const parentName = typeof first._parentName === 'string' ? first._parentName : '';
  const onboardingCompleted = Boolean(first._onboardingCompleted);

  return {
    parentName,
    onboardingCompleted,
    profiles: data.profiles,
    activeProfileId: data.active_profile_id || data.profiles[0].id,
  };
}

export async function saveCloudKidStackState(
  userId: string,
  store: KidStackStore
): Promise<void> {
  if (!supabase || !userId) return;

  const profilesWithMeta = store.profiles.map((p, idx) =>
    idx === 0
      ? {
          ...p,
          _parentName: store.parentName ?? '',
          _onboardingCompleted: Boolean(store.onboardingCompleted),
        }
      : p
  );

  await supabase.from('kidstack_state').upsert(
    {
      user_id: userId,
      profiles: profilesWithMeta,
      active_profile_id: store.activeProfileId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
}
