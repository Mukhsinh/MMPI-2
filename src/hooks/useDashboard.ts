import { useState, useEffect } from 'react';
import {
  getGlobalStatistics,
  getTestCompletionTrends,
  getTopUsers,
  getActiveBatches,
  getAverageTestCompletionTime,
  getScoreDistributions,
  type GlobalStatistics,
  type TestCompletionTrend,
  type TopUser,
  type ActiveBatch,
  type ScoreDistribution,
  type StatisticsFilters,
} from '../services/dashboard.service';

export function useDashboard(filters?: StatisticsFilters) {
  const [statistics, setStatistics] = useState<GlobalStatistics | null>(null);
  const [trends, setTrends] = useState<TestCompletionTrend[]>([]);
  const [topUsers, setTopUsers] = useState<TopUser[]>([]);
  const [activeBatches, setActiveBatches] = useState<ActiveBatch[]>([]);
  const [averageCompletionTime, setAverageCompletionTime] = useState<number>(0);
  const [scoreDistributions, setScoreDistributions] = useState<ScoreDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [stats, trendsData, usersData, batchesData, avgTime, distributions] = await Promise.all([
        getGlobalStatistics(filters),
        getTestCompletionTrends(filters),
        getTopUsers(10, filters),
        getActiveBatches(10),
        getAverageTestCompletionTime(filters),
        getScoreDistributions(filters),
      ]);

      setStatistics(stats);
      setTrends(trendsData);
      setTopUsers(usersData);
      setActiveBatches(batchesData);
      setAverageCompletionTime(avgTime);
      setScoreDistributions(distributions);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [filters?.startDate, filters?.endDate]);

  return {
    statistics,
    trends,
    topUsers,
    activeBatches,
    averageCompletionTime,
    scoreDistributions,
    loading,
    error,
    refresh: loadDashboardData,
  };
}
