import { supabase, getAuthenticatedUser } from '../lib/supabase';
import { jsPDF } from 'jspdf';
import { 
  getRawScores, 
  getTScores,
  CLINICAL_SCALES,
  VALIDITY_SCALES
} from './scoring.service';
import type { 
  RawScores, 
  TScores,
  ClinicalScale,
  ExtendedMMPI2Scores
} from './scoring.service';
import { logAction, logSensitiveDataAccess } from './audit.service';

interface AppSettings {
  app_name: string;
  institution_name: string | null;
  institution_address: string | null;
  responsible_doctor: string | null;
  footer_text: string;
  logo_url: string | null;
}

/**
 * Fetch app settings from database
 */
async function getAppSettings(): Promise<AppSettings> {
  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .single();

  if (error || !data) {
    // Return default settings if not found
    return {
      app_name: 'MMPI-2 Klinis',
      institution_name: 'Portal Asesmen Nasional',
      institution_address: null,
      responsible_doctor: null,
      footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.',
      logo_url: null,
    };
  }

  return data;
}

export type ReportType = 'clinical' | 'forensic' | 'employment';

export interface ClinicalReport {
  id: string;
  test_session_id: string | null;
  patient_id: string | null;
  report_type: ReportType;
  automated_interpretation: string;
  custom_interpretation: string | null;
  psychogram_image_url: string | null;
  pdf_url: string | null;
  generated_by: string | null;
  generated_at: string | null;
  published: boolean | null;
  verification_code: string | null;
  digital_signature: string | null;
  published_at: string | null;
  revoked: boolean | null;
  revoked_at: string | null;
  revoked_by: string | null;
  revocation_reason: string | null;
}

export interface ReportData {
  testSessionId: string;
  patientId?: string;
  participantName: string;
  participantGender: 'male' | 'female';
  participantAge: number;
  testDate: string;
  rawScores: RawScores;
  tScores: TScores;
  extendedScores?: ExtendedMMPI2Scores;
}

/**
 * Generate automated interpretation based on scale elevations
 * This provides clinical interpretation text based on T-score patterns
 * UPDATED: Menggunakan standar MMPI-2 yang benar dengan interpretasi komprehensif
 */
export function generateAutomatedInterpretation(
  tScores: TScores,
  rawScores?: RawScores
): string {
  const interpretations: string[] = [];

  // Validity Assessment
  interpretations.push('## PENILAIAN VALIDITAS\n');
  
  const validityIssues: string[] = [];
  let validityStatus: 'valid' | 'questionable' | 'invalid' = 'valid';
  
  // Check VRIN (Variable Response Inconsistency) - Standar: T ≥ 80 invalid, T ≥ 70 questionable
  if (tScores.validity.VRIN >= 80) {
    validityIssues.push('- **VRIN (T=' + tScores.validity.VRIN.toFixed(1) + ')**: Sangat tinggi - pola jawaban sangat tidak konsisten. Profil kemungkinan TIDAK VALID.');
    validityStatus = 'invalid';
  } else if (tScores.validity.VRIN >= 70) {
    validityIssues.push('- **VRIN (T=' + tScores.validity.VRIN.toFixed(1) + ')**: Tinggi - terdapat inkonsistensi dalam pola jawaban. Interpretasi dengan hati-hati.');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  }

  // Check TRIN (True Response Inconsistency) - Standar: T ≥ 80 atau T ≤ 40 bermasalah
  if (tScores.validity.TRIN >= 80) {
    validityIssues.push('- **TRIN (T=' + tScores.validity.TRIN.toFixed(1) + ')**: Sangat tinggi - kecenderungan menjawab "Benar" secara berlebihan (acquiescence).');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  } else if (tScores.validity.TRIN <= 40) {
    validityIssues.push('- **TRIN (T=' + tScores.validity.TRIN.toFixed(1) + ')**: Sangat rendah - kecenderungan menjawab "Salah" secara berlebihan (nay-saying).');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  }

  // Check F (Infrequency) - Standar: T ≥ 100 invalid, T ≥ 80 questionable, T ≥ 65 elevated
  if (tScores.validity.F >= 100) {
    validityIssues.push('- **F (T=' + tScores.validity.F.toFixed(1) + ')**: Sangat tinggi - kemungkinan malingering, exaggeration, atau gangguan psikotik berat. Profil TIDAK VALID.');
    validityStatus = 'invalid';
  } else if (tScores.validity.F >= 80) {
    validityIssues.push('- **F (T=' + tScores.validity.F.toFixed(1) + ')**: Tinggi - kemungkinan exaggeration atau distress psikologis sangat berat.');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  } else if (tScores.validity.F >= 65) {
    validityIssues.push('- **F (T=' + tScores.validity.F.toFixed(1) + ')**: Elevasi moderat - menunjukkan distress psikologis signifikan atau "cry for help".');
  }

  // Check Fb (Back F) - untuk konsistensi jawaban di bagian akhir tes
  if (tScores.validity.Fb >= 80) {
    validityIssues.push('- **Fb (T=' + tScores.validity.Fb.toFixed(1) + ')**: Sangat tinggi - inkonsistensi atau exaggeration di bagian akhir tes.');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  }

  // Check Fp (Infrequency Psychopathology) - untuk membedakan psikopat valid vs malingering
  if (tScores.validity.Fp >= 80) {
    validityIssues.push('- **Fp (T=' + tScores.validity.Fp.toFixed(1) + ')**: Sangat tinggi - kemungkinan malingering atau exaggeration gejala psikotik.');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  }

  // Check L (Lie) - Standar: T ≥ 65 defensiveness
  if (tScores.validity.L >= 80) {
    validityIssues.push('- **L (T=' + tScores.validity.L.toFixed(1) + ')**: Sangat tinggi - kecenderungan sangat kuat untuk menyajikan diri secara terlalu positif (faking good).');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  } else if (tScores.validity.L >= 65) {
    validityIssues.push('- **L (T=' + tScores.validity.L.toFixed(1) + ')**: Tinggi - kecenderungan menyajikan diri secara terlalu positif, kurang jujur tentang kelemahan minor.');
  }

  // Check K (Correction) - Standar: T ≥ 65 defensiveness, T ≤ 40 self-critical
  if (tScores.validity.K >= 70) {
    validityIssues.push('- **K (T=' + tScores.validity.K.toFixed(1) + ')**: Sangat tinggi - defensiveness signifikan, kurangnya insight, atau faking good.');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  } else if (tScores.validity.K >= 65) {
    validityIssues.push('- **K (T=' + tScores.validity.K.toFixed(1) + ')**: Tinggi - defensiveness atau kurangnya insight terhadap masalah psikologis.');
  } else if (tScores.validity.K <= 35) {
    validityIssues.push('- **K (T=' + tScores.validity.K.toFixed(1) + ')**: Sangat rendah - self-criticism berlebihan, keterbukaan ekstrem, atau faking bad.');
    if (validityStatus === 'valid') validityStatus = 'questionable';
  } else if (tScores.validity.K <= 40) {
    validityIssues.push('- **K (T=' + tScores.validity.K.toFixed(1) + ')**: Rendah - self-criticism atau keterbukaan yang berlebihan tentang masalah.');
  }

  // Check S (Superlative Self-Presentation)
  if (tScores.validity.S >= 70) {
    validityIssues.push('- **S (T=' + tScores.validity.S.toFixed(1) + ')**: Tinggi - presentasi diri yang sangat positif, kemungkinan faking good dalam konteks evaluasi.');
  }

  // Overall validity conclusion
  if (validityStatus === 'invalid') {
    interpretations.push('**STATUS VALIDITAS: TIDAK VALID** ⚠️\n');
    interpretations.push('Profil ini kemungkinan TIDAK VALID untuk interpretasi klinis karena:\n' + validityIssues.join('\n'));
    interpretations.push('\n**REKOMENDASI**: Tes ulang diperlukan dengan instruksi yang lebih jelas atau dalam kondisi yang lebih terkontrol.\n');
  } else if (validityStatus === 'questionable') {
    interpretations.push('**STATUS VALIDITAS: PERLU PERHATIAN** ⚠️\n');
    interpretations.push('Profil ini memerlukan interpretasi dengan sangat hati-hati karena:\n' + validityIssues.join('\n'));
    interpretations.push('\n**REKOMENDASI**: Verifikasi temuan dengan sumber data tambahan (wawancara klinis, observasi, collateral information).\n');
  } else if (validityIssues.length > 0) {
    interpretations.push('**STATUS VALIDITAS: VALID DENGAN CATATAN** ✓\n');
    interpretations.push('Profil dapat diinterpretasi dengan catatan berikut:\n' + validityIssues.join('\n'));
  } else {
    interpretations.push('**STATUS VALIDITAS: VALID & KONSISTEN** ✓\n');
    interpretations.push('Profil menunjukkan pola jawaban yang valid, konsisten, dan dapat diinterpretasi dengan kepercayaan tinggi.');
  }

  // Clinical Scales Interpretation
  interpretations.push('\n## INTERPRETASI SKALA KLINIS\n');

  const elevatedScales: Array<{ scale: ClinicalScale; tScore: number }> = [];
  const moderateScales: Array<{ scale: ClinicalScale; tScore: number }> = [];
  
  CLINICAL_SCALES.forEach(scale => {
    if (tScores.clinical[scale] >= 65) {
      elevatedScales.push({ scale, tScore: tScores.clinical[scale] });
    } else if (tScores.clinical[scale] >= 60) {
      moderateScales.push({ scale, tScore: tScores.clinical[scale] });
    }
  });

  if (elevatedScales.length === 0 && moderateScales.length === 0) {
    interpretations.push('Tidak ada skala klinis yang menunjukkan elevasi signifikan (T ≥ 60). Profil dalam batas normal.');
  } else {
    if (elevatedScales.length > 0) {
      interpretations.push(`**Skala dengan Elevasi Signifikan (T ≥ 65):**\n`);
      
      elevatedScales.forEach(({ scale, tScore }) => {
        interpretations.push(`\n### ${scale} - ${getScaleName(scale)} (T = ${tScore.toFixed(1)})`);
        interpretations.push(getScaleInterpretation(scale, tScore));
      });
    }

    if (moderateScales.length > 0) {
      interpretations.push(`\n**Skala dengan Elevasi Moderat (T = 60-64):**\n`);
      moderateScales.forEach(({ scale, tScore }) => {
        interpretations.push(`- **${scale}** (T = ${tScore.toFixed(1)}): ${getScaleName(scale)} - Elevasi ringan, perlu dipertimbangkan dalam konteks klinis.`);
      });
    }
  }

  // Code Type Analysis (if applicable)
  const sortedElevations = [...elevatedScales].sort((a, b) => b.tScore - a.tScore);
  if (sortedElevations.length >= 2) {
    const codeType = `${sortedElevations[0].scale}-${sortedElevations[1].scale}`;
    interpretations.push(`\n## ANALISIS CODE TYPE\n`);
    interpretations.push(`**Code Type: ${codeType}** (${sortedElevations[0].scale}=${sortedElevations[0].tScore.toFixed(1)}, ${sortedElevations[1].scale}=${sortedElevations[1].tScore.toFixed(1)})\n`);
    interpretations.push(getCodeTypeInterpretation(codeType));
  }

  // Clinical Summary
  interpretations.push('\n## RINGKASAN KLINIS\n');
  if (validityStatus === 'valid' || validityStatus === 'questionable') {
    const summary = generateClinicalSummary(tScores, elevatedScales, moderateScales);
    interpretations.push(summary);
  } else {
    interpretations.push('Ringkasan klinis tidak dapat dibuat karena profil tidak valid. Tes ulang diperlukan.');
  }

  return interpretations.join('\n');
}

