import { supabase } from '../lib/supabase';
import type { TestAnswer } from '../types/database.types';

export interface Question {
  number: number;
  text: string;
  keyed_direction: boolean;
  scales: string[];
}

// MMPI-2 Scale definitions
export const CLINICAL_SCALES = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'] as const;
export const VALIDITY_SCALES = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'] as const;
export const ALL_SCALES = [...CLINICAL_SCALES, ...VALIDITY_SCALES] as const;

export type ClinicalScale = typeof CLINICAL_SCALES[number];
export type ValidityScale = typeof VALIDITY_SCALES[number];
export type ScaleName = typeof ALL_SCALES[number];

export interface RawScores {
  clinical: Record<ClinicalScale, number>;
  validity: Record<ValidityScale, number>;
}

export interface RawScoreRecord {
  id: string;
  test_session_id: string;
  scale_name: string;
  raw_score: number;
  calculated_at: string;
}

/**
 * Calculate raw scores for all clinical and validity scales
 * Based on MMPI-2 scoring algorithm
 * 
 * @param testSessionId - The test session ID
 * @param answers - Array of test answers (567 questions)
 * @returns Raw scores for all scales
 */
export async function calculateRawScores(
  testSessionId: string,
  answers: TestAnswer[]
): Promise<{ scores: RawScores | null; error?: string }> {
  try {
    // Validate input
    if (answers.length !== 567) {
      return {
        scores: null,
        error: `Expected 567 answers but got ${answers.length}`
      };
    }

    // Get all questions with their scale assignments
    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .order('number', { ascending: true });

    if (questionsError || !questions) {
      return {
        scores: null,
        error: 'Gagal memuat data pertanyaan'
      };
    }

    // Create a map of question number to question data
    const questionMap = new Map<number, Question>();
    questions.forEach(q => questionMap.set(q.number, q));

    // Create a map of question number to answer
    const answerMap = new Map<number, boolean>();
    answers.forEach(a => answerMap.set(a.question_number, a.answer));

    // Initialize scale scores
    const scaleScores = new Map<ScaleName, number>();
    ALL_SCALES.forEach(scale => scaleScores.set(scale, 0));

    // Calculate raw scores for each question
    for (let questionNum = 1; questionNum <= 567; questionNum++) {
      const question = questionMap.get(questionNum);
      const answer = answerMap.get(questionNum);

      if (!question || answer === undefined) {
        continue; // Skip if question or answer is missing
      }

      // Determine if this answer contributes to the scale
      // If keyed_direction is true, answering "Benar" (true) contributes
      // If keyed_direction is false, answering "Salah" (false) contributes
      const contributes = (question.keyed_direction && answer) || 
                         (!question.keyed_direction && !answer);

      if (contributes) {
        // Add to all scales this question belongs to
        question.scales.forEach(scaleName => {
          const currentScore = scaleScores.get(scaleName as ScaleName) || 0;
          scaleScores.set(scaleName as ScaleName, currentScore + 1);
        });
      }
    }

    // Organize scores into clinical and validity categories
    const rawScores: RawScores = {
      clinical: {} as Record<ClinicalScale, number>,
      validity: {} as Record<ValidityScale, number>
    };

    CLINICAL_SCALES.forEach(scale => {
      rawScores.clinical[scale] = scaleScores.get(scale) || 0;
    });

    VALIDITY_SCALES.forEach(scale => {
      rawScores.validity[scale] = scaleScores.get(scale) || 0;
    });

    // Store raw scores in database
    const { error: storeError } = await storeRawScores(testSessionId, rawScores);
    
    if (storeError) {
      return {
        scores: rawScores,
        error: `Skor berhasil dihitung tetapi gagal disimpan: ${storeError}`
      };
    }

    return { scores: rawScores };
  } catch (error) {
    console.error('Error in calculateRawScores:', error);
    return {
      scores: null,
      error: 'Terjadi kesalahan saat menghitung skor'
    };
  }
}

/**
 * Store raw scores in the database
 * Uses upsert to handle re-calculation scenarios
 */
