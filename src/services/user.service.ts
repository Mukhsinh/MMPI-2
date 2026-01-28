import { supabase } from '../lib/supabase';
import type { UserRole } from '../types/auth.types';
import { logAction } from './audit.service';

export interface CreateUserData {
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
  phone?: string;
}

export interface UpdateUserData {
  full_name?: string;
  role?: UserRole;
  phone?: string;
  avatar_url?: string;
}

export interface UserWithProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Membuat user baru dengan role yang ditentukan
 * Requirements: 1.6, 15.1
 */
export async function createUser(
  data: CreateUserData,
  createdBy: string
): Promise<UserWithProfile> {
  // Create auth user menggunakan Supabase Admin API
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
  });

  if (authError) {
    throw new Error(`Gagal membuat user: ${authError.message}`);
  }

  if (!authData.user) {
    throw new Error('Gagal membuat user: Data user tidak ditemukan');
  }

  // Create user profile
  const { data: profileData, error: profileError } = await supabase
    .from('user_profiles')
    .insert({
      id: authData.user.id,
      full_name: data.full_name,
      role: data.role,
      phone: data.phone || null,
    })
    .select()
    .single();

  if (profileError) {
    // Rollback: hapus auth user jika profile gagal dibuat
    await supabase.auth.admin.deleteUser(authData.user.id);
    throw new Error(`Gagal membuat profil user: ${profileError.message}`);
  }

  // Log user creation
  await logAction(createdBy, 'create', 'user', authData.user.id, {
    email: data.email,
    full_name: data.full_name,
    role: data.role,
  });

  return {
    id: profileData.id,
    email: authData.user.email!,
    full_name: profileData.full_name,
    role: profileData.role,
    phone: profileData.phone,
    avatar_url: profileData.avatar_url,
    created_at: profileData.created_at,
    updated_at: profileData.updated_at,
  };
}

/**
 * Update data user
 * Requirements: 1.6, 15.1
 */
export async function updateUser(
  userId: string,
  data: UpdateUserData,
  updatedBy: string
): Promise<UserWithProfile> {
  const { data: profileData, error: profileError } = await supabase
    .from('user_profiles')
    .update({
      full_name: data.full_name,
      role: data.role,
      phone: data.phone,
      avatar_url: data.avatar_url,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single();

  if (profileError) {
    throw new Error(`Gagal mengupdate user: ${profileError.message}`);
  }

  // Get email from auth
  const { data: authData, error: authError } = await supabase.auth.admin.getUserById(
    userId
  );

  if (authError || !authData.user) {
    throw new Error('Gagal mendapatkan data auth user');
  }

  // Log user update
  await logAction(updatedBy, 'update', 'user', userId, {
    changes: data,
  });

  return {
    id: profileData.id,
    email: authData.user.email!,
    full_name: profileData.full_name,
    role: profileData.role,
    phone: profileData.phone,
    avatar_url: profileData.avatar_url,
    created_at: profileData.created_at,
    updated_at: profileData.updated_at,
  };
}

/**
 * Hapus user (soft delete dengan disable auth)
 * Requirements: 1.6, 15.1
 */
export async function deleteUser(userId: string, deletedBy: string): Promise<void> {
  // Disable auth user instead of deleting
  const { error: authError } = await supabase.auth.admin.updateUserById(userId, {
    ban_duration: '876000h', // Ban for 100 years (effectively permanent)
  });

  if (authError) {
    throw new Error(`Gagal menghapus user: ${authError.message}`);
  }

  // Log user deletion
  await logAction(deletedBy, 'delete', 'user', userId, {
    action: 'soft_delete',
  });
}

/**
 * Mendapatkan semua user berdasarkan role
 * Requirements: 1.6, 15.1
 */
export async function getUsersByRole(role?: UserRole): Promise<UserWithProfile[]> {
  let query = supabase.from('user_profiles').select('*');

  if (role) {
    query = query.eq('role', role);
  }

  const { data: profiles, error: profileError } = await query.order('created_at', {
    ascending: false,
  });

  if (profileError) {
    throw new Error(`Gagal mendapatkan users: ${profileError.message}`);
  }

  // Get emails from auth for all users
  const usersWithEmail = await Promise.all(
    profiles.map(async (profile) => {
      const { data: authData } = await supabase.auth.admin.getUserById(profile.id);
      return {
        id: profile.id,
        email: authData?.user?.email || '',
        full_name: profile.full_name,
        role: profile.role,
        phone: profile.phone,
        avatar_url: profile.avatar_url,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
      };
    })
  );

  return usersWithEmail;
}

/**
 * Mendapatkan user berdasarkan ID
 */
export async function getUserById(userId: string): Promise<UserWithProfile> {
  const { data: profileData, error: profileError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profileError) {
    throw new Error(`Gagal mendapatkan user: ${profileError.message}`);
  }

  const { data: authData, error: authError } = await supabase.auth.admin.getUserById(
    userId
  );

  if (authError || !authData.user) {
    throw new Error('Gagal mendapatkan data auth user');
  }

  return {
    id: profileData.id,
    email: authData.user.email!,
    full_name: profileData.full_name,
    role: profileData.role,
    phone: profileData.phone,
    avatar_url: profileData.avatar_url,
    created_at: profileData.created_at,
    updated_at: profileData.updated_at,
  };
}
