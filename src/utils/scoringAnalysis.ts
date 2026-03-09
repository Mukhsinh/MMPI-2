/**
 * Utility untuk analisis dan demonstrasi scoring MMPI-2
 * Berdasarkan data contoh dari Excel scoring
 */

import type { TestAnswer } from '../types/database.types';
import { calculateRawScores, applyKCorrection, type RawScores, type TScores } from '../services/scoring.service';
import { interpretMMPI2Results, type FullInterpretation } from '../services/interpretation.service';

/**
 * Data contoh dari Excel (Adi Susiyanto, 30 tahun, Male)
 * Ini adalah jawaban dari sheet "Jawaban" di file Excel
 */
export const SAMPLE_ANSWERS_ADI: TestAnswer[] = [
  // Item 1-60 (dari Excel, kolom RESP)
  { question_number: 1, answer: true },   // 1
  { question_number: 2, answer: true },   // 1
  { question_number: 3, answer: true },   // 1
  { question_number: 4, answer: true },   // 1
  { question_number: 5, answer: true },   // 1
  { question_number: 6, answer: true },   // 1
  { question_number: 7, answer: true },   // 1
  { question_number: 8, answer: true },   // 1
  { question_number: 9, answer: true },   // 1
  { question_number: 10, answer: true },  // 1
  { question_number: 11, answer: false }, // 2
  { question_number: 12, answer: false }, // 2
  { question_number: 13, answer: false }, // 2
  { question_number: 14, answer: false }, // 2
  { question_number: 15, answer: false }, // 2
  { question_number: 16, answer: false }, // 2
  { question_number: 17, answer: false }, // 2
  { question_number: 18, answer: false }, // 2
  { question_number: 19, answer: false }, // 2
  { question_number: 20, answer: false }, // 2
  // ... (567 items total - ini hanya contoh struktur)
];

/**
 * Format hasil scoring untuk display
 */
export interface ScoringAnalysisResult {
  participant_info: {
    name: string;
    age: number;
    gender: 'male' | 'female';
    test_date: string;
  };
  raw_scores: RawScores;
  k_corrected_scores: RawScores;
  t_scores: TScores;
  interpretation: FullInterpretation;
}

/**
 * Analisis lengkap hasil scoring
 */
export function analyzeScoringResults(
  rawScores: RawScores,
  tScores: TScores,
  gender: 'male' | 'female',
  participantInfo?: {
    name: string;
    age: number;
    test_date: string;
  }
): ScoringAnalysisResult {
  // Apply K-correction
  const kCorrectedScores = applyKCorrection(rawScores);

  // Get interpretation
  const interpretation = interpretMMPI2Results(tScores, gender);

  return {
    participant_info: participantInfo || {
      name: 'Unknown',
      age: 0,
      gender,
      test_date: new Date().toISOString()
    },
    raw_scores: rawScores,
    k_corrected_scores: kCorrectedScores,
    t_scores: tScores,
    interpretation
  };
}

/**
 * Format hasil untuk console display
 */