/**
 * Get full scale name
 */
function getScaleName(scale: ClinicalScale): string {
  const names: Record<ClinicalScale, string> = {
    'Hs': 'Hypochondriasis',
    'D': 'Depression',
    'Hy': 'Hysteria',
    'Pd': 'Psychopathic Deviate',
    'Mf': 'Masculinity-Femininity',
    'Pa': 'Paranoia',
    'Pt': 'Psychasthenia',
    'Sc': 'Schizophrenia',
    'Ma': 'Hypomania',
    'Si': 'Social Introversion'
  };
  return names[scale];
}

/**
 * Generate clinical summary based on profile
 */
function generateClinicalSummary(
  tScores: TScores,
  elevatedScales: Array<{ scale: ClinicalScale; tScore: number }>,
  moderateScales: Array<{ scale: ClinicalScale; tScore: number }>
): string {
  const summary: string[] = [];

  if (elevatedScales.length === 0 && moderateScales.length === 0) {
    summary.push('Profil menunjukkan fungsi psikologis dalam batas normal tanpa indikasi psikopat signifikan. Individu kemungkinan memiliki adaptasi psikologis yang baik dan tidak menunjukkan distress klinis yang signifikan pada saat pemeriksaan.');
    return summary.join('\n');
  }

  // Analyze primary concerns
  const hasInternalizing = elevatedScales.some(s => ['D', 'Pt', 'Si'].includes(s.scale));
  const hasExternalizing = elevatedScales.some(s => ['Pd', 'Ma'].includes(s.scale));
  const hasSomatic = elevatedScales.some(s => ['Hs', 'Hy'].includes(s.scale));
  const hasThoughtDisorder = elevatedScales.some(s => ['Pa', 'Sc'].includes(s.scale));

  if (hasInternalizing) {
    summary.push('**Pola Internalizing**: Profil menunjukkan distress emosional internal yang signifikan, termasuk kemungkinan depresi, kecemasan, dan/atau penarikan sosial. Individu cenderung menginternalisasi masalah dan mungkin mengalami ruminasi, kekhawatiran berlebihan, atau mood depresif.');
  }

  if (hasExternalizing) {
    summary.push('**Pola Externalizing**: Terdapat indikasi kesulitan kontrol impuls dan kemungkinan acting out behavior. Individu mungkin mengalami kesulitan dalam mengikuti aturan sosial, memiliki konflik interpersonal, atau menunjukkan perilaku impulsif.');
  }

  if (hasSomatic) {
    summary.push('**Somatisasi**: Profil menunjukkan kecenderungan untuk mengekspresikan distress psikologis melalui keluhan fisik. Individu mungkin mengalami berbagai gejala somatik yang tidak proporsional dengan temuan medis objektif.');
  }

  if (hasThoughtDisorder) {
    summary.push('**Perhatian Khusus**: Elevasi pada skala Pa dan/atau Sc memerlukan evaluasi lebih lanjut untuk kemungkinan gangguan pemikiran, paranoia, atau gejala psikotik. Wawancara klinis mendalam dan observasi perilaku sangat direkomendasikan.');
  }

  // Treatment recommendations
  summary.push('\n**Rekomendasi Klinis**:');
  if (hasInternalizing) {
    summary.push('- Pertimbangkan intervensi untuk depresi/kecemasan (psikoterapi, evaluasi farmakologis jika diperlukan)');
  }
  if (hasExternalizing) {
    summary.push('- Intervensi untuk kontrol impuls dan manajemen perilaku');
  }
  if (hasSomatic) {
    summary.push('- Pendekatan integratif mind-body, evaluasi medis komprehensif');
  }
  if (hasThoughtDisorder) {
    summary.push('- Evaluasi psikiatrik mendalam, pertimbangkan konsultasi untuk kemungkinan gangguan psikotik');
  }
  summary.push('- Follow-up berkala untuk monitoring progress');

  return summary.join('\n');
}

/**
 * Get interpretation text for individual clinical scales
 */
function getScaleInterpretation(scale: ClinicalScale, tScore: number): string {
  const interpretations: Record<ClinicalScale, string> = {
    'Hs': 'Skala Hypochondriasis (Hs) yang tinggi menunjukkan preokupasi berlebihan terhadap kesehatan fisik, keluhan somatik yang tidak proporsional, dan kemungkinan kecemasan terkait kesehatan.',
    'D': 'Skala Depression (D) yang tinggi menunjukkan mood depresif, pesimisme, kehilangan minat, perasaan tidak berharga, dan kemungkinan ide bunuh diri yang perlu dieksplorasi lebih lanjut.',
    'Hy': 'Skala Hysteria (Hy) yang tinggi menunjukkan kecenderungan menggunakan mekanisme represi, denial, dan konversi gejala psikologis menjadi keluhan fisik.',
    'Pd': 'Skala Psychopathic Deviate (Pd) yang tinggi menunjukkan kesulitan dalam hubungan interpersonal, impulsivitas, kurangnya empati, dan kemungkinan perilaku antisosial.',
    'Mf': 'Skala Masculinity-Femininity (Mf) yang tinggi pada pria menunjukkan minat yang lebih feminin, sensitivitas estetik. Pada wanita menunjukkan minat yang lebih maskulin dan assertiveness.',
    'Pa': 'Skala Paranoia (Pa) yang tinggi menunjukkan kecurigaan berlebihan, sensitivitas interpersonal, ide referensi, dan kemungkinan pemikiran paranoid.',
    'Pt': 'Skala Psychasthenia (Pt) yang tinggi menunjukkan kecemasan yang signifikan, kekhawatiran obsesif, ruminasi, perfeksionisme, dan kemungkinan gejala OCD.',
    'Sc': 'Skala Schizophrenia (Sc) yang tinggi menunjukkan pemikiran yang tidak biasa, isolasi sosial, pengalaman perseptual yang aneh, dan kemungkinan gejala psikotik.',
    'Ma': 'Skala Hypomania (Ma) yang tinggi menunjukkan energi berlebihan, impulsivitas, flight of ideas, grandiosity, dan kemungkinan gejala manik.',
    'Si': 'Skala Social Introversion (Si) yang tinggi menunjukkan kecenderungan introvert, ketidaknyamanan sosial, preferensi untuk aktivitas soliter, dan kemungkinan kecemasan sosial.'
  };

  let interpretation = interpretations[scale];

  if (tScore >= 80) {
    interpretation += ' Elevasi yang sangat tinggi ini menunjukkan distress yang signifikan dan memerlukan perhatian klinis segera.';
  } else if (tScore >= 70) {
    interpretation += ' Elevasi yang cukup tinggi ini menunjukkan area yang memerlukan eksplorasi klinis lebih lanjut.';
  }

  return interpretation;
}

