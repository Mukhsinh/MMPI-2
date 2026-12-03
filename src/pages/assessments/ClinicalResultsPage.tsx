import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { supabase } from '../../lib/supabase';
import {
  getTScores,
  getRawScores,
  scoreTest,
  applyKCorrection,
  calculateExtendedMMPI2Scores,
  type RawScores,
  type TScores,
  type ExtendedMMPI2Scores,
} from '../../services/scoring.service';
import { generatePDFReport } from '../../services/report.service';
import { OtherValidityScalesPanel } from '../../components/reports/OtherValidityScalesPanel';
import { SupplementaryScalesPanel } from '../../components/reports/SupplementaryScalesPanel';
import type { TestAnswer } from '../../types/database.types';

interface AppSettings {
  app_name: string;
  institution_name: string | null;
  institution_address: string | null;
  responsible_doctor: string | null;
  footer_text: string;
  logo_url: string | null;
}

interface ScaleData {
  code: string;
  name: string;
  raw: number;
  kCorr: number | string;
  tScore: number;
  elevated: boolean;
  interpretation: string;
}

interface PatientData {
  name: string;
  id: string;
  age: number;
  gender: 'male' | 'female';
  genderLabel: string;
  testDate: string;
  protocol: string;
  validityStatus: 'valid' | 'questionable' | 'invalid';
}

