import { supabase } from '../lib/supabase';

export interface GlobalStatistics {
  totalUsers: number;
  totalBatches: number;
  totalPatients: number;
  totalTests: number;
  completedTests: number;
  pendingTests: number;
  inProgressTests: number;
}

export interface TestCompletionTrend {
  date: string;
  completed: number;
  started: number;
}

export interface TopUser {
  userId: string;
  userName: string;
  role: string;
  activityCount: number;
  lastActive: string;
}

export interface ActiveBatch {
  batchId: string;
  batchName: string;
  totalParticipants: number;
  completedTests: number;
  completionRate: number;
  startDate: string;
  endDate: string;
}

export interface ScoreDistribution {
  scaleName: string;
  ranges: {
    range: string;
    count: number;
    percentage: number;
  }[];
}

export interface StatisticsFilters {
  startDate?: string;
  endDate?: string;
}

/**
 * Get global statistics for the dashboard
 */
export async function getGlobalStatistics(filters?: StatisticsFilters): Promise<GlobalStatistics> {
  try {
    // Get total users
    const { count: totalUsers, error: usersError } = await supabase
      .from('user_profiles')
      .select('*', { count: 'exact', head: true });

    if (usersError) throw usersError;

    // Get total batches with date filter
    const { count: totalBatches, error: batchesError } = await supabase
      .from('batches')
      .select('*', { count: 'exact', head: true })
      .filter('created_at', 'gte', filters?.startDate || '1970-01-01')
      .filter('created_at', 'lte', filters?.endDate || '2100-12-31');

    if (batchesError) throw batchesError;

    // Get total patients with date filter
    const { count: totalPatients, error: patientsError } = await supabase
      .from('patients')
      .select('*', { count: 'exact', head: true })
      .filter('created_at', 'gte', filters?.startDate || '1970-01-01')
      .filter('created_at', 'lte', filters?.endDate || '2100-12-31');

    if (patientsError) throw patientsError;

    // Get test statistics with date filter
    const { data: testStats, error: testsError } = await supabase
      .from('test_sessions')
      .select('status')
      .filter('started_at', 'gte', filters?.startDate || '1970-01-01')
      .filter('started_at', 'lte', filters?.endDate || '2100-12-31');

    if (testsError) throw testsError;

    const totalTests = testStats?.length || 0;
    const completedTests = testStats?.filter(t => t.status === 'completed' || t.status === 'scored').length || 0;
    const inProgressTests = testStats?.filter(t => t.status === 'in_progress').length || 0;
    const pendingTests = totalTests - completedTests - inProgressTests;

    return {
      totalUsers: totalUsers || 0,
      totalBatches: totalBatches || 0,
      totalPatients: totalPatients || 0,
      totalTests,
      completedTests,
      pendingTests,
      inProgressTests,
    };
  } catch (error) {
    console.error('Error fetching global statistics:', error);
    throw error;
  }
}

/**
 * Get test completion trends over time
 */
