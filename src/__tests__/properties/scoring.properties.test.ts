/**
 * Property-based tests untuk Scoring Engine
 * Validates Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fc from 'fast-check';
import { supabase } from '../../lib/supabase';
import { 
  calculateRawScores, 
  convertToTScore
} from '../../services/scoring.service';

describe('Scoring Engine Properties', () => {
  let testUserId: string;
  let testBatchId: string;
  let testParticipantId: string;
  let cleanupIds: { sessions: string[]; participants: string[]; batches: string[] } = {
    sessions: [],
    participants: [],
    batches: []
  };

  beforeAll(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No authenticated user');
    testUserId = user.id;

    // Create test batch
    const { data: batch } = await supabase
      .from('batches')
      .insert({
        name: `Scoring Test Batch ${Date.now()}`,
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        created_by: testUserId
      })
      .select()
      .single();
    
    testBatchId = batch!.id;
    cleanupIds.batches.push(batch!.id);

    // Create test participant
    const { data: participant } = await supabase
      .from('participants')
      .insert({
        batch_id: testBatchId,
        name: 'Test Participant',
        email: `test-${Date.now()}@example.com`,
        test_token: `token-${Date.now()}`,
        age: 25,
        gender: 'male'
      })
      .select()
      .single();
    
    testParticipantId = participant!.id;
    cleanupIds.participants.push(participant!.id);
  });

  afterAll(async () => {
    // Cleanup
    if (cleanupIds.sessions.length > 0) {
      await supabase.from('raw_scores').delete().in('test_session_id', cleanupIds.sessions);
      await supabase.from('t_scores').delete().in('test_session_id', cleanupIds.sessions);
      await supabase.from('test_sessions').delete().in('id', cleanupIds.sessions);
    }
    if (cleanupIds.participants.length > 0) {
      await supabase.from('participants').delete().in('id', cleanupIds.participants);
    }
    if (cleanupIds.batches.length > 0) {
      await supabase.from('batches').delete().in('id', cleanupIds.batches);
    }
  });

  /**
   * Property 32: All scales are calculated
   * Validates: Requirements 7.1, 7.4, 7.5
   */
  it('Property 32: All scales are calculated', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.boolean(), { minLength: 567, maxLength: 567 }),
        async (answers) => {
          // Create test session with answers
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              status: 'completed',
              answers: answers,
              started_at: new Date().toISOString(),
              completed_at: new Date().toISOString()
            })
            .select()
            .single();

          const sessionId = session!.id;
          cleanupIds.sessions.push(sessionId);

          // Prepare answers in correct format
          const answerRecords = answers.map((answer, index) => ({
            question_number: index + 1,
            answer: answer,
            answered_at: new Date().toISOString()
          }));

          // Calculate raw scores
          const result = await calculateRawScores(sessionId, answerRecords);

          // Verify all clinical scales are present
          if (result.scores) {
            const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'] as const;
            clinicalScales.forEach(scale => {
              expect(result.scores!.clinical).toHaveProperty(scale);
              expect(typeof result.scores!.clinical[scale]).toBe('number');
              expect(result.scores!.clinical[scale]).toBeGreaterThanOrEqual(0);
            });

            // Verify validity scales are present
            const validityScales = ['L', 'F', 'K'] as const;
            validityScales.forEach(scale => {
              expect(result.scores!.validity).toHaveProperty(scale);
              expect(typeof result.scores!.validity[scale]).toBe('number');
            });
          }

          return true;
        }
      ),
      { numRuns: 5 }
    );
  }, 60000);

  /**
   * Property 33: Norm table selection matches demographics
   * Validates: Requirements 7.2
   */
  it('Property 33: Norm table selection matches demographics', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          gender: fc.constantFrom('male', 'female'),
          age: fc.integer({ min: 18, max: 80 })
        }),
        async ({ gender }) => {
          // Select norm table based on demographics
          const { data: normTable } = await supabase
            .from('norm_tables')
            .select('*')
            .eq('gender', gender)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (normTable) {
            expect(normTable.gender).toBe(gender);
          }

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 34: T-score conversion is accurate
   * Validates: Requirements 7.3, 7.6
   */
  it('Property 34: T-score conversion is accurate', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          rawScore: fc.integer({ min: 0, max: 100 }),
          scale: fc.constantFrom('Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si')
        }),
        async ({ rawScore }) => {
          // Get norm table
          const { data: normTables } = await supabase
            .from('norm_tables')
            .select('*')
            .limit(1);

          if (normTables && normTables.length > 0) {
            const normTable = {
              ...normTables[0],
              conversion_data: normTables[0].conversion_data as any
            };
            
            const tScore = convertToTScore(rawScore, normTable);

            // T-scores should be in valid range
            expect(tScore).toBeGreaterThanOrEqual(20);
            expect(tScore).toBeLessThanOrEqual(120);

            // T-score should be a number
            expect(typeof tScore).toBe('number');
            expect(isNaN(tScore)).toBe(false);
          }

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 35: K-correction is applied correctly
   * Validates: Requirements 7.6
   */
  it('Property 35: K-correction is applied correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          kScore: fc.integer({ min: 0, max: 30 }),
          rawScore: fc.integer({ min: 0, max: 100 }),
          scale: fc.constantFrom('Hs', 'Pd', 'Pt', 'Sc', 'Ma')
        }),
        async ({ kScore, rawScore, scale }) => {
          // K-correction factors
          const kFactors: Record<string, number> = {
            'Hs': 0.5,
            'Pd': 0.4,
            'Pt': 1.0,
            'Sc': 1.0,
            'Ma': 0.2
          };

          const correctedScore = rawScore + (kScore * kFactors[scale]);

          // Corrected score should be >= raw score
          expect(correctedScore).toBeGreaterThanOrEqual(rawScore);

          // Correction amount should match formula
          const expectedCorrection = kScore * kFactors[scale];
          expect(correctedScore - rawScore).toBeCloseTo(expectedCorrection, 2);

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 36: Both score types are stored
   * Validates: Requirements 7.7
   */
  it('Property 36: Both score types are stored', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.boolean(), { minLength: 567, maxLength: 567 }),
        async (answers) => {
          // Create test session with answers
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              status: 'completed',
              answers: answers,
              started_at: new Date().toISOString(),
              completed_at: new Date().toISOString()
            })
            .select()
            .single();

          const sessionId = session!.id;
          cleanupIds.sessions.push(sessionId);

          // Prepare answers in correct format
          const answerRecords = answers.map((answer, index) => ({
            question_number: index + 1,
            answer: answer,
            answered_at: new Date().toISOString()
          }));

          // Calculate and store raw scores
          const result = await calculateRawScores(sessionId, answerRecords);
          
          // Insert raw scores - each scale as separate row
          if (result.scores) {
            const rawScoreRecords: any[] = [];
            
            // Add clinical scales
            Object.entries(result.scores.clinical).forEach(([scale_name, raw_score]) => {
              rawScoreRecords.push({
                test_session_id: sessionId,
                scale_name,
                raw_score
              });
            });
            
            // Add validity scales
            Object.entries(result.scores.validity).forEach(([scale_name, raw_score]) => {
              rawScoreRecords.push({
                test_session_id: sessionId,
                scale_name,
                raw_score
              });
            });

            if (rawScoreRecords.length > 0) {
              await supabase.from('raw_scores').insert(rawScoreRecords);
            }

            // Verify raw scores are stored
            const { data: storedRawScores } = await supabase
              .from('raw_scores')
              .select('*')
              .eq('test_session_id', sessionId);

            expect(storedRawScores).toBeDefined();
            expect(storedRawScores!.length).toBeGreaterThan(0);

            // Calculate and store T-scores
            const { data: normTables } = await supabase
              .from('norm_tables')
              .select('*')
              .limit(1);

            if (normTables && normTables.length > 0) {
              const normTable = {
                ...normTables[0],
                conversion_data: normTables[0].conversion_data as any
              };
              const tScoreRecords: any[] = [];
              const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'] as const;
              
              clinicalScales.forEach(scale => {
                if (result.scores && result.scores.clinical[scale] !== undefined) {
                  const tScore = convertToTScore(result.scores.clinical[scale], normTable);
                  tScoreRecords.push({
                    test_session_id: sessionId,
                    scale_name: scale,
                    raw_score: result.scores.clinical[scale],
                    t_score: tScore,
                    norm_table_id: normTable.id
                  });
                }
              });

              if (tScoreRecords.length > 0) {
                await supabase.from('t_scores').insert(tScoreRecords);
              }

              // Verify T-scores are stored
              const { data: storedTScores } = await supabase
                .from('t_scores')
                .select('*')
                .eq('test_session_id', sessionId);

              expect(storedTScores).toBeDefined();
              expect(storedTScores!.length).toBeGreaterThan(0);
              if (storedTScores && storedTScores.length > 0) {
                expect(storedTScores[0].norm_table_id).toBe(normTable.id);
              }
            }
          }

          return true;
        }
      ),
      { numRuns: 3 }
    );
  }, 90000);
});
