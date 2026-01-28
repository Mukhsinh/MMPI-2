import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

interface MMPIResult {
  scale_name: string;
  raw_score: number;
  t_score: number;
  interpretation: string;
}

export function InterviewRoom() {
  const { sessionId } = useParams();
  const [duration, setDuration] = useState(0);
  const [notes, setNotes] = useState('');
  const [mmpiResults, setMMPIResults] = useState<MMPIResult[]>([]);
  const [activeTab, setActiveTab] = useState<'mmpi' | 'notes'>('mmpi');

  useEffect(() => {
    loadMMPIResults();
    const timer = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionId]);

  const loadMMPIResults = async () => {
    // Load MMPI-2 results for the participant
    const mockResults: MMPIResult[] = [
      { scale_name: 'Hs (Hypochondriasis)', raw_score: 18, t_score: 58, interpretation: 'Normal' },
      { scale_name: 'D (Depression)', raw_score: 34, t_score: 72, interpretation: 'Sangat Tinggi' },
      { scale_name: 'Hy (Hysteria)', raw_score: 28, t_score: 64, interpretation: 'Moderat' },
      { scale_name: 'Pt (Psychasthenia)', raw_score: 42, t_score: 76, interpretation: 'Sangat Tinggi' },
    ];
    setMMPIResults(mockResults);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndSession = async () => {
    if (confirm('Apakah Anda yakin ingin mengakhiri sesi wawancara ini?')) {
      // Save notes and update session status
      await supabase
        .from('interview_sessions')
        .update({ 
          status: 'completed',
          clinical_notes: notes,
          duration: duration
        })
        .eq('id', sessionId);
      
      window.location.href = '/interview/schedule';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-light dark:bg-background-dark">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center space-x-4">
          <div className="bg-primary p-2 rounded-lg text-white flex items-center justify-center">
            <span className="material-icons-outlined text-2xl">psychology</span>
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none">Ruang Wawancara Klinis</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">ID Sesi: #{sessionId}</p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-sm font-medium text-red-600 dark:text-red-400 font-mono">
              {formatDuration(duration)}
            </span>
          </div>

          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700"></div>

          <button 
            onClick={handleEndSession}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 transition-all shadow-lg shadow-red-500/20"
          >
            <span className="material-icons-outlined text-lg">call_end</span>
            <span>Akhiri Sesi</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden p-4 gap-4 h-[calc(100vh-64px)]">
        {/* Video Section */}
        <div className="flex-[2] flex flex-col gap-4 relative">
          <div className="flex-1 bg-slate-200 dark:bg-slate-800 rounded-2xl overflow-hidden relative shadow-inner">
            {/* Main Video */}
            <div className="w-full h-full bg-slate-300 dark:bg-slate-700 flex items-center justify-center">
              <div className="text-center">
                <span className="material-icons-outlined text-6xl text-slate-400 mb-4">videocam</span>
                <p className="text-slate-500">Video Peserta</p>
              </div>
            </div>

            {/* Participant Info Overlay */}
            <div className="absolute bottom-4 left-6 p-4 w-full">
              <div className="flex items-center space-x-2 text-white">
                <span className="font-semibold text-lg drop-shadow-md">Ahmad Rizky (Peserta)</span>
                <span className="material-icons-outlined text-sm bg-green-500 p-0.5 rounded-full">check</span>
              </div>
            </div>

            {/* Control Bar */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center space-x-4 px-6 py-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl">
              <button className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 flex items-center justify-center transition-colors">
                <span className="material-icons-outlined text-slate-700 dark:text-white">mic</span>
              </button>
              <button className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 flex items-center justify-center transition-colors">
                <span className="material-icons-outlined text-slate-700 dark:text-white">videocam</span>
              </button>
              <button className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 flex items-center justify-center transition-colors">
                <span className="material-icons-outlined text-slate-700 dark:text-white">screen_share</span>
              </button>
              <div className="w-[1px] h-8 bg-white/20"></div>
              <button className="w-12 h-12 rounded-full bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 flex items-center justify-center transition-colors">
                <span className="material-icons-outlined text-slate-700 dark:text-white">settings</span>
              </button>
            </div>

            {/* Doctor's Video (Picture-in-Picture) */}
            <div className="absolute top-4 right-4 w-64 aspect-video bg-slate-300 dark:bg-slate-700 rounded-xl overflow-hidden shadow-2xl border-4 border-white/10">
              <div className="w-full h-full bg-slate-400 dark:bg-slate-600 flex items-center justify-center">
                <span className="material-icons-outlined text-4xl text-slate-300">person</span>
              </div>
              <div className="absolute bottom-2 left-3">
                <span className="text-[10px] font-bold text-white bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                  DR. INDRA PRATAMA (ANDA)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 p-1">
            <button
              onClick={() => setActiveTab('mmpi')}
              className={`flex-1 py-3 px-4 text-sm font-semibold transition-all ${
                activeTab === 'mmpi'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Hasil MMPI-2
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`flex-1 py-3 px-4 text-sm font-semibold transition-all ${
                activeTab === 'notes'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Catatan Klinis
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'mmpi' && (
              <div className="space-y-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                  <h3 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center">
                    <span className="material-icons-outlined text-lg mr-2">analytics</span>
                    Ringkasan Profil
                  </h3>
                  <p className="text-xs text-blue-700 dark:text-blue-400 leading-relaxed">
                    Peserta menunjukkan elevasi pada skala 2 (Depresi) dan skala 7 (Psychasthenia). 
                    Profil valid dengan skor K yang moderat.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                      Skala Klinis Utama
                    </h4>
                    <span className="text-xs font-semibold text-primary">T-Score</span>
                  </div>

                  <div className="space-y-4">
                    {mmpiResults.map((result, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className={`font-medium ${result.t_score >= 65 ? 'text-red-500' : ''}`}>
                            {result.scale_name}
                          </span>
                          <span className={`font-bold ${result.t_score >= 65 ? 'text-red-500' : ''}`}>
                            {result.t_score}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${result.t_score >= 65 ? 'bg-red-500' : 'bg-slate-400'}`}
                            style={{ width: `${result.t_score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-400 uppercase">
                    Checklist Diagnostik
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {['Kontak mata adekuat', 'Afek serasi', 'Pikiran terorganisir'].map((item, index) => (
                      <label
                        key={index}
                        className="flex items-center p-3 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors group"
                      >
                        <input
                          type="checkbox"
                          className="rounded text-primary focus:ring-primary h-4 w-4"
                        />
                        <span className="ml-3 text-sm text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100">
                          {item}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Observasi Langsung
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-primary focus:border-primary text-sm min-h-[400px] transition-all"
                    placeholder="Tulis catatan wawancara di sini..."
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-[10px] text-slate-400 flex items-center">
              <span className="material-icons-outlined text-xs mr-1">sync</span>
              Tersimpan otomatis
            </span>
            <button className="bg-primary hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center transition-all">
              <span className="material-icons-outlined text-lg mr-2">save</span>
              Simpan Catatan
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
