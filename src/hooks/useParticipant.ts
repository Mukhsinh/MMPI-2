import { useState, useEffect } from 'react';
import {
  addParticipant,
  getParticipantsByBatch,
  updateParticipantStatus,
  updateParticipant,
  deleteParticipant,
  getParticipantByToken,
  exportParticipantsToCSV,
  downloadCSV,
  type Participant,
  type CreateParticipantData,
} from '../services/participant.service';

export function useParticipants(batchId?: string) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchParticipants = async () => {
    if (!batchId) return;

    setLoading(true);
    setError(null);

    try {
      const data = await getParticipantsByBatch(batchId);
      setParticipants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat participants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [batchId]);

  const createParticipant = async (data: CreateParticipantData) => {
    setLoading(true);
    setError(null);

    try {
      const newParticipant = await addParticipant(data);
      setParticipants((prev) => [newParticipant, ...prev]);
      return newParticipant;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal menambahkan participant';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (
    participantId: string,
    status: 'pending' | 'in_progress' | 'completed',
    additionalData?: {
      test_started_at?: string;
      test_completed_at?: string;
    }
  ) => {
    setLoading(true);
    setError(null);

    try {
      const updated = await updateParticipantStatus(
        participantId,
        status,
        additionalData
      );
      setParticipants((prev) =>
        prev.map((p) => (p.id === participantId ? updated : p))
      );
      return updated;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal update status participant';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateParticipantData = async (participantId: string, data: Partial<CreateParticipantData>) => {
    setLoading(true);
    setError(null);

    try {
      const updated = await updateParticipant(participantId, data);
      setParticipants((prev) =>
        prev.map((p) => (p.id === participantId ? updated : p))
      );
      return updated;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal update participant';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const removeParticipant = async (participantId: string) => {
    setLoading(true);
    setError(null);

    try {
      await deleteParticipant(participantId);
      setParticipants((prev) => prev.filter((p) => p.id !== participantId));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal menghapus participant';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const csvContent = exportParticipantsToCSV(participants);
    const filename = `participants_${batchId}_${new Date().toISOString().split('T')[0]}.csv`;
    downloadCSV(csvContent, filename);
  };

  return {
    participants,
    loading,
    error,
    fetchParticipants,
    createParticipant,
    updateParticipantData,
    removeParticipant,
    updateStatus,
    exportToCSV,
  };
}

export function useParticipantByToken(token?: string) {
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchParticipant = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await getParticipantByToken(token);
        setParticipant(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Gagal memuat participant'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchParticipant();
  }, [token]);

  return {
    participant,
    loading,
    error,
  };
}
