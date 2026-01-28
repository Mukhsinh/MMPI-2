import { useState, useCallback } from 'react';
import {
  uploadOMRScan,
  processOMRImage,
  getOMRScan,
  getOMRScansByParticipant,
  updateManualCorrections,
  submitOMRAnswers
} from '../services/omr.service';
import type { OMRScan, ProcessingResult } from '../services/omr.service';

export function useOMR() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (participantId: string, imageFile: File) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await uploadOMRScan(participantId, imageFile);
      if (error) throw error;
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal upload scan';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const process = useCallback(async (scanId: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await processOMRImage(scanId);
      if (error) throw error;
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memproses scan';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getScan = useCallback(async (scanId: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await getOMRScan(scanId);
      if (error) throw error;
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengambil data scan';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getScansByParticipant = useCallback(async (participantId: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await getOMRScansByParticipant(participantId);
      if (error) throw error;
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengambil data scan';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveCorrections = useCallback(
    async (
      scanId: string,
      corrections: { question_number: number; answer: boolean }[],
      userId: string
    ) => {
      setLoading(true);
      setError(null);
      try {
        const { error } = await updateManualCorrections(scanId, corrections, userId);
        if (error) throw error;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal menyimpan koreksi';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const submit = useCallback(async (scanId: string, participantId: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await submitOMRAnswers(scanId, participantId);
      if (error) throw error;
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal submit jawaban';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    upload,
    process,
    getScan,
    getScansByParticipant,
    saveCorrections,
    submit
  };
}
