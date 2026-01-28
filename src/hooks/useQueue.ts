import { useState } from 'react';
import {
  getPendingTests,
  claimTest,
  completeReview,
  addQueueNote,
  getQueueNotes,
  updateTestPriority,
  updateQueueNotes,
  type QueueTest,
  type QueueFilters
} from '../services/queue.service';
import { useAuth } from './useAuth';

export function useQueue() {
  const { user } = useAuth();
  const [tests, setTests] = useState<QueueTest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPendingTests = async (
    filters?: QueueFilters,
    sortBy: 'priority' | 'date' | 'appointment' = 'priority'
  ) => {
    if (!user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const data = await getPendingTests(user.id, filters, sortBy);
      setTests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat antrian tes');
      console.error('Error fetching pending tests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimTest = async (testSessionId: string) => {
    if (!user?.id) return;

    try {
      await claimTest(testSessionId, user.id);
      // Refresh the list
      await fetchPendingTests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengklaim tes');
      throw err;
    }
  };

  const handleCompleteReview = async (testSessionId: string) => {
    if (!user?.id) return;

    try {
      await completeReview(testSessionId, user.id);
      // Refresh the list
      await fetchPendingTests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyelesaikan review');
      throw err;
    }
  };

  const handleAddNote = async (testSessionId: string, noteText: string) => {
    if (!user?.id) return;

    try {
      const note = await addQueueNote(testSessionId, noteText, user.id);
      return note;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan catatan');
      throw err;
    }
  };

  const handleUpdatePriority = async (testSessionId: string, priority: number) => {
    try {
      await updateTestPriority(testSessionId, priority);
      // Refresh the list
      await fetchPendingTests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengupdate prioritas');
      throw err;
    }
  };

  const handleUpdateNotes = async (testSessionId: string, notes: string) => {
    try {
      await updateQueueNotes(testSessionId, notes);
      // Update local state
      setTests((prev) =>
        prev.map((t) => (t.id === testSessionId ? { ...t, queue_notes: notes } : t))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengupdate catatan');
      throw err;
    }
  };

  return {
    tests,
    loading,
    error,
    fetchPendingTests,
    claimTest: handleClaimTest,
    completeReview: handleCompleteReview,
    addNote: handleAddNote,
    updatePriority: handleUpdatePriority,
    updateNotes: handleUpdateNotes,
    getQueueNotes,
  };
}