async function storeRawScores(
  testSessionId: string,
  scores: RawScores
): Promise<{ error?: string }> {
  try {
    const records: Array<{
      test_session_id: string;
      scale_name: string;
      raw_score: number;
    }> = [];

    // Add clinical scale scores
    CLINICAL_SCALES.forEach(scale => {
      records.push({
        test_session_id: testSessionId,
        scale_name: scale,
        raw_score: scores.clinical[scale]
      });
    });

    // Add validity scale scores
    VALIDITY_SCALES.forEach(scale => {
      records.push({
        test_session_id: testSessionId,
        scale_name: scale,
        raw_score: scores.validity[scale]
      });
    });

    // Upsert all records (insert or update if exists)
    const { error } = await supabase
      .from('raw_scores')
      .upsert(records, {
        onConflict: 'test_session_id,scale_name'
      });

    if (error) {
      console.error('Error storing raw scores:', error);
      return { error: error.message };
    }

    return {};
  } catch (error) {
    console.error('Error in storeRawScores:', error);
    return { error: 'Terjadi kesalahan saat menyimpan skor' };
  }
}

/**
 * Get raw scores for a test session from database
 */
export async function getRawScores(
  testSessionId: string
): Promise<{ scores: RawScores | null; error?: string }> {
  try {
    const { data: records, error } = await supabase
      .from('raw_scores')
      .select('*')
      .eq('test_session_id', testSessionId);

    if (error) {
      return {
        scores: null,
        error: 'Gagal memuat skor dari database'
      };
    }

    if (!records || records.length === 0) {
      return {
        scores: null,
        error: 'Skor belum dihitung untuk sesi tes ini'
      };
    }

    // Organize scores into clinical and validity categories
    const rawScores: RawScores = {
      clinical: {} as Record<ClinicalScale, number>,
      validity: {} as Record<ValidityScale, number>
    };

    records.forEach(record => {
      const scaleName = record.scale_name as ScaleName;
      if (CLINICAL_SCALES.includes(scaleName as ClinicalScale)) {
        rawScores.clinical[scaleName as ClinicalScale] = record.raw_score;
      } else if (VALIDITY_SCALES.includes(scaleName as ValidityScale)) {
        rawScores.validity[scaleName as ValidityScale] = record.raw_score;
      }
    });

    return { scores: rawScores };
  } catch (error) {
    console.error('Error in getRawScores:', error);
    return {
      scores: null,
      error: 'Terjadi kesalahan saat memuat skor'
    };
  }
}

// ============================================================================
// T-SCORE CONVERSION
// ============================================================================

export interface NormTable {
  id: string;
  name: string;
  gender: string;
  age_min: number;
  age_max: number;
  population_type: string;
  scale_name: string;
  conversion_data: NormConversion[];
  version: number | null;
  created_at: string | null;
  created_by: string | null;
}

export interface NormConversion {
  raw_score: number;
  t_score: number;
}

export interface TScores {
  clinical: Record<ClinicalScale, number>;
  validity: Record<ValidityScale, number>;
}

export interface TScoreRecord {
  id: string;
  test_session_id: string;
  scale_name: string;
  raw_score: number;
  t_score: number;
  norm_table_id: string;
  calculated_at: string;
}

// K-correction factors for clinical scales
// These scales get K-correction applied: Hs, Pd, Pt, Sc, Ma
const K_CORRECTION_FACTORS: Partial<Record<ClinicalScale, number>> = {
  'Hs': 0.5,  // Hs + 0.5K
  'Pd': 0.4,  // Pd + 0.4K
  'Pt': 1.0,  // Pt + 1.0K
  'Sc': 1.0,  // Sc + 1.0K
  'Ma': 0.2   // Ma + 0.2K
};

/**
 * Select appropriate norm table based on participant demographics
 * 
 * @param gender - Participant gender
 * @param age - Participant age
 * @param scaleName - Scale to get norm table for
 * @returns Norm table or null if not found
 */
