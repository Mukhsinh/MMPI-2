import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { User, AuthSession, LoginCredentials, AuthContextType, UserRole } from '../types/auth.types';
import type { Session } from '@supabase/supabase-js';
import { logAuthEvent } from '../services/audit.service';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        loadUserProfile(session);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        loadUserProfile(session);
      } else {
        setUser(null);
        setSession(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadUserProfile(authSession: Session) {
    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', authSession.user.id)
        .single();

      if (error) throw error;

      if (profile) {
        const userData: User = {
          id: profile.id,
          email: authSession.user.email!,
          full_name: profile.full_name,
          role: profile.role as UserRole,
          phone: profile.phone || undefined,
          avatar_url: profile.avatar_url || undefined,
          created_at: profile.created_at || new Date().toISOString(),
          updated_at: profile.updated_at || new Date().toISOString(),
        };

        setUser(userData);
        setSession({
          user: userData,
          access_token: authSession.access_token,
          refresh_token: authSession.refresh_token!,
          expires_at: authSession.expires_at!,
        });
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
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
        // Log failed login attempt
        await logAuthEvent(null, 'login_failed', {
          email: credentials.email,
          error: error.message,
        });
        throw error;
      }

      if (data.session) {
        await loadUserProfile(data.session);
        // Log successful login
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

      // Log logout
      if (userId) {
        await logAuthEvent(userId, 'logout', {});
      }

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
