import { createClient, type Session, type SupabaseClient, type User as AuthUser } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

const AUTH_STORAGE_KEY = 'mmpi2-clinical-auth-token';

/**
 * Adapter storage yang tahan terhadap perbedaan jam sistem (clock skew) pada PC/perangkat.
 * Jika jam perangkat lebih maju dari waktu server UTC, Supabase JS akan mengira JWT baru
 * sudah kedaluwarsa dan terus-menerus memanggil refresh_token hingga terkena 429 lalu
 * mengembalikan session = null ("User tidak terautentikasi").
 * Adapter ini hanya menyesuaikan field lokal `expires_at` relatif terhadap jam perangkat
 * tanpa mengubah isi JWT `access_token` / `refresh_token`.
 */
function normalizeStoredSession(raw: string): string {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.access_token) {
      const localNow = Math.floor(Date.now() / 1000);
      const expiresIn = typeof parsed.expires_in === 'number' && parsed.expires_in > 0 ? parsed.expires_in : 3600;

      // Jika expires_at lebih kecil dari jam lokal saat sesi baru disimpan/dibaca padahal token baru,
      // selaraskan expires_at lokal agar autoRefreshToken tidak loop 429.
      if (!parsed.expires_at || parsed.expires_at <= localNow + 30) {
        parsed.expires_at = localNow + expiresIn;
        return JSON.stringify(parsed);
      }
    }
  } catch {
    // Biarkan raw value apa adanya bila bukan JSON sesi
  }
  return raw;
}

const clockSkewSafeStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null;
    const value = window.localStorage.getItem(key);
    if (!value) return null;
    return key === AUTH_STORAGE_KEY ? normalizeStoredSession(value) : value;
  },
  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    const normalized = key === AUTH_STORAGE_KEY ? normalizeStoredSession(value) : value;
    window.localStorage.setItem(key, normalized);
  },
  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(key);
  },
};

// Strict singleton pada globalThis agar Vite HMR tidak pernah membuat
// lebih dari satu GoTrueClient instance
const globalForSupabase = globalThis as unknown as {
  __mmpi2_supabase__?: SupabaseClient<Database>;
  __mmpi2_active_session__?: Session | null;
};

export const supabase: SupabaseClient<Database> =
  globalForSupabase.__mmpi2_supabase__ ??
  createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: AUTH_STORAGE_KEY,
      storage: clockSkewSafeStorage,
    },
    db: {
      schema: 'public',
    },
  });

if (import.meta.env.DEV) {
  globalForSupabase.__mmpi2_supabase__ = supabase;
}

/**
 * Menyimpan referensi sesi aktif di memori (dipanggil oleh AuthContext)
 */
export function setActiveAuthSession(session: Session | null) {
  globalForSupabase.__mmpi2_active_session__ = session;
}

/**
 * Mengambil user yang sedang terautentikasi secara cepat dan andal:
 * 1. Membaca sesi aktif dari memori (AuthContext) bila tersedia.
 * 2. Membaca sesi dari supabase.auth.getSession().
 * 3. Fallback ke localStorage / supabase.auth.getUser() bila diperlukan.
 */
export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  try {
    if (globalForSupabase.__mmpi2_active_session__?.user) {
      return globalForSupabase.__mmpi2_active_session__.user;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      globalForSupabase.__mmpi2_active_session__ = session;
      return session.user;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ?? null;
  } catch (error) {
    console.error('Error getting authenticated user:', error);
    return globalForSupabase.__mmpi2_active_session__?.user ?? null;
  }
}