export async function selectNormTable(
  gender: 'male' | 'female',
  age: number,
  scaleName: ScaleName
): Promise<{ normTable: NormTable | null; error?: string }> {
  try {
    // Query for norm tables matching demographics
    // Gunakan filter yang lebih eksplisit untuk menghindari masalah dengan .or()
    const { data: normTables, error } = await supabase
      .from('norm_tables')
      .select('*')
      .eq('scale_name', scaleName)
      .eq('gender', gender)
      .lte('age_min', age)
      .gte('age_max', age)
      .order('version', { ascending: false })
      .limit(1);

    if (error) {
      console.error('Error querying norm tables:', error);
      return {
        normTable: null,
        error: `Gagal memuat tabel norma: ${error.message}`
      };
    }

    if (!normTables || normTables.length === 0) {
      // Coba cari dengan gender 'all' sebagai fallback
      const { data: fallbackTables, error: fallbackError } = await supabase
        .from('norm_tables')
        .select('*')
        .eq('scale_name', scaleName)
        .eq('gender', 'all')
        .lte('age_min', age)
        .gte('age_max', age)
        .order('version', { ascending: false })
        .limit(1);

      if (fallbackError || !fallbackTables || fallbackTables.length === 0) {
        return {
          normTable: null,
          error: `Tabel norma tidak ditemukan untuk ${scaleName}, gender ${gender}, usia ${age}`
        };
      }

      const table = fallbackTables[0];
      return { 
        normTable: {
          ...table,
          conversion_data: table.conversion_data as unknown as NormConversion[]
        } as NormTable 
      };
    }

    const table = normTables[0];
    return { 
      normTable: {
        ...table,
        conversion_data: table.conversion_data as unknown as NormConversion[]
      } as NormTable 
    };
  } catch (error) {
    console.error('Error in selectNormTable:', error);
    return {
      normTable: null,
      error: 'Terjadi kesalahan saat memilih tabel norma'
    };
  }
}

/**
 * Convert raw score to T-score using norm table
 * Uses linear interpolation if exact raw score is not in the table
 * 
 * @param rawScore - Raw score to convert
 * @param normTable - Norm table to use for conversion
 * @returns T-score (typically 30-120 range)
 */
export function convertToTScore(
  rawScore: number,
  normTable: NormTable
): number {
  const conversions = normTable.conversion_data;

  // Sort conversions by raw score
  const sortedConversions = [...conversions].sort((a, b) => a.raw_score - b.raw_score);

  // Find exact match
  const exactMatch = sortedConversions.find(c => c.raw_score === rawScore);
  if (exactMatch) {
    return exactMatch.t_score;
  }

  // Find surrounding values for interpolation
  let lowerConversion: NormConversion | null = null;
  let upperConversion: NormConversion | null = null;

  for (let i = 0; i < sortedConversions.length; i++) {
    if (sortedConversions[i].raw_score < rawScore) {
      lowerConversion = sortedConversions[i];
    } else if (sortedConversions[i].raw_score > rawScore) {
      upperConversion = sortedConversions[i];
      break;
    }
  }

  // If raw score is below the lowest value in table
  if (!lowerConversion && upperConversion) {
    return upperConversion.t_score;
  }

  // If raw score is above the highest value in table
  if (lowerConversion && !upperConversion) {
    return lowerConversion.t_score;
  }

  // Interpolate between lower and upper values
  if (lowerConversion && upperConversion) {
    const rawDiff = upperConversion.raw_score - lowerConversion.raw_score;
    const tDiff = upperConversion.t_score - lowerConversion.t_score;
    const rawOffset = rawScore - lowerConversion.raw_score;
    
    const interpolatedT = lowerConversion.t_score + (rawOffset / rawDiff) * tDiff;
    return Math.round(interpolatedT * 100) / 100; // Round to 2 decimal places
  }

  // Fallback: return 50 (mean T-score)
  return 50;
}

/**
 * Apply K-correction to clinical scales
 * K-correction is applied to: Hs, Pd, Pt, Sc, Ma
 * 
 * @param rawScores - Raw scores for all scales
 * @returns K-corrected raw scores
 */
export function applyKCorrection(rawScores: RawScores): RawScores {
  const kScore = rawScores.validity.K;
  const correctedScores: RawScores = {
    clinical: { ...rawScores.clinical },
    validity: { ...rawScores.validity }
  };

  // Apply K-correction to applicable clinical scales
  CLINICAL_SCALES.forEach(scale => {
    const factor = K_CORRECTION_FACTORS[scale];
    if (factor !== undefined) {
      const correctedScore = rawScores.clinical[scale] + (kScore * factor);
      correctedScores.clinical[scale] = Math.round(correctedScore);
    }
  });

  return correctedScores;
}

/**
 * Calculate T-scores for all scales
 * 
 * @param testSessionId - Test session ID
 * @param rawScores - Raw scores (already K-corrected if applicable)
 * @param gender - Participant gender
 * @param age - Participant age
 * @returns T-scores for all scales
 */
export async function calculateTScores(
  testSessionId: string,
  rawScores: RawScores,
  gender: 'male' | 'female',
  age: number
): Promise<{ scores: TScores | null; error?: string }> {
  try {
    const tScores: TScores = {
      clinical: {} as Record<ClinicalScale, number>,
      validity: {} as Record<ValidityScale, number>
    };

    const tScoreRecords: Array<{
      test_session_id: string;
      scale_name: string;
      raw_score: number;
      t_score: number;
      norm_table_id: string;
    }> = [];

    // Convert clinical scales
    for (const scale of CLINICAL_SCALES) {
      const { normTable, error } = await selectNormTable(gender, age, scale);
      
      if (error || !normTable) {
        return {
          scores: null,
          error: error || `Tabel norma tidak ditemukan untuk skala ${scale}`
        };
      }

      const rawScore = rawScores.clinical[scale];
      const tScore = convertToTScore(rawScore, normTable);
      tScores.clinical[scale] = tScore;

      tScoreRecords.push({
        test_session_id: testSessionId,
        scale_name: scale,
        raw_score: rawScore,
        t_score: tScore,
        norm_table_id: normTable.id
      });
    }

    // Convert validity scales
    for (const scale of VALIDITY_SCALES) {
      const { normTable, error } = await selectNormTable(gender, age, scale);
      
      if (error || !normTable) {
        return {
          scores: null,
          error: error || `Tabel norma tidak ditemukan untuk skala ${scale}`
        };
      }

      const rawScore = rawScores.validity[scale];
      const tScore = convertToTScore(rawScore, normTable);
      tScores.validity[scale] = tScore;

      tScoreRecords.push({
        test_session_id: testSessionId,
        scale_name: scale,
        raw_score: rawScore,
        t_score: tScore,
        norm_table_id: normTable.id
      });
    }

    // Store T-scores in database
    const { error: storeError } = await storeTScores(tScoreRecords);
    
    if (storeError) {
      return {
        scores: tScores,
        error: `T-skor berhasil dihitung tetapi gagal disimpan: ${storeError}`
      };
    }

    return { scores: tScores };
  } catch (error) {
    console.error('Error in calculateTScores:', error);
    return {
      scores: null,
      error: 'Terjadi kesalahan saat menghitung T-skor'
    };
  }
}

/**
 * Store T-scores in the database
 */
async function storeTScores(
  records: Array<{
    test_session_id: string;
    scale_name: string;
    raw_score: number;
    t_score: number;
    norm_table_id: string;
  }>
): Promise<{ error?: string }> {
  try {
    const { error } = await supabase
      .from('t_scores')
      .upsert(records, {
        onConflict: 'test_session_id,scale_name'
      });

    if (error) {
      console.error('Error storing T-scores:', error);
      return { error: error.message };
    }

    return {};
  } catch (error) {
    console.error('Error in storeTScores:', error);
    return { error: 'Terjadi kesalahan saat menyimpan T-skor' };
  }
}

/**
 * Get T-scores for a test session from database
 */
export async function getTScores(
  testSessionId: string
): Promise<{ scores: TScores | null; error?: string }> {
  try {
    const { data: records, error } = await supabase
      .from('t_scores')
      .select('*')
      .eq('test_session_id', testSessionId);

    if (error) {
      return {
        scores: null,
        error: 'Gagal memuat T-skor dari database'
      };
    }

    if (!records || records.length === 0) {
      return {
        scores: null,
        error: 'T-skor belum dihitung untuk sesi tes ini'
      };
    }

    // Organize scores into clinical and validity categories
    const tScores: TScores = {
      clinical: {} as Record<ClinicalScale, number>,
      validity: {} as Record<ValidityScale, number>
    };

    records.forEach(record => {
      const scaleName = record.scale_name as ScaleName;
      if (CLINICAL_SCALES.includes(scaleName as ClinicalScale)) {
        tScores.clinical[scaleName as ClinicalScale] = record.t_score;
      } else if (VALIDITY_SCALES.includes(scaleName as ValidityScale)) {
        tScores.validity[scaleName as ValidityScale] = record.t_score;
      }
    });

    return { scores: tScores };
  } catch (error) {
    console.error('Error in getTScores:', error);
    return {
      scores: null,
      error: 'Terjadi kesalahan saat memuat T-skor'
    };
  }
}

// ============================================================================
// AUTOMATIC SCORING
// ============================================================================

/**
 * Perform complete scoring for a test session
 * This is triggered automatically when a test is submitted
 * 
 * Steps:
 * 1. Calculate raw scores
 * 2. Apply K-correction
 * 3. Calculate T-scores
 * 4. Update test session status to 'scored'
 * 
 * @param testSessionId - Test session ID
 * @returns Success status and any errors
 */
export async function scoreTest(
  testSessionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get test session with participant info
    const { data: sessions, error: sessionError } = await supabase
      .from('test_sessions')
      .select(`
        *,
        participants (
          gender,
          age
        )
      `)
      .eq('id', testSessionId);
    
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    if (sessionError || !session) {
      return {
        success: false,
        error: 'Sesi tes tidak ditemukan'
      };
    }

    // Verify test is completed
    if (session.status !== 'completed') {
      return {
        success: false,
        error: 'Tes belum diselesaikan'
      };
    }

    // Get answers
    const answers: TestAnswer[] = Array.isArray(session.answers) 
      ? session.answers as unknown as TestAnswer[]
      : [];
    
    if (answers.length !== 567) {
      return {
        success: false,
        error: `Expected 567 answers but got ${answers.length}`
      };
    }

    // Get participant demographics
    const participant = Array.isArray(session.participants) 
      ? session.participants[0] 
      : session.participants;
    
    if (!participant || !participant.gender || !participant.age) {
      return {
        success: false,
        error: 'Data demografis peserta tidak lengkap'
      };
    }

    // Step 1: Calculate raw scores
    const { scores: rawScores, error: rawError } = await calculateRawScores(
      testSessionId,
      answers
    );

    if (rawError || !rawScores) {
      return {
        success: false,
        error: rawError || 'Gagal menghitung skor mentah'
      };
    }

    // Step 2: Apply K-correction
    const correctedScores = applyKCorrection(rawScores);

    // Step 3: Calculate T-scores
    const { scores: tScores, error: tError } = await calculateTScores(
      testSessionId,
      correctedScores,
      participant.gender,
      participant.age
    );

    if (tError || !tScores) {
      return {
        success: false,
        error: tError || 'Gagal menghitung T-skor'
      };
    }

    // Step 4: Update test session status to 'scored'
    const { error: updateError } = await supabase
      .from('test_sessions')
      .update({ status: 'scored' })
      .eq('id', testSessionId);

    if (updateError) {
      console.error('Error updating test session status:', updateError);
      // Don't fail the scoring if status update fails
    }

    return { success: true };
  } catch (error) {
    console.error('Error in scoreTest:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat melakukan scoring'
    };
  }
}