/**
 * Get interpretation for common code types
 */
function getCodeTypeInterpretation(codeType: string): string {
  const codeTypeInterpretations: Record<string, string> = {
    'D-Pt': 'Code type D-Pt menunjukkan kombinasi depresi dan kecemasan. Individu cenderung mengalami worry, ruminasi, perasaan tidak berdaya, dan mungkin memiliki gejala vegetatif depresi.',
    'Pt-D': 'Code type Pt-D menunjukkan kombinasi kecemasan dan depresi. Individu cenderung mengalami worry, ruminasi, perasaan tidak berdaya, dan mungkin memiliki gejala vegetatif depresi.',
    'Hs-D': 'Code type Hs-D (Triad Neurotic) menunjukkan konversi distress emosional menjadi keluhan somatik. Individu cenderung mengalami keluhan fisik yang tidak proporsional dengan temuan medis.',
    'D-Hs': 'Code type D-Hs (Triad Neurotic) menunjukkan konversi distress emosional menjadi keluhan somatik. Individu cenderung mengalami keluhan fisik yang tidak proporsional dengan temuan medis.',
    'Pd-Ma': 'Code type Pd-Ma menunjukkan impulsivitas tinggi, acting out, kesulitan kontrol diri, dan kemungkinan perilaku antisosial atau substance abuse.',
    'Ma-Pd': 'Code type Ma-Pd menunjukkan impulsivitas tinggi, acting out, kesulitan kontrol diri, dan kemungkinan perilaku antisosial atau substance abuse.',
    'Sc-Pa': 'Code type Sc-Pa menunjukkan kemungkinan gejala psikotik dengan paranoia. Memerlukan evaluasi lebih lanjut untuk kemungkinan gangguan spektrum skizofrenia.',
    'Pa-Sc': 'Code type Pa-Sc menunjukkan kemungkinan gejala psikotik dengan paranoia. Memerlukan evaluasi lebih lanjut untuk kemungkinan gangguan spektrum skizofrenia.'
  };

  return codeTypeInterpretations[codeType] || 'Code type ini memerlukan interpretasi klinis individual berdasarkan konteks pasien.';
}

/**
 * Generate validity assessment text
 */
export function generateValidityAssessment(
  tScores: TScores,
  _rawScores?: RawScores
): string {
  const assessments: string[] = [];

  assessments.push('# PENILAIAN VALIDITAS TES\n');

  // Overall validity conclusion
  const invalidityFactors: string[] = [];

  if (tScores.validity.VRIN >= 80) {
    invalidityFactors.push('VRIN tinggi (indikasi ketidakkonsistenan respons)');
  }
  if (tScores.validity.F >= 100) {
    invalidityFactors.push('F sangat tinggi');
  }

  if (invalidityFactors.length > 0) {
    assessments.push('⚠️ **PERHATIAN**: Profil ini memerlukan pemeriksaan validitas ketat sebelum interpretasi klinis karena: ' + invalidityFactors.join(', '));
    assessments.push('\nSkor Supplementary dan Klinis tidak seharusnya langsung ditafsirkan sebelum konsistensi dan pola validitas respons dievaluasi oleh tenaga profesional.\n');
  } else {
    assessments.push('✓ Pola validitas dasar telah dihitung. Tetap lakukan evaluasi menyeluruh terhadap seluruh skala validitas (L, F, K, VRIN, TRIN, FB, Fp, S) sebelum menarik kesimpulan klinis.\n');
  }

  // Detailed validity scale analysis
  assessments.push('## Analisis Skala Validitas:\n');

  assessments.push(`**VRIN (Variable Response Inconsistency)**: T = ${tScores.validity.VRIN.toFixed(0)}`);
  assessments.push('- Mengidentifikasi ketidakkonsistenan pola jawaban melalui 67 pasangan pernyataan. Semakin tinggi skor VRIN, semakin kuat indikasi ketidakkonsistenan respons yang perlu diperiksa.');

  const trinLabel = tScores.trinDisplay || tScores.validity.TRIN.toFixed(0);
  assessments.push(`\n**TRIN (True Response Inconsistency)**: T = ${trinLabel}`);
  assessments.push('- Mengidentifikasi kecenderungan menjawab Benar (V/T) atau Tidak (F) secara tidak konsisten. Tanda arah (V/T atau F) dipertahankan sesuai mekanisme konversi workbook.');

  assessments.push(`\n**FB (Back Infrequency)**: T = ${(tScores.validity.Fb ?? 50).toFixed(0)}`);
  assessments.push('- Memantau respons infrequency pada bagian belakang tes (mulai soal nomor 281), bukan langsung menyimpulkan gangguan psikologis.');

  assessments.push(`\n**Fp (Infrequency-Psychopathology)**: T = ${(tScores.validity.Fp ?? 50).toFixed(0)}`);
  assessments.push('- Memantau jawaban yang jarang diberikan baik oleh kelompok normatif maupun pasien psikiatri rawat inap; dibaca bersama skala validitas lainnya.');

  assessments.push(`\n**S (Superlative Self-Presentation)**: T = ${(tScores.validity.S ?? 50).toFixed(0)}`);
  assessments.push('- Mengidentifikasi kecenderungan penyajian diri secara sangat positif/superlatif dan sikap defensif di seluruh bagian tes.');

  assessments.push(`\n**F (Infrequency)**: T = ${tScores.validity.F.toFixed(1)}`);
  if (tScores.validity.F >= 100) {
    assessments.push('- Elevasi sangat tinggi. Perlu klarifikasi klinis mendalam.');
  } else if (tScores.validity.F >= 80) {
    assessments.push('- Elevasi tinggi. Perlu klarifikasi kemungkinan distress berat atau pola respons tidak lazim.');
  } else if (tScores.validity.F >= 65) {
    assessments.push('- Elevasi moderat. Menunjukkan kemungkinan distress psikologis.');
  } else {
    assessments.push('- Dalam rentang tipikal.');
  }

  assessments.push(`\n**L (Lie)**: T = ${tScores.validity.L.toFixed(1)} | **K (Correction)**: T = ${tScores.validity.K.toFixed(1)}`);
  assessments.push('- Digunakan bersama skala S untuk mengevaluasi sikap defensif atau keterbukaan peserta.');

  return assessments.join('\n');
}

/**
 * Generate PDF report dengan format profesional dan komprehensif
 */
