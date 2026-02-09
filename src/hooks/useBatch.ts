import { useState, useEffect } from 'react';
import {
  getBatches,
  getBatchById,
  getBatchStatistics,
  createBatch,
  updateBatch,
  deleteBatch,
  archiveBatch,
  type Batch,
  type BatchStatistics,
  type CreateBatchData,
  type UpdateBatchData,
} from '../services/batch.service';

export function useBatches(includeArchived: boolean = false) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBatches(includeArchived);
      setBatches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil batches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [includeArchived]);

  const create = async (data: CreateBatchData) => {
    const batch = await createBatch(data);
    await fetchBatches();
    return batch;
  };

  const update = async (batchId: string, data: UpdateBatchData) => {
    const batch = await updateBatch(batchId, data);
    await fetchBatches();
    return batch;
  };

  const remove = async (batchId: string) => {
    await deleteBatch(batchId);
    await fetchBatches();
  };

  const archive = async (batchId: string) => {
    const batch = await archiveBatch(batchId);
    await fetchBatches();
    return batch;
  };

  return {
    batches,
    loading,
    error,
    refresh: fetchBatches,
    create,
    update,
    remove,
    archive,
  };
}

export function useBatch(batchId: string | null) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [statistics, setStatistics] = useState<BatchStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBatch = async () => {
    if (!batchId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [batchData, statsData] = await Promise.all([
        getBatchById(batchId),
        getBatchStatistics(batchId),
      ]);
      setBatch(batchData);
      setStatistics(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil batch');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatch();
  }, [batchId]);

  return {
    batch,
    statistics,
    loading,
    error,
    refresh: fetchBatch,
  };
}
