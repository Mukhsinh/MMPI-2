import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { createBatch, getBatchById, deleteBatch, getBatchStatistics } from '../../services/batch.service';
import { supabase } from '../../lib/supabase';

describe('Batch Management Properties', () => {
  let testBatchIds: string[] = [];

  afterEach(async () => {
    // Cleanup: delete all test batches
    for (const id of testBatchIds) {
      try {
        await supabase.from('batches').delete().eq('id', id);
      } catch (error) {
        // Ignore cleanup errors
      }
    }
    testBatchIds = [];
  });

  // Feature: mmpi-2-system, Property 7: Batch creation persists all data
  it('should persist all batch data through round-trip', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 100 }),
          description: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
          start_date: fc.date({ min: new Date('2024-01-01'), max: new Date('2025-12-31') })
            .map(d => d.toISOString().split('T')[0]),
          end_date: fc.date({ min: new Date('2025-01-01'), max: new Date('2026-12-31') })
            .map(d => d.toISOString().split('T')[0]),
        }),
        async (batchData) => {
          // Create batch
          const created = await createBatch(batchData);
          testBatchIds.push(created.id);

          // Retrieve batch
          const retrieved = await getBatchById(created.id);

          // Verify all data persisted correctly
          expect(retrieved.name).toBe(batchData.name);
          expect(retrieved.description).toBe(batchData.description || null);
          expect(retrieved.start_date).toBe(batchData.start_date);
          expect(retrieved.end_date).toBe(batchData.end_date);
          expect(retrieved.test_type).toBe('mmpi2');
          expect(retrieved.status).toBe('active');
        }
      ),
      { numRuns: 10 } // Reduced for database operations
    );
  });

  // Feature: mmpi-2-system, Property 9: Batch statistics are accurate
  it('should calculate accurate batch statistics', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 100 }),
          start_date: fc.date({ min: new Date('2024-01-01'), max: new Date('2025-12-31') })
            .map(d => d.toISOString().split('T')[0]),
          end_date: fc.date({ min: new Date('2025-01-01'), max: new Date('2026-12-31') })
            .map(d => d.toISOString().split('T')[0]),
        }),
        fc.array(
          fc.constantFrom('pending', 'in_progress', 'completed'),
          { minLength: 0, maxLength: 10 }
        ),
        async (batchData, participantStatuses) => {
          // Create batch
          const batch = await createBatch(batchData);
          testBatchIds.push(batch.id);

          // Create participants with different statuses
          const participantPromises = participantStatuses.map((status, idx) =>
            supabase.from('participants').insert({
              batch_id: batch.id,
              name: `Test Participant ${idx}`,
              gender: 'male',
              age: 25,
              test_token: `TOKEN-${batch.id}-${idx}-${Date.now()}`,
              test_status: status,
            })
          );
          await Promise.all(participantPromises);

          // Get statistics
          const stats = await getBatchStatistics(batch.id);

          // Verify statistics match actual data
          const expectedCompleted = participantStatuses.filter(s => s === 'completed').length;
          const expectedInProgress = participantStatuses.filter(s => s === 'in_progress').length;
          const expectedPending = participantStatuses.filter(s => s === 'pending').length;

          expect(stats.total_participants).toBe(participantStatuses.length);
          expect(stats.completed_tests).toBe(expectedCompleted);
          expect(stats.in_progress_tests).toBe(expectedInProgress);
          expect(stats.pending_tests).toBe(expectedPending);
        }
      ),
      { numRuns: 5 } // Reduced for database operations
    );
  });

  // Feature: mmpi-2-system, Property 10: Batch deletion is soft delete
  it('should soft delete batches (archive)', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 100 }),
          start_date: fc.date({ min: new Date('2024-01-01'), max: new Date('2025-12-31') })
            .map(d => d.toISOString().split('T')[0]),
          end_date: fc.date({ min: new Date('2025-01-01'), max: new Date('2026-12-31') })
            .map(d => d.toISOString().split('T')[0]),
        }),
        async (batchData) => {
          // Create batch
          const batch = await createBatch(batchData);
          testBatchIds.push(batch.id);

          // Delete (archive) batch
          await deleteBatch(batch.id);

          // Verify batch still exists in database but is archived
          const { data: archivedBatch } = await supabase
            .from('batches')
            .select('*')
            .eq('id', batch.id)
            .single();

          expect(archivedBatch).toBeDefined();
          expect(archivedBatch?.status).toBe('archived');
          expect(archivedBatch?.name).toBe(batchData.name);
        }
      ),
      { numRuns: 10 } // Reduced for database operations
    );
  });
});