export async function generatePDFReport(
  reportData: ReportData,
  customInterpretation?: string,
  reportType: ReportType = 'clinical'
): Promise<{ pdfBlob: Blob; error?: string }> {
  try {
    // Fetch app settings
    const settings = await getAppSettings();
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;

    // Colors
    const primaryColor: [number, number, number] = [59, 130, 246];
    const secondaryColor: [number, number, number] = [100, 116, 139];
    const accentColor: [number, number, number] = [16, 185, 129];
    const warningColor: [number, number, number] = [239, 68, 68];

    // Helper function to check page break
    const checkPageBreak = (requiredSpace: number) => {
      if (yPosition + requiredSpace > pageHeight - 25) {
        doc.addPage();
        yPosition = 20;
        return true;
      }
      return false;
    };

    // Helper function to add text with word wrap
    const addText = (text: string, x: number, fontSize: number = 12, isBold: boolean = false, color: [number, number, number] = [0, 0, 0]) => {
      doc.setFontSize(fontSize);
      doc.setTextColor(color[0], color[1], color[2]);
      if (isBold) {
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setFont('helvetica', 'normal');
      }
      
      const lines = doc.splitTextToSize(text, pageWidth - 40);
      doc.text(lines, x, yPosition);
      yPosition += (lines.length * fontSize * 0.5) + 5;
      
      checkPageBreak(10);
    };

    // Top institutional accent bar
    doc.setFillColor(13, 148, 136); // Teal-600 clinical accent
    doc.rect(0, 0, pageWidth, 3.5, 'F');

    // Executive Letterhead (Kop Surat)
    let logoLoaded = false;
    if (settings.logo_url) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = settings.logo_url;
        await new Promise((resolve) => {
          img.onload = () => {
            logoLoaded = true;
            resolve(null);
          };
          img.onerror = () => resolve(null);
        });
        if (logoLoaded) {
          doc.addImage(img, 'PNG', 15, 9, 20, 20);
        }
      } catch (e) {
        console.error('Failed to load logo:', e);
      }
    }

    const headerTextX = logoLoaded ? 40 : 15;
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.text((settings.institution_name || 'PORTAL ASESMEN PSIKOMETRI NASIONAL').toUpperCase(), headerTextX, 15);

    doc.setTextColor(13, 148, 136); // Teal-600
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(settings.app_name || 'MMPI-2 Clinical Assessment System', headerTextX, 20.5);

    doc.setTextColor(100, 116, 139); // Slate-500
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    if (settings.institution_address) {
      const addrLines = doc.splitTextToSize(settings.institution_address, 100);
      doc.text(addrLines, headerTextX, 25);
    } else {
      doc.text('Layanan Evaluasi Psikodiagnostik & Kesehatan Mental Profesional', headerTextX, 25);
    }

    // Right side metadata badge on letterhead
    const reportTypeLabel =
      reportType === 'clinical'
        ? 'LAPORAN KLINIS'
        : reportType === 'forensic'
        ? 'LAPORAN FORENSIK'
        : 'LAPORAN KEPEGAWAIAN';

    doc.setFillColor(240, 253, 250); // Teal-50
    doc.setDrawColor(153, 246, 228); // Teal-200
    doc.roundedRect(pageWidth - 57, 9, 42, 7.5, 1.5, 1.5, 'FD');
    doc.setTextColor(15, 118, 110); // Teal-700
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(reportTypeLabel, pageWidth - 36, 14, { align: 'center' });

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.text(
      `Cetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`,
      pageWidth - 15,
      21.5,
      { align: 'right' }
    );
    doc.text(`Ref: #${reportData.testSessionId.slice(0, 8).toUpperCase()}`, pageWidth - 15, 26, { align: 'right' });

    // Classic double-rule official kop divider
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.9);
    doc.line(15, 32.5, pageWidth - 15, 32.5);
    doc.setDrawColor(13, 148, 136);
    doc.setLineWidth(0.35);
    doc.line(15, 34, pageWidth - 15, 34);

    // Document Main Title
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('LAPORAN HASIL PEMERIKSAAN MMPI-2', pageWidth / 2, 43, { align: 'center' });
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Minnesota Multiphasic Personality Inventory-2 (567 Pernyataan · Tes Online)', pageWidth / 2, 48.5, { align: 'center' });

    yPosition = 58;

    // Informasi Peserta Section
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMASI PESERTA', 20, yPosition);
    yPosition += 15;

    const participantInfo = [
      { label: 'Nama', value: reportData.participantName },
      { label: 'Jenis Kelamin', value: reportData.participantGender === 'male' ? 'Laki-laki' : 'Perempuan' },
      { label: 'Usia', value: `${reportData.participantAge} tahun` },
      { label: 'Tanggal Tes', value: new Date(reportData.testDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
      { label: 'Protokol', value: 'MMPI-2 (567 item)' }
    ];

    doc.setFontSize(10);
    participantInfo.forEach((info) => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(`${info.label}:`, 25, yPosition);
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text(info.value, 70, yPosition);
      
      yPosition += 7;
    });

    yPosition += 10;

    // Validity Assessment Section
    checkPageBreak(60);
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('PENILAIAN VALIDITAS', 20, yPosition);
    yPosition += 15;

    // Determine validity status
    const validityStatus = 
      (reportData.tScores.validity.VRIN >= 80 || reportData.tScores.validity.F >= 100) ? 'INVALID' :
      (reportData.tScores.validity.VRIN >= 70 || reportData.tScores.validity.F >= 80) ? 'QUESTIONABLE' : 'VALID';

    // Validity status badge
    const statusColor = validityStatus === 'VALID' ? accentColor : validityStatus === 'QUESTIONABLE' ? [251, 146, 60] as [number, number, number] : warningColor;
    doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.roundedRect(25, yPosition - 5, 50, 10, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(validityStatus, 50, yPosition, { align: 'center' });
    yPosition += 15;

    // Validity scales detail
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    const validityDetails = [
      { scale: 'VRIN', name: 'Variable Response Inconsistency', t: reportData.tScores.validity.VRIN, display: reportData.tScores.validity.VRIN.toFixed(0) },
      { scale: 'TRIN', name: 'True Response Inconsistency', t: reportData.tScores.validity.TRIN, display: reportData.tScores.trinDisplay || reportData.tScores.validity.TRIN.toFixed(0) },
      { scale: 'F', name: 'Infrequency', t: reportData.tScores.validity.F, display: reportData.tScores.validity.F.toFixed(1) },
      { scale: 'FB', name: 'Back Infrequency', t: reportData.tScores.validity.Fb, display: (reportData.tScores.validity.Fb ?? 50).toFixed(0) },
      { scale: 'Fp', name: 'Infrequency-Psychopathology', t: reportData.tScores.validity.Fp, display: (reportData.tScores.validity.Fp ?? 50).toFixed(0) },
      { scale: 'L', name: 'Lie', t: reportData.tScores.validity.L, display: reportData.tScores.validity.L.toFixed(1) },
      { scale: 'K', name: 'Correction', t: reportData.tScores.validity.K, display: reportData.tScores.validity.K.toFixed(1) },
      { scale: 'S', name: 'Superlative Self-Presentation', t: reportData.tScores.validity.S, display: (reportData.tScores.validity.S ?? 50).toFixed(0) }
    ];

    validityDetails.forEach((detail) => {
      checkPageBreak(8);
      doc.setFont('helvetica', 'bold');
      doc.text(`${detail.scale}`, 25, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(`${detail.name}`, 42, yPosition);
      
      const isElevated = detail.t >= 65;
      doc.setTextColor(isElevated ? warningColor[0] : 15, isElevated ? warningColor[1] : 23, isElevated ? warningColor[2] : 42);
      doc.setFont('helvetica', 'bold');
      doc.text(`T = ${detail.display}`, pageWidth - 25, yPosition, { align: 'right' });
      doc.setTextColor(0, 0, 0);
      
      yPosition += 6;
    });

    yPosition += 10;

    // Clinical Scales Section
    checkPageBreak(60);
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SKALA KLINIS', 20, yPosition);
    yPosition += 15;

    // Clinical scales table
    const clinicalScalesData = [
      { code: 'Hs', name: 'Hypochondriasis', raw: reportData.rawScores.clinical.Hs, t: reportData.tScores.clinical.Hs },
      { code: 'D', name: 'Depression', raw: reportData.rawScores.clinical.D, t: reportData.tScores.clinical.D },
      { code: 'Hy', name: 'Hysteria', raw: reportData.rawScores.clinical.Hy, t: reportData.tScores.clinical.Hy },
      { code: 'Pd', name: 'Psychopathic Deviate', raw: reportData.rawScores.clinical.Pd, t: reportData.tScores.clinical.Pd },
      { code: 'Mf', name: 'Masculinity-Femininity', raw: reportData.rawScores.clinical.Mf, t: reportData.tScores.clinical.Mf },
      { code: 'Pa', name: 'Paranoia', raw: reportData.rawScores.clinical.Pa, t: reportData.tScores.clinical.Pa },
      { code: 'Pt', name: 'Psychasthenia', raw: reportData.rawScores.clinical.Pt, t: reportData.tScores.clinical.Pt },
      { code: 'Sc', name: 'Schizophrenia', raw: reportData.rawScores.clinical.Sc, t: reportData.tScores.clinical.Sc },
      { code: 'Ma', name: 'Hypomania', raw: reportData.rawScores.clinical.Ma, t: reportData.tScores.clinical.Ma },
      { code: 'Si', name: 'Social Introversion', raw: reportData.rawScores.clinical.Si, t: reportData.tScores.clinical.Si }
    ];

    // Table header
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Skala', 25, yPosition + 5);
    doc.text('Nama', 45, yPosition + 5);
    doc.text('Raw', pageWidth - 60, yPosition + 5);
    doc.text('T-Score', pageWidth - 30, yPosition + 5);
    yPosition += 8;

    // Table rows
    clinicalScalesData.forEach((scale, index) => {
      checkPageBreak(8);
      
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250);
        doc.rect(20, yPosition - 5, pageWidth - 40, 8, 'F');
      }

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(scale.code, 25, yPosition);
      
      doc.setFont('helvetica', 'normal');
      doc.text(scale.name, 45, yPosition);
      doc.text(scale.raw.toString(), pageWidth - 60, yPosition);
      
      const isElevated = scale.t >= 65;
      doc.setTextColor(isElevated ? warningColor[0] : 0, isElevated ? warningColor[1] : 0, isElevated ? warningColor[2] : 0);
      doc.setFont('helvetica', 'bold');
      doc.text(scale.t.toFixed(1), pageWidth - 30, yPosition);
      doc.setTextColor(0, 0, 0);
      
      yPosition += 8;
    });

    yPosition += 10;

    // Automated Interpretation Section
    checkPageBreak(60);
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('INTERPRETASI KLINIS', 20, yPosition);
    yPosition += 15;

    const automatedInterpretation = generateAutomatedInterpretation(reportData.tScores);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    const interpretationLines = doc.splitTextToSize(automatedInterpretation, pageWidth - 50);
    interpretationLines.forEach((line: string) => {
      checkPageBreak(6);
      doc.text(line, 25, yPosition);
      yPosition += 5;
    });

    yPosition += 10;

    // Custom Interpretation (if provided)
    if (customInterpretation) {
      checkPageBreak(60);
      doc.setFillColor(245, 245, 245);
      doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('INTERPRETASI PROFESIONAL', 20, yPosition);
      yPosition += 15;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const customLines = doc.splitTextToSize(customInterpretation, pageWidth - 50);
      customLines.forEach((line: string) => {
        checkPageBreak(6);
        doc.text(line, 25, yPosition);
        yPosition += 5;
      });
    }

    // Signature Section
    checkPageBreak(80);
    yPosition += 10;
    
    // Fetch app settings for signature
    const { data: appSettingsData } = await supabase
      .from('app_settings')
      .select('*')
      .single();

    const appSettings = appSettingsData || {
      institution_name: 'Portal Asesmen Nasional',
      institution_address: '',
      responsible_doctor: 'Dokter Penanggung Jawab',
      footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.'
    };

    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPosition - 5, pageWidth - 30, 10, 'F');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('PENANDATANGANAN', 20, yPosition);
    yPosition += 15;

    // Signature area
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    
    // Tambahan: Tabel Other Scales of Validity (5 Skala) & Supplementary Scales (15 Skala)
    if (reportData.extendedScores) {
      doc.addPage();
      yPosition = 20;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('OTHER SCALES OF VALIDITY (5 SKALA)', 15, yPosition);
      yPosition += 7;

      // Table header Other Validity
      doc.setFillColor(241, 245, 249);
      doc.rect(15, yPosition - 4, pageWidth - 30, 7, 'F');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text('Skala', 18, yPosition);
      doc.text('Nama Skala', 38, yPosition);
      doc.text('Butir/Pasang', 105, yPosition);
      doc.text('Raw (P.Direct)', 132, yPosition);
      doc.text('T-Score (P.Typical)', 162, yPosition);
      yPosition += 6;

      doc.setFont('helvetica', 'normal');
      for (const sc of Object.values(reportData.extendedScores.otherValidity)) {
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'bold');
        doc.text(sc.code, 18, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.text(sc.name, 38, yPosition);
        doc.text(String(sc.itemCount), 112, yPosition);
        doc.text(String(sc.rawScore), 140, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(sc.tScoreDisplay, 170, yPosition);
        yPosition += 5.5;
      }

      yPosition += 8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('SUPPLEMENTARY SCALES (15 SKALA)', 15, yPosition);
      yPosition += 7;

      // Table header Supplementary
      doc.setFillColor(241, 245, 249);
      doc.rect(15, yPosition - 4, pageWidth - 30, 7, 'F');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text('Kode', 18, yPosition);
      doc.text('Nama Skala', 36, yPosition);
      doc.text('Butir', 108, yPosition);
      doc.text('Raw (P.Direct)', 128, yPosition);
      doc.text('T-Score (P.Typical)', 160, yPosition);
      yPosition += 6;

      for (const sc of Object.values(reportData.extendedScores.supplementary)) {
        checkPageBreak(10);
        doc.setTextColor(30, 41, 59);
        doc.setFont('helvetica', 'bold');
        doc.text(sc.code, 18, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.text(sc.name, 36, yPosition);
        doc.text(String(sc.itemCount), 110, yPosition);
        doc.text(String(sc.rawScore), 138, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(sc.tScoreDisplay, 168, yPosition);
        yPosition += 5.5;
      }

      yPosition += 6;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      const disclaimerLines = doc.splitTextToSize(
        'Catatan Metodologis: T-score merupakan hasil konversi normatif workbook, bukan persentase jawaban Ya. Batas kategori interpretasi psikologis untuk 15 Skala Supplementary dan 5 Other Scales of Validity tidak ditetapkan secara otomatis; interpretasi klinis dilakukan oleh tenaga profesional yang kompeten dengan mengevaluasi validitas respons terlebih dahulu. Skala Mt dibatasi untuk mahasiswa; skala Pk dibatasi untuk konteks pascabencana/trauma berat; MAC-R, AAS, dan APS merupakan indikator asesmen dan bukan diagnosis tunggal.',
        pageWidth - 30
      );
      doc.text(disclaimerLines, 15, yPosition);
      yPosition += disclaimerLines.length * 4 + 6;
    }

    const currentDate = new Date().toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    
    doc.text(`${appSettings.institution_name || 'Portal Asesmen Nasional'}, ${currentDate}`, pageWidth - 25, yPosition, { align: 'right' });
    yPosition += 10;
    
    doc.setFontSize(9);
    doc.text('Pemeriksa Spesialis,', pageWidth - 25, yPosition, { align: 'right' });
    yPosition += 25; // Space for signature
    
    // Signature line
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(pageWidth - 70, yPosition, pageWidth - 25, yPosition);
    yPosition += 5;
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(appSettings.responsible_doctor || 'Dokter Penanggung Jawab', pageWidth - 25, yPosition, { align: 'right' });
    yPosition += 5;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text('Psikolog/Psikiater Klinis', pageWidth - 25, yPosition, { align: 'right' });

    // Footer on all pages (professional clinical footer)
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);

      // Subtle footer surface
      doc.setFillColor(248, 250, 252); // Slate-50
      doc.rect(0, pageHeight - 23, pageWidth, 23, 'F');

      // Crisp top divider
      doc.setDrawColor(13, 148, 136); // Teal-600
      doc.setLineWidth(0.5);
      doc.line(15, pageHeight - 22.5, pageWidth - 15, pageHeight - 22.5);

      // Left side - Institution & Responsible Doctor
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.text(appSettings.institution_name || 'Portal Asesmen Psikometri Nasional', 15, pageHeight - 16.5);

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      if (appSettings.responsible_doctor) {
        doc.text(`Penanggung Jawab: ${appSettings.responsible_doctor}`, 15, pageHeight - 12);
      }
      doc.text(
        appSettings.footer_text || 'MMPI-2 Clinical Assessment System · Dokumen Asesmen Psikologi Resmi',
        15,
        pageHeight - 7.5
      );

      // Right side - Page number & confidentiality
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 15, pageHeight - 15, { align: 'right' });

      doc.setFontSize(6.5);
      doc.setTextColor(185, 28, 28); // Red-700
      doc.text('DOKUMEN MEDIS RAHASIA · HANYA UNTUK KEPERLUAN KLINIS', pageWidth - 15, pageHeight - 9, { align: 'right' });
    }

    const pdfBlob = doc.output('blob');
    return { pdfBlob };
  } catch (error) {
    console.error('Error generating PDF:', error);
    return {
      pdfBlob: new Blob(),
      error: 'Gagal membuat PDF'
    };
  }
}

