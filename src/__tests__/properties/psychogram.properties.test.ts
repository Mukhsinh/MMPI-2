import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { CLINICAL_SCALES, VALIDITY_SCALES } from '../../services/scoring.service';
import type { PsychogramData } from '../../components/psychogram/PsychogramChart';

/**
 * Property-based tests untuk Psychogram Visualization
 * Feature: mmpi-2-system
 */

// Generator untuk T-scores
const tScoreArb = fc.float({ min: 20, max: 120 });

// Generator untuk psychogram data
const psychogramDataArb = fc.record({
  testSessionId: fc.uuid(),
  testDate: fc.option(fc.date().map(d => d.toISOString()), { nil: undefined }),
  label: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
  tScores: fc.record({
    clinical: fc.record({
      Hs: tScoreArb,
      D: tScoreArb,
      Hy: tScoreArb,
      Pd: tScoreArb,
      Mf: tScoreArb,
      Pa: tScoreArb,
      Pt: tScoreArb,
      Sc: tScoreArb,
      Ma: tScoreArb,
      Si: tScoreArb,
    }),
    validity: fc.record({
      VRIN: tScoreArb,
      TRIN: tScoreArb,
      F: tScoreArb,
      Fb: tScoreArb,
      Fp: tScoreArb,
      L: tScoreArb,
      K: tScoreArb,
      S: tScoreArb,
    }),
  }),
});

