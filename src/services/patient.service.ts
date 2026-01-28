import { supabase } from '../lib/supabase';
import { logPatientAccess, logPatientModification, logClinicalNoteAdded, logTestLinkedToPatient } from './audit.service';

export interface CreatePatientData {
  name: string;
  date_of_birth: string;
  gender: 'male' | 'female';
  email?: string;
  phone?: string;
  address?: string;
  medical_history?: string;
}

export interface UpdatePatientData {
  name?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female';
  email?: string;
  phone?: string;
  address?: string;
  medical_history?: string;
}

export interface Patient {
  id: string;
  name: string;
  date_of_birth: string;
  gender: 'male' | 'female';
  email: string | null;
  phone: string | null;
  address: string | null;
  medical_history: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PatientSearchParams {
  query?: string;
  gender?: 'male' | 'female';
  age_min?: number;
  age_max?: number;
}

/**
 * Membuat patient baru
 * Requirements: 6.1
 */
export async function createPatient(data: CreatePatientData): Promise<Patient> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const { data: patientData, error } = await supabase
    .from('patients')
    .insert({
      name: data.name,
      date_of_birth: data.date_of_birth,
      gender: data.gender,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      medical_history: data.medical_history || null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal membuat patient: ${error.message}`);
  }

  // Log patient creation
  await logPatientModification(user.id, patientData.id, 'create', data);

  return patientData;
}

/**
 * Update data patient
 * Requirements: 6.1
 */
export async function updatePatient(
  patientId: string,
  data: UpdatePatientData
): Promise<Patient> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const updateData: any = {
    updated_at: new Date().toISOString(),
  };

  if (data.name !== undefined) updateData.name = data.name;
  if (data.date_of_birth !== undefined) updateData.date_of_birth = data.date_of_birth;
  if (data.gender !== undefined) updateData.gender = data.gender;
  if (data.email !== undefined) updateData.email = data.email || null;
  if (data.phone !== undefined) updateData.phone = data.phone || null;
  if (data.address !== undefined) updateData.address = data.address || null;
  if (data.medical_history !== undefined) updateData.medical_history = data.medical_history || null;

  const { data: patientData, error } = await supabase
    .from('patients')
    .update(updateData)
    .eq('id', patientId)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal mengupdate patient: ${error.message}`);
  }

  // Log patient modification
  await logPatientModification(user.id, patientId, 'update', data);

  return patientData;
}

/**
 * Mendapatkan semua patients dengan search
 * Requirements: 6.5
 */
export async function getPatients(params?: PatientSearchParams): Promise<Patient[]> {
  let query = supabase.from('patients').select('*');

  // Search by name or ID
  if (params?.query) {
    query = query.or(`name.ilike.%${params.query}%,id.ilike.%${params.query}%`);
  }

  // Filter by gender
  if (params?.gender) {
    query = query.eq('gender', params.gender);
  }

  // Filter by age range (calculated from date_of_birth)
  if (params?.age_min !== undefined || params?.age_max !== undefined) {
    const today = new Date();
    
    if (params.age_max !== undefined) {
      const minDate = new Date(today.getFullYear() - params.age_max - 1, today.getMonth(), today.getDate());
      query = query.gte('date_of_birth', minDate.toISOString().split('T')[0]);
    }
    
    if (params.age_min !== undefined) {
      const maxDate = new Date(today.getFullYear() - params.age_min, today.getMonth(), today.getDate());
      query = query.lte('date_of_birth', maxDate.toISOString().split('T')[0]);
    }
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal mendapatkan patients: ${error.message}`);
  }

  return data || [];
}

/**
 * Mendapatkan patient berdasarkan ID
 * Requirements: 6.2
 */
export async function getPatientById(patientId: string): Promise<Patient> {
  const { data: { user } } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();

  if (error) {
    throw new Error(`Gagal mendapatkan patient: ${error.message}`);
  }

  // Log patient access
  if (user) {
    await logPatientAccess(user.id, patientId, 'view');
  }

  return data;
}

/**
 * Link test session ke patient
 * Requirements: 6.4
 */
export async function linkTestToPatient(
  testSessionId: string,
  patientId: string
): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const { error } = await supabase
    .from('test_sessions')
    .update({ patient_id: patientId })
    .eq('id', testSessionId);

  if (error) {
    throw new Error(`Gagal menghubungkan test ke patient: ${error.message}`);
  }

  // Log test linked to patient
  await logTestLinkedToPatient(user.id, patientId, testSessionId);
}

/**
 * Mendapatkan semua test sessions untuk patient
 * Requirements: 6.2
 */
export async function getPatientTestSessions(patientId: string) {
  const { data, error } = await supabase
    .from('test_sessions')
    .select(`
      *,
      participants (
        name,
        email,
        gender,
        age
      )
    `)
    .eq('patient_id', patientId)
    .order('started_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal mendapatkan test sessions: ${error.message}`);
  }

  return data || [];
}

/**
 * Mendapatkan clinical notes untuk patient
 * Requirements: 6.2, 6.3
 */
export async function getPatientClinicalNotes(patientId: string) {
  const { data, error } = await supabase
    .from('clinical_notes')
    .select(`
      *,
      user_profiles!clinical_notes_created_by_fkey (
        full_name
      )
    `)
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal mendapatkan clinical notes: ${error.message}`);
  }

  return data || [];
}

/**
 * Menambahkan clinical note untuk patient
 * Requirements: 6.3
 */
export async function addClinicalNote(
  patientId: string,
  noteText: string,
  testSessionId?: string
): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const { data, error } = await supabase
    .from('clinical_notes')
    .insert({
      patient_id: patientId,
      test_session_id: testSessionId || null,
      note_text: noteText,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal menambahkan clinical note: ${error.message}`);
  }

  // Log clinical note addition
  await logClinicalNoteAdded(user.id, patientId, data.id);
}
