import { supabase } from '../lib/supabase';
import { nanoid } from 'nanoid';

export interface CreateParticipantData {
  batch_id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  gender: 'male' | 'female';
  age: number;
  test_mode: 'online' | 'ljk';
}

export interface Participant {
  id: string;
  batch_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  gender: string;
  age: number;
  test_mode: 'online' | 'ljk' | null;
  test_token: string;
  test_status: string | null;
  test_started_at: string | null;
  test_completed_at: string | null;
  created_at: string | null;
  test_session_id?: string | null;
}

/**
 * Generate unique test token
 * Format: XXXX-XXXX (8 karakter uppercase alphanumeric dengan dash)
 */
function generateTestToken(): string {
  const part1 = nanoid(4).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const part2 = nanoid(4).toUpperCase().replace(/[^A-Z0-9]/g, '');
  return `${part1}-${part2}`;
}

/**
 * Menambahkan participant ke batch dengan token generation
 * Requirements: 2.2
 */
export async function addParticipant(
  data: CreateParticipantData
): Promise<Participant> {
  // Generate unique token
  let token = generateTestToken();
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 10;

  // Ensure token is unique
  while (!isUnique && attempts < maxAttempts) {
    const { data: existing } = await supabase
      .from('participants')
      .select('id')
      .eq('test_token', token)
      .single();

    if (!existing) {
      isUnique = true;
    } else {
      token = generateTestToken();
      attempts++;
    }
  }

  if (!isUnique) {
    throw new Error('Gagal generate token unik setelah beberapa percobaan');
  }

  const { data: participant, error } = await supabase
    .from('participants')
    .insert({
      batch_id: data.batch_id,
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      gender: data.gender,
      age: data.age,
      test_mode: data.test_mode,
      test_token: token,
      test_status: 'pending',
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal menambahkan participant: ${error.message}`);
  }

  return participant as Participant;
}

/**
 * Mendapatkan participants berdasarkan batch
 * Requirements: 2.2
 */
export async function getParticipantsByBatch(
  batchId: string
): Promise<Participant[]> {
  const { data: participants, error } = await supabase
    .from('participants')
    .select(`
      *,
      test_sessions!test_sessions_participant_id_fkey(id)
    `)
    .eq('batch_id', batchId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil participants: ${error.message}`);
  }

  // Map test_session_id from the joined data
  const mappedParticipants = (participants || []).map((p: any) => {
    const testSessions = p.test_sessions;
    const testSessionId = Array.isArray(testSessions) && testSessions.length > 0 
      ? testSessions[0].id 
      : null;
    
    return {
      ...p,
      test_session_id: testSessionId,
      test_sessions: undefined, // Remove the joined data
    } as Participant;
  });

  return mappedParticipants;
}

/**
 * Update status participant
 * Requirements: 2.2
 */
export async function updateParticipantStatus(
  participantId: string,
  status: 'pending' | 'in_progress' | 'completed',
  additionalData?: {
    test_started_at?: string;
    test_completed_at?: string;
  }
): Promise<Participant> {
  const updateData: any = {
    test_status: status,
  };

  if (additionalData?.test_started_at) {
    updateData.test_started_at = additionalData.test_started_at;
  }

  if (additionalData?.test_completed_at) {
    updateData.test_completed_at = additionalData.test_completed_at;
  }

  const { data: participant, error } = await supabase
    .from('participants')
    .update(updateData)
    .eq('id', participantId)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal update status participant: ${error.message}`);
  }

  return participant as Participant;
}

/**
 * Mendapatkan participant berdasarkan token
 */
export async function getParticipantByToken(
  token: string
): Promise<Participant | null> {
  const { data: participant, error } = await supabase
    .from('participants')
    .select('*')
    .eq('test_token', token)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // Not found
      return null;
    }
    throw new Error(`Gagal mengambil participant: ${error.message}`);
  }

  return participant as Participant;
}

/**
 * Mendapatkan participant berdasarkan ID
 */
export async function getParticipantById(
  participantId: string
): Promise<Participant> {
  const { data: participant, error } = await supabase
    .from('participants')
    .select('*')
    .eq('id', participantId)
    .single();

  if (error) {
    throw new Error(`Gagal mengambil participant: ${error.message}`);
  }

  return participant as Participant;
}

/**
 * Export participants ke format CSV
 * Requirements: 2.5
 */
export function exportParticipantsToCSV(participants: Participant[]): string {
  const headers = [
    'Name',
    'Email',
    'Phone',
    'Address',
    'Gender',
    'Age',
    'Test Token',
    'Status',
    'Started At',
    'Completed At',
  ];

  const rows = participants.map((p) => [
    p.name,
    p.email || '',
    p.phone || '',
    p.address || '',
    p.gender,
    p.age.toString(),
    p.test_token,
    p.test_status || '',
    p.test_started_at || '',
    p.test_completed_at || '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')
    ),
  ].join('\n');

  return csvContent;
}

/**
 * Download CSV file
 */
export function downloadCSV(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Regenerate token untuk participant tertentu
 * Requirements: 2.2
 */
export async function regenerateParticipantToken(
  participantId: string
): Promise<Participant> {
  // Generate unique token
  let token = generateTestToken();
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 10;

  // Ensure token is unique
  while (!isUnique && attempts < maxAttempts) {
    const { data: existing } = await supabase
      .from('participants')
      .select('id')
      .eq('test_token', token)
      .single();

    if (!existing) {
      isUnique = true;
    } else {
      token = generateTestToken();
      attempts++;
    }
  }

  if (!isUnique) {
    throw new Error('Gagal generate token unik setelah beberapa percobaan');
  }

  const { data: participant, error } = await supabase
    .from('participants')
    .update({ test_token: token })
    .eq('id', participantId)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal regenerate token: ${error.message}`);
  }

  return participant as Participant;
}

/**
 * Regenerate token untuk semua participant dalam batch yang statusnya pending
 * Requirements: 2.2
 */
export async function regenerateBatchTokens(
  batchId: string
): Promise<{ success: number; failed: number; total: number }> {
  // Get all pending participants in batch
  const { data: participants, error: fetchError } = await supabase
    .from('participants')
    .select('id, test_status')
    .eq('batch_id', batchId)
    .eq('test_status', 'pending');

  if (fetchError) {
    throw new Error(`Gagal mengambil participants: ${fetchError.message}`);
  }

  if (!participants || participants.length === 0) {
    return { success: 0, failed: 0, total: 0 };
  }

  let success = 0;
  let failed = 0;

  // Regenerate token for each participant
  for (const participant of participants) {
    try {
      await regenerateParticipantToken(participant.id);
      success++;
    } catch (error) {
      console.error(`Failed to regenerate token for participant ${participant.id}:`, error);
      failed++;
    }
  }

  return { success, failed, total: participants.length };
}

/**
 * Update data participant
 * Requirements: 2.2
 */
export async function updateParticipant(
  participantId: string,
  data: Partial<CreateParticipantData>
): Promise<Participant> {
  const { data: participant, error } = await supabase
    .from('participants')
    .update({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      gender: data.gender,
      age: data.age,
      test_mode: data.test_mode,
    })
    .eq('id', participantId)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal mengupdate participant: ${error.message}`);
  }

  return participant as Participant;
}

/**
 * Delete participant
 * Requirements: 2.2
 */
export async function deleteParticipant(participantId: string): Promise<void> {
  const { error } = await supabase
    .from('participants')
    .delete()
    .eq('id', participantId);

  if (error) {
    throw new Error(`Gagal menghapus participant: ${error.message}`);
  }
}