export async function getTestCompletionTrends(filters?: StatisticsFilters): Promise<TestCompletionTrend[]> {
  try {
    const startDate = filters?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = filters?.endDate || new Date().toISOString().split('T')[0];

    // Get all test sessions within date range
    const { data: tests, error } = await supabase
      .from('test_sessions')
      .select('started_at, completed_at, status')
      .filter('started_at', 'gte', startDate)
      .filter('started_at', 'lte', endDate)
      .order('started_at', { ascending: true });

    if (error) throw error;

    // Group by date
    const trendsMap = new Map<string, { completed: number; started: number }>();

    tests?.forEach(test => {
      if (!test.started_at) return;
      const startedDate = test.started_at.split('T')[0];
      
      if (!trendsMap.has(startedDate)) {
        trendsMap.set(startedDate, { completed: 0, started: 0 });
      }

      const trend = trendsMap.get(startedDate)!;
      trend.started += 1;

      if (test.completed_at) {
        const completedDate = test.completed_at.split('T')[0];
        if (!trendsMap.has(completedDate)) {
          trendsMap.set(completedDate, { completed: 0, started: 0 });
        }
        trendsMap.get(completedDate)!.completed += 1;
      }
    });

    // Convert to array and sort
    const trends: TestCompletionTrend[] = Array.from(trendsMap.entries())
      .map(([date, data]) => ({
        date,
        completed: data.completed,
        started: data.started,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return trends;
  } catch (error) {
    console.error('Error fetching test completion trends:', error);
    throw error;
  }
}

/**
 * Get top users by activity
 */
export async function getTopUsers(limit: number = 10, filters?: StatisticsFilters): Promise<TopUser[]> {
  try {
    const startDate = filters?.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const endDate = filters?.endDate || new Date().toISOString();

    // Get audit logs for user activity
    const { data: auditLogs, error } = await supabase
      .from('audit_logs')
      .select('user_id, created_at')
      .filter('created_at', 'gte', startDate)
      .filter('created_at', 'lte', endDate);

    if (error) throw error;

    // Count activities per user
    const activityMap = new Map<string, { count: number; lastActive: string }>();

    auditLogs?.forEach(log => {
      if (!log.user_id || !log.created_at) return;
      if (!activityMap.has(log.user_id)) {
        activityMap.set(log.user_id, { count: 0, lastActive: log.created_at });
      }
      const activity = activityMap.get(log.user_id)!;
      activity.count += 1;
      if (log.created_at > activity.lastActive) {
        activity.lastActive = log.created_at;
      }
    });

    // Get user details
    const userIds = Array.from(activityMap.keys());
    const { data: users, error: usersError } = await supabase
      .from('user_profiles')
      .select('id, full_name, role')
      .in('id', userIds);

    if (usersError) throw usersError;

    // Combine data
    const topUsers: TopUser[] = users?.map(user => ({
      userId: user.id,
      userName: user.full_name,
      role: user.role,
      activityCount: activityMap.get(user.id)?.count || 0,
      lastActive: activityMap.get(user.id)?.lastActive || '',
    })) || [];

    // Sort by activity count and limit
    topUsers.sort((a, b) => b.activityCount - a.activityCount);
    return topUsers.slice(0, limit);
  } catch (error) {
    console.error('Error fetching top users:', error);
    throw error;
  }
}

/**
 * Get active batches with statistics
 */
export async function getActiveBatches(limit: number = 10): Promise<ActiveBatch[]> {
  try {
    // Get active batches
    const { data: batches, error: batchesError } = await supabase
      .from('batches')
      .select('id, name, start_date, end_date')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (batchesError) throw batchesError;

    if (!batches || batches.length === 0) {
      return [];
    }

    // Get participant statistics for each batch
    const activeBatches: ActiveBatch[] = await Promise.all(
      batches.map(async (batch) => {
        const { data: participants, error: participantsError } = await supabase
          .from('participants')
          .select('test_status')
          .eq('batch_id', batch.id);

        if (participantsError) throw participantsError;

        const totalParticipants = participants?.length || 0;
        const completedTests = participants?.filter(p => p.test_status === 'completed').length || 0;
        const completionRate = totalParticipants > 0 ? (completedTests / totalParticipants) * 100 : 0;

        return {
          batchId: batch.id,
          batchName: batch.name,
          totalParticipants,
          completedTests,
          completionRate: Math.round(completionRate * 10) / 10,
          startDate: batch.start_date,
          endDate: batch.end_date,
        };
      })
    );

    // Sort by completion rate
    activeBatches.sort((a, b) => b.completionRate - a.completionRate);

    return activeBatches;
  } catch (error) {
    console.error('Error fetching active batches:', error);
    throw error;
  }
}

/**
 * Calculate average test completion time
 */
export async function getAverageTestCompletionTime(filters?: StatisticsFilters): Promise<number> {
  try {
    const { data: tests, error } = await supabase
      .from('test_sessions')
      .select('started_at, completed_at')
      .not('completed_at', 'is', null)
      .filter('started_at', 'gte', filters?.startDate || '1970-01-01')
      .filter('started_at', 'lte', filters?.endDate || '2100-12-31');

    if (error) throw error;

    if (!tests || tests.length === 0) {
      return 0;
    }

    // Calculate completion times in minutes
    const completionTimes = tests
      .filter(test => test.started_at && test.completed_at)
      .map(test => {
        const started = new Date(test.started_at!).getTime();
        const completed = new Date(test.completed_at!).getTime();
        return (completed - started) / (1000 * 60); // Convert to minutes
      });

    // Calculate average
    const average = completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length;

    return Math.round(average * 10) / 10; // Round to 1 decimal place
  } catch (error) {
    console.error('Error calculating average test completion time:', error);
    throw error;
  }
}

/**
 * Get score distributions for clinical scales
 */
export async function getScoreDistributions(filters?: StatisticsFilters): Promise<ScoreDistribution[]> {
  try {
    const { data: scores, error } = await supabase
      .from('t_scores')
      .select('scale_name, t_score, test_session_id')
      .filter('calculated_at', 'gte', filters?.startDate || '1970-01-01')
      .filter('calculated_at', 'lte', filters?.endDate || '2100-12-31');

    if (error) throw error;

    if (!scores || scores.length === 0) {
      return [];
    }

    // Group by scale
    const scaleMap = new Map<string, number[]>();

    scores.forEach(score => {
      if (!scaleMap.has(score.scale_name)) {
        scaleMap.set(score.scale_name, []);
      }
      scaleMap.get(score.scale_name)!.push(score.t_score);
    });

    // Calculate distributions
    const distributions: ScoreDistribution[] = Array.from(scaleMap.entries()).map(([scaleName, tScores]) => {
      const total = tScores.length;
      
      // Define ranges
      const ranges = [
        { range: '< 40', min: 0, max: 39 },
        { range: '40-54', min: 40, max: 54 },
        { range: '55-64', min: 55, max: 64 },
        { range: '65-79', min: 65, max: 79 },
        { range: '≥ 80', min: 80, max: 999 },
      ];

      const rangeCounts = ranges.map(range => {
        const count = tScores.filter(score => score >= range.min && score <= range.max).length;
        return {
          range: range.range,
          count,
          percentage: Math.round((count / total) * 1000) / 10, // Round to 1 decimal
        };
      });

      return {
        scaleName,
        ranges: rangeCounts,
      };
    });

    return distributions;
  } catch (error) {
    console.error('Error calculating score distributions:', error);
    throw error;
  }
}

/**
 * Export statistics to CSV format
 */
export function exportStatisticsToCSV(statistics: GlobalStatistics, trends: TestCompletionTrend[]): string {
  let csv = 'Statistik Global MMPI-2\n\n';
  
  // Global statistics
  csv += 'Metrik,Nilai\n';
  csv += `Total Pengguna,${statistics.totalUsers}\n`;
  csv += `Total Batch,${statistics.totalBatches}\n`;
  csv += `Total Pasien,${statistics.totalPatients}\n`;
  csv += `Total Tes,${statistics.totalTests}\n`;
  csv += `Tes Selesai,${statistics.completedTests}\n`;
  csv += `Tes Tertunda,${statistics.pendingTests}\n`;
  csv += `Tes Sedang Berjalan,${statistics.inProgressTests}\n\n`;

  // Trends
  csv += 'Tren Penyelesaian Tes\n';
  csv += 'Tanggal,Dimulai,Selesai\n';
  trends.forEach(trend => {
    csv += `${trend.date},${trend.started},${trend.completed}\n`;
  });

  return csv;
}
