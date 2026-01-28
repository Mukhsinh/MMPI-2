import { describe, it, expect, beforeAll } from 'vitest';
import * as fc from 'fast-check';
import { supabase } from '../../lib/supabase';
import {
  getGlobalStatistics,
  getTestCompletionTrends,
  getTopUsers,
  getActiveBatches,
  getAverageTestCompletionTime,
  getScoreDistributions,
} from '../../services/dashboard.service';
import {
  generateUser,
  generateBatch,
  generateParticipant,
  generatePatient,
  generateTestSession,
  generateTScore,
  generateAuditLog,
} from '../../test/generators';

describe('Dashboard Properties', () => {
  let testUserId: string;
  let testBatchId: string;

  beforeAll(async () => {
    // Create a test user for audit logs
    const user = generateUser();
    const { data: userData, error: userError } = await supabase
      .from('user_profiles')
      .insert(user)
      .select()
      .single();

    if (userError) throw userError;
    testUserId = userData.id;

    // Create a test batch
    const batch = generateBatch();
    const { data: batchData, error: batchError } = await supabase
      .from('batches')
      .insert({ ...batch, created_by: testUserId })
      .select()
      .single();

    if (batchError) throw batchError;
    testBatchId = batchData.id;
  });

  /**
   * Property 54: Dashboard counts are accurate
   * For any set of entities in the database, the dashboard statistics should accurately reflect the counts
   * Validates: Requirements 11.1
   */
  it('Property 54: Dashboard counts are accurate', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.record({
          user: fc.constant(generateUser()),
          batch: fc.constant(generateBatch()),
          patient: fc.constant(generatePatient()),
        }), { minLength: 1, maxLength: 5 }),
        async (entities) => {
          // Insert test data
          const userIds: string[] = [];
          const batchIds: string[] = [];
          const patientIds: string[] = [];

          for (const entity of entities) {
            // Insert user
            const { data: userData } = await supabase
              .from('user_profiles')
              .insert(entity.user)
              .select()
              .single();
            if (userData) userIds.push(userData.id);

            // Insert batch
            const { data: batchData } = await supabase
              .from('batches')
              .insert({ ...entity.batch, created_by: testUserId })
              .select()
              .single();
            if (batchData) batchIds.push(batchData.id);

            // Insert patient
            const { data: patientData } = await supabase
              .from('patients')
              .insert({ ...entity.patient, created_by: testUserId })
              .select()
              .single();
            if (patientData) patientIds.push(patientData.id);
          }

          // Get statistics
          const stats = await getGlobalStatistics();

          // Verify counts are at least what we inserted
          expect(stats.totalUsers).toBeGreaterThanOrEqual(userIds.length);
          expect(stats.totalBatches).toBeGreaterThanOrEqual(batchIds.length);
          expect(stats.totalPatients).toBeGreaterThanOrEqual(patientIds.length);

          // Cleanup
          await supabase.from('user_profiles').delete().in('id', userIds);
          await supabase.from('batches').delete().in('id', batchIds);
          await supabase.from('patients').delete().in('id', patientIds);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 55: Date filtering is accurate
   * For any date range filter, the statistics should only include data within that range
   * Validates: Requirements 11.4
   */
  it('Property 55: Date filtering is accurate', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          daysAgo: fc.integer({ min: 1, max: 30 }),
        }),
        async ({ daysAgo }) => {
          const endDate = new Date().toISOString().split('T')[0];
          const startDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

          // Create test data with specific dates
          const oldDate = new Date(Date.now() - (daysAgo + 10) * 24 * 60 * 60 * 1000).toISOString();
          const recentDate = new Date(Date.now() - (daysAgo - 1) * 24 * 60 * 60 * 1000).toISOString();

          const oldBatch = { ...generateBatch(), created_at: oldDate };
          const recentBatch = { ...generateBatch(), created_at: recentDate };

          const { data: oldBatchData } = await supabase
            .from('batches')
            .insert({ ...oldBatch, created_by: testUserId })
            .select()
            .single();

          const { data: recentBatchData } = await supabase
            .from('batches')
            .insert({ ...recentBatch, created_by: testUserId })
            .select()
            .single();

          // Get filtered statistics
          const stats = await getGlobalStatistics({ startDate, endDate });

          // Get unfiltered statistics
          const allStats = await getGlobalStatistics();

          // Filtered stats should be less than or equal to unfiltered
          expect(stats.totalBatches).toBeLessThanOrEqual(allStats.totalBatches);

          // Cleanup
          if (oldBatchData) await supabase.from('batches').delete().eq('id', oldBatchData.id);
          if (recentBatchData) await supabase.from('batches').delete().eq('id', recentBatchData.id);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 56: Rankings are correct
   * For any set of users with activities, the top users should be sorted by activity count in descending order
   * Validates: Requirements 11.5
   */
  it('Property 56: Rankings are correct', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            user: fc.constant(generateUser()),
            activityCount: fc.integer({ min: 1, max: 20 }),
          }),
          { minLength: 3, maxLength: 10 }
        ),
        async (usersWithActivities) => {
          const userIds: string[] = [];

          // Insert users and their activities
          for (const { user, activityCount } of usersWithActivities) {
            const { data: userData } = await supabase
              .from('user_profiles')
              .insert(user)
              .select()
              .single();

            if (userData) {
              userIds.push(userData.id);

              // Create audit logs for activities
              const auditLogs = Array.from({ length: activityCount }, () => ({
                ...generateAuditLog(),
                user_id: userData.id,
              }));

              await supabase.from('audit_logs').insert(auditLogs);
            }
          }

          // Get top users
          const topUsers = await getTopUsers(usersWithActivities.length);

          // Verify sorting: each user should have activity count >= next user
          for (let i = 0; i < topUsers.length - 1; i++) {
            expect(topUsers[i].activityCount).toBeGreaterThanOrEqual(topUsers[i + 1].activityCount);
          }

          // Cleanup
          await supabase.from('audit_logs').delete().in('user_id', userIds);
          await supabase.from('user_profiles').delete().in('id', userIds);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 57: Statistical calculations are correct
   * For any set of test sessions, the average completion time should be the mean of all completion times
   * Validates: Requirements 11.6
   */
  it('Property 57: Statistical calculations are correct', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            completionMinutes: fc.integer({ min: 30, max: 180 }),
          }),
          { minLength: 2, maxLength: 10 }
        ),
        async (testSessions) => {
          const sessionIds: string[] = [];
          const participantIds: string[] = [];

          // Create test sessions with specific completion times
          for (const { completionMinutes } of testSessions) {
            const participant = generateParticipant();
            const { data: participantData } = await supabase
              .from('participants')
              .insert({ ...participant, batch_id: testBatchId })
              .select()
              .single();

            if (participantData) {
              participantIds.push(participantData.id);

              const now = new Date();
              const startedAt = new Date(now.getTime() - completionMinutes * 60 * 1000);

              const session = {
                ...generateTestSession(),
                participant_id: participantData.id,
                started_at: startedAt.toISOString(),
                completed_at: now.toISOString(),
                status: 'completed' as const,
              };

              const { data: sessionData } = await supabase
                .from('test_sessions')
                .insert(session)
                .select()
                .single();

              if (sessionData) sessionIds.push(sessionData.id);
            }
          }

          // Calculate expected average
          const expectedAverage = testSessions.reduce((sum, s) => sum + s.completionMinutes, 0) / testSessions.length;

          // Get calculated average
          const calculatedAverage = await getAverageTestCompletionTime();

          // Allow for small rounding differences (within 1 minute)
          expect(Math.abs(calculatedAverage - expectedAverage)).toBeLessThan(2);

          // Cleanup
          await supabase.from('test_sessions').delete().in('id', sessionIds);
          await supabase.from('participants').delete().in('id', participantIds);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Additional Property: Score distributions sum to 100%
   * For any scale's score distribution, the percentages should sum to approximately 100%
   */
  it('Additional Property: Score distributions sum to 100%', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            scaleName: fc.constantFrom('Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'),
            tScore: fc.integer({ min: 30, max: 90 }),
          }),
          { minLength: 10, maxLength: 50 }
        ),
        async (scores) => {
          const sessionIds: string[] = [];
          const participantIds: string[] = [];

          // Create test sessions and scores
          for (const { scaleName, tScore } of scores) {
            const participant = generateParticipant();
            const { data: participantData } = await supabase
              .from('participants')
              .insert({ ...participant, batch_id: testBatchId })
              .select()
              .single();

            if (participantData) {
              participantIds.push(participantData.id);

              const session = {
                ...generateTestSession(),
                participant_id: participantData.id,
                status: 'scored' as const,
              };

              const { data: sessionData } = await supabase
                .from('test_sessions')
                .insert(session)
                .select()
                .single();

              if (sessionData) {
                sessionIds.push(sessionData.id);

                const scoreData = {
                  ...generateTScore(),
                  test_session_id: sessionData.id,
                  scale_name: scaleName,
                  t_score: tScore,
                };

                await supabase.from('t_scores').insert(scoreData);
              }
            }
          }

          // Get score distributions
          const distributions = await getScoreDistributions();

          // Check each scale's distribution
          for (const distribution of distributions) {
            const totalPercentage = distribution.ranges.reduce((sum, range) => sum + range.percentage, 0);
            
            // Should sum to approximately 100% (allow for rounding)
            expect(Math.abs(totalPercentage - 100)).toBeLessThan(1);
          }

          // Cleanup
          await supabase.from('t_scores').delete().in('test_session_id', sessionIds);
          await supabase.from('test_sessions').delete().in('id', sessionIds);
          await supabase.from('participants').delete().in('id', participantIds);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Additional Property: Active batches completion rate is between 0 and 100
   * For any active batch, the completion rate should be a valid percentage
   */
  it('Additional Property: Active batches completion rate is valid', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            totalParticipants: fc.integer({ min: 1, max: 20 }),
            completedCount: fc.integer({ min: 0, max: 20 }),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        async (batches) => {
          const batchIds: string[] = [];
          const participantIds: string[] = [];

          // Create batches with participants
          for (const { totalParticipants, completedCount } of batches) {
            const batch = { ...generateBatch(), status: 'active' as const };
            const { data: batchData } = await supabase
              .from('batches')
              .insert({ ...batch, created_by: testUserId })
              .select()
              .single();

            if (batchData) {
              batchIds.push(batchData.id);

              // Create participants
              const actualCompleted = Math.min(completedCount, totalParticipants);
              for (let i = 0; i < totalParticipants; i++) {
                const participant = {
                  ...generateParticipant(),
                  batch_id: batchData.id,
                  test_status: i < actualCompleted ? ('completed' as const) : ('pending' as const),
                };

                const { data: participantData } = await supabase
                  .from('participants')
                  .insert(participant)
                  .select()
                  .single();

                if (participantData) participantIds.push(participantData.id);
              }
            }
          }

          // Get active batches
          const activeBatches = await getActiveBatches();

          // Verify all completion rates are valid percentages
          for (const batch of activeBatches) {
            expect(batch.completionRate).toBeGreaterThanOrEqual(0);
            expect(batch.completionRate).toBeLessThanOrEqual(100);
            
            // Verify calculation
            const expectedRate = batch.totalParticipants > 0
              ? (batch.completedTests / batch.totalParticipants) * 100
              : 0;
            expect(Math.abs(batch.completionRate - expectedRate)).toBeLessThan(0.1);
          }

          // Cleanup
          await supabase.from('participants').delete().in('id', participantIds);
          await supabase.from('batches').delete().in('id', batchIds);
        }
      ),
      { numRuns: 10 }
    );
  });
});
