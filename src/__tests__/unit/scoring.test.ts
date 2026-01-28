import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { supabase } from '../../lib/supabase';
import {
  calculateRawScores,
  calculateTScores,
  applyKCorrection,
  selectNormTable,
  CLINICAL_SCALES,
  VALIDITY_SCALES,
  type RawScores,
  type NormTable,
  type NormConversion
} from '../../services/scoring.service';
import type { TestAnswer } from '../../services/test.service';

/**
 * Unit tests untuk scoring edge cases
 * Feature: mmpi-2-system
 * Requirements: 7.1, 7.2, 7.3
 */

describe('Scoring Edge Cases', () => {
  let testBatchId: string;
  let testParticipantId: string;
  let testSessionId: string;
  let sampleNormTables: NormTable[] = [];

  beforeAll(async () => {
    // Create test batch
    const { data: batch } = await supabase
      .from('batches')
      .insert({
        name: 'Test Batch for Scoring Edge Cases',
        start_date: '2026-01-01',
        end_date: '2026-12-31',
        test_type: 'mmpi2',
        status: 'active'
      })
      .select()
      .single();

    testBatchId = batch!.id;

    // Create test participant
    const { data: participant } = await supabase
      .from('participants')
      .insert({
        batch_id: testBatchId,
        name: 'Test Participant Edge Cases',
        gender: 'male',
        age: 25,
        test_token: 'test-token-edge-' + Date.now()
      })
      .select()
      .single();

    testParticipantId = participant!.id;

    // Create test session
    const { data: session } = await supabase
      .from('test_sessions')
      .insert({
        participant_id: testParticipantId,
        test_type: 'mmpi2',
        answers: [],
        status: 'completed'
      })
      .select()
      .single();

    testSessionId = session!.id;

    // Create sample norm tables for testing
    const normTablePromises = [...CLINICAL_SCALES, ...VALIDITY_SCALES].map(async (scale) => {
      // Create simple linear norm table for testing
      const conversionData: NormConversion[] = [];
      for (let raw = 0; raw <= 100; raw++) {
        // Simple linear conversion: T = 50 + (raw - 50) * 0.5
        const t = 50 + (raw - 50) * 0.5;
        conversionData.push({ raw_score: raw, t_score: Math.max(20, Math.min(120, t)) });
      }

      const { data } = await supabase
        .from('norm_tables')
        .insert({
          name: `Test Norm Table Edge - ${scale}`,
          gender: 'all',
          age_min: 18,
          age_max: 100,
          population_type: 'general',
          scale_name: scale,
          conversion_data: conversionData,
          version: 1
        })
        .select()
        .single();

      return data as NormTable;
    });

    sampleNormTables = (await Promise.all(normTablePromises)).filter(Boolean) as NormTable[];
  });

  afterAll(async () => {
    // Cleanup
    if (testSessionId) {
      await supabase.from('test_sessions').delete().eq('id', testSessionId);
    }
    if (testParticipantId) {
      await supabase.from('participants').delete().eq('id', testParticipantId);
    }
    if (testBatchId) {
      await supabase.from('batches').delete().eq('id', testBatchId);
    }
    // Cleanup norm tables
    for (const normTable of sampleNormTables) {
      await supabase.from('norm_tables').delete().eq('id', normTable.id);
    }
  });

  describe('Edge Case: All True Answers', () => {
    it('should calculate scores correctly when all answers are true', async () => {
      // Create answers array with all true values
      const allTrueAnswers: TestAnswer[] = Array.from({ length: 567 }, (_, index) => ({
        question_number: index + 1,
        answer: true,
        answered_at: new Date().toISOString()
      }));

      // Calculate raw scores
      const { scores, error } = await calculateRawScores(testSessionId, allTrueAnswers);

      // Should not have errors
      expect(error).toBeUndefined();
      expect(scores).not.toBeNull();

      if (scores) {
        // All clinical scales should have valid scores
        CLINICAL_SCALES.forEach(scale => {
          expect(scores.clinical[scale]).toBeDefined();
          expect(typeof scores.clinical[scale]).toBe('number');
          expect(scores.clinical[scale]).toBeGreaterThanOrEqual(0);
        });

        // All validity scales should have valid scores
        VALIDITY_SCALES.forEach(scale => {
          expect(scores.validity[scale]).toBeDefined();
          expect(typeof scores.validity[scale]).toBe('number');
          expect(scores.validity[scale]).toBeGreaterThanOrEqual(0);
        });

        // Verify scores are stored in database
        const { data: rawScoreRecords } = await supabase
          .from('raw_scores')
          .select('*')
          .eq('test_session_id', testSessionId);

        expect(rawScoreRecords).not.toBeNull();
        expect(rawScoreRecords!.length).toBeGreaterThan(0);
      }
    });

    it('should apply K-correction correctly with all true answers', async () => {
      // Create raw scores with all true pattern
      const allTrueAnswers: TestAnswer[] = Array.from({ length: 567 }, (_, index) => ({
        question_number: index + 1,
        answer: true,
        answered_at: new Date().toISOString()
      }));

      const { scores: rawScores } = await calculateRawScores(testSessionId, allTrueAnswers);

      if (rawScores) {
        const correctedScores = applyKCorrection(rawScores);
        const kScore = rawScores.validity.K;

        // K-corrected scales should be higher than original
        expect(correctedScores.clinical.Hs).toBeGreaterThanOrEqual(rawScores.clinical.Hs);
        expect(correctedScores.clinical.Pd).toBeGreaterThanOrEqual(rawScores.clinical.Pd);
        expect(correctedScores.clinical.Pt).toBeGreaterThanOrEqual(rawScores.clinical.Pt);
        expect(correctedScores.clinical.Sc).toBeGreaterThanOrEqual(rawScores.clinical.Sc);
        expect(correctedScores.clinical.Ma).toBeGreaterThanOrEqual(rawScores.clinical.Ma);

        // Verify K-correction formula
        expect(correctedScores.clinical.Hs).toBe(Math.round(rawScores.clinical.Hs + kScore * 0.5));
        expect(correctedScores.clinical.Pd).toBe(Math.round(rawScores.clinical.Pd + kScore * 0.4));
        expect(correctedScores.clinical.Pt).toBe(Math.round(rawScores.clinical.Pt + kScore * 1.0));
        expect(correctedScores.clinical.Sc).toBe(Math.round(rawScores.clinical.Sc + kScore * 1.0));
        expect(correctedScores.clinical.Ma).toBe(Math.round(rawScores.clinical.Ma + kScore * 0.2));
      }
    });
  });

  describe('Edge Case: All False Answers', () => {
    it('should calculate scores correctly when all answers are false', async () => {
      // Create answers array with all false values
      const allFalseAnswers: TestAnswer[] = Array.from({ length: 567 }, (_, index) => ({
        question_number: index + 1,
        answer: false,
        answered_at: new Date().toISOString()
      }));

      // Calculate raw scores
      const { scores, error } = await calculateRawScores(testSessionId, allFalseAnswers);

      // Should not have errors
      expect(error).toBeUndefined();
      expect(scores).not.toBeNull();

      if (scores) {
        // All clinical scales should have valid scores
        CLINICAL_SCALES.forEach(scale => {
          expect(scores.clinical[scale]).toBeDefined();
          expect(typeof scores.clinical[scale]).toBe('number');
          expect(scores.clinical[scale]).toBeGreaterThanOrEqual(0);
        });

        // All validity scales should have valid scores
        VALIDITY_SCALES.forEach(scale => {
          expect(scores.validity[scale]).toBeDefined();
          expect(typeof scores.validity[scale]).toBe('number');
          expect(scores.validity[scale]).toBeGreaterThanOrEqual(0);
        });

        // Verify scores are stored in database
        const { data: rawScoreRecords } = await supabase
          .from('raw_scores')
          .select('*')
          .eq('test_session_id', testSessionId);

        expect(rawScoreRecords).not.toBeNull();
        expect(rawScoreRecords!.length).toBeGreaterThan(0);
      }
    });

    it('should apply K-correction correctly with all false answers', async () => {
      // Create raw scores with all false pattern
      const allFalseAnswers: TestAnswer[] = Array.from({ length: 567 }, (_, index) => ({
        question_number: index + 1,
        answer: false,
        answered_at: new Date().toISOString()
      }));

      const { scores: rawScores } = await calculateRawScores(testSessionId, allFalseAnswers);

      if (rawScores) {
        const correctedScores = applyKCorrection(rawScores);
        const kScore = rawScores.validity.K;

        // K-corrected scales should be adjusted based on K score
        expect(correctedScores.clinical.Hs).toBe(Math.round(rawScores.clinical.Hs + kScore * 0.5));
        expect(correctedScores.clinical.Pd).toBe(Math.round(rawScores.clinical.Pd + kScore * 0.4));
        expect(correctedScores.clinical.Pt).toBe(Math.round(rawScores.clinical.Pt + kScore * 1.0));
        expect(correctedScores.clinical.Sc).toBe(Math.round(rawScores.clinical.Sc + kScore * 1.0));
        expect(correctedScores.clinical.Ma).toBe(Math.round(rawScores.clinical.Ma + kScore * 0.2));

        // Non-K-corrected scales should remain unchanged
        expect(correctedScores.clinical.D).toBe(rawScores.clinical.D);
        expect(correctedScores.clinical.Hy).toBe(rawScores.clinical.Hy);
        expect(correctedScores.clinical.Mf).toBe(rawScores.clinical.Mf);
        expect(correctedScores.clinical.Pa).toBe(rawScores.clinical.Pa);
        expect(correctedScores.clinical.Si).toBe(rawScores.clinical.Si);
      }
    });
  });

  describe('Edge Case: Missing Norm Table', () => {
    it('should return error when norm table is not found for demographics', async () => {
      // Try to select norm table for demographics that don't exist
      const { normTable, error } = await selectNormTable(
        'female',
        150, // Age outside any norm table range
        'Hs'
      );

      // Should return error
      expect(normTable).toBeNull();
      expect(error).toBeDefined();
      expect(error).toContain('tidak ditemukan');
    });

    it('should fail T-score calculation when norm table is missing', async () => {
      // Create a participant with demographics that won't match any norm table
      const { data: tempParticipant } = await supabase
        .from('participants')
        .insert({
          batch_id: testBatchId,
          name: 'Temp Participant No Norm',
          gender: 'female',
          age: 150, // Age outside norm table range
          test_token: 'temp-token-no-norm-' + Date.now()
        })
        .select()
        .single();

      const { data: tempSession } = await supabase
        .from('test_sessions')
        .insert({
          participant_id: tempParticipant!.id,
          test_type: 'mmpi2',
          answers: [],
          status: 'completed'
        })
        .select()
        .single();

      const tempSessionId = tempSession!.id;

      try {
        // Create sample raw scores
        const rawScores: RawScores = {
          clinical: {
            Hs: 10, D: 15, Hy: 12, Pd: 18, Mf: 20,
            Pa: 14, Pt: 16, Sc: 13, Ma: 17, Si: 19
          },
          validity: {
            VRIN: 5, TRIN: 6, F: 8, Fb: 7, Fp: 4,
            L: 9, K: 10, S: 11
          }
        };

        // Try to calculate T-scores with missing norm table
        const { scores, error } = await calculateTScores(
          tempSessionId,
          rawScores,
          'female',
          150
        );

        // Should return error
        expect(scores).toBeNull();
        expect(error).toBeDefined();
        expect(error).toContain('tidak ditemukan');
      } finally {
        // Cleanup
        await supabase.from('test_sessions').delete().eq('id', tempSessionId);
        await supabase.from('participants').delete().eq('id', tempParticipant!.id);
      }
    });

    it('should handle missing norm table gracefully without crashing', async () => {
      // Test that the function doesn't throw exceptions
      const result = await selectNormTable('male', 200, 'D');

      // Should return structured error response
      expect(result).toHaveProperty('normTable');
      expect(result).toHaveProperty('error');
      expect(result.normTable).toBeNull();
      expect(typeof result.error).toBe('string');
    });
  });

  describe('Edge Case: Zero K-Score', () => {
    it('should handle K-correction when K score is zero', () => {
      const rawScores: RawScores = {
        clinical: {
          Hs: 10, D: 15, Hy: 12, Pd: 18, Mf: 20,
          Pa: 14, Pt: 16, Sc: 13, Ma: 17, Si: 19
        },
        validity: {
          VRIN: 5, TRIN: 6, F: 8, Fb: 7, Fp: 4,
          L: 9, K: 0, S: 11 // K score is zero
        }
      };

      const correctedScores = applyKCorrection(rawScores);

      // When K is zero, corrected scores should equal original scores
      expect(correctedScores.clinical.Hs).toBe(rawScores.clinical.Hs);
      expect(correctedScores.clinical.Pd).toBe(rawScores.clinical.Pd);
      expect(correctedScores.clinical.Pt).toBe(rawScores.clinical.Pt);
      expect(correctedScores.clinical.Sc).toBe(rawScores.clinical.Sc);
      expect(correctedScores.clinical.Ma).toBe(rawScores.clinical.Ma);
    });
  });

  describe('Edge Case: Extreme Raw Scores', () => {
    it('should handle maximum possible raw scores', () => {
      const rawScores: RawScores = {
        clinical: {
          Hs: 100, D: 100, Hy: 100, Pd: 100, Mf: 100,
          Pa: 100, Pt: 100, Sc: 100, Ma: 100, Si: 100
        },
        validity: {
          VRIN: 100, TRIN: 100, F: 100, Fb: 100, Fp: 100,
          L: 100, K: 100, S: 100
        }
      };

      const correctedScores = applyKCorrection(rawScores);

      // Should not crash and should produce valid numbers
      CLINICAL_SCALES.forEach(scale => {
        expect(typeof correctedScores.clinical[scale]).toBe('number');
        expect(correctedScores.clinical[scale]).toBeGreaterThanOrEqual(0);
      });
    });

    it('should handle minimum possible raw scores (all zeros)', () => {
      const rawScores: RawScores = {
        clinical: {
          Hs: 0, D: 0, Hy: 0, Pd: 0, Mf: 0,
          Pa: 0, Pt: 0, Sc: 0, Ma: 0, Si: 0
        },
        validity: {
          VRIN: 0, TRIN: 0, F: 0, Fb: 0, Fp: 0,
          L: 0, K: 0, S: 0
        }
      };

      const correctedScores = applyKCorrection(rawScores);

      // Should not crash and should produce valid numbers
      CLINICAL_SCALES.forEach(scale => {
        expect(typeof correctedScores.clinical[scale]).toBe('number');
        expect(correctedScores.clinical[scale]).toBe(0);
      });
    });
  });
});
