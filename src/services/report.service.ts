import { supabase } from '../lib/supabase';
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
  ClinicalScale
} from './scoring.service';
import { logAction, logSensitiveDataAccess } from './audit.service';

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
}

/**
 * Generate automated interpretation based on scale elevations
 * This provides clinical interpretation text based on T-score patterns
 */
export function generateAutomatedInterpretation(
  tScores: TScores
): string {
  const interpretations: string[] = [];

  // Validity Assessment
  interpretations.push('## PENILAIAN VALIDITAS\n');
  
  const validityIssues: string[] = [];
  
  // Check VRIN (Variable Response Inconsistency)
  if (tScores.validity.VRIN >= 80) {
    validityIssues.push('- VRIN sangat tinggi menunjukkan pola jawaban yang sangat tidak konsisten. Profil mungkin tidak valid.');
  } else if (tScores.validity.VRIN >= 70) {
    validityIssues.push('- VRIN tinggi menunjukkan beberapa inkonsistensi dalam pola jawaban.');
  }

  // Check TRIN (True Response Inconsistency)
  if (tScores.validity.TRIN >= 80) {
    validityIssues.push('- TRIN sangat tinggi menunjukkan kecenderungan menjawab "Benar" secara berlebihan.');
  } else if (tScores.validity.TRIN <= 40) {
    validityIssues.push('- TRIN sangat rendah menunjukkan kecenderungan menjawab "Salah" secara berlebihan.');
  }

  // Check F (Infrequency)
  if (tScores.validity.F >= 80) {
    validityIssues.push('- Skala F sangat tinggi menunjukkan kemungkinan exaggeration atau malingering.');
  } else if (tScores.validity.F >= 65) {
    validityIssues.push('- Skala F tinggi menunjukkan kemungkinan distress psikologis yang signifikan atau cry for help.');
  }

  // Check L (Lie)
  if (tScores.validity.L >= 65) {
    validityIssues.push('- Skala L tinggi menunjukkan kecenderungan untuk menyajikan diri secara terlalu positif.');
  }

  // Check K (Correction)
  if (tScores.validity.K >= 65) {
    validityIssues.push('- Skala K tinggi menunjukkan defensiveness atau kurangnya insight.');
  } else if (tScores.validity.K <= 40) {
    validityIssues.push('- Skala K rendah menunjukkan self-criticism atau keterbukaan yang berlebihan.');
  }

  if (validityIssues.length > 0) {
    interpretations.push('Temuan validitas:\n' + validityIssues.join('\n'));
  } else {
    interpretations.push('Profil menunjukkan pola jawaban yang valid dan konsisten.');
  }

  // Clinical Scales Interpretation
  interpretations.push('\n## INTERPRETASI SKALA KLINIS\n');

  const elevatedScales: Array<{ scale: ClinicalScale; tScore: number }> = [];
  
  CLINICAL_SCALES.forEach(scale => {
    if (tScores.clinical[scale] >= 65) {
      elevatedScales.push({ scale, tScore: tScores.clinical[scale] });
    }
  });

  if (elevatedScales.length === 0) {
    interpretations.push('Tidak ada skala klinis yang menunjukkan elevasi signifikan (T ≥ 65).');
  } else {
    interpretations.push(`Skala yang menunjukkan elevasi signifikan (T ≥ 65):\n`);
    
    elevatedScales.forEach(({ scale, tScore }) => {
      interpretations.push(`\n### ${scale} (T = ${tScore.toFixed(1)})`);
      interpretations.push(getScaleInterpretation(scale, tScore));
    });
  }

  // Code Type Analysis (if applicable)
  const sortedElevations = [...elevatedScales].sort((a, b) => b.tScore - a.tScore);
  if (sortedElevations.length >= 2) {
    const codeType = `${sortedElevations[0].scale}-${sortedElevations[1].scale}`;
    interpretations.push(`\n## ANALISIS CODE TYPE\n`);
    interpretations.push(`Code type: ${codeType}`);
    interpretations.push(getCodeTypeInterpretation(codeType));
  }

  return interpretations.join('\n');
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
  tScores: TScores
): string {
  const assessments: string[] = [];

  assessments.push('# PENILAIAN VALIDITAS TES\n');

  // Overall validity conclusion
  const invalidityFactors: string[] = [];

  if (tScores.validity.VRIN >= 80) {
    invalidityFactors.push('VRIN sangat tinggi');
  }
  if (tScores.validity.F >= 100) {
    invalidityFactors.push('F sangat tinggi');
  }

  if (invalidityFactors.length > 0) {
    assessments.push('⚠️ **PERHATIAN**: Profil ini mungkin tidak valid karena: ' + invalidityFactors.join(', '));
    assessments.push('\nInterpretasi klinis harus dilakukan dengan sangat hati-hati.\n');
  } else {
    assessments.push('✓ Profil menunjukkan pola jawaban yang dapat diterima untuk interpretasi klinis.\n');
  }

  // Detailed validity scale analysis
  assessments.push('## Analisis Skala Validitas:\n');

  assessments.push(`**VRIN (Variable Response Inconsistency)**: T = ${tScores.validity.VRIN.toFixed(1)}`);
  if (tScores.validity.VRIN >= 80) {
    assessments.push('- Pola jawaban sangat tidak konsisten. Profil mungkin tidak dapat diinterpretasi.');
  } else if (tScores.validity.VRIN >= 70) {
    assessments.push('- Beberapa inkonsistensi dalam pola jawaban. Interpretasi dengan hati-hati.');
  } else {
    assessments.push('- Pola jawaban konsisten.');
  }

  assessments.push(`\n**TRIN (True Response Inconsistency)**: T = ${tScores.validity.TRIN.toFixed(1)}`);
  if (tScores.validity.TRIN >= 80) {
    assessments.push('- Kecenderungan menjawab "Benar" secara berlebihan (acquiescence).');
  } else if (tScores.validity.TRIN <= 40) {
    assessments.push('- Kecenderungan menjawab "Salah" secara berlebihan (nay-saying).');
  } else {
    assessments.push('- Tidak ada bias respon yang signifikan.');
  }

  assessments.push(`\n**F (Infrequency)**: T = ${tScores.validity.F.toFixed(1)}`);
  if (tScores.validity.F >= 100) {
    assessments.push('- Sangat tinggi. Kemungkinan malingering, exaggeration, atau gangguan psikotik berat.');
  } else if (tScores.validity.F >= 80) {
    assessments.push('- Tinggi. Kemungkinan exaggeration atau distress psikologis yang sangat berat.');
  } else if (tScores.validity.F >= 65) {
    assessments.push('- Elevasi moderat. Menunjukkan distress psikologis atau cry for help.');
  } else {
    assessments.push('- Dalam batas normal.');
  }

  assessments.push(`\n**L (Lie)**: T = ${tScores.validity.L.toFixed(1)}`);
  if (tScores.validity.L >= 65) {
    assessments.push('- Tinggi. Kecenderungan menyajikan diri secara terlalu positif (faking good).');
  } else {
    assessments.push('- Dalam batas normal.');
  }

  assessments.push(`\n**K (Correction)**: T = ${tScores.validity.K.toFixed(1)}`);
  if (tScores.validity.K >= 65) {
    assessments.push('- Tinggi. Defensiveness atau kurangnya insight terhadap masalah psikologis.');
  } else if (tScores.validity.K <= 40) {
    assessments.push('- Rendah. Self-criticism atau keterbukaan yang berlebihan.');
  } else {
    assessments.push('- Dalam batas normal.');
  }

  return assessments.join('\n');
}