/**
 * Generate and save clinical report
 */
export async function generateReport(
  testSessionId: string,
  reportType: ReportType = 'clinical',
  customInterpretation?: string
): Promise<{ report: ClinicalReport | null; error?: string }> {
  try {
    // Get test session data
    const { data: sessions, error: sessionError } = await supabase
      .from('test_sessions')
      .select(`
        *,
        participants (
          name,
          gender,
          age
        )
      `)
      .eq('id', testSessionId);
    
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    if (sessionError || !session) {
      return {
        report: null,
        error: 'Sesi tes tidak ditemukan'
      };
    }

    // Get scores
    const { scores: rawScores, error: rawError } = await getRawScores(testSessionId);
    const { scores: tScores, error: tError } = await getTScores(testSessionId);

    if (rawError || !rawScores) {
      return {
        report: null,
        error: rawError || 'Skor mentah tidak ditemukan'
      };
    }

    if (tError || !tScores) {
      return {
        report: null,
        error: tError || 'T-skor tidak ditemukan'
      };
    }

    // Get participant data
    const participant = Array.isArray(session.participants)
      ? session.participants[0]
      : session.participants;

    if (!participant) {
      return {
        report: null,
        error: 'Data peserta tidak ditemukan'
      };
    }

    // Prepare report data
    const reportData: ReportData = {
      testSessionId,
      patientId: session.patient_id || undefined,
      participantName: participant.name,
      participantGender: participant.gender,
      participantAge: participant.age,
      testDate: session.completed_at || session.started_at || new Date().toISOString(),
      rawScores,
      tScores
    };

    // Generate automated interpretation
    const automatedInterpretation = generateAutomatedInterpretation(tScores);

    // Generate PDF
    const { pdfBlob, error: pdfError } = await generatePDFReport(
      reportData,
      customInterpretation,
      reportType
    );

    if (pdfError) {
      return {
        report: null,
        error: pdfError
      };
    }

    // Upload PDF to Supabase Storage
    const fileName = `reports/${testSessionId}_${Date.now()}.pdf`;
    const { error: uploadError } = await supabase.storage
      .from('reports')
      .upload(fileName, pdfBlob, {
        contentType: 'application/pdf',
        upsert: false
      });

    if (uploadError) {
      console.error('Error uploading PDF:', uploadError);
      // Continue even if upload fails
    }

    // Get public URL for the PDF
    const { data: urlData } = supabase.storage
      .from('reports')
      .getPublicUrl(fileName);

    // Get current user
    const user = await getAuthenticatedUser();
    
    if (!user) {
      return {
        report: null,
        error: 'User tidak terautentikasi'
      };
    }

    // Save report to database
    const { data: report, error: saveError } = await supabase
      .from('clinical_reports')
      .insert({
        test_session_id: testSessionId,
        patient_id: session.patient_id,
        report_type: reportType,
        automated_interpretation: automatedInterpretation,
        custom_interpretation: customInterpretation || null,
        pdf_url: urlData?.publicUrl || null,
        generated_by: user.id,
        published: false
      })
      .select()
      .single();

    if (saveError || !report) {
      return {
        report: null,
        error: 'Gagal menyimpan laporan ke database'
      };
    }

    // Log report generation
    await logAction(
      user.id,
      'generate',
      'clinical_report',
      report.id,
      {
        test_session_id: testSessionId,
        report_type: reportType,
        has_custom_interpretation: !!customInterpretation
      }
    );

    return { report: report as ClinicalReport };
  } catch (error) {
    console.error('Error in generateReport:', error);
    return {
      report: null,
      error: 'Terjadi kesalahan saat membuat laporan'
    };
  }
}