export function ClinicalResultsPage() {
  const { testSessionId } = useParams<{ testSessionId: string }>();
  const navigate = useNavigate();
  const [scales, setScales] = useState<ScaleData[]>([]);
  const [rawScoresState, setRawScoresState] = useState<RawScores | null>(null);
  const [tScoresState, setTScoresState] = useState<TScores | null>(null);
  const [extendedScores, setExtendedScores] = useState<ExtendedMMPI2Scores | null>(null);
  const [patientData, setPatientData] = useState<PatientData | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isScoring, setIsScoring] = useState(false);

  useEffect(() => {
    if (testSessionId) {
      loadTestData(testSessionId);
      loadAppSettings();
    }
  }, [testSessionId]);

  async function loadAppSettings() {
    try {
      const { data, error: fetchError } = await supabase
        .from('app_settings')
        .select('*')
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error loading app settings:', fetchError);
        return;
      }

      if (data) {
        setAppSettings(data);
      } else {
        setAppSettings({
          app_name: 'MMPI-2 Klinis',
          institution_name: 'Portal Asesmen Nasional',
          institution_address: '',
          responsible_doctor: 'Dr. Psikolog, Sp.KJ',
          footer_text: 'MMPI-2 Assessment System. Hak Cipta Dilindungi oleh Undang-Undang.',
          logo_url: null,
        });
      }
    } catch (err) {
      console.error('Error in loadAppSettings:', err);
    }
  }

  async function loadTestData(sessionId: string) {
    try {
      setLoading(true);
      setError(null);

      const { data: session, error: sessionError } = await supabase
        .from('test_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      let participant = null;
      let patient = null;

      if (session.participant_id) {
        const { data } = await supabase
          .from('participants')
          .select('id, name, age, gender')
          .eq('id', session.participant_id)
          .single();
        participant = data;
      }

      if (session.patient_id) {
        const { data } = await supabase
          .from('patients')
          .select('id, name, date_of_birth, gender')
          .eq('id', session.patient_id)
          .single();
        patient = data;
      }

      const { scores: rawScores, error: rawError } = await getRawScores(sessionId);
      const { scores: tScores, error: tError } = await getTScores(sessionId);

      if ((rawError || !rawScores || tError || !tScores) && session.status === 'completed') {
        setIsScoring(true);
        const { success, error: scoringError } = await scoreTest(sessionId);
        if (!success || scoringError) {
          throw new Error(scoringError || 'Gagal melakukan scoring otomatis');
        }
        setIsScoring(false);
        await loadTestData(sessionId);
        return;
      }

      if (rawError || !rawScores) throw new Error(rawError || 'Skor mentah tidak ditemukan');
      if (tError || !tScores) throw new Error(tError || 'T-skor tidak ditemukan');

      // Hitung 15 Supplementary Scales & 5 Other Scales of Validity langsung dari 567 jawaban
      const answers: TestAnswer[] = Array.isArray(session.answers)
        ? (session.answers as unknown as TestAnswer[])
        : [];
      const ext = answers.length > 0 ? calculateExtendedMMPI2Scores(answers) : null;
      setExtendedScores(ext);

      // Sinkronkan skor validitas tambahan yang akurat ke state untuk PDF & ringkasan
      const syncedRaw: RawScores = ext
        ? {
            ...rawScores,
            validity: {
              ...rawScores.validity,
              VRIN: ext.otherValidity.VRIN.rawScore,
              TRIN: ext.otherValidity.TRIN.rawScore,
              Fb: ext.otherValidity.FB.rawScore,
              Fp: ext.otherValidity.Fp.rawScore,
              S: ext.otherValidity.S.rawScore,
            },
          }
        : rawScores;

      const syncedT: TScores = ext
        ? {
            ...tScores,
            trinDisplay: ext.otherValidity.TRIN.tScoreDisplay,
            validity: {
              ...tScores.validity,
              VRIN: ext.otherValidity.VRIN.tScore,
              TRIN: ext.otherValidity.TRIN.tScore,
              Fb: ext.otherValidity.FB.tScore,
              Fp: ext.otherValidity.Fp.tScore,
              S: ext.otherValidity.S.tScore,
            },
          }
        : tScores;

      setRawScoresState(syncedRaw);
      setTScoresState(syncedT);

      const kCorrected = applyKCorrection(syncedRaw);

      const name = patient?.name || participant?.name || 'Tidak diketahui';
      const age = patient
        ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()
        : participant?.age || 0;
      const genderRaw = (patient?.gender || participant?.gender || 'male') as 'male' | 'female';

      const vrinT = syncedT.validity.VRIN ?? 50;
      const fT = syncedT.validity.F ?? 50;
      const validityStatus: 'valid' | 'questionable' | 'invalid' =
        vrinT >= 80 || fT >= 100
          ? 'invalid'
          : vrinT >= 70 || fT >= 80
          ? 'questionable'
          : 'valid';

      setPatientData({
        name,
        id: participant?.id || patient?.id || '-',
        age,
        gender: genderRaw,
        genderLabel: genderRaw === 'male' ? 'Laki-laki' : 'Perempuan',
        testDate: session.completed_at || session.started_at || new Date().toISOString(),
        protocol: session.test_type?.toUpperCase() || 'MMPI-2',
        validityStatus,
      });

      const getClinicalLevel = (t: number) =>
        t >= 70 ? 'Elevasi Tinggi (T ≥ 70)' : t >= 65 ? 'Elevasi Klinis (T ≥ 65)' : t < 40 ? 'Rendah (T < 40)' : 'Rentang Tipikal';

      setScales([
        { code: 'L', name: 'Lie', raw: syncedRaw.validity.L, kCorr: '-', tScore: syncedT.validity.L, elevated: syncedT.validity.L >= 65, interpretation: getClinicalLevel(syncedT.validity.L) },
        { code: 'F', name: 'Infrequency', raw: syncedRaw.validity.F, kCorr: '-', tScore: syncedT.validity.F, elevated: syncedT.validity.F >= 65, interpretation: getClinicalLevel(syncedT.validity.F) },
        { code: 'K', name: 'Correction', raw: syncedRaw.validity.K, kCorr: '-', tScore: syncedT.validity.K, elevated: syncedT.validity.K >= 65, interpretation: getClinicalLevel(syncedT.validity.K) },
        { code: 'Hs', name: 'Hypochondriasis', raw: syncedRaw.clinical.Hs, kCorr: `${kCorrected.clinical.Hs} (+0.5K)`, tScore: syncedT.clinical.Hs, elevated: syncedT.clinical.Hs >= 65, interpretation: getClinicalLevel(syncedT.clinical.Hs) },
        { code: 'D', name: 'Depression', raw: syncedRaw.clinical.D, kCorr: '-', tScore: syncedT.clinical.D, elevated: syncedT.clinical.D >= 65, interpretation: getClinicalLevel(syncedT.clinical.D) },
        { code: 'Hy', name: 'Hysteria', raw: syncedRaw.clinical.Hy, kCorr: '-', tScore: syncedT.clinical.Hy, elevated: syncedT.clinical.Hy >= 65, interpretation: getClinicalLevel(syncedT.clinical.Hy) },
        { code: 'Pd', name: 'Psychopathic Deviate', raw: syncedRaw.clinical.Pd, kCorr: `${kCorrected.clinical.Pd} (+0.4K)`, tScore: syncedT.clinical.Pd, elevated: syncedT.clinical.Pd >= 65, interpretation: getClinicalLevel(syncedT.clinical.Pd) },
        { code: 'Mf', name: 'Masculinity-Femininity', raw: syncedRaw.clinical.Mf, kCorr: '-', tScore: syncedT.clinical.Mf, elevated: syncedT.clinical.Mf >= 65, interpretation: getClinicalLevel(syncedT.clinical.Mf) },
        { code: 'Pa', name: 'Paranoia', raw: syncedRaw.clinical.Pa, kCorr: '-', tScore: syncedT.clinical.Pa, elevated: syncedT.clinical.Pa >= 65, interpretation: getClinicalLevel(syncedT.clinical.Pa) },
        { code: 'Pt', name: 'Psychasthenia', raw: syncedRaw.clinical.Pt, kCorr: `${kCorrected.clinical.Pt} (+1.0K)`, tScore: syncedT.clinical.Pt, elevated: syncedT.clinical.Pt >= 65, interpretation: getClinicalLevel(syncedT.clinical.Pt) },
        { code: 'Sc', name: 'Schizophrenia', raw: syncedRaw.clinical.Sc, kCorr: `${kCorrected.clinical.Sc} (+1.0K)`, tScore: syncedT.clinical.Sc, elevated: syncedT.clinical.Sc >= 65, interpretation: getClinicalLevel(syncedT.clinical.Sc) },
        { code: 'Ma', name: 'Hypomania', raw: syncedRaw.clinical.Ma, kCorr: `${kCorrected.clinical.Ma} (+0.2K)`, tScore: syncedT.clinical.Ma, elevated: syncedT.clinical.Ma >= 65, interpretation: getClinicalLevel(syncedT.clinical.Ma) },
        { code: 'Si', name: 'Social Introversion', raw: syncedRaw.clinical.Si, kCorr: '-', tScore: syncedT.clinical.Si, elevated: syncedT.clinical.Si >= 65, interpretation: getClinicalLevel(syncedT.clinical.Si) },
      ]);
    } catch (err: any) {
      console.error('Error loading test data:', err);
      setError(err.message || 'Gagal memuat data tes');
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadPDF() {
    if (!patientData || !rawScoresState || !tScoresState) return;

    try {
      const { pdfBlob } = await generatePDFReport({
        testSessionId: testSessionId!,
        participantName: patientData.name,
        participantGender: patientData.gender,
        participantAge: patientData.age,
        testDate: patientData.testDate,
        rawScores: rawScoresState,
        tScores: tScoresState,
        extendedScores: extendedScores || undefined,
      });

      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Laporan_MMPI2_${patientData.name}_${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Gagal mengunduh PDF');
    }
  }

  async function handleRecalculateScores() {
    if (!testSessionId) return;
    setIsScoring(true);
    setError(null);
    const { success, error: scoringError } = await scoreTest(testSessionId);
    if (success) {
      await loadTestData(testSessionId);
    } else {
      setError(scoringError || 'Gagal menghitung ulang skor');
      setIsScoring(false);
    }
  }

  if (loading || isScoring) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-11 w-11 border-2 border-slate-200 border-t-teal-600 mx-auto mb-4"></div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            {isScoring ? 'Menghitung ulang skor MMPI-2...' : 'Memuat hasil klinis...'}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="enterprise-card max-w-md w-full p-8 text-center">
          <Icon name="error" className="text-5xl text-rose-500 mb-3" />
          <p className="text-base font-bold text-slate-900 dark:text-white mb-2">Terjadi Kesalahan</p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">{error}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {error.includes('belum dihitung') && (
              <button
                onClick={handleRecalculateScores}
                disabled={isScoring}
                className="enterprise-btn-primary"
              >
                <Icon name="refresh" className={isScoring ? 'animate-spin' : ''} />
                {isScoring ? 'Menghitung...' : 'Hitung Ulang Skor'}
              </button>
            )}
            <button
              onClick={() => navigate('/assessments')}
              className="enterprise-btn-secondary"
            >
              Kembali ke Asesmen
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!patientData) return null;

  const chartPoints = scales.map((scale, index) => {
    const x = 80 + index * 60;
    const clampedT = Math.max(30, Math.min(120, scale.tScore));
    const y = 240 - ((clampedT - 30) / 90) * 200;
    return { x, y, elevated: scale.elevated, tScore: scale.tScore };
  });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top Action Bar */}
      <header className="print:hidden sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/85 backdrop-blur-md px-4 sm:px-8 py-3 dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            title="Kembali"
          >
            <Icon name="arrow_back" className="text-[18px]" />
          </button>
          {appSettings?.logo_url ? (
            <img src={appSettings.logo_url} alt="Logo" className="h-9 w-9 object-contain" />
          ) : (
            <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
              <Icon name="clinical_notes" className="text-[20px]" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {appSettings?.app_name || 'MMPI-2 Clinical'}
            </h2>
            <p className="text-[11px] text-slate-500 truncate">
              {appSettings?.institution_name || 'Sistem Informasi Psikometri'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="enterprise-btn-secondary px-3 py-2 text-xs sm:text-sm"
            title="Cetak Laporan"
          >
            <Icon name="print" className="text-[18px]" />
            <span className="hidden sm:inline">Cetak</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="enterprise-btn-primary px-3.5 sm:px-5 py-2 text-xs sm:text-sm"
          >
            <Icon name="picture_as_pdf" className="text-[18px]" />
            <span>Unduh PDF</span>
          </button>
        </div>
      </header>

      <main className="flex-1 py-6 sm:py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header & Patient Metadata Card */}
          <div className="enterprise-card p-6 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-teal-600">
                    {patientData.protocol}
                  </span>
                  <span className="text-xs font-medium text-slate-500 font-mono">
                    ID Sesi: #{testSessionId?.slice(0, 12)}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Hasil Pemeriksaan Klinis MMPI-2
                </h1>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Tanggal Pemeriksaan
                </span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {new Date(patientData.testDate).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  WIB
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-center gap-3.5 sm:col-span-2">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                  <Icon name="person" className="text-[26px]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {patientData.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {patientData.age} Tahun · {patientData.genderLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Indikator Validitas Awal
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      patientData.validityStatus === 'valid'
                        ? 'bg-emerald-500'
                        : patientData.validityStatus === 'questionable'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  />
                  <span
                    className={`text-xs font-bold uppercase tracking-wide ${
                      patientData.validityStatus === 'valid'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : patientData.validityStatus === 'questionable'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {patientData.validityStatus === 'valid'
                      ? 'Perlu Evaluasi Profesional'
                      : patientData.validityStatus === 'questionable'
                      ? 'Perlu Perhatian Validitas'
                      : 'Indikasi Validitas Bermasalah'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 1. OTHER SCALES OF VALIDITY (5 SKALA) - VALIDITY FIRST */}
          {extendedScores && <OtherValidityScalesPanel extendedScores={extendedScores} />}

          {/* 2. BASIC CLINICAL & CORE VALIDITY PROFILE */}
          <section className="enterprise-card overflow-hidden">
            <div className="flex flex-col gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800 dark:bg-slate-800/30">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Profil Skala Validitas Dasar & Skala Klinis
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  L, F, K & 10 Skala Klinis Dasar (Hs–Si) dengan K-Correction normatif
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300">
                Garis Referensi Klinis: T = 65
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <div className="h-[260px] w-full overflow-x-auto">
                <svg className="min-w-[680px] w-full h-full" viewBox="0 0 900 275">
                  {[240, 195, 150, 105, 60, 40].map((y) => (
                    <line
                      key={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      x1="50"
                      x2="860"
                      y1={y}
                      y2={y}
                      strokeWidth="1"
                    />
                  ))}
                  {/* T=65 reference line: 240 - ((65-30)/90)*200 = 162.2 */}
                  <line
                    className="stroke-rose-500"
                    x1="50"
                    x2="860"
                    y1="162.2"
                    y2="162.2"
                    strokeWidth="1.5"
                    strokeDasharray="5,4"
                  />
                  <text className="fill-rose-600 text-[10px] font-bold" x="865" y="165">
                    T=65
                  </text>
                  <text className="fill-slate-400 text-[10px]" x="18" y="244">30</text>
                  <text className="fill-slate-400 text-[10px]" x="18" y="198">50</text>
                  <text className="fill-slate-400 text-[10px]" x="18" y="109">90</text>
                  <text className="fill-slate-400 text-[10px]" x="14" y="44">120</text>

                  <path
                    className="stroke-teal-600 dark:stroke-teal-400 fill-none"
                    d={`M${chartPoints.map((p, i) => `${i === 0 ? '' : 'L'}${p.x} ${p.y}`).join(' ')}`}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  {chartPoints.map((point, i) => (
                    <g key={i}>
                      <circle
                        className={
                          point.elevated
                            ? 'fill-rose-500 stroke-white dark:stroke-slate-900'
                            : 'fill-teal-600 stroke-white dark:stroke-slate-900'
                        }
                        cx={point.x}
                        cy={point.y}
                        r="4.5"
                        strokeWidth="2"
                      />
                      <text
                        className="fill-slate-600 dark:fill-slate-300 text-[9px] font-mono font-bold"
                        x={point.x}
                        y={point.y - 9}
                        textAnchor="middle"
                      >
                        {Math.round(point.tScore)}
                      </text>
                    </g>
                  ))}
                  <g className="text-[10px] font-bold fill-slate-500 dark:fill-slate-400">
                    {scales.map((scale, i) => (
                      <text key={scale.code} x={80 + i * 60} y="264" textAnchor="middle">
                        {scale.code}
                      </text>
                    ))}
                  </g>
                </svg>
              </div>
            </div>

            {/* Clinical & Core Validity Table */}
            <div className="overflow-x-auto border-t border-slate-100 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Skala</th>
                    <th className="px-4 py-3 text-right">Raw</th>
                    <th className="px-4 py-3 text-right">K-Corrected</th>
                    <th className="px-4 py-3 text-right">T-Score</th>
                    <th className="px-5 py-3">Status Profil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {scales.map((scale) => (
                    <tr key={scale.code} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                        <span className="font-mono font-bold text-teal-700 dark:text-teal-400 mr-2">
                          {scale.code}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">{scale.name}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700 dark:text-slate-300">
                        {scale.raw}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                        {scale.kCorr}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        {scale.tScore}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            scale.elevated
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {scale.interpretation}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. SUPPLEMENTARY SCALES (15 SKALA) */}
          {extendedScores && <SupplementaryScalesPanel extendedScores={extendedScores} />}

          {/* Verification & Signature Block */}
          <div className="enterprise-card p-6 sm:p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
                  Verifikasi Dokumen Klinis
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                  MMPI-2 merupakan instrumen psikologis profesional. Angka T-score bukan diagnosis tunggal dan wajib diinterpretasikan oleh psikolog klinis atau psikiater yang kompeten bersama wawancara klinis.
                </p>
                <p className="text-[11px] text-slate-400 font-mono">
                  REF: {testSessionId?.slice(0, 8).toUpperCase()}-{testSessionId?.slice(8, 12).toUpperCase()}
                </p>
              </div>
              <div className="md:text-right min-w-[240px]">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-12">
                  Pemeriksa Spesialis,
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white underline decoration-teal-600 decoration-2 underline-offset-4">
                  {appSettings?.responsible_doctor || 'Dr. Psikolog, Sp.KJ'}
                </p>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  {appSettings?.institution_name || 'Portal Asesmen Nasional'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
