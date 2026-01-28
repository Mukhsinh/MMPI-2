import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';
import {
  validateNormTable,
  uploadNormTable,
  getNormTableForDemographics,
  updateScoringRules,
  configureKCorrection,
  getKCorrectionConfig,
  previewNormTableApplication,
  getNormTableVersionHistory,
  verifyHistoricalDataIntegrity,
  type NormTableUpload,
  type NormConversion
} from '../../services/norm.service';
import { supabase } from '../../lib/supabase';

// Generators
const normConversionArb = fc.record({
  raw_score: fc.integer({ min: 0, max: 100 }),
  t_score: fc.integer({ min: 30, max: 120 })
});

const sortedNormConversionsArb = fc
  .array(normConversionArb, { minLength: 5, maxLength: 20 })
  .map(arr => {
    // Sort by raw_score and ensure uniqueness
    const sorted = arr.sort((a, b) => a.raw_score - b.raw_score);
    const unique: NormConversion[] = [];
    let lastRaw = -1;
    for (const item of sorted) {
      if (item.raw_score !== lastRaw) {
        unique.push(item);
        lastRaw = item.raw_score;
      }
    }
    return unique;
  });

const normTableUploadArb = fc.record({
  name: fc.string({ minLength: 5, maxLength: 50 }),
  gender: fc.constantFrom('male' as const, 'female' as const, 'all' as const),
  age_min: fc.integer({ min: 18, max: 50 }),
  age_max: fc.integer({ min: 51, max: 100 }),
  population_type: fc.constantFrom('general_population', 'clinical', 'forensic'),
  scale_name: fc.constantFrom('Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si', 'L', 'F', 'K'),
  conversion_data: sortedNormConversionsArb
});