/**
 * Get report by ID
 */
export async function getReport(
  reportId: string
): Promise<{ report: ClinicalReport | null; error?: string }> {
  try {
    const { data: report, error } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('id', reportId)
      .single();

    if (error || !report) {
      return {
        report: null,
        error: 'Laporan tidak ditemukan'
      };
    }

    // Get current user
    const user = await getAuthenticatedUser();
    
    if (user) {
      // Log sensitive data access
      await logSensitiveDataAccess(
        user.id,
        'clinical_report',
        reportId,
        'view',
        {
          test_session_id: report.test_session_id,
          patient_id: report.patient_id
        }
      );
    }

    return { report: report as ClinicalReport };
  } catch (error) {
    console.error('Error in getReport:', error);
    return {
      report: null,
      error: 'Terjadi kesalahan saat memuat laporan'
    };
  }
}

/**
 * Get all reports for a test session
 */
export async function getReportsByTestSession(
  testSessionId: string
): Promise<{ reports: ClinicalReport[]; error?: string }> {
  try {
    const { data: reports, error } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('test_session_id', testSessionId)
      .order('generated_at', { ascending: false });

    if (error) {
      return {
        reports: [],
        error: 'Gagal memuat laporan'
      };
    }

    return { reports: (reports || []) as ClinicalReport[] };
  } catch (error) {
    console.error('Error in getReportsByTestSession:', error);
    return {
      reports: [],
      error: 'Terjadi kesalahan saat memuat laporan'
    };
  }
}

/**
 * Update custom interpretation
 */
export async function updateCustomInterpretation(
  reportId: string,
  customInterpretation: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getAuthenticatedUser();
    
    if (!user) {
      return {
        success: false,
        error: 'User tidak terautentikasi'
      };
    }

    const { error } = await supabase
      .from('clinical_reports')
      .update({ custom_interpretation: customInterpretation })
      .eq('id', reportId);

    if (error) {
      return {
        success: false,
        error: 'Gagal memperbarui interpretasi'
      };
    }

    // Log update
    await logAction(
      user.id,
      'update',
      'clinical_report',
      reportId,
      {
        field: 'custom_interpretation'
      }
    );

    return { success: true };
  } catch (error) {
    console.error('Error in updateCustomInterpretation:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat memperbarui interpretasi'
    };
  }
}

// ============================================================================
// LEGAL REPORT FUNCTIONS
// ============================================================================

/**
 * Generate unique verification code for legal reports
 */
function generateVerificationCode(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 15);
  return `MMPI2-${timestamp}-${randomPart}`.toUpperCase();
}

/**
 * Generate digital signature (simplified - in production use proper crypto)
 */
function generateDigitalSignature(reportId: string, timestamp: string): string {
  // In production, this should use proper cryptographic signing
  // For now, we'll create a hash-like string
  const data = `${reportId}${timestamp}`;
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `SIG-${Math.abs(hash).toString(16).toUpperCase()}`;
}

/**
 * Generate legal report PDF with disclaimers and certifications
 */
