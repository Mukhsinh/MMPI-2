import type { TScores, ExtendedMMPI2Scores } from './scoring.service';

/**
 * Service untuk interpretasi hasil MMPI-2
 * Berdasarkan pemahaman skala MMPI-2 standar
 */

export interface ScaleInterpretation {
  scale_name: string;
  scale_full_name: string;
  t_score: number;
  level: 'Sangat Rendah' | 'Rendah' | 'Normal' | 'Tinggi' | 'Sangat Tinggi';
  interpretation: string;
  clinical_notes: string[];
}

export interface ValidityInterpretation {
  is_valid: boolean;
  concerns: string[];
  recommendations: string[];
}

export interface FullInterpretation {
  validity: ValidityInterpretation;
  clinical_scales: ScaleInterpretation[];
  summary: string;
  recommendations: string[];
}

// Nama lengkap skala
const SCALE_NAMES: Record<string, string> = {
  // Validity Scales
  'VRIN': 'Variable Response Inconsistency',
  'TRIN': 'True Response Inconsistency',
  'F': 'Infrequency',
  'Fb': 'Back Infrequency (FB)',
  'FB': 'Back Infrequency (FB)',
  'Fp': 'Infrequency-Psychopathology',
  'L': 'Lie',
  'K': 'Correction',
  'S': 'Superlative Self-Presentation',
  
  // Clinical Scales
  'Hs': 'Hypochondriasis (Hipokondriasis)',
  'D': 'Depression (Depresi)',
  'Hy': 'Hysteria (Histeria)',
  'Pd': 'Psychopathic Deviate (Deviasi Psikopat)',
  'Mf': 'Masculinity-Femininity (Maskulinitas-Feminitas)',
  'Pa': 'Paranoia',
  'Pt': 'Psychasthenia (Psikastenia)',
  'Sc': 'Schizophrenia (Skizofrenia)',
  'Ma': 'Hypomania (Hipomania)',
  'Si': 'Social Introversion (Introversi Sosial)'
};

/**
 * Menentukan level berdasarkan T-score
 */
function getTScoreLevel(tScore: number): 'Sangat Rendah' | 'Rendah' | 'Normal' | 'Tinggi' | 'Sangat Tinggi' {
  if (tScore < 40) return 'Sangat Rendah';
  if (tScore < 60) return 'Normal';
  if (tScore < 70) return 'Tinggi';
  return 'Sangat Tinggi';
}

/**
 * Interpretasi skala Validity
 */
export function interpretValidityScales(validityScores: Record<string, number>): ValidityInterpretation {
  const concerns: string[] = [];
  const recommendations: string[] = [];
  let isValid = true;

  // VRIN - Variable Response Inconsistency
  if (validityScores.VRIN >= 80) {
    concerns.push('VRIN tinggi menunjukkan responden menjawab secara tidak konsisten atau acak');
    recommendations.push('Pertimbangkan untuk mengulang tes dengan instruksi yang lebih jelas');
    isValid = false;
  }

  // TRIN - True Response Inconsistency
  if (validityScores.TRIN >= 80) {
    concerns.push('TRIN tinggi menunjukkan kecenderungan menjawab "Benar" atau "Salah" secara berlebihan');
    recommendations.push('Evaluasi pola jawaban untuk memastikan responden memahami pertanyaan');
  }

  // F - Infrequency
  if (validityScores.F >= 80) {
    concerns.push('F tinggi dapat menunjukkan: (1) Malingering/berpura-pura sakit, (2) Psikosis berat, atau (3) Kesalahan dalam menjawab');
    recommendations.push('Lakukan wawancara klinis untuk mengklarifikasi hasil');
    isValid = false;
  } else if (validityScores.F >= 65) {
    concerns.push('F sedikit tinggi - perlu evaluasi lebih lanjut untuk memastikan validitas');
  }

  // Fb - Back F
  if (validityScores.Fb >= 80) {
    concerns.push('Fb tinggi menunjukkan responden mungkin kehilangan konsentrasi di bagian akhir tes');
    recommendations.push('Pertimbangkan kondisi fisik dan mental responden saat mengerjakan tes');
  }

  // L - Lie
  if (validityScores.L >= 70) {
    concerns.push('L tinggi menunjukkan responden berusaha menampilkan diri terlalu baik (faking good)');
    recommendations.push('Hasil mungkin tidak mencerminkan kondisi sebenarnya - interpretasi dengan hati-hati');
  }

  // K - Correction
  if (validityScores.K >= 70) {
    concerns.push('K tinggi menunjukkan defensif atau kurang terbuka dalam menjawab');
    recommendations.push('Responden mungkin menyangkal masalah psikologis yang ada');
  } else if (validityScores.K <= 40) {
    concerns.push('K rendah menunjukkan responden sangat terbuka atau melebih-lebihkan masalah');
  }

  // S - Superlative Self-Presentation
  if (validityScores.S >= 70) {
    concerns.push('S tinggi menunjukkan responden menampilkan diri secara berlebihan positif');
  }

  if (concerns.length === 0) {
    concerns.push('Profil validity dalam batas normal - hasil dapat diinterpretasikan dengan percaya diri');
  }

  return {
    is_valid: isValid,
    concerns,
    recommendations
  };
}