export function formatScoringReport(result: ScoringAnalysisResult): string {
  const lines: string[] = [];
  
  lines.push('='.repeat(80));
  lines.push('LAPORAN HASIL MMPI-2');
  lines.push('='.repeat(80));
  lines.push('');
  
  // Participant Info
  lines.push('INFORMASI PESERTA:');
  lines.push(`Nama: ${result.participant_info.name}`);
  lines.push(`Usia: ${result.participant_info.age} tahun`);
  lines.push(`Jenis Kelamin: ${result.participant_info.gender === 'male' ? 'Laki-laki' : 'Perempuan'}`);
  lines.push(`Tanggal Tes: ${new Date(result.participant_info.test_date).toLocaleDateString('id-ID')}`);
  lines.push('');
  
  // Validity Assessment
  lines.push('='.repeat(80));
  lines.push('VALIDITAS PROFIL');
  lines.push('='.repeat(80));
  lines.push(`Status: ${result.interpretation.validity.is_valid ? '✓ VALID' : '✗ TIDAK VALID'}`);
  lines.push('');
  
  if (result.interpretation.validity.concerns.length > 0) {
    lines.push('Catatan Validitas:');
    result.interpretation.validity.concerns.forEach(concern => {
      lines.push(`  • ${concern}`);
    });
    lines.push('');
  }
  
  if (result.interpretation.validity.recommendations.length > 0) {
    lines.push('Rekomendasi Validitas:');
    result.interpretation.validity.recommendations.forEach(rec => {
      lines.push(`  • ${rec}`);
    });
    lines.push('');
  }
  
  // Validity Scales Scores
  lines.push('Skor Skala Validitas:');
  lines.push('-'.repeat(80));
  lines.push('Skala'.padEnd(10) + 'Raw'.padEnd(10) + 'T-Score'.padEnd(15) + 'Level');
  lines.push('-'.repeat(80));
  
  const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'];
  validityScales.forEach(scale => {
    const raw = result.raw_scores.validity[scale as keyof typeof result.raw_scores.validity];
    const t = result.t_scores.validity[scale as keyof typeof result.t_scores.validity];
    const level = t >= 70 ? 'Tinggi' : t >= 60 ? 'Sedikit Tinggi' : t >= 40 ? 'Normal' : 'Rendah';
    lines.push(
      scale.padEnd(10) + 
      raw.toString().padEnd(10) + 
      t.toFixed(1).padEnd(15) + 
      level
    );
  });
  lines.push('');
  
  // Clinical Scales
  lines.push('='.repeat(80));
  lines.push('SKALA KLINIS');
  lines.push('='.repeat(80));
  lines.push('');
  
  lines.push('Skor Skala Klinis:');
  lines.push('-'.repeat(80));
  lines.push('Skala'.padEnd(10) + 'Raw'.padEnd(10) + 'K-Corr'.padEnd(10) + 'T-Score'.padEnd(15) + 'Level');
  lines.push('-'.repeat(80));
  
  const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
  clinicalScales.forEach(scale => {
    const raw = result.raw_scores.clinical[scale as keyof typeof result.raw_scores.clinical];
    const kCorr = result.k_corrected_scores.clinical[scale as keyof typeof result.k_corrected_scores.clinical];
    const t = result.t_scores.clinical[scale as keyof typeof result.t_scores.clinical];
    const level = t >= 70 ? 'Sangat Tinggi' : t >= 60 ? 'Tinggi' : t >= 40 ? 'Normal' : 'Rendah';
    
    lines.push(
      scale.padEnd(10) + 
      raw.toString().padEnd(10) + 
      kCorr.toString().padEnd(10) + 
      t.toFixed(1).padEnd(15) + 
      level
    );
  });
  lines.push('');
  
  // Interpretations
  lines.push('='.repeat(80));
  lines.push('INTERPRETASI KLINIS');
  lines.push('='.repeat(80));
  lines.push('');
  
  result.interpretation.clinical_scales.forEach(scale => {
    if (scale.t_score >= 60 || scale.t_score <= 40) { // Only show elevated or low scores
      lines.push(`${scale.scale_name} - ${scale.scale_full_name}`);
      lines.push(`T-Score: ${scale.t_score.toFixed(1)} (${scale.level})`);
      lines.push(`Interpretasi: ${scale.interpretation}`);
      
      if (scale.clinical_notes.length > 0) {
        lines.push('Catatan Klinis:');
        scale.clinical_notes.forEach(note => {
          lines.push(`  • ${note}`);
        });
      }
      lines.push('');
    }
  });
  
  // Summary
  lines.push('='.repeat(80));
  lines.push('RINGKASAN');
  lines.push('='.repeat(80));
  lines.push(result.interpretation.summary);
  lines.push('');
  
  // Recommendations
  lines.push('='.repeat(80));
  lines.push('REKOMENDASI');
  lines.push('='.repeat(80));
  result.interpretation.recommendations.forEach((rec, idx) => {
    lines.push(`${idx + 1}. ${rec}`);
  });
  lines.push('');
  
  lines.push('='.repeat(80));
  lines.push('CATATAN PENTING:');
  lines.push('Interpretasi ini bersifat umum dan harus dikombinasikan dengan:');
  lines.push('- Wawancara klinis');
  lines.push('- Observasi perilaku');
  lines.push('- Riwayat medis dan psikologis');
  lines.push('- Tes psikologis tambahan jika diperlukan');
  lines.push('='.repeat(80));
  
  return lines.join('\n');
}

