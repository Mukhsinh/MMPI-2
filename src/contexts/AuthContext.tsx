import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { supabase, setActiveAuthSession } from '../lib/supabase';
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

  const profileFetchedForRef = useRef<string | null>(null);
  const profileFetchingRef = useRef<string | null>(null);

  function applySessionImmediately(authSession: Session, existingUser?: User | null) {
    setActiveAuthSession(authSession);
    const userData =
      existingUser && existingUser.id === authSession.user.id
        ? existingUser
        : buildFallbackUser(authSession);

    setUser(userData);
    setSession({
      user: userData,
      access_token: authSession.access_token,
      refresh_token: authSession.refresh_token || '',
      expires_at: authSession.expires_at || 0,
    });
    setLoading(false);
  }

  async function enrichUserProfile(authSession: Session, force = false) {
    const userId = authSession.user.id;
    if (!force && (profileFetchedForRef.current === userId || profileFetchingRef.current === userId)) {
      return;
    }

    profileFetchingRef.current = userId;

    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // Tandai sudah dicoba agar tidak pernah mengulang-ulang request bila row kosong/RLS
      profileFetchedForRef.current = userId;

      if (!error && profile) {
        const enrichedUser: User = {
          id: profile.id,
          email: authSession.user.email || '',
          full_name: profile.full_name,
          role: profile.role as UserRole,
          phone: profile.phone || undefined,
          avatar_url: profile.avatar_url || undefined,
          created_at: profile.created_at || new Date().toISOString(),
          updated_at: profile.updated_at || new Date().toISOString(),
        };

        setUser(enrichedUser);
        setSession((prev) =>
          prev
            ? { ...prev, user: enrichedUser }
            : {
                user: enrichedUser,
                access_token: authSession.access_token,
                refresh_token: authSession.refresh_token || '',
                expires_at: authSession.expires_at || 0,
              }
        );
      }
    } catch {
      profileFetchedForRef.current = userId;
    } finally {
      profileFetchingRef.current = null;
    }
  }

  useEffect(() => {
    let mounted = true;

    // 1. Cek sesi aktif awal
    supabase.auth.getSession().then(({ data: { session: activeSession } }) => {
      if (!mounted) return;
      if (activeSession?.user) {
        applySessionImmediately(activeSession);
        enrichUserProfile(activeSession, false);
      } else {
        setLoading(false);
      }
    });

    // 2. Dengarkan perubahan auth secara terukur
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT') {
        setActiveAuthSession(null);
        profileFetchedForRef.current = null;
        profileFetchingRef.current = null;
        setUser(null);
        setSession(null);
        setLoading(false);
        return;
      }

      if (nextSession?.user) {
        setActiveAuthSession(nextSession);
        setUser((currentUser) => {
          const baseUser =
            currentUser && currentUser.id === nextSession.user.id
              ? currentUser
              : buildFallbackUser(nextSession);

          setSession({
            user: baseUser,
            access_token: nextSession.access_token,
            refresh_token: nextSession.refresh_token || '',
            expires_at: nextSession.expires_at || 0,
          });
          return baseUser;
        });
        setLoading(false);

        if (event !== 'TOKEN_REFRESHED') {
          enrichUserProfile(nextSession, event === 'SIGNED_IN');
        }
      } else if (event === 'INITIAL_SESSION') {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn(credentials: LoginCredentials) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        logAuthEvent(null, 'login_failed', {
          email: credentials.email,
          error: error.message,
        }).catch(() => {});
        throw error;
      }

      if (data.session) {
        // Set user & session secara sinkron seketika agar tidak pernah terlempar dari ProtectedRoute
        applySessionImmediately(data.session);
        // Lengkapi profil dari DB di background tanpa memblokir navigasi
        enrichUserProfile(data.session, true);
        logAuthEvent(data.session.user.id, 'login', {
          email: credentials.email,
        }).catch(() => {});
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
        logAuthEvent(userId, 'logout', {}).catch(() => {});
      }

      setActiveAuthSession(null);
      profileFetchedForRef.current = null;
      profileFetchingRef.current = null;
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
