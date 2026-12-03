import { createClient, type SupabaseClient, type User as AuthUser } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Strict singleton pada globalThis agar Vite HMR tidak pernah membuat
// lebih dari satu GoTrueClient instance (penyebab 429 refresh_token & auto-logout)
const globalForSupabase = globalThis as unknown as {
  __mmpi2_supabase__?: SupabaseClient<Database>;
};

export const supabase: SupabaseClient<Database> =
  globalForSupabase.__mmpi2_supabase__ ??
  createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'mmpi2-clinical-auth-token',
    },
    db: {
      schema: 'public',
    },
  });

if (import.meta.env.DEV) {
  globalForSupabase.__mmpi2_supabase__ = supabase;
}

/**
 * Mengambil user yang sedang terautentikasi secara cepat dan aman:
 * 1. Membaca sesi lokal terlebih dahulu (tanpa memicu request ekstra ke /auth/v1/user).
 * 2. Hanya fallback ke supabase.auth.getUser() bila sesi lokal belum tersedia.
 */
export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      return session.user;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ?? null;
  } catch (error) {
    console.error('Error getting authenticated user:', error);
    return null;
  }
}