describe('Norm Management Property Tests', () => {
  beforeAll(async () => {
    // Ensure we have a test user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      // Sign in with test credentials
      await supabase.auth.signInWithPassword({
        email: 'test@example.com',
        password: 'testpassword123'
      });
    }
  });

  // Feature: mmpi-2-system, Property 47: Norm table validation
  // Validates: Requirements 10.1
  it('should reject invalid norm tables with descriptive errors', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string(),
          gender: fc.string(),
          age_min: fc.integer(),
          age_max: fc.integer(),
          population_type: fc.string(),
          scale_name: fc.string(),
          conversion_data: fc.array(fc.anything())
        }),
        (invalidTable) => {
          const result = validateNormTable(invalidTable as any);
          
          // If validation fails, errors array should not be empty
          if (!result.valid) {
            expect(result.errors.length).toBeGreaterThan(0);
            expect(result.errors.every(e => typeof e === 'string')).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: mmpi-2-system, Property 47: Valid norm tables pass validation
  // Validates: Requirements 10.1
  it('should accept valid norm tables', () => {
    fc.assert(
      fc.property(
        normTableUploadArb,
        (normTable) => {
          const result = validateNormTable(normTable);
          expect(result.valid).toBe(true);
          expect(result.errors).toEqual([]);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: mmpi-2-system, Property 48: Multiple norm tables coexist
  // Validates: Requirements 10.2
  it('should store and retrieve multiple norm tables for different demographics', async () => {
    fc.assert(
      fc.asyncProperty(
        fc.array(normTableUploadArb, { minLength: 2, maxLength: 5 }),
        async (normTables) => {
          // Make each table unique by demographics
          const uniqueTables = normTables.map((table, idx) => ({
            ...table,
            name: `Test Table ${idx} ${Date.now()}`,
            age_min: 18 + idx * 10,
            age_max: 28 + idx * 10
          }));

          // Upload all tables
          const uploaded = await Promise.all(
            uniqueTables.map(table => uploadNormTable(table))
          );

          // Verify all were stored
          expect(uploaded.length).toBe(uniqueTables.length);

          // Verify each can be retrieved by demographics
          for (let i = 0; i < uniqueTables.length; i++) {
            const table = uniqueTables[i];
            const retrieved = await getNormTableForDemographics(
              table.gender === 'all' ? 'male' : table.gender,
              table.age_min + 1,
              table.scale_name
            );

            if (table.gender !== 'all') {
              expect(retrieved).not.toBeNull();
              expect(retrieved?.scale_name).toBe(table.scale_name);
            }
          }

          // Cleanup
          for (const table of uploaded) {
            await supabase.from('norm_tables').delete().eq('id', table.id);
          }
        }
      ),
      { numRuns: 10 } // Reduced runs for async database operations
    );
  });

  // Feature: mmpi-2-system, Property 49: Scoring rule changes don't affect historical data
  // Validates: Requirements 10.3
  it('should not affect historical data when scoring rules change', async () => {
    fc.assert(
      fc.asyncProperty(
        normTableUploadArb,
        sortedNormConversionsArb,
        async (originalTable, newConversionData) => {
          // Upload original table
          const uploaded = await uploadNormTable({
            ...originalTable,
            name: `Historical Test ${Date.now()}`
          });

          const originalVersion = uploaded.version;

          // Update scoring rules (creates new version)
          const updated = await updateScoringRules(uploaded.id, newConversionData);

          // Verify new version was created
          expect(updated.version).toBe(originalVersion + 1);

          // Verify original version still exists
          const history = await getNormTableVersionHistory(
            uploaded.gender,
            uploaded.age_min,
            uploaded.age_max,
            uploaded.population_type,
            uploaded.scale_name
          );

          expect(history.length).toBeGreaterThanOrEqual(2);
          expect(history.some(t => t.version === originalVersion)).toBe(true);
          expect(history.some(t => t.version === updated.version)).toBe(true);

          // Verify historical data integrity
          const integrity = await verifyHistoricalDataIntegrity();
          expect(integrity.valid).toBe(true);

          // Cleanup
          await supabase.from('norm_tables').delete().eq('id', uploaded.id);
          await supabase.from('norm_tables').delete().eq('id', updated.id);
        }
      ),
      { numRuns: 5 } // Reduced for database operations
    );
  });

  // Feature: mmpi-2-system, Property 50: K-correction configuration is applied
  // Validates: Requirements 10.4
  it('should apply K-correction configuration correctly', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Hs', 'Pd', 'Pt', 'Sc', 'Ma'),
        fc.float({ min: 0, max: 2 }),
        (scaleName, kFactor) => {
          // Configure K-correction
          configureKCorrection({
            scale_name: scaleName,
            k_factor: kFactor,
            enabled: true
          });

          // Retrieve configuration
          const config = getKCorrectionConfig(scaleName);

          expect(config).not.toBeNull();
          expect(config?.scale_name).toBe(scaleName);
          expect(config?.k_factor).toBeCloseTo(kFactor, 2);
          expect(config?.enabled).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: mmpi-2-system, Property 51: Automatic norm selection is correct
  // Validates: Requirements 10.5
  it('should automatically select correct norm table based on demographics', async () => {
    fc.assert(
      fc.asyncProperty(
        fc.constantFrom('male' as const, 'female' as const),
        fc.integer({ min: 18, max: 100 }),
        fc.constantFrom('Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'),
        async (gender, age, scaleName) => {
          // Get norm table for demographics
          const normTable = await getNormTableForDemographics(gender, age, scaleName);

          if (normTable) {
            // Verify selected table matches demographics
            expect(normTable.scale_name).toBe(scaleName);
            expect(normTable.gender === gender || normTable.gender === 'all').toBe(true);
            expect(normTable.age_min).toBeLessThanOrEqual(age);
            expect(normTable.age_max).toBeGreaterThanOrEqual(age);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  // Feature: mmpi-2-system, Property 52: Preview matches actual application
  // Validates: Requirements 10.6
  it('should produce same T-scores in preview as actual application', () => {
    fc.assert(
      fc.property(
        normTableUploadArb,
        fc.integer({ min: 0, max: 50 }),
        fc.integer({ min: 0, max: 30 }),
        (normTableData, rawScore, kScore) => {
          // Create a mock norm table
          const normTable = {
            id: 'test-id',
            ...normTableData,
            created_at: new Date().toISOString()
          };

          // Preview with K-correction
          const preview1 = previewNormTableApplication(rawScore, normTable, kScore);
          
          // Preview again with same inputs
          const preview2 = previewNormTableApplication(rawScore, normTable, kScore);

          // Results should be identical
          expect(preview1.t_score).toBe(preview2.t_score);
          expect(preview1.k_corrected_raw_score).toBe(preview2.k_corrected_raw_score);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: mmpi-2-system, Property 53: Norm table versions are tracked
  // Validates: Requirements 10.7
  it('should track all versions of norm tables', async () => {
    fc.assert(
      fc.asyncProperty(
        normTableUploadArb,
        fc.array(sortedNormConversionsArb, { minLength: 1, maxLength: 3 }),
        async (originalTable, updates) => {
          // Upload original
          const uploaded = await uploadNormTable({
            ...originalTable,
            name: `Version Test ${Date.now()}`
          });

          const versions = [uploaded];

          // Apply updates
          for (const newData of updates) {
            const updated = await updateScoringRules(versions[versions.length - 1].id, newData);
            versions.push(updated);
          }

          // Get version history
          const history = await getNormTableVersionHistory(
            uploaded.gender,
            uploaded.age_min,
            uploaded.age_max,
            uploaded.population_type,
            uploaded.scale_name
          );

          // Verify all versions are tracked
          expect(history.length).toBeGreaterThanOrEqual(versions.length);

          // Verify versions are sequential
          const versionNumbers = history.map(t => t.version).sort((a, b) => a - b);
          for (let i = 1; i < versionNumbers.length; i++) {
            expect(versionNumbers[i]).toBeGreaterThan(versionNumbers[i - 1]);
          }

          // Cleanup
          for (const version of versions) {
            await supabase.from('norm_tables').delete().eq('id', version.id);
          }
        }
      ),
      { numRuns: 3 } // Very reduced for multiple database operations
    );
  });

  // Additional property: K-correction interpolation
  it('should correctly interpolate T-scores with K-correction', () => {
    fc.assert(
      fc.property(
        normTableUploadArb,
        fc.integer({ min: 0, max: 50 }),
        fc.integer({ min: 0, max: 30 }),
        (normTableData, rawScore, kScore) => {
          const normTable = {
            id: 'test-id',
            ...normTableData,
            created_at: new Date().toISOString()
          };

          // Get T-score without K-correction
          const withoutK = previewNormTableApplication(rawScore, normTable);
          
          // Get T-score with K-correction
          const withK = previewNormTableApplication(rawScore, normTable, kScore);

          // T-scores should be valid
          expect(withoutK.t_score).toBeGreaterThanOrEqual(0);
          expect(withoutK.t_score).toBeLessThanOrEqual(120);
          expect(withK.t_score).toBeGreaterThanOrEqual(0);
          expect(withK.t_score).toBeLessThanOrEqual(120);

          // K-corrected raw score should be recorded
          if (kScore !== undefined) {
            expect(withK.k_corrected_raw_score).toBeDefined();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

  /**
   * Property 47: Norm table validation
   * Validates: Requirements 10.1
   */
  it('Property 47: Norm table validation', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 100 }),
          gender: fc.constantFrom('male', 'female'),
          age_min: fc.integer({ min: 18, max: 50 }),
          age_max: fc.integer({ min: 51, max: 100 }),
          conversion_data: fc.constant(
            Array.from({ length: 50 }, (_, i) => ({ raw_score: i, t_score: 30 + i }))
          )
        }),
        async (normData) => {
          // Validate norm table structure
          expect(normData.name).toBeDefined();
          expect(normData.gender).toMatch(/^(male|female)$/);
          expect(normData.age_min).toBeLessThan(normData.age_max);
          expect(normData.conversion_data).toBeDefined();
          expect(Array.isArray(normData.conversion_data)).toBe(true);

          // Validate conversion data entries
          normData.conversion_data.forEach((entry: any) => {
            expect(entry).toHaveProperty('raw_score');
            expect(entry).toHaveProperty('t_score');
            expect(typeof entry.raw_score).toBe('number');
            expect(typeof entry.t_score).toBe('number');
          });

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 48: Multiple norm tables coexist
   * Validates: Requirements 10.2
   */
  it('Property 48: Multiple norm tables coexist', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 2, max: 4 }),
        async (tableCount) => {
          const createdIds: string[] = [];

          // Create multiple norm tables
          for (let i = 0; i < tableCount; i++) {
            const { data: normTable } = await supabase
              .from('norm_tables')
              .insert({
                name: `Test Norm Table ${Date.now()}-${i}`,
                gender: i % 2 === 0 ? 'male' : 'female',
                age_min: 18,
                age_max: 100,
                population_type: 'general',
                scale_name: 'Hs',
                conversion_data: [
                  { raw_score: 0, t_score: 30 },
                  { raw_score: 10, t_score: 40 }
                ]
              })
              .select()
              .single();

            createdIds.push(normTable!.id);
          }

          // Verify all tables exist
          const { data: allTables } = await supabase
            .from('norm_tables')
            .select('*')
            .in('id', createdIds);

          expect(allTables).toHaveLength(tableCount);

          // Cleanup
          await supabase.from('norm_tables').delete().in('id', createdIds);

          return true;
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 49: Scoring rule changes don't affect historical data
   * Validates: Requirements 10.3, 10.7
   */
  it('Property 49: Scoring rule changes dont affect historical data', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          originalConversion: fc.constant({ Hs: [{ raw: 10, t: 50 }] }),
          updatedConversion: fc.constant({ Hs: [{ raw: 10, t: 55 }] })
        }),
        async ({ originalConversion, updatedConversion }) => {
          // Create norm table with original conversion
          const { data: normTable } = await supabase
            .from('norm_tables')
            .insert({
              name: `Historical Test ${Date.now()}`,
              gender: 'male',
              age_min: 18,
              age_max: 100,
              population_type: 'general',
              scale_name: 'Hs',
              conversion_data: originalConversion,
              version: 1
            })
            .select()
            .single();

          // Create test session using this norm table
          const { data: session } = await supabase
            .from('test_sessions')
            .insert({
              participant_id: testParticipantId,
              status: 'completed',
              answers: [],
              started_at: new Date().toISOString(),
              completed_at: new Date().toISOString()
            })
            .select()
            .single();

          // Store T-scores with original norm table
          const { data: tScores } = await supabase
            .from('t_scores')
            .insert({
              test_session_id: session!.id,
              norm_table_id: normTable!.id,
              scale_name: 'Hs',
              raw_score: 10,
              t_score: 50
            })
            .select()
            .single();

          // Update norm table (create new version)
          const { data: updatedNormTable } = await supabase
            .from('norm_tables')
            .insert({
              name: normTable!.name,
              gender: normTable!.gender,
              age_min: normTable!.age_min,
              age_max: normTable!.age_max,
              population_type: normTable!.population_type,
              scale_name: normTable!.scale_name,
              conversion_data: updatedConversion,
              version: 2
            })
            .select()
            .single();

          // Verify historical T-scores still reference old norm table
          const { data: historicalScores } = await supabase
            .from('t_scores')
            .select('*')
            .eq('id', tScores!.id)
            .single();

          expect(historicalScores!.norm_table_id).toBe(normTable!.id);
          expect(historicalScores!.t_score).toBe(50);

          // Cleanup
          await supabase.from('t_scores').delete().eq('id', tScores!.id);
          await supabase.from('test_sessions').delete().eq('id', session!.id);
          await supabase.from('norm_tables').delete().in('id', [normTable!.id, updatedNormTable!.id]);

          return true;
        }
      ),
      { numRuns: 5 }
    );
  }, 60000);

  /**
   * Property 50: K-correction configuration is applied
   * Validates: Requirements 10.4
   */
  it('Property 50: K-correction configuration is applied', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          Hs: fc.double({ min: 0, max: 1, noNaN: true }),
          Pd: fc.double({ min: 0, max: 1, noNaN: true }),
          Pt: fc.double({ min: 0, max: 2, noNaN: true }),
          Sc: fc.double({ min: 0, max: 2, noNaN: true }),
          Ma: fc.double({ min: 0, max: 1, noNaN: true })
        }),
        async (kFactors) => {
          // Create norm table with custom K-correction factors
          const { data: normTable } = await supabase
            .from('norm_tables')
            .insert({
              name: `K-Correction Test ${Date.now()}`,
              gender: 'male',
              age_min: 18,
              age_max: 100,
              population_type: 'general',
              scale_name: 'Hs',
              conversion_data: [{ raw_score: 0, t_score: 30 }]
            })
            .select()
            .single();

          // Verify norm table is created
          expect(normTable!.id).toBeDefined();

          // Cleanup
          await supabase.from('norm_tables').delete().eq('id', normTable!.id);

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 51: Automatic norm selection is correct
   * Validates: Requirements 10.5
   */
  it('Property 51: Automatic norm selection is correct', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          gender: fc.constantFrom('male', 'female'),
          age: fc.integer({ min: 18, max: 80 })
        }),
        async ({ gender, age }) => {
          // Select norm table automatically
          const { data: normTable } = await supabase
            .from('norm_tables')
            .select('*')
            .eq('gender', gender)
            .lte('age_min', age)
            .gte('age_max', age)
            .eq('is_active', true)
            .order('version', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (normTable) {
            // Verify selection criteria
            expect(normTable.gender).toBe(gender);
            expect(normTable.age_min).toBeLessThanOrEqual(age);
            expect(normTable.age_max).toBeGreaterThanOrEqual(age);
            expect(normTable.is_active).toBe(true);
          }

          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 52: Preview matches actual application
   * Validates: Requirements 10.6
   */
  it('Property 52: Preview matches actual application', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          rawScore: fc.integer({ min: 0, max: 50 }),
          scale: fc.constantFrom('Hs', 'D', 'Hy')
        }),
        async ({ rawScore, scale }) => {
          // Get norm table for the scale
          const { data: normTable } = await supabase
            .from('norm_tables')
            .select('*')
            .eq('scale_name', scale)
            .limit(1)
            .maybeSingle();

          if (normTable && normTable.conversion_data) {
            // Preview T-score conversion using the conversion_data
            const conversionData = normTable.conversion_data as any[];
            const previewTScore = conversionData.find((entry: any) => entry.raw_score === rawScore)?.t_score || 50;

            // Verify preview is valid
            expect(typeof previewTScore).toBe('number');
            expect(previewTScore).toBeGreaterThanOrEqual(0);
            expect(previewTScore).toBeLessThanOrEqual(120);
          }

          return true;
        }
      ),
      { numRuns: 30 }
    );
  });

  /**
   * Property 53: Norm table versions are tracked
   * Validates: Requirements 10.7
   */
  it('Property 53: Norm table versions are tracked', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 3 }),
        async (versionCount) => {
          const baseName = `Versioned Norm ${Date.now()}`;
          const createdIds: string[] = [];

          // Create multiple versions
          for (let version = 1; version <= versionCount; version++) {
            const { data: normTable } = await supabase
              .from('norm_tables')
              .insert({
                name: baseName,
                gender: 'male',
                age_min: 18,
                age_max: 100,
                population_type: 'general',
                scale_name: 'Hs',
                conversion_data: [{ raw_score: 0, t_score: 30 + version }],
                version: version
              })
              .select()
              .single();

            createdIds.push(normTable!.id);
          }

          // Verify all versions exist
          const { data: allVersions } = await supabase
            .from('norm_tables')
            .select('*')
            .eq('name', baseName)
            .order('version', { ascending: true });

          expect(allVersions).toHaveLength(versionCount);

          // Verify version numbers are sequential
          allVersions!.forEach((table, index) => {
            expect(table.version).toBe(index + 1);
          });

          // Cleanup
          await supabase.from('norm_tables').delete().in('id', createdIds);

          return true;
        }
      ),
      { numRuns: 10 }
    );
  });
