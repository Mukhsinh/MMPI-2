import { supabase } from '../lib/supabase';
import { logAction } from './audit.service';

export interface CreateBatchData {
  name: string;
  description?: string;
  start_date: string;
  end_date: string;
  test_type?: string;
}

export interface UpdateBatchData {
  name?: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  status?: 'active' | 'closed' | 'archived';
}

export interface Batch {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  test_type: string | null;
  status: string | null;
  created_by: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface BatchStatistics {
  total_participants: number;
  completed_tests: number;
  pending_tests: number;
  in_progress_tests: number;
  average_score?: number;
}

/**
 * Membuat batch baru
 * Requirements: 2.1
 */
export async function createBatch(data: CreateBatchData): Promise<Batch> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const { data: batch, error } = await supabase
    .from('batches')
    .insert({
      name: data.name,
      description: data.description || null,
      start_date: data.start_date,
      end_date: data.end_date,
      test_type: data.test_type || 'mmpi2',
      status: 'active',
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal membuat batch: ${error.message}`);
  }

  // Log batch creation
  await logAction(user.id, 'create', 'batch', batch.id, {
    name: data.name,
    start_date: data.start_date,
    end_date: data.end_date,
  });

  return batch;
}

/**
 * Mengupdate batch
 * Requirements: 2.1
 */
export async function updateBatch(
  batchId: string,
  data: UpdateBatchData
): Promise<Batch> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const { data: batch, error } = await supabase
    .from('batches')
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', batchId)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal mengupdate batch: ${error.message}`);
  }

  // Log batch update
  await logAction(user.id, 'update', 'batch', batchId, {
    changes: data,
  });

  return batch;
}

/**
 * Soft delete batch (archive)
 * Requirements: 2.4
 */
export async function deleteBatch(batchId: string): Promise<void> {
  const { error } = await supabase
    .from('batches')
    .update({
      status: 'archived',
      updated_at: new Date().toISOString(),
    })
    .eq('id', batchId);

  if (error) {
    throw new Error(`Gagal menghapus batch: ${error.message}`);
  }
}

/**
 * Archive batch
 * Requirements: 2.4
 */
export async function archiveBatch(batchId: string): Promise<Batch> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User tidak terautentikasi');
  }

  const { data: batch, error } = await supabase
    .from('batches')
    .update({
      status: 'archived',
      updated_at: new Date().toISOString(),
    })
    .eq('id', batchId)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal mengarsipkan batch: ${error.message}`);
  }

  // Log batch archive
  await logAction(user.id, 'update', 'batch', batchId, {
    action: 'archived',
  });

  return batch;
}

/**
 * Mendapatkan semua batches
 * Requirements: 2.3
 */
export async function getBatches(includeArchived: boolean = false): Promise<Batch[]> {
  let query = supabase
    .from('batches')
    .select('*')
    .order('created_at', { ascending: false });

  if (!includeArchived) {
    query = query.neq('status', 'archived');
  }

  const { data: batches, error } = await query;

  if (error) {
    throw new Error(`Gagal mengambil batches: ${error.message}`);
  }

  return batches || [];
}

/**
 * Mendapatkan batch berdasarkan ID
 * Requirements: 2.3
 */
export async function getBatchById(batchId: string): Promise<Batch> {
  const { data: batch, error } = await supabase
    .from('batches')
    .select('*')
    .eq('id', batchId)
    .single();

  if (error) {
    throw new Error(`Gagal mengambil batch: ${error.message}`);
  }

  return batch;
}

/**
 * Mendapatkan statistik batch
 * Requirements: 2.7
 */
export async function getBatchStatistics(batchId: string): Promise<BatchStatistics> {
  // Get all participants for this batch
  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('id, test_status')
    .eq('batch_id', batchId);

  if (participantsError) {
    throw new Error(`Gagal mengambil statistik batch: ${participantsError.message}`);
  }

  const total_participants = participants?.length || 0;
  const completed_tests = participants?.filter(p => p.test_status === 'completed').length || 0;
  const in_progress_tests = participants?.filter(p => p.test_status === 'in_progress').length || 0;
  const pending_tests = participants?.filter(p => p.test_status === 'pending').length || 0;

  // TODO: Calculate average score when scoring is implemented
  const average_score = undefined;

  return {
    total_participants,
    completed_tests,
    pending_tests,
    in_progress_tests,
    average_score,
  };
}
