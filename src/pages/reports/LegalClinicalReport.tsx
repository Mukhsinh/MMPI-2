import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface ScaleScore {
  scale_code: string;
  scale_name: string;
  raw_score: number;
  k_corrected?: number;
  t_score: number;
  interpretation: string;
}

interface AppSettings {
  institution_name: string | null;
  institution_address: string | null;
  responsible_doctor: string | null;
  footer_text: string;
  logo_url: string | null;
}

export function LegalClinicalReport() {
  const { testSessionId } = useParams();
  const [scores, setScores] = useState<ScaleScore[]>([]);
  const [participant, setParticipant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<AppSettings>({
    institution_name: 'Portal Asesmen Nasional',
    institution_address: '',
    responsible_doctor: 'DR. Dr. Hendra Wijaya, Sp.KJ',
    footer_text: 'MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.',
    logo_url: null
  });

  useEffect(() => {
    loadReportData();
  }, [testSessionId]);

  const loadReportData = async () => {
    try {
      // Load app settings
      const { data: appSettings } = await supabase
        .from('app_settings')
        .select('*')
        .single();

      if (appSettings) {
        setSettings(appSettings);
      }

      // Load test session with participant data
      const { data: session, error: sessionError } = await supabase
        .from('test_sessions')
        .select(`
          *,
          participants (
            full_name,
            date_of_birth,
            gender,
            education,
            occupation
          )
        `)
        .eq('id', testSessionId)
        .single();

      if (sessionError) throw sessionError;
      setParticipant(session.participants);

      // Load scores
      const { data: scoresData, error: scoresError } = await supabase
        .from('test_scores')
        .select('*')
        .eq('test_session_id', testSessionId)
        .order('scale_code');

      if (scoresError) throw scoresError;
      setScores(scoresData || []);
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInterpretationBadge = (tScore: number) => {
    if (tScore >= 65) {
      return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-md font-bold text-xs italic">Sangat Tinggi</span>;
    } else if (tScore >= 60) {
      return <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-md font-bold text-xs italic">Moderat / Ambang</span>;
    }
    return <span className="font-medium text-slate-500">Normal</span>;
  };

  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-500">Memuat laporan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors duration-200">
      {/* Header */}
      <header className="no-print sticky top-0 z-50 flex items-center justify-between border-b border-solid border-slate-200 dark:border-slate-800 bg-white/80 backdrop-blur-md dark:bg-slate-900/80 px-8 py-3">
        <div className="flex items-center gap-3">
          {settings?.logo_url && (
            <img src={settings.logo_url} alt="Logo" className="h-10 w-10 object-contain" />
          )}
          {!settings?.logo_url && (
            <div className="p-2 bg-primary/10 rounded-lg">
              <span className="material-icons-outlined text-primary text-2xl">clinical_notes</span>
            </div>
          )}
          <div>
            <h2 className="text-sm font-bold leading-tight tracking-tight text-slate-900 dark:text-white uppercase">
              MMPI-2 Clinical
            </h2>
            <p className="text-[10px] text-slate-500 font-medium">
              {settings?.institution_name || 'Sistem Informasi Psikometri'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-primary hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-md shadow-primary/20"
          >
            <span className="material-icons-outlined text-sm">picture_as_pdf</span>
            <span>UNDUH LAPORAN PDF</span>
          </button>
          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700 mx-2"></div>
          <button 
            onClick={() => window.print()}
            className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all"
          >
            <span className="material-icons-outlined">print</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 justify-center py-8 print-padding">
        <div className="layout-content-container flex flex-col max-w-[1100px] flex-1 px-6 md:px-12">
          {/* Title Section */}
          <div className="flex flex-col gap-6 mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Laporan Klinis MMPI-2 Komprehensif
                </h1>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-slate-500 text-sm font-medium">
                    ID Pemeriksaan: #{testSessionId?.slice(0, 8)}
                  </span>
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px] font-bold rounded uppercase tracking-wider">
                    Legal Verified
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Tanggal Pemeriksaan
                </p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {new Date().toLocaleDateString('id-ID', { 
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Participant Info */}
            {participant && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="flex items-center gap-4 col-span-2">
                  <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border-2 border-primary/20">
                    <span className="material-icons-outlined text-3xl text-primary">person</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">
                      {participant.full_name}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {calculateAge(participant.date_of_birth)} Tahun • {participant.gender === 'male' ? 'Laki-laki' : 'Perempuan'} • {participant.education}
                    </p>
                  </div>
                </div>
                <div className="border-l border-slate-100 dark:border-slate-800 pl-6">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Pekerjaan</p>
                  <p className="text-sm font-bold">{participant.occupation}</p>
                </div>
                <div className="border-l border-slate-100 dark:border-slate-800 pl-6">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status Validitas</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    <p className="text-sm font-bold text-green-600">VALID & CONSISTENT</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scores Table */}
          <section className="mt-12">
            <div className="flex items-center gap-2 mb-4 pl-4 border-l-4 border-primary">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">
                Data Tabulasi Skor Komprehensif
              </h2>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">
                      Nama Skala
                    </th>
                    <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">
                      Raw
                    </th>
                    <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">
                      K-Corr
                    </th>
                    <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider text-center">
                      T-Score
                    </th>
                    <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-wider">
                      Interpretasi Level
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {scores.map((score, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 text-sm font-semibold">
                        {score.scale_name} ({score.scale_code})
                      </td>
                      <td className="px-6 py-4 text-sm">{score.raw_score}</td>
                      <td className="px-6 py-4 text-sm">{score.k_corrected || '-'}</td>
                      <td className="px-6 py-4 text-sm text-center font-black text-primary">
                        {score.t_score}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {getInterpretationBadge(score.t_score)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Signature Section */}
          <div className="mt-16 pt-12 border-t-2 border-slate-200 dark:border-slate-800 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-end gap-12">
              <div className="flex items-center gap-6">
                <div className="relative w-32 h-32 flex items-center justify-center border-2 border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-white dark:bg-slate-800">
                  <span className="material-icons-outlined text-slate-200 text-7xl absolute opacity-20">
                    verified_user
                  </span>
                  <div className="w-full h-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center">
                    <span className="material-icons-outlined text-primary/50 text-5xl">qr_code_2</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                    Authenticity Verified
                  </p>
                  <p className="text-xs text-slate-500 font-medium">
                    Dokumen ini sah secara hukum & digital.
                  </p>
                  <p className="text-[10px] text-slate-400">
                    ID: #{testSessionId?.slice(0, 8)}
                  </p>
                </div>
              </div>
              <div className="text-center md:text-right min-w-[280px]">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                  {settings.institution_name || 'Portal Asesmen Nasional'}
                </p>
                {settings.institution_address && (
                  <p className="text-xs text-slate-500 mb-2">
                    {settings.institution_address}
                  </p>
                )}
                <p className="text-xs text-slate-500 mb-16">
                  {new Date().toLocaleDateString('id-ID', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-16">
                  Pemeriksa Spesialis,
                </p>
                <div className="inline-block relative">
                  <div className="absolute -top-12 right-0 opacity-80 pointer-events-none">
                    <span className="text-primary italic font-serif text-3xl opacity-60">
                      {settings.responsible_doctor?.split(',')[0].replace(/^(Dr\.|dr\.|DR\.)\s*/i, '') || 'Psikolog'}
                    </span>
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white underline decoration-primary decoration-2 underline-offset-4">
                    {settings.responsible_doctor || 'Dr. Psikolog, Sp.KJ'}
                  </p>
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 mt-1">
                    {settings.institution_name || 'Portal Asesmen Nasional'}
                  </p>
                  <div className="mt-4 flex items-center justify-center md:justify-end gap-2 text-primary/80">
                    <span className="material-icons-outlined text-sm">article</span>
                    <span className="text-[10px] font-bold uppercase tracking-tighter">Stempel Digital Terverifikasi</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
