import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User, AuthSession, LoginCredentials, AuthContextType, UserRole } from '../types/auth.types';
import type { Session } from '@supabase/supabase-js';
import { logAuthEvent } from '../services/audit.service';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function buildFallbackUser(authSession: Session): User {
  const meta = authSession.user.user_metadata || {};
  const validRoles: UserRole[] = ['admin', 'psikiater', 'operator', 'peserta'];
  const metaRole = validRoles.includes(meta.role) ? (meta.role as UserRole) : 'admin';

  return {
    id: authSession.user.id,
    email: authSession.user.email || '',
    full_name: meta.full_name || authSession.user.email?.split('@')[0] || 'User',
    role: metaRole,
    phone: meta.phone || undefined,
    avatar_url: meta.avatar_url || undefined,
    created_at: authSession.user.created_at || new Date().toISOString(),
    updated_at: authSession.user.updated_at || new Date().toISOString(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  // Guard untuk mencegah loop / pemanggilan berulang ke user_profiles
  const loadingUserIdRef = useRef<string | null>(null);
  const loadedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const handleSession = (authSession: Session | null, forceReload = false) => {
      if (!mounted) return;
      if (authSession?.user) {
        loadUserProfile(authSession, forceReload);
      } else {
        loadedUserIdRef.current = null;
        loadingUserIdRef.current = null;
        setUser(null);
        setSession(null);
        setLoading(false);
      }
    };

    // Check active session once
    supabase.auth.getSession().then(({ data: { session: activeSession } }) => {
      handleSession(activeSession, false);
    });

    // Listen for auth changes (hindari spam saat TOKEN_REFRESHED / INITIAL_SESSION berulang)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_OUT') {
        handleSession(null, false);
        return;
      }

      if (nextSession?.user) {
        // Jika token hanya direfresh dan profil user yang sama sudah termuat, cukup perbarui token sesi
        if (event === 'TOKEN_REFRESHED' && loadedUserIdRef.current === nextSession.user.id) {
          setSession((prev) =>
            prev
              ? {
                  ...prev,
                  access_token: nextSession.access_token,
                  refresh_token: nextSession.refresh_token || prev.refresh_token,
                  expires_at: nextSession.expires_at || prev.expires_at,
                }
              : prev
          );
          return;
        }
        handleSession(nextSession, event === 'SIGNED_IN');
      } else {
        handleSession(null, false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function loadUserProfile(authSession: Session, forceReload = false) {
    const userId = authSession.user.id;

    // Cegah pemanggilan paralel / berulang untuk user yang sama
    if (!forceReload && (loadingUserIdRef.current === userId || loadedUserIdRef.current === userId)) {
      setLoading(false);
      return;
    }

    loadingUserIdRef.current = userId;

    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('Tidak dapat memuat user_profiles, menggunakan fallback sesi:', error.message);
      }

      const userData: User = profile
        ? {
            id: profile.id,
            email: authSession.user.email || '',
            full_name: profile.full_name,
            role: profile.role as UserRole,
            phone: profile.phone || undefined,
            avatar_url: profile.avatar_url || undefined,
            created_at: profile.created_at || new Date().toISOString(),
            updated_at: profile.updated_at || new Date().toISOString(),
          }
        : buildFallbackUser(authSession);

      loadedUserIdRef.current = userId;
      setUser(userData);
      setSession({
        user: userData,
        access_token: authSession.access_token,
        refresh_token: authSession.refresh_token || '',
        expires_at: authSession.expires_at || 0,
      });
    } catch (error) {
      console.warn('Fallback ke metadata sesi karena error memuat profil:', error);
      const fallbackUser = buildFallbackUser(authSession);
      loadedUserIdRef.current = userId;
      setUser(fallbackUser);
      setSession({
        user: fallbackUser,
        access_token: authSession.access_token,
        refresh_token: authSession.refresh_token || '',
        expires_at: authSession.expires_at || 0,
      });
    } finally {
      loadingUserIdRef.current = null;
      setLoading(false);
    }
  }

  async function signIn(credentials: LoginCredentials) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        await logAuthEvent(null, 'login_failed', {
          email: credentials.email,
          error: error.message,
        });
        throw error;
      }

      if (data.session) {
        await loadUserProfile(data.session, true);
        await logAuthEvent(data.session.user.id, 'login', {
          email: credentials.email,
        });
      }
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  }

  async function signOut() {
    try {
      const userId = user?.id;
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      if (userId) {
        await logAuthEvent(userId, 'logout', {});
      }

      loadedUserIdRef.current = null;
      loadingUserIdRef.current = null;
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  }

  function hasRole(roles: UserRole | UserRole[]): boolean {
    if (!user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.role);
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    signIn,
    signOut,
    isAuthenticated: !!user,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