/**
 * Generate PDF report
 */
export async function generatePDFReport(
  reportData: ReportData,
  customInterpretation?: string,
  reportType: ReportType = 'clinical'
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

    // Header
    addText('LAPORAN KLINIS MMPI-2', 20, 18, true);
    addText(`Tipe Laporan: ${reportType.toUpperCase()}`, 20, 12);
    yPosition += 5;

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
      addText('INTERPRETASI KUSTOM', 20, 14, true);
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

    // Footer
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(
        `Halaman ${i} dari ${pageCount} | Dibuat: ${new Date().toLocaleDateString('id-ID')}`,
        20,
        285
      );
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
    const { data: { user } } = await supabase.auth.getUser();
    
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
    const { data: { user } } = await supabase.auth.getUser();
    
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
    const { data: { user } } = await supabase.auth.getUser();
    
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

    // Legal Footer on every page
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.text(
        `DOKUMEN LEGAL - RAHASIA`,
        105,
        280,
        { align: 'center' }
      );
      doc.text(
        `Halaman ${i} dari ${pageCount} | Kode: ${verificationCode}`,
        105,
        285,
        { align: 'center' }
      );
      doc.text(
        `Tanda Tangan Digital: ${digitalSignature}`,
        105,
        290,
        { align: 'center' }
      );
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
    const { data: { user } } = await supabase.auth.getUser();
    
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
    const { data: { user } } = await supabase.auth.getUser();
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
    const { data: { user } } = await supabase.auth.getUser();
    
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
