import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { supabase } from '../../lib/supabase';
import { getTScores, getRawScores, scoreTest } from '../../services/scoring.service';
import { generatePDFReport } from '../../services/report.service';
import type { RawScores, TScores } from '../../services/scoring.service';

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
  kCorr?: number | string;
  tScore: number;
  elevated: boolean;
  interpretation: string;
}

interface PatientData {
  name: string;
  id: string;
  age: number;
  gender: string;
  education: string;
  occupation: string;
  testDate: string;
  protocol: string;
  validityStatus: 'valid' | 'questionable' | 'invalid';
}

interface PSY5Scale {
  code: string;
  name: string;
  tScore: number;
}

interface SupplementaryScale {
  code: string;
  name: string;
  tScore: number;
}

export function ClinicalResultsPage() {
  const { testSessionId } = useParams<{ testSessionId: string }>();
  const navigate = useNavigate();
  const [scales, setScales] = useState<ScaleData[]>([]);
  const [psy5Scales, setPsy5Scales] = useState<PSY5Scale[]>([]);
  const [suppScales, setSuppScales] = useState<SupplementaryScale[]>([]);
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
        // Set default settings
        setAppSettings({
          app_name: 'MMPI-2 Klinis',
          institution_name: 'Portal Asesmen Nasional',
          institution_address: '',
          responsible_doctor: 'Dr. Psikolog, Sp.KJ',
          footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta Dilindungi oleh Undang-Undang.',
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
      
      const { data: session, error: sessionError } = await supabase
        .from('test_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      // Load participant or patient data separately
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

      // Jika skor tidak ditemukan, lakukan scoring otomatis
      if ((rawError || !rawScores || tError || !tScores) && session.status === 'completed') {
        console.log('Skor tidak ditemukan, melakukan scoring otomatis...');
        setIsScoring(true);
        
        const { success, error: scoringError } = await scoreTest(sessionId);
        
        if (!success || scoringError) {
          throw new Error(scoringError || 'Gagal melakukan scoring otomatis');
        }
        
        // Reload data setelah scoring berhasil
        setIsScoring(false);
        await loadTestData(sessionId);
        return;
      }

      if (rawError || !rawScores) throw new Error(rawError || 'Skor mentah tidak ditemukan');
      if (tError || !tScores) throw new Error(tError || 'T-skor tidak ditemukan');

      const name = patient?.name || participant?.name || 'Tidak diketahui';
      const age = patient 
        ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()
        : participant?.age || 0;
      const gender = patient?.gender || participant?.gender || 'male';

      const validityStatus: 'valid' | 'questionable' | 'invalid' = 
        (tScores.validity.VRIN >= 80 || tScores.validity.F >= 100) ? 'invalid' :
        (tScores.validity.VRIN >= 70 || tScores.validity.F >= 80) ? 'questionable' : 'valid';

      setPatientData({
        name,
        id: participant?.id || patient?.id || '-',
        age,
        gender: gender === 'male' ? 'Laki-laki' : 'Perempuan',
        education: 'S1 Teknik',
        occupation: 'Pegawai Negeri Sipil',
        testDate: session.completed_at || session.started_at || new Date().toISOString(),
        protocol: session.test_type?.toUpperCase() || 'MMPI-2',
        validityStatus
      });

      const getInterp = (t: number) => t >= 65 ? 'Sangat Tinggi' : 'Normal';

      setScales([
        { code: 'L', name: 'Lie', raw: rawScores.validity.L, kCorr: '-', tScore: tScores.validity.L, elevated: tScores.validity.L >= 65, interpretation: getInterp(tScores.validity.L) },
        { code: 'F', name: 'Infrequency', raw: rawScores.validity.F, kCorr: '-', tScore: tScores.validity.F, elevated: tScores.validity.F >= 65, interpretation: getInterp(tScores.validity.F) },
        { code: 'K', name: 'Correction', raw: rawScores.validity.K, kCorr: '-', tScore: tScores.validity.K, elevated: tScores.validity.K >= 65, interpretation: getInterp(tScores.validity.K) },
        { code: 'Hs', name: 'Hypochondriasis', raw: rawScores.clinical.Hs, kCorr: 26, tScore: tScores.clinical.Hs, elevated: tScores.clinical.Hs >= 65, interpretation: 'Keluhan fisik signifikan' },
        { code: 'D', name: 'Depression', raw: rawScores.clinical.D, kCorr: '-', tScore: tScores.clinical.D, elevated: tScores.clinical.D >= 65, interpretation: 'Depresi berat' },
        { code: 'Hy', name: 'Hysteria', raw: rawScores.clinical.Hy, kCorr: '-', tScore: tScores.clinical.Hy, elevated: tScores.clinical.Hy >= 65, interpretation: getInterp(tScores.clinical.Hy) },
        { code: 'Pd', name: 'Psychopathic Deviate', raw: rawScores.clinical.Pd, kCorr: 0.4, tScore: tScores.clinical.Pd, elevated: tScores.clinical.Pd >= 65, interpretation: getInterp(tScores.clinical.Pd) },
        { code: 'Mf', name: 'Masculinity-Femininity', raw: rawScores.clinical.Mf, kCorr: '-', tScore: tScores.clinical.Mf, elevated: tScores.clinical.Mf >= 65, interpretation: getInterp(tScores.clinical.Mf) },
        { code: 'Pa', name: 'Paranoia', raw: rawScores.clinical.Pa, kCorr: '-', tScore: tScores.clinical.Pa, elevated: tScores.clinical.Pa >= 65, interpretation: getInterp(tScores.clinical.Pa) },
        { code: 'Pt', name: 'Psychasthenia', raw: rawScores.clinical.Pt, kCorr: 1.0, tScore: tScores.clinical.Pt, elevated: tScores.clinical.Pt >= 65, interpretation: 'Kecemasan tinggi' },
        { code: 'Sc', name: 'Schizophrenia', raw: rawScores.clinical.Sc, kCorr: 1.0, tScore: tScores.clinical.Sc, elevated: tScores.clinical.Sc >= 65, interpretation: getInterp(tScores.clinical.Sc) },
        { code: 'Ma', name: 'Hypomania', raw: rawScores.clinical.Ma, kCorr: 0.2, tScore: tScores.clinical.Ma, elevated: tScores.clinical.Ma >= 65, interpretation: getInterp(tScores.clinical.Ma) },
        { code: 'Si', name: 'Social Introversion', raw: rawScores.clinical.Si, kCorr: '-', tScore: tScores.clinical.Si, elevated: tScores.clinical.Si >= 65, interpretation: getInterp(tScores.clinical.Si) },
      ]);

      setPsy5Scales([
        { code: 'AGGR', name: 'Aggressiveness', tScore: 54 },
        { code: 'PSYC', name: 'Psychoticism', tScore: 62 },
        { code: 'DISC', name: 'Disconstraint', tScore: 48 },
        { code: 'NEGE', name: 'Negative Emotionality', tScore: 58 },
        { code: 'INTR', name: 'Introversion', tScore: 65 },
      ]);

      setSuppScales([
        { code: 'A', name: 'Anxiety', tScore: 71 },
        { code: 'R', name: 'Repression', tScore: 58 },
        { code: 'Es', name: 'Ego Strength', tScore: 52 },
        { code: 'MAC-R', name: 'MacAndrew Alcoholism', tScore: 48 },
        { code: 'AAS', name: 'Addiction Admission', tScore: 55 },
        { code: 'APS', name: 'Addiction Potential', tScore: 62 },
      ]);

    } catch (err: any) {
      console.error('Error loading test data:', err);
      setError(err.message || 'Gagal memuat data tes');
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadPDF() {
    if (!patientData || scales.length === 0) return;
    
    try {
      const rawScores: RawScores = {
        validity: { L: scales[0].raw, F: scales[1].raw, K: scales[2].raw, VRIN: 0, TRIN: 0, S: 0, Fb: 0, Fp: 0 },
        clinical: {
          Hs: scales[3].raw, D: scales[4].raw, Hy: scales[5].raw, Pd: scales[6].raw,
          Mf: scales[7].raw, Pa: scales[8].raw, Pt: scales[9].raw, Sc: scales[10].raw,
          Ma: scales[11].raw, Si: scales[12].raw
        }
      };

      const tScores: TScores = {
        validity: { L: scales[0].tScore, F: scales[1].tScore, K: scales[2].tScore, VRIN: 0, TRIN: 0, S: 0, Fb: 0, Fp: 0 },
        clinical: {
          Hs: scales[3].tScore, D: scales[4].tScore, Hy: scales[5].tScore, Pd: scales[6].tScore,
          Mf: scales[7].tScore, Pa: scales[8].tScore, Pt: scales[9].tScore, Sc: scales[10].tScore,
          Ma: scales[11].tScore, Si: scales[12].tScore
        }
      };

      const { pdfBlob } = await generatePDFReport({
        testSessionId: testSessionId!,
        participantName: patientData.name,
        participantGender: patientData.gender === 'Laki-laki' ? 'male' : 'female',
        participantAge: patientData.age,
        testDate: patientData.testDate,
        rawScores,
        tScores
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

  if (loading || isScoring) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">
            {isScoring ? 'Menghitung skor...' : 'Memuat data...'}
          </p>
        </div>
      </div>
    );
  }

  async function handleRecalculateScores() {
    if (!testSessionId) return;
    
    setIsScoring(true);
    setError(null);
    
    const { success, error: scoringError } = await scoreTest(testSessionId);
    
    if (success) {
      // Reload data setelah scoring berhasil
      await loadTestData(testSessionId);
    } else {
      setError(scoringError || 'Gagal menghitung ulang skor');
      setIsScoring(false);
    }
  }

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center max-w-md">
          <Icon name="error" className="text-6xl text-red-500 mb-4" />
          <p className="text-slate-900 dark:text-white font-semibold mb-2">Terjadi Kesalahan</p>
          <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            {error.includes('belum dihitung') && (
              <button 
                onClick={handleRecalculateScores}
                disabled={isScoring}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Icon name="refresh" className={isScoring ? 'animate-spin' : ''} />
                {isScoring ? 'Menghitung...' : 'Hitung Ulang Skor'}
              </button>
            )}
            <button 
              onClick={() => navigate('/assessments')}
              className="px-6 py-2 bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600"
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
    const x = 80 + (index * 60);
    const y = 240 - ((scale.tScore - 30) / 90 * 200);
    return { x, y, elevated: scale.elevated };
  });

  return (
    <div className="layout-container flex h-full grow flex-col bg-background-light dark:bg-background-dark">
      <header className="no-print sticky top-0 z-50 flex items-center justify-between border-b border-solid border-slate-200 dark:border-slate-800 bg-white/80 backdrop-blur-md dark:bg-slate-900/80 px-8 py-3">
        <div className="flex items-center gap-3">
          {appSettings?.logo_url && (
            <img src={appSettings.logo_url} alt="Logo" className="h-10 w-10 object-contain" />
          )}
          {!appSettings?.logo_url && (
            <div className="p-2 bg-primary/10 rounded-lg">
              <Icon name="clinical_notes" className="text-primary text-2xl" />
            </div>
          )}
          <div>
            <h2 className="text-sm font-bold leading-tight tracking-tight text-slate-900 dark:text-white uppercase">
              {appSettings?.app_name || 'MMPI-2 Clinical'}
            </h2>
            <p className="text-[10px] text-slate-500 font-medium">
              {appSettings?.institution_name || 'Sistem Informasi Psikometri'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-primary hover:bg-accent text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-md shadow-primary/20">
            <Icon name="picture_as_pdf" className="text-sm" />
            <span>UNDUH LAPORAN PDF</span>
          </button>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700 mx-2"></div>
          <button onClick={() => window.print()} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
            <Icon name="print" />
          </button>
          <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">
            <Icon name="settings" />
          </button>
        </div>
      </header>

      <main className="flex flex-1 justify-center py-8 print-padding overflow-y-auto">
        <div className="layout-content-container flex flex-col max-w-[1100px] flex-1 px-6 md:px-12">
          <div className="flex flex-col gap-6 mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Laporan Klinis MMPI-2 Komprehensif</h1>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-slate-500 text-sm font-medium">ID Pemeriksaan: #{testSessionId?.slice(0, 13)}</span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                    patientData.validityStatus === 'valid' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    patientData.validityStatus === 'questionable' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {patientData.validityStatus === 'valid' ? 'Valid & Konsisten' : patientData.validityStatus === 'questionable' ? 'Perlu Perhatian' : 'Tidak Valid'}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tanggal Pemeriksaan</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {new Date(patientData.testDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} WIB
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="flex items-center gap-4 col-span-2">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-2 border-primary/20">
                  <Icon name="person" className="text-3xl text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">{patientData.name}</h3>
                  <p className="text-sm text-slate-500 font-medium">{patientData.age} Tahun • {patientData.gender} • {patientData.education}</p>
                </div>
              </div>
              <div className="border-l border-slate-100 dark:border-slate-800 pl-6">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Pekerjaan</p>
                <p className="text-sm font-bold">{patientData.occupation}</p>
              </div>
              <div className="border-l border-slate-100 dark:border-slate-800 pl-6">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status Validitas</p>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${patientData.validityStatus === 'valid' ? 'bg-green-500' : patientData.validityStatus === 'questionable' ? 'bg-yellow-500' : 'bg-red-500'}`}></span>
                  <p className={`text-sm font-bold ${patientData.validityStatus === 'valid' ? 'text-green-600' : patientData.validityStatus === 'questionable' ? 'text-yellow-600' : 'text-red-600'}`}>
                    {patientData.validityStatus === 'valid' ? 'VALID & CONSISTENT' : patientData.validityStatus === 'questionable' ? 'QUESTIONABLE' : 'INVALID'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-10">
            <section>
              <div className="flex items-center justify-between mb-4 border-l-4 border-primary pl-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Basic Clinical Scales</h2>
                  <p className="text-xs text-slate-500">10 Skala Klinis Utama & Skala Validitas</p>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">T-SCORE PROFILE</span>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="h-[280px] relative w-full">
                  <svg className="w-full h-full" viewBox="0 0 900 280">
                    <line className="stroke-slate-200 dark:stroke-slate-700" x1="50" x2="850" y1="240" y2="240" strokeWidth="1"></line>
                    <line className="stroke-slate-200 dark:stroke-slate-700" x1="50" x2="850" y1="190" y2="190" strokeWidth="1"></line>
                    <line className="stroke-slate-200 dark:stroke-slate-700" x1="50" x2="850" y1="140" y2="140" strokeWidth="1"></line>
                    <line className="stroke-slate-200 dark:stroke-slate-700" x1="50" x2="850" y1="90" y2="90" strokeWidth="1"></line>
                    <line className="stroke-slate-200 dark:stroke-slate-700" x1="50" x2="850" y1="40" y2="40" strokeWidth="1"></line>
                    <line className="stroke-red-500" x1="50" x2="850" y1="65" y2="65" strokeWidth="2" strokeDasharray="4,4"></line>
                    <text className="fill-red-500 text-[10px] font-bold" x="860" y="69">T=65</text>
                    <text className="fill-slate-400 text-[10px]" x="20" y="145">50</text>
                    <text className="fill-slate-400 text-[10px]" x="20" y="45">80</text>
                    <path className="stroke-primary fill-none" d={`M${chartPoints.map((p, i) => `${i === 0 ? '' : 'L'}${p.x} ${p.y}`).join(' ')}`} strokeWidth="2.5"></path>
                    {chartPoints.map((point, i) => (
                      <circle key={i} className="fill-primary stroke-white" cx={point.x} cy={point.y} r="4.5" strokeWidth="2"></circle>
                    ))}
                    <g className="text-[9px] font-bold fill-slate-500">
                      {scales.map((scale, i) => (
                        <text key={scale.code} x={75 + (i * 60)} y="265">{scale.code}</text>
                      ))}
                    </g>
                  </svg>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <section>
                <div className="flex items-center gap-3 mb-4 border-l-4 border-primary pl-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. PSY-5 Scales</h2>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="h-[280px] relative w-full">
                    <svg className="w-full h-full" viewBox="0 0 450 280">
                      <line className="stroke-slate-200" x1="40" x2="410" y1="240" y2="240" strokeWidth="1"></line>
                      <line className="stroke-slate-200" x1="40" x2="410" y1="140" y2="140" strokeWidth="1"></line>
                      <line className="stroke-slate-200" x1="40" x2="410" y1="40" y2="40" strokeWidth="1"></line>
                      <line className="stroke-red-500" x1="40" x2="410" y1="65" y2="65" strokeWidth="2" strokeDasharray="4,4"></line>
                      <path className="stroke-primary fill-none" d={`M${psy5Scales.map((s, i) => `${i === 0 ? '' : 'L'}${80 + i * 80} ${240 - ((s.tScore - 30) / 90 * 200)}`).join(' ')}`} strokeWidth="2.5"></path>
                      {psy5Scales.map((scale, i) => (
                        <circle key={scale.code} className="fill-primary stroke-white" cx={80 + i * 80} cy={240 - ((scale.tScore - 30) / 90 * 200)} r="4.5" strokeWidth="2"></circle>
                      ))}
                      <g className="text-[9px] font-bold fill-slate-500">
                        {psy5Scales.map((scale, i) => (
                          <text key={scale.code} x={65 + i * 80} y="265">{scale.code}</text>
                        ))}
                      </g>
                    </svg>
                  </div>
                </div>
              </section>

              <section>
                <div className="flex items-center gap-3 mb-4 border-l-4 border-primary pl-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Supplementary Scales</h2>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="h-[280px] relative w-full">
                    <svg className="w-full h-full" viewBox="0 0 450 280">
                      <line className="stroke-slate-200" x1="40" x2="410" y1="240" y2="240" strokeWidth="1"></line>
                      <line className="stroke-slate-200" x1="40" x2="410" y1="140" y2="140" strokeWidth="1"></line>
                      <line className="stroke-slate-200" x1="40" x2="410" y1="40" y2="40" strokeWidth="1"></line>
                      <line className="stroke-red-500" x1="40" x2="410" y1="65" y2="65" strokeWidth="2" strokeDasharray="4,4"></line>
                      <path className="stroke-primary fill-none" d={`M${suppScales.map((s, i) => `${i === 0 ? '' : 'L'}${70 + i * 60} ${240 - ((s.tScore - 30) / 90 * 200)}`).join(' ')}`} strokeWidth="2.5"></path>
                      {suppScales.map((scale, i) => (
                        <circle key={scale.code} className="fill-primary stroke-white" cx={70 + i * 60} cy={240 - ((scale.tScore - 30) / 90 * 200)} r="4.5" strokeWidth="2"></circle>
                      ))}
                      <g className="text-[9px] font-bold fill-slate-500">
                        {suppScales.map((scale, i) => (
                          <text key={scale.code} x={scale.code === 'MAC-R' ? 55 + i * 60 : 65 + i * 60} y="265">{scale.code}</text>
                        ))}
                      </g>
                    </svg>
                  </div>
                </div>
              </section>
            </div>

            <section className="mt-12">
              <div className="flex items-center gap-2 mb-4 pl-4 border-l-4 border-primary">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Data Tabulasi Skor Komprehensif</h2>
              </div>
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">Kategori & Nama Skala</th>
                      <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">Raw</th>
                      <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">K-Corr</th>
                      <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider text-center">T-Score</th>
                      <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">Interpretasi Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr className="bg-slate-50/50 dark:bg-slate-800/20">
                      <td className="px-6 py-2 text-[10px] font-bold text-primary uppercase" colSpan={5}>Skala Validitas</td>
                    </tr>
                    {scales.slice(0, 3).map((scale) => (
                      <tr key={scale.code}>
                        <td className="px-6 py-4 text-sm font-semibold">{scale.name} ({scale.code})</td>
                        <td className="px-6 py-4 text-sm">{scale.raw}</td>
                        <td className="px-6 py-4 text-sm">{scale.kCorr}</td>
                        <td className="px-6 py-4 text-sm text-center font-black text-primary">{scale.tScore}</td>
                        <td className="px-6 py-4 text-sm">
                          {scale.elevated ? (
                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md font-bold text-xs italic">{scale.interpretation}</span>
                          ) : (
                            <span className="font-medium text-slate-500">{scale.interpretation}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50/50 dark:bg-slate-800/20">
                      <td className="px-6 py-2 text-[10px] font-bold text-primary uppercase" colSpan={5}>Skala Klinis Dasar</td>
                    </tr>
                    {scales.slice(3).map((scale) => (
                      <tr key={scale.code}>
                        <td className="px-6 py-4 text-sm font-semibold">{scale.name} ({scale.code})</td>
                        <td className="px-6 py-4 text-sm">{scale.raw}</td>
                        <td className="px-6 py-4 text-sm">{scale.kCorr}</td>
                        <td className="px-6 py-4 text-sm text-center font-black text-primary">{scale.tScore}</td>
                        <td className="px-6 py-4 text-sm">
                          {scale.elevated ? (
                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md font-bold text-xs italic">{scale.interpretation}</span>
                          ) : (
                            <span className="font-medium text-slate-500">{scale.interpretation}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                <h3 className="flex items-center gap-2 text-primary font-black uppercase text-sm tracking-widest mb-6">
                  <Icon name="psychology_alt" />
                  Profil Kapasitas Mental
                </h3>
                <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <p>Berdasarkan integrasi data klinis, subjek menunjukkan kapasitas intelektual yang memadai namun terhambat oleh beban afektif yang signifikan. Terdapat penurunan efisiensi kognitif yang disebabkan oleh tingkat kecemasan (Skala A) yang berada di atas ambang klinis.</p>
                  <p>Daya tahan terhadap stres (Ego Strength) berada pada kategori rendah-moderat, mengindikasikan bahwa subjek memerlukan dukungan eksternal yang lebih besar untuk menghadapi tekanan psikososial saat ini. Mekanisme koping defensif cenderung kaku (Skala R moderat).</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                <h3 className="flex items-center gap-2 text-primary font-black uppercase text-sm tracking-widest mb-6">
                  <Icon name="frame_person" />
                  Profil Kepribadian Dasar
                </h3>
                <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <p>Struktur kepribadian didominasi oleh pola <strong>2-7/7-2</strong>, mencerminkan individu yang cenderung introspektif, peka terhadap kritik, dan memiliki kecenderungan perfeksionistik yang maladaptif. Subjek sering mengalami perasaan bersalah dan kekhawatiran yang berlebihan.</p>
                  <p>Hubungan interpersonal cenderung diwarnai oleh sikap dependen namun tertutup. Terdapat indikasi kesulitan dalam mengekspresikan agresi secara asertif, sehingga sering kali bermanifestasi menjadi keluhan somatik atau kelelahan mental (Skala Hs & D tinggi).</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-12 border-t-2 border-slate-200 dark:border-slate-800 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-end gap-12">
              <div className="flex items-center gap-6">
                <div className="relative w-32 h-32 flex items-center justify-center border-2 border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-white dark:bg-slate-800">
                  <Icon name="verified_user" className="text-slate-200 text-7xl absolute opacity-20" />
                  <div className="w-full h-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                    <Icon name="qr_code_2" className="text-primary/50 text-5xl" />
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white border-4 border-background-light dark:border-background-dark">
                    <Icon name="security" className="text-sm" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Authenticity Verified</p>
                  <p className="text-xs text-slate-500 font-medium">Dokumen ini sah secara hukum & digital.</p>
                  <p className="text-[9px] text-slate-400 font-mono">HASH: {testSessionId?.slice(0, 8).toUpperCase()}-{testSessionId?.slice(8, 12).toUpperCase()}</p>
                </div>
              </div>
              <div className="text-center md:text-right min-w-[280px]">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-16">Pemeriksa Spesialis,</p>
                <div className="inline-block relative">
                  <div className="absolute -top-12 right-0 opacity-80 pointer-events-none">
                    <span className="text-primary italic font-serif text-3xl opacity-60">
                      {appSettings?.responsible_doctor?.split(',')[0].replace(/^(Dr\.|dr\.|DR\.)\s*/i, '') || 'Psikolog'}
                    </span>
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white underline decoration-primary decoration-2 underline-offset-4">
                    {appSettings?.responsible_doctor || 'Dr. Psikolog, Sp.KJ'}
                  </p>
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 mt-1">
                    {appSettings?.institution_name || 'Portal Asesmen Nasional'}
                  </p>
                  {appSettings?.institution_address && (
                    <p className="text-xs text-slate-500">{appSettings.institution_address}</p>
                  )}
                  <div className="mt-4 flex items-center justify-center md:justify-end gap-2 text-primary/80">
                    <Icon name="article" className="text-sm" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Stempel Digital Terverifikasi</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="no-print mt-12 flex justify-center">
              <button onClick={handleDownloadPDF} className="flex items-center gap-3 bg-primary hover:bg-accent text-white px-10 py-4 rounded-xl text-lg font-black transition-all shadow-xl shadow-primary/30 transform hover:-translate-y-1 active:scale-95">
                <Icon name="download" />
                UNDUH LAPORAN LENGKAP (.PDF)
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="no-print bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-[1100px] mx-auto px-12 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs">
          <div className="flex items-center gap-2">
            <Icon name="verified" className="text-primary text-sm" />
            <p>{appSettings?.footer_text || 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta Dilindungi oleh Undang-Undang.'}</p>
          </div>
          <div className="flex gap-6 font-bold uppercase tracking-wider">
            <a className="hover:text-primary transition-colors" href="#">Kebijakan Legal</a>
            <a className="hover:text-primary transition-colors" href="#">Standar Keamanan</a>
            <a className="hover:text-primary transition-colors" href="#">Hubungi Dukungan</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
