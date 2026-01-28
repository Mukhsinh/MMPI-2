import { useState } from 'react';
import { generateLJK, generateBulkLJK, downloadPDF } from '../services/ljk.service';
import type { LJKLayoutOptions } from '../services/ljk.service';
import { supabase } from '../lib/supabase';
import type { Database } from '../types/database.types';

type Participant = Database['public']['Tables']['participants']['Row'];
type Batch = Database['public']['Tables']['batches']['Row'];

export function useLJK() {
  const [loading, setLoading] = useState(false);

  /**
   * Generate dan download LJK untuk satu participant
   */
  const generateSingleLJK = async (
    participantId: string,
    options?: LJKLayoutOptions
  ) => {
    console.log('useLJK.generateSingleLJK called', { participantId, options });
    setLoading(true);

    try {
      // Fetch participant data
      const { data: participant, error: participantError } = await supabase
        .from('participants')
        .select('*, batches(name)')
        .eq('id', participantId)
        .single();

      if (participantError || !participant) {
        console.error('Participant fetch error:', participantError);
        throw new Error('Peserta tidak ditemukan');
      }

      console.log('Participant data:', participant);
      const batchName = (participant.batches as any)?.name || 'Unknown Batch';

      // Generate LJK
      console.log('Calling generateLJK service...');
      const result = await generateLJK(participant, batchName, options);

      // Download
      console.log('Downloading PDF:', result.filename);
      downloadPDF(result.pdf, result.filename);

      return result;
    } catch (error) {
      console.error('Error in generateSingleLJK:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Generate dan download LJK untuk semua participants dalam batch
   */
  const generateBatchLJK = async (
    batchId: string,
    options?: LJKLayoutOptions
  ) => {
    console.log('useLJK.generateBatchLJK called', { batchId, options });
    setLoading(true);

    try {
      console.log('Calling generateBulkLJK service...');
      const result = await generateBulkLJK(batchId, options);
      
      console.log('Downloading bulk PDF:', result.filename);
      downloadPDF(result.pdf, result.filename);
      
      return result;
    } catch (error) {
      console.error('Error in generateBatchLJK:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch all batches untuk selection
   */
  const fetchBatches = async (): Promise<Batch[]> => {
    const { data, error } = await supabase
      .from('batches')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error('Gagal mengambil data batch');
    }

    return data || [];
  };

  /**
   * Fetch participants untuk batch tertentu
   */
  const fetchParticipants = async (batchId: string): Promise<Participant[]> => {
    const { data, error } = await supabase
      .from('participants')
      .select('*')
      .eq('batch_id', batchId)
      .order('name');

    if (error) {
      throw new Error('Gagal mengambil data peserta');
    }

    return data || [];
  };

  return {
    loading,
    generateSingleLJK,
    generateBatchLJK,
    fetchBatches,
    fetchParticipants
  };
}