/**
 * Interpretasi skala Clinical - Hs (Hypochondriasis)
 */
function interpretHs(tScore: number): { interpretation: string; notes: string[] } {
  const level = getTScoreLevel(tScore);
  const notes: string[] = [];

  let interpretation = '';
  
  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan preokupasi berlebihan terhadap kesehatan fisik, keluhan somatik yang tidak proporsional dengan kondisi medis sebenarnya.';
    notes.push('Kemungkinan hipokondriasis atau gangguan somatisasi');
    notes.push('Cenderung pesimis, egois, dan menuntut perhatian');
    notes.push('Mungkin menggunakan keluhan fisik untuk menghindari tanggung jawab');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan perhatian yang meningkat terhadap fungsi tubuh dan kesehatan.';
    notes.push('Mungkin mengalami stres atau kecemasan yang diekspresikan melalui keluhan fisik');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan tidak ada preokupasi berlebihan terhadap kesehatan fisik.';
    notes.push('Individu cenderung optimis dan tidak terlalu fokus pada keluhan fisik');
  } else {
    interpretation = 'Skor dalam rentang normal - tidak ada indikasi masalah hipokondriasis.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - D (Depression)
 */
function interpretD(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan depresi klinis yang signifikan dengan mood yang sangat rendah.';
    notes.push('Gejala: kesedihan mendalam, pesimisme, perasaan tidak berharga');
    notes.push('Mungkin ada ide bunuh diri - perlu evaluasi segera');
    notes.push('Kehilangan minat, energi rendah, gangguan tidur dan nafsu makan');
    notes.push('Pertimbangkan intervensi psikologis atau psikiatris');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan mood yang rendah dan ketidakpuasan hidup.';
    notes.push('Mungkin mengalami stres atau kesulitan menyesuaikan diri');
    notes.push('Cenderung pesimis dan kurang percaya diri');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan mood yang baik dan kepuasan hidup.';
    notes.push('Individu cenderung optimis, energik, dan percaya diri');
  } else {
    interpretation = 'Skor dalam rentang normal - mood stabil tanpa indikasi depresi klinis.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Hy (Hysteria)
 */
function interpretHy(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan kecenderungan menggunakan mekanisme represi dan denial yang berlebihan.';
    notes.push('Keluhan fisik tanpa dasar organik yang jelas');
    notes.push('Cenderung immature, egois, dan menuntut perhatian');
    notes.push('Menggunakan gejala fisik untuk mendapat simpati dan menghindari tanggung jawab');
    notes.push('Hubungan interpersonal superfisial');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan kecenderungan menggunakan denial dalam menghadapi stres.';
    notes.push('Mungkin kurang insight terhadap masalah psikologis');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan individu realistis dan tidak menggunakan denial berlebihan.';
    notes.push('Mampu menghadapi masalah secara langsung');
  } else {
    interpretation = 'Skor dalam rentang normal - mekanisme pertahanan adaptif.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Pd (Psychopathic Deviate)
 */
function interpretPd(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan kesulitan dalam mengikuti norma sosial dan aturan.';
    notes.push('Kemungkinan gangguan kepribadian antisosial atau conduct disorder');
    notes.push('Impulsif, pemberontak, dan kurang empati');
    notes.push('Kesulitan dalam hubungan interpersonal yang stabil');
    notes.push('Mungkin ada riwayat masalah hukum atau perilaku antisosial');
    notes.push('Kurang bertanggung jawab dan sering menyalahkan orang lain');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan ketidakpuasan terhadap otoritas dan norma sosial.';
    notes.push('Mungkin mengalami konflik dengan keluarga atau lingkungan');
    notes.push('Cenderung impulsif dan kurang pertimbangan');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan konformitas tinggi terhadap norma sosial.';
    notes.push('Individu konvensional, patuh, dan bertanggung jawab');
  } else {
    interpretation = 'Skor dalam rentang normal - penyesuaian sosial yang baik.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Pa (Paranoia)
 */
function interpretPa(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan kecurigaan berlebihan, ide paranoid, atau delusi persekutorik.';
    notes.push('Kemungkinan gangguan paranoid atau psikosis');
    notes.push('Sangat sensitif terhadap kritik, mudah tersinggung');
    notes.push('Cenderung menyalahkan orang lain, proyeksi berlebihan');
    notes.push('Kesulitan mempercayai orang lain');
    notes.push('Perlu evaluasi psikiatris untuk menyingkirkan psikosis');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan kecurigaan dan sensitivitas interpersonal.';
    notes.push('Mungkin merasa tidak diperlakukan adil');
    notes.push('Cenderung defensif dan sulit menerima kritik');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan kepercayaan yang baik terhadap orang lain.';
    notes.push('Individu terbuka dan tidak curiga berlebihan');
  } else {
    interpretation = 'Skor dalam rentang normal - tingkat kepercayaan yang sehat.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Pt (Psychasthenia)
 */
function interpretPt(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan kecemasan yang signifikan, obsesi, dan kompulsi.';
    notes.push('Kemungkinan gangguan kecemasan atau OCD');
    notes.push('Worry berlebihan, ruminasi, dan perfeksionisme');
    notes.push('Kesulitan membuat keputusan');
    notes.push('Merasa tidak mampu dan tidak aman');
    notes.push('Mungkin ada ritual atau pemikiran obsesif');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan kecemasan dan kekhawatiran yang meningkat.';
    notes.push('Cenderung perfeksionis dan terlalu hati-hati');
    notes.push('Mungkin mengalami stres atau tekanan');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan individu tenang dan tidak cemas berlebihan.';
    notes.push('Percaya diri dan mampu mengambil keputusan dengan baik');
  } else {
    interpretation = 'Skor dalam rentang normal - tingkat kecemasan yang adaptif.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Sc (Schizophrenia)
 */
function interpretSc(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan pemikiran yang tidak biasa, pengalaman perseptual yang aneh, atau isolasi sosial yang ekstrem.';
    notes.push('Kemungkinan gangguan spektrum skizofrenia atau psikosis');
    notes.push('Mungkin ada halusinasi, delusi, atau gangguan pikiran');
    notes.push('Perilaku aneh atau tidak sesuai');
    notes.push('Kesulitan konsentrasi dan disorientasi');
    notes.push('PERLU EVALUASI PSIKIATRIS SEGERA');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan pemikiran yang tidak konvensional atau perasaan alienasi.';
    notes.push('Mungkin merasa berbeda atau tidak dipahami orang lain');
    notes.push('Cenderung menarik diri secara sosial');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan pemikiran yang konvensional dan penyesuaian sosial yang baik.';
    notes.push('Individu realistis dan terhubung dengan realitas');
  } else {
    interpretation = 'Skor dalam rentang normal - tidak ada indikasi gangguan pikiran.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Ma (Hypomania)
 */
function interpretMa(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan aktivitas berlebihan, impulsivitas, dan mood yang elevated.';
    notes.push('Kemungkinan episode manik atau hipomanik (Bipolar Disorder)');
    notes.push('Energi berlebihan, bicara cepat, flight of ideas');
    notes.push('Impulsif, poor judgment, perilaku berisiko');
    notes.push('Irritable, agresif, sulit berkonsentrasi');
    notes.push('Mungkin ada grandiosity atau overconfidence');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan energi dan aktivitas yang meningkat.';
    notes.push('Cenderung optimis, aktif, dan sosial');
    notes.push('Mungkin impulsif atau kurang sabar');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan energi yang rendah dan aktivitas yang terbatas.';
    notes.push('Mungkin kurang motivasi atau depresi');
    notes.push('Cenderung pasif dan kurang inisiatif');
  } else {
    interpretation = 'Skor dalam rentang normal - tingkat energi dan aktivitas yang seimbang.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Si (Social Introversion)
 */
function interpretSi(tScore: number): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (tScore >= 70) {
    interpretation = 'Skor tinggi menunjukkan introversi sosial yang signifikan dan penarikan diri.';
    notes.push('Sangat tidak nyaman dalam situasi sosial');
    notes.push('Lebih suka sendirian, menghindari interaksi sosial');
    notes.push('Mungkin ada kecemasan sosial atau fobia sosial');
    notes.push('Kesulitan membuat dan mempertahankan hubungan');
  } else if (tScore >= 60) {
    interpretation = 'Skor sedikit tinggi menunjukkan kecenderungan introvert.';
    notes.push('Lebih nyaman dengan kelompok kecil atau sendirian');
    notes.push('Mungkin pemalu atau reserved');
  } else if (tScore <= 40) {
    interpretation = 'Skor rendah menunjukkan ekstroversi dan kenyamanan sosial yang tinggi.';
    notes.push('Sangat sosial, outgoing, dan gregarious');
    notes.push('Menikmati interaksi dengan banyak orang');
  } else {
    interpretation = 'Skor dalam rentang normal - keseimbangan antara introversi dan ekstroversi.';
  }

  return { interpretation, notes };
}

/**
 * Interpretasi skala Clinical - Mf (Masculinity-Femininity)
 */
function interpretMf(tScore: number, gender: 'male' | 'female'): { interpretation: string; notes: string[] } {
  const notes: string[] = [];
  let interpretation = '';

  if (gender === 'male') {
    if (tScore >= 70) {
      interpretation = 'Skor tinggi pada pria menunjukkan minat dan karakteristik yang lebih feminin.';
      notes.push('Minat pada seni, estetika, dan aktivitas yang stereotip feminin');
      notes.push('Mungkin sensitif, pasif, dan submisif');
      notes.push('Tidak selalu berkaitan dengan orientasi seksual');
    } else if (tScore <= 40) {
      interpretation = 'Skor rendah pada pria menunjukkan karakteristik maskulin yang sangat kuat.';
      notes.push('Minat pada aktivitas yang stereotip maskulin');
      notes.push('Mungkin agresif, dominan, dan kompetitif');
    } else {
      interpretation = 'Skor dalam rentang normal - keseimbangan karakteristik maskulin-feminin.';
    }
  } else {
    if (tScore >= 70) {
      interpretation = 'Skor tinggi pada wanita menunjukkan karakteristik yang lebih maskulin.';
      notes.push('Minat pada aktivitas yang stereotip maskulin');
      notes.push('Mungkin asertif, independen, dan kompetitif');
    } else if (tScore <= 40) {
      interpretation = 'Skor rendah pada wanita menunjukkan karakteristik feminin yang sangat kuat.';
      notes.push('Minat pada aktivitas yang stereotip feminin');
      notes.push('Mungkin pasif, submisif, dan nurturing');
    } else {
      interpretation = 'Skor dalam rentang normal - keseimbangan karakteristik maskulin-feminin.';
    }
  }

  return { interpretation, notes };
}

/**
 * Fungsi utama untuk interpretasi lengkap
 */
export function interpretMMPI2Results(
  tScores: TScores,
  gender: 'male' | 'female'
): FullInterpretation {
  // Interpretasi Validity
  const validityInterpretation = interpretValidityScales(tScores.validity);

  // Interpretasi Clinical Scales
  const clinicalInterpretations: ScaleInterpretation[] = [];

  // Hs
  const hsResult = interpretHs(tScores.clinical.Hs);
  clinicalInterpretations.push({
    scale_name: 'Hs',
    scale_full_name: SCALE_NAMES.Hs,
    t_score: tScores.clinical.Hs,
    level: getTScoreLevel(tScores.clinical.Hs),
    interpretation: hsResult.interpretation,
    clinical_notes: hsResult.notes
  });

  // D
  const dResult = interpretD(tScores.clinical.D);
  clinicalInterpretations.push({
    scale_name: 'D',
    scale_full_name: SCALE_NAMES.D,
    t_score: tScores.clinical.D,
    level: getTScoreLevel(tScores.clinical.D),
    interpretation: dResult.interpretation,
    clinical_notes: dResult.notes
  });

  // Hy
  const hyResult = interpretHy(tScores.clinical.Hy);
  clinicalInterpretations.push({
    scale_name: 'Hy',
    scale_full_name: SCALE_NAMES.Hy,
    t_score: tScores.clinical.Hy,
    level: getTScoreLevel(tScores.clinical.Hy),
    interpretation: hyResult.interpretation,
    clinical_notes: hyResult.notes
  });

  // Pd
  const pdResult = interpretPd(tScores.clinical.Pd);
  clinicalInterpretations.push({
    scale_name: 'Pd',
    scale_full_name: SCALE_NAMES.Pd,
    t_score: tScores.clinical.Pd,
    level: getTScoreLevel(tScores.clinical.Pd),
    interpretation: pdResult.interpretation,
    clinical_notes: pdResult.notes
  });

  // Mf
  const mfResult = interpretMf(tScores.clinical.Mf, gender);
  clinicalInterpretations.push({
    scale_name: 'Mf',
    scale_full_name: SCALE_NAMES.Mf,
    t_score: tScores.clinical.Mf,
    level: getTScoreLevel(tScores.clinical.Mf),
    interpretation: mfResult.interpretation,
    clinical_notes: mfResult.notes
  });

  // Pa
  const paResult = interpretPa(tScores.clinical.Pa);
  clinicalInterpretations.push({
    scale_name: 'Pa',
    scale_full_name: SCALE_NAMES.Pa,
    t_score: tScores.clinical.Pa,
    level: getTScoreLevel(tScores.clinical.Pa),
    interpretation: paResult.interpretation,
    clinical_notes: paResult.notes
  });

  // Pt
  const ptResult = interpretPt(tScores.clinical.Pt);
  clinicalInterpretations.push({
    scale_name: 'Pt',
    scale_full_name: SCALE_NAMES.Pt,
    t_score: tScores.clinical.Pt,
    level: getTScoreLevel(tScores.clinical.Pt),
    interpretation: ptResult.interpretation,
    clinical_notes: ptResult.notes
  });

  // Sc
  const scResult = interpretSc(tScores.clinical.Sc);
  clinicalInterpretations.push({
    scale_name: 'Sc',
    scale_full_name: SCALE_NAMES.Sc,
    t_score: tScores.clinical.Sc,
    level: getTScoreLevel(tScores.clinical.Sc),
    interpretation: scResult.interpretation,
    clinical_notes: scResult.notes
  });

  // Ma
  const maResult = interpretMa(tScores.clinical.Ma);
  clinicalInterpretations.push({
    scale_name: 'Ma',
    scale_full_name: SCALE_NAMES.Ma,
    t_score: tScores.clinical.Ma,
    level: getTScoreLevel(tScores.clinical.Ma),
    interpretation: maResult.interpretation,
    clinical_notes: maResult.notes
  });

  // Si
  const siResult = interpretSi(tScores.clinical.Si);
  clinicalInterpretations.push({
    scale_name: 'Si',
    scale_full_name: SCALE_NAMES.Si,
    t_score: tScores.clinical.Si,
    level: getTScoreLevel(tScores.clinical.Si),
    interpretation: siResult.interpretation,
    clinical_notes: siResult.notes
  });

  // Generate Summary
  const elevatedScales = clinicalInterpretations
    .filter(s => s.t_score >= 65)
    .map(s => s.scale_name)
    .join(', ');

  let summary = '';
  if (!validityInterpretation.is_valid) {
    summary = 'PERHATIAN: Profil validity menunjukkan hasil mungkin tidak valid. Interpretasi harus dilakukan dengan sangat hati-hati.';
  } else if (elevatedScales) {
    summary = `Profil menunjukkan elevasi pada skala: ${elevatedScales}. `;
    
    // Pola umum
    if (tScores.clinical.D >= 65 && tScores.clinical.Pt >= 65) {
      summary += 'Pola menunjukkan kecemasan dan depresi yang signifikan. ';
    }
    if (tScores.clinical.Sc >= 70 || tScores.clinical.Pa >= 70) {
      summary += 'PERHATIAN: Ada indikasi gangguan pikiran yang memerlukan evaluasi psikiatris segera. ';
    }
    if (tScores.clinical.Ma >= 70) {
      summary += 'Ada indikasi episode manik atau hipomanik yang memerlukan evaluasi lebih lanjut. ';
    }
  } else {
    summary = 'Profil dalam batas normal. Tidak ada elevasi signifikan pada skala clinical.';
  }

  // Recommendations
  const recommendations: string[] = [];
  if (!validityInterpretation.is_valid) {
    recommendations.push('Pertimbangkan untuk mengulang tes dengan kondisi yang lebih optimal');
  }
  
  if (tScores.clinical.D >= 70) {
    recommendations.push('Evaluasi risiko bunuh diri dan pertimbangkan intervensi krisis');
    recommendations.push('Rujuk ke psikolog atau psikiater untuk terapi');
  }
  
  if (tScores.clinical.Sc >= 70 || tScores.clinical.Pa >= 70) {
    recommendations.push('RUJUK KE PSIKIATER SEGERA untuk evaluasi psikosis dan pertimbangan medikasi');
  }
  
  if (tScores.clinical.Ma >= 70) {
    recommendations.push('Evaluasi untuk Bipolar Disorder dan pertimbangkan rujukan ke psikiater');
  }
  
  if (tScores.clinical.Pt >= 70) {
    recommendations.push('Pertimbangkan terapi untuk gangguan kecemasan (CBT, exposure therapy)');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Hasil dalam batas normal - tidak ada rekomendasi khusus');
    recommendations.push('Pertimbangkan konseling preventif jika ada stressor spesifik');
  }

  return {
    validity: validityInterpretation,
    clinical_scales: clinicalInterpretations,
    summary,
    recommendations
  };
}

/**
 * Ringkasan konseptual 15 Supplementary Scales & 5 Other Scales of Validity
 * Mengikuti prinsip metodologis MMPI-2: tidak mengarang batas kategori keparahan
 * yang tidak tercantum dalam materi referensi.
 */
export function getExtendedScalesConceptualSummary(extendedScores: ExtendedMMPI2Scores) {
  return {
    methodologicalNotice:
      'T-score merupakan hasil konversi normatif workbook (bukan persentase jawaban Ya). Batas kategori interpretasi psikologis (rendah/normal/tinggi/sangat tinggi) untuk 15 Skala Supplementary dan 5 Other Scales of Validity tidak ditetapkan secara otomatis; interpretasi klinis harus dilakukan oleh tenaga profesional yang kompeten dengan mempertimbangkan validitas profil terlebih dahulu.',
    otherValidity: Object.values(extendedScores.otherValidity),
    supplementary: Object.values(extendedScores.supplementary),
    responseSummary: extendedScores.responseSummary,
  };
}