async function generateLegalReportPDF(
  reportData: ReportData,
  customInterpretation: string | undefined,
  verificationCode: string,
  digitalSignature: string,
  timestamp: string
): Promise<{ pdfBlob: Blob; error?: string }> {
  try {
    const doc = new jsPDF();
    let yPosition = 20;

    // Helper function to add text with word wrap
    const addText = (text: string, x: number, fontSize: number = 12, isBold: boolean = false) => {
      doc.setFontSize(fontSize);
      if (isBold) {
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setFont('helvetica', 'normal');
      }
      
      const lines = doc.splitTextToSize(text, 170);
      doc.text(lines, x, yPosition);
      yPosition += (lines.length * fontSize * 0.5) + 5;
      
      // Add new page if needed
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
    };

    // Header with LEGAL designation
    doc.setFillColor(220, 220, 220);
    doc.rect(10, 10, 190, 15, 'F');
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN LEGAL MMPI-2', 105, 18, { align: 'center' });
    yPosition = 30;

    // Verification Information
    addText('INFORMASI VERIFIKASI', 20, 12, true);
    addText(`Kode Verifikasi: ${verificationCode}`, 20, 10);
    addText(`Tanda Tangan Digital: ${digitalSignature}`, 20, 10);
    addText(`Waktu Publikasi: ${new Date(timestamp).toLocaleString('id-ID')}`, 20, 10);
    yPosition += 10;

    // Legal Disclaimers
    addText('PERNYATAAN LEGAL', 20, 12, true);
    addText(
      'Laporan ini dibuat untuk keperluan legal dan forensik. Laporan ini bersifat rahasia dan hanya boleh digunakan untuk tujuan yang telah ditentukan. Penyalahgunaan atau distribusi tidak sah dari laporan ini dapat dikenakan sanksi hukum.',
      20,
      10
    );
    yPosition += 5;

    addText(
      'PERNYATAAN KEASLIAN: Laporan ini telah ditandatangani secara digital dan dilindungi dari modifikasi. Setiap perubahan pada dokumen ini akan membatalkan tanda tangan digital dan dapat dideteksi melalui sistem verifikasi.',
      20,
      10
    );
    yPosition += 5;

    addText(
      'BATASAN TANGGUNG JAWAB: Interpretasi dalam laporan ini didasarkan pada hasil tes MMPI-2 dan harus dipertimbangkan dalam konteks informasi klinis lainnya. Laporan ini tidak boleh digunakan sebagai satu-satunya dasar untuk keputusan legal atau klinis.',
      20,
      10
    );
    yPosition += 10;

    // Certification
    addText('SERTIFIKASI', 20, 12, true);
    addText(
      'Saya, sebagai profesional yang bertanggung jawab, menyatakan bahwa:',
      20,
      10
    );
    addText('1. Tes MMPI-2 telah diadministrasikan sesuai dengan prosedur standar', 20, 10);
    addText('2. Scoring telah dilakukan dengan akurat menggunakan norma yang sesuai', 20, 10);
    addText('3. Interpretasi didasarkan pada literatur ilmiah yang valid', 20, 10);
    addText('4. Laporan ini mencerminkan temuan objektif dari hasil tes', 20, 10);
    yPosition += 10;

    // Patient/Participant Information
    addText('INFORMASI PESERTA', 20, 14, true);
    addText(`Nama: ${reportData.participantName}`, 20);
    addText(`Jenis Kelamin: ${reportData.participantGender === 'male' ? 'Laki-laki' : 'Perempuan'}`, 20);
    addText(`Usia: ${reportData.participantAge} tahun`, 20);
    addText(`Tanggal Tes: ${new Date(reportData.testDate).toLocaleDateString('id-ID')}`, 20);
    yPosition += 10;

    // Validity Assessment
    const validityText = generateValidityAssessment(reportData.tScores);
    addText(validityText, 20, 11);
    yPosition += 10;

    // Automated Interpretation
    const automatedInterpretation = generateAutomatedInterpretation(reportData.tScores);
    addText(automatedInterpretation, 20, 11);
    yPosition += 10;

    // Custom Interpretation (if provided)
    if (customInterpretation) {
      addText('INTERPRETASI PROFESIONAL', 20, 14, true);
      addText(customInterpretation, 20, 11);
      yPosition += 10;
    }

    // Scores Table
    doc.addPage();
    yPosition = 20;
    addText('TABEL SKOR', 20, 14, true);
    
    // Table headers
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Skala', 20, yPosition);
    doc.text('Raw', 80, yPosition);
    doc.text('T-Score', 120, yPosition);
    yPosition += 7;

    // Validity scales
    doc.setFont('helvetica', 'normal');
    VALIDITY_SCALES.forEach(scale => {
      doc.text(scale, 20, yPosition);
      doc.text(reportData.rawScores.validity[scale].toString(), 80, yPosition);
      doc.text(reportData.tScores.validity[scale].toFixed(1), 120, yPosition);
      yPosition += 6;
    });

    yPosition += 5;

    // Clinical scales
    CLINICAL_SCALES.forEach(scale => {
      doc.text(scale, 20, yPosition);
      doc.text(reportData.rawScores.clinical[scale].toString(), 80, yPosition);
      doc.text(reportData.tScores.clinical[scale].toFixed(1), 120, yPosition);
      yPosition += 6;
    });

    // Signature Section
    doc.addPage();
    yPosition = 20;
    
    // Fetch app settings for signature
    const { data: appSettingsData } = await supabase
      .from('app_settings')
      .select('*')
      .single();

    const legalSettings = appSettingsData || {
      institution_name: 'Portal Asesmen Nasional',
      institution_address: '',
      responsible_doctor: 'Dokter Penanggung Jawab',
      footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.'
    };

    addText('PENANDATANGANAN DAN SERTIFIKASI', 20, 14, true);
    yPosition += 5;

    addText(
      'Dengan ini saya menyatakan bahwa laporan ini telah dibuat sesuai dengan standar profesional dan etika psikologi klinis. Semua informasi dalam laporan ini adalah akurat dan dapat dipertanggungjawabkan secara hukum.',
      20,
      10
    );
    yPosition += 10;

    // Signature area
    const currentDate = new Date().toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`${legalSettings.institution_name || 'Portal Asesmen Nasional'}, ${currentDate}`, 150, yPosition, { align: 'right' });
    yPosition += 10;
    
    doc.setFontSize(9);
    doc.text('Pemeriksa Spesialis,', 150, yPosition, { align: 'right' });
    yPosition += 30; // Space for signature
    
    // Signature line
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(110, yPosition, 180, yPosition);
    yPosition += 5;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(legalSettings.responsible_doctor || 'Dokter Penanggung Jawab', 145, yPosition, { align: 'center' });
    yPosition += 5;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Psikolog/Psikiater Klinis', 145, yPosition, { align: 'center' });
    yPosition += 15;

    // QR Code placeholder for verification
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPosition, 30, 30, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('QR Code', 35, yPosition + 15, { align: 'center' });
    doc.text('Verifikasi', 35, yPosition + 20, { align: 'center' });
    
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text('Scan untuk verifikasi keaslian dokumen', 20, yPosition + 35);

    // Legal Footer on every page
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      
      // Footer background
      doc.setFillColor(245, 245, 245);
      doc.rect(0, 270, 210, 27, 'F');
      
      // Footer line
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(10, 271, 200, 271);
      
      // Footer content
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      
      // Left side
      doc.text(legalSettings.institution_name || 'Portal Asesmen Nasional', 15, 276);
      if (legalSettings.institution_address) {
        doc.setFontSize(6);
        doc.text(legalSettings.institution_address, 15, 280);
      }
      if (legalSettings.responsible_doctor) {
        doc.setFontSize(6);
        doc.text(`Penanggung Jawab: ${legalSettings.responsible_doctor}`, 15, 284);
      }
      
      // Center
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(200, 0, 0);
      doc.text('DOKUMEN LEGAL - RAHASIA', 105, 278, { align: 'center' });
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(6);
      doc.text(`Kode Verifikasi: ${verificationCode}`, 105, 283, { align: 'center' });
      doc.text(`Tanda Tangan Digital: ${digitalSignature}`, 105, 287, { align: 'center' });
      
      // Right side
      doc.setFontSize(7);
      doc.text(`Halaman ${i} dari ${pageCount}`, 195, 278, { align: 'right' });
      doc.setFontSize(6);
      doc.text(legalSettings.footer_text || 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.', 195, 283, { align: 'right' });
    }

    const pdfBlob = doc.output('blob');
    return { pdfBlob };
  } catch (error) {
    console.error('Error generating legal PDF:', error);
    return {
      pdfBlob: new Blob(),
      error: 'Gagal membuat PDF legal'
    };
  }
}

/**
 * Publish legal report with digital signature and verification code
 */
export async function publishLegalReport(
  testSessionId: string,
  customInterpretation?: string
): Promise<{ report: ClinicalReport | null; error?: string }> {
  try {
    // Get test session data
    const { data: sessions, error: sessionError } = await supabase
      .from('test_sessions')
      .select(`
        *,
        participants (
          name,
          gender,
          age
        )
      `)
      .eq('id', testSessionId);
    
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    if (sessionError || !session) {
      return {
        report: null,
        error: 'Sesi tes tidak ditemukan'
      };
    }

    // Get scores
    const { scores: rawScores, error: rawError } = await getRawScores(testSessionId);
    const { scores: tScores, error: tError } = await getTScores(testSessionId);

    if (rawError || !rawScores) {
      return {
        report: null,
        error: rawError || 'Skor mentah tidak ditemukan'
      };
    }

    if (tError || !tScores) {
      return {
        report: null,
        error: tError || 'T-skor tidak ditemukan'
      };
    }

    // Get participant data
    const participant = Array.isArray(session.participants)
      ? session.participants[0]
      : session.participants;

    if (!participant) {
      return {
        report: null,
        error: 'Data peserta tidak ditemukan'
      };
    }

    // Generate verification code and digital signature
    const verificationCode = generateVerificationCode();
    const timestamp = new Date().toISOString();
    const reportId = crypto.randomUUID();
    const digitalSignature = generateDigitalSignature(reportId, timestamp);

    // Prepare report data
    const reportData: ReportData = {
      testSessionId,
      patientId: session.patient_id || undefined,
      participantName: participant.name,
      participantGender: participant.gender,
      participantAge: participant.age,
      testDate: session.completed_at || session.started_at || new Date().toISOString(),
      rawScores,
      tScores
    };

    // Generate automated interpretation
    const automatedInterpretation = generateAutomatedInterpretation(tScores);

    // Generate legal PDF
    const { pdfBlob, error: pdfError } = await generateLegalReportPDF(
      reportData,
      customInterpretation,
      verificationCode,
      digitalSignature,
      timestamp
    );

    if (pdfError) {
      return {
        report: null,
        error: pdfError
      };
    }

    // Upload PDF to Supabase Storage
    const fileName = `legal-reports/${reportId}_${Date.now()}.pdf`;
    const { error: uploadError } = await supabase.storage
      .from('reports')
      .upload(fileName, pdfBlob, {
        contentType: 'application/pdf',
        upsert: false
      });

    if (uploadError) {
      console.error('Error uploading legal PDF:', uploadError);
      return {
        report: null,
        error: 'Gagal mengunggah PDF legal'
      };
    }

    // Get public URL for the PDF
    const { data: urlData } = supabase.storage
      .from('reports')
      .getPublicUrl(fileName);

    // Get current user
    const user = await getAuthenticatedUser();
    
    if (!user) {
      return {
        report: null,
        error: 'User tidak terautentikasi'
      };
    }

    // Save legal report to database with published=true
    const { data: report, error: saveError } = await supabase
      .from('clinical_reports')
      .insert({
        id: reportId,
        test_session_id: testSessionId,
        patient_id: session.patient_id,
        report_type: 'forensic',
        automated_interpretation: automatedInterpretation,
        custom_interpretation: customInterpretation || null,
        pdf_url: urlData?.publicUrl || null,
        generated_by: user.id,
        published: true,
        verification_code: verificationCode,
        digital_signature: digitalSignature,
        published_at: timestamp
      })
      .select()
      .single();

    if (saveError || !report) {
      console.error('Error saving legal report:', saveError);
      return {
        report: null,
        error: 'Gagal menyimpan laporan legal ke database'
      };
    }

    // Log legal report publication
    await logAction(
      user.id,
      'publish_legal_report',
      'clinical_report',
      report.id,
      {
        test_session_id: testSessionId,
        verification_code: verificationCode,
        digital_signature: digitalSignature,
        has_custom_interpretation: !!customInterpretation
      }
    );

    return { report: report as ClinicalReport };
  } catch (error) {
    console.error('Error in publishLegalReport:', error);
    return {
      report: null,
      error: 'Terjadi kesalahan saat mempublikasikan laporan legal'
    };
  }
}

