/**
 * Property-based tests untuk serialization dan validation
 * Feature: mmpi-2-system
 * Requirements: 19.1, 19.2, 19.3, 19.4, 19.5, 19.7
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  validateTestData,
  validatePartialTestData,
  formatValidationErrors,
} from '../../utils/validation';
import {
  serializeTestData,
  deserializeTestData,
  prettyPrintTestData,
  serializeAnswers,
  deserializeAnswers,
  compressTestData,
  decompressTestData,
  TestData,
} from '../../utils/serialization';
import { testAnswerArb } from '../../test/generators';

// Generator untuk complete test data (567 answers)
const completeTestDataArb = fc.record({
  participant_id: fc.uuid(),
  patient_id: fc.option(fc.uuid(), { nil: undefined }),
  test_type: fc.constant('mmpi2'),
  answers: fc.array(testAnswerArb, { minLength: 567, maxLength: 567 }).map(answers => {
    // Ensure unique question numbers 1-567
    return Array.from({ length: 567 }, (_, i) => ({
      question_number: i + 1,
      answer: Math.random() > 0.5,
      answered_at: new Date().toISOString(),
    }));
  }),
  started_at: fc.option(fc.date().map(d => d.toISOString()), { nil: undefined }),
  completed_at: fc.option(fc.date().map(d => d.toISOString()), { nil: undefined }),
});

// Generator untuk partial test data (incomplete answers)
const partialTestDataArb = fc.record({
  participant_id: fc.uuid(),
  answers: fc.array(testAnswerArb, { minLength: 1, maxLength: 566 }),
});

// Generator untuk invalid test data
const invalidTestDataArb = fc.oneof(
  fc.constant(null),
  fc.constant(undefined),
  fc.constant({}),
  fc.record({
    participant_id: fc.constant(''), // empty participant_id
    answers: fc.array(testAnswerArb, { minLength: 567, maxLength: 567 }),
  }),
  fc.record({
    participant_id: fc.uuid(),
    answers: fc.constant([]), // empty answers
  }),
  fc.record({
    participant_id: fc.uuid(),
    answers: fc.array(testAnswerArb, { minLength: 1, maxLength: 566 }), // incomplete
  }),
);

describe('Serialization Properties', () => {
  // Feature: mmpi-2-system, Property 82: Test data validation
  // Validates: Requirements 19.1, 19.5
  describe('Property 82: Test data validation', () => {
    it('should reject invalid test data with descriptive error messages', () => {
      fc.assert(
        fc.property(invalidTestDataArb, (invalidData) => {
          const result = validateTestData(invalidData);
          
          // Invalid data should fail validation
          expect(result.valid).toBe(false);
          
          // Should have at least one error
          expect(result.errors.length).toBeGreaterThan(0);
          
          // Each error should have required fields
          result.errors.forEach(error => {
            expect(error.code).toBeDefined();
            expect(error.message).toBeDefined();
            expect(typeof error.message).toBe('string');
            expect(error.message.length).toBeGreaterThan(0);
          });
          
          // Error messages should be in Indonesian
          const formattedErrors = formatValidationErrors(result.errors);
          expect(formattedErrors.length).toBeGreaterThan(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should accept valid complete test data', () => {
      fc.assert(
        fc.property(completeTestDataArb, (validData) => {
          const result = validateTestData(validData);
          
          // Valid data should pass validation
          expect(result.valid).toBe(true);
          expect(result.errors.length).toBe(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should validate partial test data for auto-save', () => {
      fc.assert(
        fc.property(partialTestDataArb, (partialData) => {
          const result = validatePartialTestData(partialData);
          
          // Partial data with valid structure should pass
          if (partialData.participant_id && Array.isArray(partialData.answers)) {
            // Check if all answers have valid structure
            const allValid = partialData.answers.every(
              ans => 
                typeof ans.question_number === 'number' &&
                ans.question_number >= 1 &&
                ans.question_number <= 567 &&
                typeof ans.answer === 'boolean'
            );
            
            if (allValid) {
              expect(result.valid).toBe(true);
            }
          }
        }),
        { numRuns: 100 }
      );
    });

    it('should detect duplicate question numbers', () => {
      fc.assert(
        fc.property(fc.uuid(), fc.integer({ min: 1, max: 567 }), (participantId, duplicateQ) => {
          // Create data with duplicate question number
          const answers = Array.from({ length: 567 }, (_, i) => ({
            question_number: i === 0 ? duplicateQ : (i === 1 ? duplicateQ : i + 1),
            answer: true,
            answered_at: new Date().toISOString(),
          }));

          const testData = {
            participant_id: participantId,
            answers,
          };

          const result = validateTestData(testData);
          
          // Should detect duplicate
          expect(result.valid).toBe(false);
          const hasDuplicateError = result.errors.some(
            e => e.message.includes('duplikat')
          );
          expect(hasDuplicateError).toBe(true);
        }),
        { numRuns: 50 }
      );
    });

    it('should detect missing question numbers', () => {
      fc.assert(
        fc.property(fc.uuid(), fc.integer({ min: 1, max: 567 }), (participantId, missingQ) => {
          // Create data with missing question number
          const answers = Array.from({ length: 567 }, (_, i) => ({
            question_number: i + 1 === missingQ ? 568 : i + 1, // Replace one with invalid number
            answer: true,
            answered_at: new Date().toISOString(),
          }));

          const testData = {
            participant_id: participantId,
            answers,
          };

          const result = validateTestData(testData);
          
          // Should detect missing or out of range
          expect(result.valid).toBe(false);
        }),
        { numRuns: 50 }
      );
    });
  });

  // Feature: mmpi-2-system, Property 83: Test data round-trip
  // Validates: Requirements 19.2, 19.4, 19.7
  describe('Property 83: Test data round-trip', () => {
    it('should preserve test data through serialization round-trip', () => {
      fc.assert(
        fc.property(completeTestDataArb, (testData) => {
          // Serialize then deserialize
          const serialized = serializeTestData(testData);
          const deserialized = deserializeTestData(serialized);
          
          // Should be equivalent
          expect(deserialized.participant_id).toBe(testData.participant_id);
          expect(deserialized.patient_id).toBe(testData.patient_id);
          expect(deserialized.test_type).toBe(testData.test_type);
          expect(deserialized.answers.length).toBe(testData.answers.length);
          
          // Check all answers preserved
          deserialized.answers.forEach((ans, idx) => {
            expect(ans.question_number).toBe(testData.answers[idx].question_number);
            expect(ans.answer).toBe(testData.answers[idx].answer);
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should preserve answers through serialization round-trip', () => {
      fc.assert(
        fc.property(
          fc.array(testAnswerArb, { minLength: 1, maxLength: 567 }),
          (answers) => {
            // Serialize then deserialize
            const serialized = serializeAnswers(answers);
            const deserialized = deserializeAnswers(serialized);
            
            // Should be equivalent
            expect(deserialized.length).toBe(answers.length);
            deserialized.forEach((ans, idx) => {
              expect(ans.question_number).toBe(answers[idx].question_number);
              expect(ans.answer).toBe(answers[idx].answer);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should preserve test data through compression round-trip', () => {
      fc.assert(
        fc.property(completeTestDataArb, (testData) => {
          // Compress then decompress
          const compressed = compressTestData(testData);
          const decompressed = decompressTestData(compressed);
          
          // Should preserve essential data
          expect(decompressed.participant_id).toBe(testData.participant_id);
          expect(decompressed.answers.length).toBe(testData.answers.length);
          
          // Check all answers preserved
          decompressed.answers.forEach((ans, idx) => {
            expect(ans.question_number).toBe(testData.answers[idx].question_number);
            expect(ans.answer).toBe(testData.answers[idx].answer);
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should handle serialization of edge case values', () => {
      fc.assert(
        fc.property(
          fc.uuid(),
          fc.option(fc.uuid(), { nil: undefined }),
          (participantId, patientId) => {
            const testData: TestData = {
              participant_id: participantId,
              patient_id: patientId,
              answers: Array.from({ length: 567 }, (_, i) => ({
                question_number: i + 1,
                answer: i % 2 === 0, // Alternating pattern
                answered_at: new Date().toISOString(),
              })),
            };

            const serialized = serializeTestData(testData);
            const deserialized = deserializeTestData(serialized);
            
            expect(deserialized.participant_id).toBe(participantId);
            expect(deserialized.patient_id).toBe(patientId);
            expect(deserialized.answers.length).toBe(567);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Feature: mmpi-2-system, Property 84: Pretty printer produces valid output
  // Validates: Requirements 19.3
  describe('Property 84: Pretty printer produces valid output', () => {
    it('should produce valid JSON that can be parsed back', () => {
      fc.assert(
        fc.property(completeTestDataArb, (testData) => {
          // Pretty print
          const prettyJson = prettyPrintTestData(testData);
          
          // Should be valid JSON
          expect(() => JSON.parse(prettyJson)).not.toThrow();
          
          // Should parse back to equivalent object
          const parsed = JSON.parse(prettyJson);
          expect(parsed.participant_id).toBe(testData.participant_id);
          expect(parsed.answers.length).toBe(testData.answers.length);
          
          // Pretty printed should have indentation (newlines)
          expect(prettyJson.includes('\n')).toBe(true);
          expect(prettyJson.includes('  ')).toBe(true); // 2-space indent
        }),
        { numRuns: 100 }
      );
    });

    it('should produce formatted output with proper structure', () => {
      fc.assert(
        fc.property(completeTestDataArb, (testData) => {
          const prettyJson = prettyPrintTestData(testData);
          
          // Should contain key fields
          expect(prettyJson).toContain('participant_id');
          expect(prettyJson).toContain('answers');
          
          // Should be properly formatted (multiple lines)
          const lines = prettyJson.split('\n');
          expect(lines.length).toBeGreaterThan(10); // Should have many lines
          
          // Should be valid JSON
          const parsed = JSON.parse(prettyJson);
          expect(parsed).toBeDefined();
        }),
        { numRuns: 100 }
      );
    });

    it('should handle empty optional fields in pretty print', () => {
      fc.assert(
        fc.property(fc.uuid(), (participantId) => {
          const testData: TestData = {
            participant_id: participantId,
            answers: Array.from({ length: 567 }, (_, i) => ({
              question_number: i + 1,
              answer: true,
              answered_at: new Date().toISOString(),
            })),
          };

          const prettyJson = prettyPrintTestData(testData);
          const parsed = JSON.parse(prettyJson);
          
          expect(parsed.participant_id).toBe(participantId);
          expect(parsed.answers.length).toBe(567);
        }),
        { numRuns: 100 }
      );
    });
  });

  // Additional property: Serialization should be deterministic
  describe('Additional: Serialization determinism', () => {
    it('should produce same output for same input', () => {
      fc.assert(
        fc.property(completeTestDataArb, (testData) => {
          const serialized1 = serializeTestData(testData);
          const serialized2 = serializeTestData(testData);
          
          // Same input should produce same output
          expect(serialized1).toBe(serialized2);
        }),
        { numRuns: 100 }
      );
    });
  });

  // Additional property: Compression should reduce size
  describe('Additional: Compression effectiveness', () => {
    it('should produce smaller output than regular serialization', () => {
      fc.assert(
        fc.property(completeTestDataArb, (testData) => {
          const regular = serializeTestData(testData);
          const compressed = compressTestData(testData);
          
          // Compressed should be smaller (or at least not larger)
          expect(compressed.length).toBeLessThanOrEqual(regular.length);
        }),
        { numRuns: 50 }
      );
    });
  });
});