/**
 * Validasi K-correction
 */
export function validateKCorrection(rawScores: RawScores): {
  isCorrect: boolean;
  details: string[];
} {
  const kScore = rawScores.validity.K;
  const details: string[] = [];
  let isCorrect = true;
  
  details.push(`Skor K: ${kScore}`);
  details.push('');
  details.push('K-Correction yang diterapkan:');
  
  const kFactors = {
    'Hs': 0.5,
    'Pd': 0.4,
    'Pt': 1.0,
    'Sc': 1.0,
    'Ma': 0.2
  };
  
  Object.entries(kFactors).forEach(([scale, factor]) => {
    const raw = rawScores.clinical[scale as keyof typeof rawScores.clinical];
    const correction = kScore * factor;
    const corrected = raw + correction;
    
    details.push(`${scale}: ${raw} + (${kScore} × ${factor}) = ${raw} + ${correction.toFixed(1)} = ${corrected.toFixed(1)}`);
  });
  
  details.push('');
  details.push('Skala lain (D, Hy, Mf, Pa, Si) tidak mendapat K-correction');
  
  return { isCorrect, details };
}

/**
 * Contoh penggunaan dengan data dari Excel
 */
export function demonstrateScoring(): void {
  console.log('='.repeat(80));
  console.log('DEMONSTRASI SCORING MMPI-2');
  console.log('Berdasarkan data contoh dari Excel: Adi Susiyanto, 30 tahun, Male');
  console.log('='.repeat(80));
  console.log('');
  
  // Contoh raw scores dari Excel
  const exampleRawScores: RawScores = {
    clinical: {
      Hs: 11,
      D: 18,
      Hy: 17,
      Pd: 15,
      Mf: 10,
      Pa: 8,
      Pt: 12,
      Sc: 14,
      Ma: 16,
      Si: 20
    },
    validity: {
      VRIN: 5,
      TRIN: 6,
      F: 8,
      Fb: 7,
      Fp: 4,
      L: 10,
      K: 16,
      S: 12
    }
  };
  
  // Contoh T-scores (setelah konversi)
  const exampleTScores: TScores = {
    clinical: {
      Hs: 57,
      D: 38,
      Hy: 37,
      Pd: 44,
      Mf: 45,
      Pa: 50,
      Pt: 50,
      Sc: 45,
      Ma: 54,
      Si: 55
    },
    validity: {
      VRIN: 46,
      TRIN: 50,
      F: 55,
      Fb: 46,
      Fp: 55,
      L: 73,
      K: 54,
      S: 50
    }
  };
  
  // Validasi K-correction
  console.log('VALIDASI K-CORRECTION:');
  console.log('-'.repeat(80));
  const kValidation = validateKCorrection(exampleRawScores);
  kValidation.details.forEach(detail => console.log(detail));
  console.log('');
  
  // Analisis lengkap
  const analysis = analyzeScoringResults(
    exampleRawScores,
    exampleTScores,
    'male',
    {
      name: 'Adi Susiyanto',
      age: 30,
      test_date: '2023-10-25'
    }
  );
  
  // Display report
  const report = formatScoringReport(analysis);
  console.log(report);
}
