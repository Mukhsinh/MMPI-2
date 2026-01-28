import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { supabase } from '../../lib/supabase';
import {
  addParticipant,
  getParticipantsByBatch,
  exportParticipantsToCSV,
  type CreateParticipantData,
  type Participant,
} from '../../services/participant.service';
import { createBatch } from '../../services/batch.service';
import { arbitraryParticipant, arbitraryBatch } from '../../test/generators';

describe('Participant Properties', () => {
  let testBatchId: string;

  beforeEach(async () => {
    // Create a test batch for participants
    const batch = await createBatch({
      name: 'Test Batch for Participants',
      description: 'Test batch',
      start_date: '2026-01-01',
      end_date: '2026-12-31',
    });
    testBatchId = batch.id;
  });

  // Feature: mmpi-2-system, Property 8: Participant tokens are unique
  // Validates: Requirements 2.2
  it('should generate unique tokens for all participants', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(arbitraryParticipant(), { minLength: 5, maxLength: 20 }),
        async (participantDataList) => {
          const tokens: string[] = [];

          for (const participantData of participantDataList) {
            const participant = await addParticipant({
              ...participantData,
              batch_id: testBatchId,
            });
            tokens.push(participant.test_token);
          }

          // All tokens should be unique
          const uniqueTokens = new Set(tokens);
          expect(uniqueTokens.size).toBe(tokens.length);

          // Cleanup
          for (const token of tokens) {
            const { data } = await supabase
              .from('participants')
              .select('id')
              .eq('test_token', token)
              .single();
            if (data) {
              await supabase.from('participants').delete().eq('id', data.id);
            }
          }
        }
      ),
      { numRuns: 5 } // Reduced runs for faster execution
    );
  });

  // Feature: mmpi-2-system, Property 11: Export data matches source data
  // Validates: Requirements 2.5
  it('should export CSV data that matches source participant data', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(arbitraryParticipant(), { minLength: 1, maxLength: 10 }),
        async (participantDataList) => {
          const createdParticipants: Participant[] = [];

          // Create participants
          for (const participantData of participantDataList) {
            const participant = await addParticipant({
              ...participantData,
              batch_id: testBatchId,
            });
            createdParticipants.push(participant);
          }

          // Export to CSV
          const csvContent = exportParticipantsToCSV(createdParticipants);
          const lines = csvContent.split('\n');

          // Check header
          expect(lines[0]).toContain('Name');
          expect(lines[0]).toContain('Email');
          expect(lines[0]).toContain('Gender');
          expect(lines[0]).toContain('Age');
          expect(lines[0]).toContain('Test Token');
          expect(lines[0]).toContain('Status');

          // Check data rows (skip header)
          const dataRows = lines.slice(1).filter((line) => line.trim() !== '');
          expect(dataRows.length).toBe(createdParticipants.length);

          // Verify each participant's data is in CSV
          for (const participant of createdParticipants) {
            const csvString = csvContent.toLowerCase();
            expect(csvString).toContain(participant.name.toLowerCase());
            expect(csvString).toContain(participant.test_token.toLowerCase());
            expect(csvString).toContain(participant.gender);
            expect(csvString).toContain(participant.age.toString());
          }

          // Cleanup
          for (const participant of createdParticipants) {
            await supabase
              .from('participants')
              .delete()
              .eq('id', participant.id);
          }
        }
      ),
      { numRuns: 5 }
    );
  });

  // Additional property: Participant data round-trip
  it('should preserve participant data through create and retrieve', async () => {
    await fc.assert(
      fc.asyncProperty(arbitraryParticipant(), async (participantData) => {
        // Create participant
        const created = await addParticipant({
          ...participantData,
          batch_id: testBatchId,
        });

        // Retrieve participants from batch
        const participants = await getParticipantsByBatch(testBatchId);
        const retrieved = participants.find((p) => p.id === created.id);

        // Verify data matches
        expect(retrieved).toBeDefined();
        expect(retrieved?.name).toBe(participantData.name);
        expect(retrieved?.email).toBe(participantData.email || null);
        expect(retrieved?.gender).toBe(participantData.gender);
        expect(retrieved?.age).toBe(participantData.age);
        expect(retrieved?.test_status).toBe('pending');

        // Cleanup
        await supabase.from('participants').delete().eq('id', created.id);
      }),
      { numRuns: 50 }
    );
  });

  // Property: Token format validation
  it('should generate tokens in correct format (XXXX-XXXX)', async () => {
    await fc.assert(
      fc.asyncProperty(arbitraryParticipant(), async (participantData) => {
        const participant = await addParticipant({
          ...participantData,
          batch_id: testBatchId,
        });

        // Token should match format: 4 chars - 4 chars
        const tokenRegex = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
        expect(participant.test_token).toMatch(tokenRegex);

        // Cleanup
        await supabase.from('participants').delete().eq('id', participant.id);
      }),
      { numRuns: 50 }
    );
  });
});