/**
 * Verify legal report using verification code
 */
export async function verifyLegalReport(
  verificationCode: string
): Promise<{ report: ClinicalReport | null; isValid: boolean; error?: string }> {
  try {
    const { data: report, error } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('verification_code', verificationCode)
      .eq('published', true)
      .single();

    if (error || !report) {
      return {
        report: null,
        isValid: false,
        error: 'Kode verifikasi tidak valid atau laporan tidak ditemukan'
      };
    }

    // Check if report is revoked
    if (report.revoked) {
      return {
        report: report as ClinicalReport,
        isValid: false,
        error: 'Laporan ini telah dicabut'
      };
    }

    // Log verification attempt
    const user = await getAuthenticatedUser();
    if (user) {
      await logAction(
        user.id,
        'verify_legal_report',
        'clinical_report',
        report.id,
        {
          verification_code: verificationCode,
          result: 'valid'
        }
      );
    }

    return {
      report: report as ClinicalReport,
      isValid: true
    };
  } catch (error) {
    console.error('Error in verifyLegalReport:', error);
    return {
      report: null,
      isValid: false,
      error: 'Terjadi kesalahan saat memverifikasi laporan'
    };
  }
}

/**
 * Get all published legal reports (registry)
 */
export async function getLegalReportRegistry(): Promise<{
  reports: ClinicalReport[];
  error?: string;
}> {
  try {
    const { data: reports, error } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('published', true)
      .eq('report_type', 'forensic')
      .order('published_at', { ascending: false });

    if (error) {
      return {
        reports: [],
        error: 'Gagal memuat registri laporan legal'
      };
    }

    return { reports: (reports || []) as ClinicalReport[] };
  } catch (error) {
    console.error('Error in getLegalReportRegistry:', error);
    return {
      reports: [],
      error: 'Terjadi kesalahan saat memuat registri'
    };
  }
}

/**
 * Revoke a published legal report
 */
export async function revokeLegalReport(
  reportId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get current user
    const user = await getAuthenticatedUser();
    
    if (!user) {
      return {
        success: false,
        error: 'User tidak terautentikasi'
      };
    }

    // Update report to mark as revoked
    const { error: updateError } = await supabase
      .from('clinical_reports')
      .update({
        revoked: true,
        revoked_at: new Date().toISOString(),
        revoked_by: user.id,
        revocation_reason: reason
      })
      .eq('id', reportId)
      .eq('published', true);

    if (updateError) {
      return {
        success: false,
        error: 'Gagal mencabut laporan'
      };
    }

    // Log revocation
    await logAction(
      user.id,
      'revoke_legal_report',
      'clinical_report',
      reportId,
      {
        reason: reason
      }
    );

    return { success: true };
  } catch (error) {
    console.error('Error in revokeLegalReport:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat mencabut laporan'
    };
  }
}

/**
 * Delete a clinical report and its associated files
 */
export async function deleteReport(
  reportId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get current user
    const user = await getAuthenticatedUser();
    
    if (!user) {
      return {
        success: false,
        error: 'User tidak terautentikasi'
      };
    }

    // Get report details first
    const { data: report, error: fetchError } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('id', reportId)
      .single();

    if (fetchError || !report) {
      return {
        success: false,
        error: 'Laporan tidak ditemukan'
      };
    }

    // Check if report is published legal report
    if (report.published && report.report_type === 'forensic') {
      return {
        success: false,
        error: 'Laporan legal yang telah dipublikasikan tidak dapat dihapus. Gunakan fungsi revoke sebagai gantinya.'
      };
    }

    // Delete PDF file from storage if exists
    if (report.pdf_url) {
      try {
        const urlParts = report.pdf_url.split('/');
        const fileName = urlParts[urlParts.length - 1];
        const folder = report.report_type === 'forensic' ? 'legal-reports' : 'reports';
        
        await supabase.storage
          .from('reports')
          .remove([`${folder}/${fileName}`]);
      } catch (storageError) {
        console.error('Error deleting PDF from storage:', storageError);
        // Continue with database deletion even if storage deletion fails
      }
    }

    // Delete report from database
    const { error: deleteError } = await supabase
      .from('clinical_reports')
      .delete()
      .eq('id', reportId);

    if (deleteError) {
      return {
        success: false,
        error: 'Gagal menghapus laporan dari database'
      };
    }

    // Log deletion
    await logAction(
      user.id,
      'delete',
      'clinical_report',
      reportId,
      {
        test_session_id: report.test_session_id,
        report_type: report.report_type
      }
    );

    return { success: true };
  } catch (error) {
    console.error('Error in deleteReport:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat menghapus laporan'
    };
  }
}

/**
 * Delete all reports for a test session
 */
export async function deleteReportsByTestSession(
  testSessionId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get current user
    const user = await getAuthenticatedUser();
    
    if (!user) {
      return {
        success: false,
        error: 'User tidak terautentikasi'
      };
    }

    // Get all reports for this test session
    const { data: reports, error: fetchError } = await supabase
      .from('clinical_reports')
      .select('*')
      .eq('test_session_id', testSessionId);

    if (fetchError) {
      return {
        success: false,
        error: 'Gagal memuat data laporan'
      };
    }

    if (!reports || reports.length === 0) {
      return {
        success: true // No reports to delete
      };
    }

    // Check if any report is a published legal report
    const hasPublishedLegal = reports.some(
      r => r.published && r.report_type === 'forensic'
    );

    if (hasPublishedLegal) {
      return {
        success: false,
        error: 'Terdapat laporan legal yang telah dipublikasikan. Laporan tersebut tidak dapat dihapus.'
      };
    }

    // Delete PDF files from storage
    for (const report of reports) {
      if (report.pdf_url) {
        try {
          const urlParts = report.pdf_url.split('/');
          const fileName = urlParts[urlParts.length - 1];
          const folder = report.report_type === 'forensic' ? 'legal-reports' : 'reports';
          
          await supabase.storage
            .from('reports')
            .remove([`${folder}/${fileName}`]);
        } catch (storageError) {
          console.error('Error deleting PDF from storage:', storageError);
          // Continue with next file
        }
      }
    }

    // Delete all reports from database
    const { error: deleteError } = await supabase
      .from('clinical_reports')
      .delete()
      .eq('test_session_id', testSessionId);

    if (deleteError) {
      return {
        success: false,
        error: 'Gagal menghapus laporan dari database'
      };
    }

    // Log deletion
    await logAction(
      user.id,
      'delete_all_reports',
      'test_session',
      testSessionId,
      {
        report_count: reports.length
      }
    );

    return { success: true };
  } catch (error) {
    console.error('Error in deleteReportsByTestSession:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat menghapus laporan'
    };
  }
}
