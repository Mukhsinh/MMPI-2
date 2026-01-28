import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fc from 'fast-check';
import { supabase } from '../../lib/supabase';
import {
  updateManualCorrections,
  validateAllQuestionsAnswered
} from '../../services/omr.service';
import type { TestAnswer } from '../../services/omr.service';
import { 
  generateTestAnswer, 
  generateTestAnswers,
  generateUserId 
} from '../../test/generators';

describe('OMR Property Tests', () => {
  let testScanId: string;
  let testParticipantId: string;
  let testUserId: string;

  beforeAll(async () => {
    // Create test participant
    const { data: participant } = await supabase
      .from('participants')
      .insert({
        batch_id: '00000000-0000-0000-0000-000000000000',
        name: 'Test Participant OMR',
        gender: 'male',
        age: 25,
        test_token: `omr-test-${Date.now()}`
      })
      .select()
      .single();

    testParticipantId = participant!.id;

    // Create test OMR scan
    const { data: scan } = await supabase
      .from('omr_scans')
      .insert({
        participant_id: testParticipantId,
        image_url: 'https://example.com/test.jpg',
        processing_status: 'review_needed',
        extracted_answers: [],
        flagged_questions: [1, 2, 3]
      })
      .select()
      .single();

    testScanId = scan!.id;
    testUserId = generateUserId();
  });

  afterAll(async () => {
    // Cleanup
    if (testScanId) {
      await supabase.from('omr_scans').delete().eq('id', testScanId);
    }
    if (testParticipantId) {
      await supabase.from('participants').delete().eq('id', testParticipantId);
    }
  });

  /**
   * Property 19: Manual corrections are saved
   * For any OMR scan with flagged questions, when an operator manually corrects answers,
   * the corrected answers should be stored and used for scoring.
   * Validates: Requirements 4.3
   */
  it('Property 19: Manual corrections are saved', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            question_number: fc.integer({ min: 1, max: 567 }),
            answer: fc.boolean()
          }),
          { minLength: 1, maxLength: 10 }
        ),
        async (corrections) => {
          // Setup: Create scan dengan extracted answers
          const initialAnswers: TestAnswer[] = [];
          for (let i = 1; i <= 567; i++) {
            initialAnswers.push({
              question_number: i,
              answer: Math.random() > 0.5,
              answered_at: new Date().toISOString()
            });
          }

          await supabase
            .from('omr_scans')
            .update({
              extracted_answers: initialAnswers,
              flagged_questions: corrections.map(c => c.question_number)
            })
            .eq('id', testScanId);

          // Apply corrections
          const { error } = await updateManualCorrections(
            testScanId,
            corrections,
            testUserId
          );

          expect(error).toBeNull();

          // Verify corrections were saved
          const { data: scan } = await supabase
            .from('omr_scans')
            .select('extracted_answers')
            .eq('id', testScanId)
            .single();

          const savedAnswers = scan!.extracted_answers as TestAnswer[];

          // Check that corrections were applied
          corrections.forEach(correction => {
            const savedAnswer = savedAnswers.find(
              a => a.question_number === correction.question_number
            );
            expect(savedAnswer).toBeDefined();
            expect(savedAnswer!.answer).toBe(correction.answer);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 20: Incomplete answers are rejected
   * For any test answer set with fewer than 567 answers, the system should reject
   * submission and return a validation error.
   * Validates: Requirements 4.4
   */
  it('Property 20: Incomplete answers are rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 566 }), // Incomplete answer count
        async (answerCount) => {
          // Generate incomplete answers
          const answers: TestAnswer[] = [];
          for (let i = 1; i <= answerCount; i++) {
            answers.push({
              question_number: i,
              answer: Math.random() > 0.5,
              answered_at: new Date().toISOString()
            });
          }

          // Validate
          const validation = validateAllQuestionsAnswered(answers);

          // Should be invalid
          expect(validation.valid).toBe(false);
          expect(validation.missingQuestions.length).toBeGreaterThan(0);
          expect(validation.missingQuestions.length).toBe(567 - answerCount);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional Property: Complete answers are accepted
   * For any test answer set with exactly 567 answers, the validation should pass.
   */
  it('Additional Property: Complete answers are accepted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(567),
        async (answerCount) => {
          // Generate complete answers
          const answers: TestAnswer[] = [];
          for (let i = 1; i <= answerCount; i++) {
            answers.push({
              question_number: i,
              answer: Math.random() > 0.5,
              answered_at: new Date().toISOString()
            });
          }

          // Validate
          const validation = validateAllQuestionsAnswered(answers);

          // Should be valid
          expect(validation.valid).toBe(true);
          expect(validation.missingQuestions.length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional Property: Flagged questions are removed after correction
   * For any set of corrections, the corrected questions should be removed from
   * the flagged questions list.
   */
  it('Additional Property: Flagged questions are removed after correction', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            question_number: fc.integer({ min: 1, max: 567 }),
            answer: fc.boolean()
          }),
          { minLength: 1, maxLength: 10 }
        ),
        async (corrections) => {
          // Setup: Create scan dengan flagged questions
          const flaggedQuestions = corrections.map(c => c.question_number);
          const initialAnswers: TestAnswer[] = [];
          for (let i = 1; i <= 567; i++) {
            initialAnswers.push({
              question_number: i,
              answer: Math.random() > 0.5,
              answered_at: new Date().toISOString()
            });
          }

          await supabase
            .from('omr_scans')
            .update({
              extracted_answers: initialAnswers,
              flagged_questions: flaggedQuestions
            })
            .eq('id', testScanId);

          // Apply corrections
          await updateManualCorrections(testScanId, corrections, testUserId);

          // Verify flagged questions were removed
          const { data: scan } = await supabase
            .from('omr_scans')
            .select('flagged_questions')
            .eq('id', testScanId)
            .single();

          const remainingFlagged = (scan!.flagged_questions as number[]) || [];

          // Corrected questions should not be in flagged list
          corrections.forEach(correction => {
            expect(remainingFlagged).not.toContain(correction.question_number);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Additional Property: Answer validation is consistent
   * For any set of answers, validating twice should give the same result.
   */
  it('Additional Property: Answer validation is consistent', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 567 }),
        async (answerCount) => {
          // Generate answers
          const answers: TestAnswer[] = [];
          for (let i = 1; i <= answerCount; i++) {
            answers.push({
              question_number: i,
              answer: Math.random() > 0.5,
              answered_at: new Date().toISOString()
            });
          }

          // Validate twice
          const validation1 = validateAllQuestionsAnswered(answers);
          const validation2 = validateAllQuestionsAnswered(answers);

          // Results should be identical
          expect(validation1.valid).toBe(validation2.valid);
          expect(validation1.missingQuestions).toEqual(validation2.missingQuestions);
        }
      ),
      { numRuns: 100 }
    );
  });
});