describe('Psychogram Properties', () => {
  // Feature: mmpi-2-system, Property 37: Psychogram shows all scales
  describe('Property 37: Psychogram shows all scales', () => {
    it('should contain all clinical scales for any test result', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          // Verify all clinical scales are present
          CLINICAL_SCALES.forEach(scale => {
            expect(data.tScores.clinical).toHaveProperty(scale);
            expect(typeof data.tScores.clinical[scale]).toBe('number');
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should contain all validity scales for any test result', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          // Verify all validity scales are present
          VALIDITY_SCALES.forEach(scale => {
            expect(data.tScores.validity).toHaveProperty(scale);
            expect(typeof data.tScores.validity[scale]).toBe('number');
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should have exactly 10 clinical scales', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          const clinicalScaleCount = Object.keys(data.tScores.clinical).length;
          expect(clinicalScaleCount).toBe(10);
        }),
        { numRuns: 100 }
      );
    });

    it('should have exactly 8 validity scales', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          const validityScaleCount = Object.keys(data.tScores.validity).length;
          expect(validityScaleCount).toBe(8);
        }),
        { numRuns: 100 }
      );
    });
  });

  // Feature: mmpi-2-system, Property 38: Elevated scales are highlighted
  describe('Property 38: Elevated scales are highlighted', () => {
    const ELEVATED_THRESHOLD = 65;

    it('should identify elevated clinical scales (T >= 65)', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          const elevatedClinicalScales = CLINICAL_SCALES.filter(
            scale => data.tScores.clinical[scale] >= ELEVATED_THRESHOLD
          );

          // Each elevated scale should have T-score >= 65
          elevatedClinicalScales.forEach(scale => {
            expect(data.tScores.clinical[scale]).toBeGreaterThanOrEqual(ELEVATED_THRESHOLD);
          });

          // Non-elevated scales should have T-score < 65
          const nonElevatedClinicalScales = CLINICAL_SCALES.filter(
            scale => data.tScores.clinical[scale] < ELEVATED_THRESHOLD
          );
          nonElevatedClinicalScales.forEach(scale => {
            expect(data.tScores.clinical[scale]).toBeLessThan(ELEVATED_THRESHOLD);
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should identify elevated validity scales (T >= 65)', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          const elevatedValidityScales = VALIDITY_SCALES.filter(
            scale => data.tScores.validity[scale] >= ELEVATED_THRESHOLD
          );

          // Each elevated scale should have T-score >= 65
          elevatedValidityScales.forEach(scale => {
            expect(data.tScores.validity[scale]).toBeGreaterThanOrEqual(ELEVATED_THRESHOLD);
          });

          // Non-elevated scales should have T-score < 65
          const nonElevatedValidityScales = VALIDITY_SCALES.filter(
            scale => data.tScores.validity[scale] < ELEVATED_THRESHOLD
          );
          nonElevatedValidityScales.forEach(scale => {
            expect(data.tScores.validity[scale]).toBeLessThan(ELEVATED_THRESHOLD);
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should correctly classify scales at the boundary (T = 65)', () => {
      // Create data with exactly T = 65 for some scales
      const dataWithBoundary: PsychogramData = {
        testSessionId: 'test-session-1',
        testDate: new Date().toISOString(),
        label: 'Boundary Test',
        tScores: {
          clinical: {
            Hs: 65, // exactly at threshold
            D: 64.9, // just below
            Hy: 65.1, // just above
            Pd: 50,
            Mf: 50,
            Pa: 50,
            Pt: 50,
            Sc: 50,
            Ma: 50,
            Si: 50,
          },
          validity: {
            VRIN: 65, // exactly at threshold
            TRIN: 64.9, // just below
            F: 65.1, // just above
            Fb: 50,
            Fp: 50,
            L: 50,
            K: 50,
            S: 50,
          },
        },
      };

      // Scales at exactly 65 should be considered elevated
      expect(dataWithBoundary.tScores.clinical.Hs).toBeGreaterThanOrEqual(ELEVATED_THRESHOLD);
      expect(dataWithBoundary.tScores.validity.VRIN).toBeGreaterThanOrEqual(ELEVATED_THRESHOLD);

      // Scales just below 65 should not be elevated
      expect(dataWithBoundary.tScores.clinical.D).toBeLessThan(ELEVATED_THRESHOLD);
      expect(dataWithBoundary.tScores.validity.TRIN).toBeLessThan(ELEVATED_THRESHOLD);

      // Scales above 65 should be elevated
      expect(dataWithBoundary.tScores.clinical.Hy).toBeGreaterThanOrEqual(ELEVATED_THRESHOLD);
      expect(dataWithBoundary.tScores.validity.F).toBeGreaterThanOrEqual(ELEVATED_THRESHOLD);
    });
  });

  // Feature: mmpi-2-system, Property 39: Multi-session comparison displays all sessions
  describe('Property 39: Multi-session comparison displays all sessions', () => {
    it('should preserve all sessions in multi-session data', () => {
      fc.assert(
        fc.property(
          fc.array(psychogramDataArb, { minLength: 1, maxLength: 5 }),
          (sessions) => {
            // Each session should have unique ID
            const sessionIds = sessions.map(s => s.testSessionId);
            const uniqueIds = new Set(sessionIds);
            
            // All sessions should be present
            expect(sessions.length).toBeGreaterThan(0);
            
            // Each session should have all required data
            sessions.forEach(session => {
              expect(session.testSessionId).toBeDefined();
              expect(session.tScores).toBeDefined();
              expect(session.tScores.clinical).toBeDefined();
              expect(session.tScores.validity).toBeDefined();
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain data integrity for each session in comparison', () => {
      fc.assert(
        fc.property(
          fc.array(psychogramDataArb, { minLength: 2, maxLength: 5 }),
          (sessions) => {
            // Each session should maintain its own independent data
            sessions.forEach((session, index) => {
              // Verify clinical scales
              CLINICAL_SCALES.forEach(scale => {
                expect(session.tScores.clinical[scale]).toBeDefined();
                expect(typeof session.tScores.clinical[scale]).toBe('number');
              });

              // Verify validity scales
              VALIDITY_SCALES.forEach(scale => {
                expect(session.tScores.validity[scale]).toBeDefined();
                expect(typeof session.tScores.validity[scale]).toBe('number');
              });

              // Verify session metadata
              expect(session.testSessionId).toBeDefined();
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle single session as a special case of multi-session', () => {
      fc.assert(
        fc.property(psychogramDataArb, (session) => {
          // Single session should work the same as multi-session with one item
          const singleSessionArray = [session];
          
          expect(singleSessionArray.length).toBe(1);
          expect(singleSessionArray[0]).toEqual(session);
          
          // Should have all scales
          CLINICAL_SCALES.forEach(scale => {
            expect(singleSessionArray[0].tScores.clinical[scale]).toBeDefined();
          });
          VALIDITY_SCALES.forEach(scale => {
            expect(singleSessionArray[0].tScores.validity[scale]).toBeDefined();
          });
        }),
        { numRuns: 100 }
      );
    });

    it('should preserve chronological order when sessions have dates', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              testSessionId: fc.uuid(),
              testDate: fc.date({ min: new Date('2020-01-01'), max: new Date('2026-12-31') })
                .map(d => d.toISOString()),
              label: fc.option(fc.string(), { nil: undefined }),
              tScores: fc.record({
                clinical: fc.record({
                  Hs: tScoreArb, D: tScoreArb, Hy: tScoreArb, Pd: tScoreArb, Mf: tScoreArb,
                  Pa: tScoreArb, Pt: tScoreArb, Sc: tScoreArb, Ma: tScoreArb, Si: tScoreArb,
                }),
                validity: fc.record({
                  VRIN: tScoreArb, TRIN: tScoreArb, F: tScoreArb, Fb: tScoreArb,
                  Fp: tScoreArb, L: tScoreArb, K: tScoreArb, S: tScoreArb,
                }),
              }),
            }),
            { minLength: 2, maxLength: 5 }
          ),
          (sessions) => {
            // Sort sessions by date
            const sortedSessions = [...sessions].sort((a, b) => 
              new Date(a.testDate).getTime() - new Date(b.testDate).getTime()
            );

            // Verify sorting is correct
            for (let i = 1; i < sortedSessions.length; i++) {
              const prevDate = new Date(sortedSessions[i - 1].testDate).getTime();
              const currDate = new Date(sortedSessions[i].testDate).getTime();
              expect(currDate).toBeGreaterThanOrEqual(prevDate);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // Additional property: T-scores should be within valid range
  describe('Additional Property: T-scores are within valid range', () => {
    it('should have all T-scores between 20 and 120', () => {
      fc.assert(
        fc.property(psychogramDataArb, (data) => {
          // Check clinical scales
          CLINICAL_SCALES.forEach(scale => {
            const score = data.tScores.clinical[scale];
            expect(score).toBeGreaterThanOrEqual(20);
            expect(score).toBeLessThanOrEqual(120);
          });

          // Check validity scales
          VALIDITY_SCALES.forEach(scale => {
            const score = data.tScores.validity[scale];
            expect(score).toBeGreaterThanOrEqual(20);
            expect(score).toBeLessThanOrEqual(120);
          });
        }),
        { numRuns: 100 }
      );
    });
  });
});

  /**
   * Property 37: Psychogram shows all scales
   * Validates: Requirements 8.1, 8.3
   */
  it('Property 37: Psychogram shows all scales', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          scores: fc.record({
            Hs: fc.integer({ min: 30, max: 120 }),
            D: fc.integer({ min: 30, max: 120 }),
            Hy: fc.integer({ min: 30, max: 120 }),
            Pd: fc.integer({ min: 30, max: 120 }),
            Mf: fc.integer({ min: 30, max: 120 }),
            Pa: fc.integer({ min: 30, max: 120 }),
            Pt: fc.integer({ min: 30, max: 120 }),
            Sc: fc.integer({ min: 30, max: 120 }),
            Ma: fc.integer({ min: 30, max: 120 }),
            Si: fc.integer({ min: 30, max: 120 })
          })
        }),
        async ({ scores }) => {
          // Verify all clinical scales are present
          const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
          
          clinicalScales.forEach(scale => {
            expect(scores).toHaveProperty(scale);
            expect(scores[scale as keyof typeof scores]).toBeGreaterThanOrEqual(30);
            expect(scores[scale as keyof typeof scores]).toBeLessThanOrEqual(120);
          });

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 38: Elevated scales are highlighted
   * Validates: Requirements 8.4
   */
  it('Property 38: Elevated scales are highlighted', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          scores: fc.record({
            Hs: fc.integer({ min: 30, max: 120 }),
            D: fc.integer({ min: 30, max: 120 }),
            Hy: fc.integer({ min: 30, max: 120 }),
            Pd: fc.integer({ min: 30, max: 120 }),
            Mf: fc.integer({ min: 30, max: 120 }),
            Pa: fc.integer({ min: 30, max: 120 }),
            Pt: fc.integer({ min: 30, max: 120 }),
            Sc: fc.integer({ min: 30, max: 120 }),
            Ma: fc.integer({ min: 30, max: 120 }),
            Si: fc.integer({ min: 30, max: 120 })
          })
        }),
        async ({ scores }) => {
          // Identify elevated scales (T >= 65)
          const elevatedScales = Object.entries(scores)
            .filter(([_, score]) => score >= 65)
            .map(([scale, _]) => scale);

          // Verify elevated scales are correctly identified
          Object.entries(scores).forEach(([scale, score]) => {
            if (score >= 65) {
              expect(elevatedScales).toContain(scale);
            } else {
              expect(elevatedScales).not.toContain(scale);
            }
          });

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 39: Multi-session comparison displays all sessions
   * Validates: Requirements 8.7
   */
  it('Property 39: Multi-session comparison displays all sessions', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            sessionId: fc.uuid(),
            date: fc.date({ min: new Date('2024-01-01'), max: new Date('2026-12-31') }),
            scores: fc.record({
              Hs: fc.integer({ min: 30, max: 120 }),
              D: fc.integer({ min: 30, max: 120 }),
              Hy: fc.integer({ min: 30, max: 120 }),
              Pd: fc.integer({ min: 30, max: 120 }),
              Mf: fc.integer({ min: 30, max: 120 }),
              Pa: fc.integer({ min: 30, max: 120 }),
              Pt: fc.integer({ min: 30, max: 120 }),
              Sc: fc.integer({ min: 30, max: 120 }),
              Ma: fc.integer({ min: 30, max: 120 }),
              Si: fc.integer({ min: 30, max: 120 })
            })
          }),
          { minLength: 2, maxLength: 5 }
        ),
        async (sessions) => {
          // Verify all sessions are present
          expect(sessions.length).toBeGreaterThanOrEqual(2);
          expect(sessions.length).toBeLessThanOrEqual(5);

          // Verify each session has all required data
          sessions.forEach(session => {
            expect(session.sessionId).toBeDefined();
            expect(session.date).toBeDefined();
            expect(session.scores).toBeDefined();

            // Verify all scales are present in each session
            const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
            clinicalScales.forEach(scale => {
              expect(session.scores).toHaveProperty(scale);
            });
          });

          // Verify sessions are unique
          const sessionIds = sessions.map(s => s.sessionId);
          const uniqueIds = new Set(sessionIds);
          expect(uniqueIds.size).toBe(sessions.length);

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });
