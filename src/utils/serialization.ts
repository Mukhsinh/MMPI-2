/**
 * Serialization utilities untuk test data
 * Requirements: 19.2, 19.3, 19.7
 */

import type { TestAnswer } from '../types/database.types';

export interface TestData {
  participant_id: string;
  patient_id?: string;
  test_type?: string;
  answers: TestAnswer[];
  started_at?: string;
  completed_at?: string;
}

/**
 * Serialize test data ke JSON string
 * Requirements: 19.2
 */
export function serializeTestData(data: TestData): string {
  return JSON.stringify(data);
}

/**
 * Deserialize JSON string ke test data object
 * Requirements: 19.2, 19.7
 */
export function deserializeTestData(json: string): TestData {
  try {
    const data = JSON.parse(json);
    return data as TestData;
  } catch (error) {
    throw new Error(`Gagal mem-parsing data tes: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Pretty print test data untuk debugging dan logging
 * Requirements: 19.3
 * 
 * Format output dengan indentasi untuk readability
 */
export function prettyPrintTestData(data: TestData): string {
  return JSON.stringify(data, null, 2);
}

/**
 * Serialize answers array saja (untuk partial saves)
 */
export function serializeAnswers(answers: TestAnswer[]): string {
  return JSON.stringify(answers);
}

/**
 * Deserialize answers array
 */
export function deserializeAnswers(json: string): TestAnswer[] {
  try {
    const answers = JSON.parse(json);
    if (!Array.isArray(answers)) {
      throw new Error('Data jawaban harus berupa array');
    }
    return answers as TestAnswer[];
  } catch (error) {
    throw new Error(`Gagal mem-parsing jawaban: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Convert test data ke format untuk database storage
 * Memastikan semua field dalam format yang benar
 */
export function toStorageFormat(data: TestData): Record<string, any> {
  return {
    participant_id: data.participant_id,
    patient_id: data.patient_id || null,
    test_type: data.test_type || 'mmpi2',
    answers: data.answers,
    started_at: data.started_at || new Date().toISOString(),
    completed_at: data.completed_at || null,
  };
}

/**
 * Convert dari database format ke TestData object
 */
export function fromStorageFormat(dbData: any): TestData {
  return {
    participant_id: dbData.participant_id,
    patient_id: dbData.patient_id,
    test_type: dbData.test_type,
    answers: dbData.answers || [],
    started_at: dbData.started_at,
    completed_at: dbData.completed_at,
  };
}

/**
 * Create summary dari test data untuk logging
 * Tidak include semua jawaban untuk menghemat space
 */
export function createTestDataSummary(data: TestData): string {
  const summary = {
    participant_id: data.participant_id,
    patient_id: data.patient_id,
    test_type: data.test_type,
    total_answers: data.answers.length,
    started_at: data.started_at,
    completed_at: data.completed_at,
    sample_answers: data.answers.slice(0, 3), // First 3 answers as sample
  };
  return JSON.stringify(summary, null, 2);
}

/**
 * Compress test data untuk efficient storage/transmission
 * Menghilangkan field yang tidak perlu
 */
export function compressTestData(data: TestData): string {
  const compressed = {
    p: data.participant_id,
    a: data.answers.map(ans => ({
      q: ans.question_number,
      a: ans.answer,
      t: ans.answered_at,
    })),
  };
  return JSON.stringify(compressed);
}

/**
 * Decompress test data
 */
export function decompressTestData(compressed: string): TestData {
  try {
    const data = JSON.parse(compressed);
    return {
      participant_id: data.p,
      answers: data.a.map((ans: any) => ({
        question_number: ans.q,
        answer: ans.a,
        answered_at: ans.t,
      })),
    };
  } catch (error) {
    throw new Error(`Gagal dekompresi data: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
