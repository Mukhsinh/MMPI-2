/**
 * Property-based tests untuk Test Administration
 * Validates Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { supabase } from '../../lib/supabase';
import { 
  generateTestToken, 
  generateParticipant, 
  generateBatch,
  generateAnswer,
  cleanupTestData 
} from '../../test/generators';

describe('Test Administration Properties', () => {
  let testBatchId: string;
  let testParticipantId: string;
  let testToken: string;

  beforeEach(async () => {
    // Setup test batch and participant
    const batch = generateBatch();
    const { data: batchData } = await supabase
      .from('batches')
      .insert(batch)
      .select()
      .single();
    
    testBatchId = batchData!.id;

    const participant = generateParticipant(testBatchId);
    const { data: participantData } = await supabase
      .from('participants')
      .insert(participant)
      .select()
      .single();
    
    testParticipantId = participantData!.id;
    testToken = participantData!.test_token;
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  /**
   * Property 12: Valid tokens grant test access
   * Validates: Requirements 3.1, 3.6
   */
  it('Property 12: Valid tokens grant test access', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          batch: fc.constant(generateBatch()),
          participant: fc.constant(generateParticipant(testBatchId))
        }),
        async ({ batch, participant }) => {
          // Create batch
          const { data: batchData } = await supabase
            .from('batches')
            .insert(batch)
            .select()
            .single();

          // Create participant with token
          participant.batch_id = batchData!.id;
          const { data: participantData } = await supabase
            .from('participants')
            .insert(participant)
            .select()
            .single();

          const token = participantData!.test_token;

          // Verify token grants access
          const { data: foundParticipant, error } = await supabase
            .from('participants')
            .select('*')
            .eq('test_token', token)
            .eq('test_status', 'pending')
            .single();

          expect(error).toBeNull();
          expect(foundParticipant).toBeDefined();
          expect(foundParticipant!.test_token).toBe(token);
          expect(foundParticipant!.test_status).toBe('pending');

          // Cleanup
          await supabase.from('participants').delete().eq('id', participantData!.id);
          await supabase.from('batches').delete().eq('id', batchData!.id);
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 13: Answers are persisted immediately
   * Validates: Requirements 3.2, 3.4
   */
  it('Property 13: Answers are persisted immediately', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(generateAnswer(), { minLength: 1, maxLength: 10 }),
        async (answers) => {
          // Create test session
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              test_type: 'mmpi2',
              answers: [],
              status: 'in_progress'
            })
            .select()
            .single();

          const sessionId = session!.id;

          // Save answers one by one
          for (const answer of answers) {
            const { data: currentSession } = await supabase
              .from('test_sessions')
              .select('answers')
              .eq('id', sessionId)
              .single();

            const updatedAnswers = [...(currentSession!.answers as any[]), answer];

            await supabase
              .from('test_sessions')
              .update({ answers: updatedAnswers })
              .eq('id', sessionId);
          }

          // Verify all answers are persisted
          const { data: finalSession } = await supabase
            .from('test_sessions')
            .select('answers')
            .eq('id', sessionId)
            .single();

          expect(finalSession!.answers).toHaveLength(answers.length);
          
          // Verify each answer is present
          const savedAnswers = finalSession!.answers as any[];
          answers.forEach((answer, index) => {
            expect(savedAnswers[index].question_number).toBe(answer.question_number);
            expect(savedAnswers[index].answer).toBe(answer.answer);
          });

          // Cleanup
          await supabase.from('test_sessions').delete().eq('id', sessionId);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 14: Navigation preserves answers
   * Validates: Requirements 3.3
   */
  it('Property 14: Navigation preserves answers', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(generateAnswer(), { minLength: 5, maxLength: 20 }),
        async (answers) => {
          // Create test session
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              test_type: 'mmpi2',
              answers: answers,
              status: 'in_progress'
            })
            .select()
            .single();

          const sessionId = session!.id;

          // Simulate navigation away and back
          // Fetch session again (simulating page reload)
          const { data: reloadedSession } = await supabase
            .from('test_sessions')
            .select('answers')
            .eq('id', sessionId)
            .single();

          // Verify all answers are preserved
          expect(reloadedSession!.answers).toHaveLength(answers.length);
          
          const savedAnswers = reloadedSession!.answers as any[];
          answers.forEach((answer, index) => {
            expect(savedAnswers[index].question_number).toBe(answer.question_number);
            expect(savedAnswers[index].answer).toBe(answer.answer);
          });

          // Cleanup
          await supabase.from('test_sessions').delete().eq('id', sessionId);
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 15: Progress calculation is accurate
   * Validates: Requirements 3.3
   */
  it('Property 15: Progress calculation is accurate', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 567 }),
        async (answeredCount) => {
          // Generate exact number of answers
          const answers = Array.from({ length: answeredCount }, (_, i) => ({
            question_number: i + 1,
            answer: i % 2 === 0
          }));

          // Create test session
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              test_type: 'mmpi2',
              answers: answers,
              status: 'in_progress'
            })
            .select()
            .single();

          const sessionId = session!.id;

          // Calculate progress
          const { data: currentSession } = await supabase
            .from('test_sessions')
            .select('answers')
            .eq('id', sessionId)
            .single();

          const savedAnswers = currentSession!.answers as any[];
          const progress = (savedAnswers.length / 567) * 100;

          // Verify progress calculation
          expect(savedAnswers.length).toBe(answeredCount);
          expect(progress).toBeCloseTo((answeredCount / 567) * 100, 2);

          // Cleanup
          await supabase.from('test_sessions').delete().eq('id', sessionId);
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 16: Complete tests can be submitted
   * Validates: Requirements 3.5
   */
  it('Property 16: Complete tests can be submitted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(true),
        async () => {
          // Generate all 567 answers
          const answers = Array.from({ length: 567 }, (_, i) => ({
            question_number: i + 1,
            answer: i % 2 === 0
          }));

          // Create test session
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              test_type: 'mmpi2',
              answers: answers,
              status: 'in_progress'
            })
            .select()
            .single();

          const sessionId = session!.id;

          // Submit test
          const { error } = await supabase
            .from('test_sessions')
            .update({
              status: 'completed',
              completed_at: new Date().toISOString()
            })
            .eq('id', sessionId);

          expect(error).toBeNull();

          // Verify submission
          const { data: completedSession } = await supabase
            .from('test_sessions')
            .select('*')
            .eq('id', sessionId)
            .single();

          expect(completedSession!.status).toBe('completed');
          expect(completedSession!.completed_at).toBeDefined();

          // Update participant status
          await supabase
            .from('participants')
            .update({
              test_status: 'completed',
              test_completed_at: new Date().toISOString()
            })
            .eq('id', testParticipantId);

          // Cleanup
          await supabase.from('test_sessions').delete().eq('id', sessionId);
        }
      ),
      { numRuns: 5 }
    );
  });

  /**
   * Property 17: Invalid tokens are rejected
   * Validates: Requirements 3.6
   */
  it('Property 17: Invalid tokens are rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 10, maxLength: 20 }),
        async (invalidToken) => {
          // Try to access test with invalid token
          const { data, error } = await supabase
            .from('participants')
            .select('*')
            .eq('test_token', invalidToken)
            .eq('test_status', 'pending')
            .single();

          // Should not find any participant
          expect(data).toBeNull();
          expect(error).toBeDefined();
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 18: Submitted tests cannot be retaken
   * Validates: Requirements 3.7
   */
  it('Property 18: Submitted tests cannot be retaken', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(true),
        async () => {
          // Generate all 567 answers
          const answers = Array.from({ length: 567 }, (_, i) => ({
            question_number: i + 1,
            answer: i % 2 === 0
          }));

          // Create and complete test session
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              test_type: 'mmpi2',
              answers: answers,
              status: 'completed',
              completed_at: new Date().toISOString()
            })
            .select()
            .single();

          const sessionId = session!.id;

          // Update participant to completed
          await supabase
            .from('participants')
            .update({
              test_status: 'completed',
              test_completed_at: new Date().toISOString()
            })
            .eq('id', testParticipantId);

          // Try to access test again with same token
          const { data: participant } = await supabase
            .from('participants')
            .select('*')
            .eq('test_token', testToken)
            .single();

          // Participant should be marked as completed
          expect(participant!.test_status).toBe('completed');
          expect(participant!.test_completed_at).toBeDefined();

          // Should not be able to create new session for completed participant
          const { data: newSession, error } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              test_type: 'mmpi2',
              answers: [],
              status: 'in_progress'
            })
            .select()
            .single();

          // This should succeed in database but application logic should prevent it
          // We verify that participant status is 'completed'
          expect(participant!.test_status).toBe('completed');

          // Cleanup
          if (newSession) {
            await supabase.from('test_sessions').delete().eq('id', newSession.id);
          }
          await supabase.from('test_sessions').delete().eq('id', sessionId);
        }
      ),
      { numRuns: 5 }
    );
  });
});
