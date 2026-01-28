import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface ScheduledInterview {
  id: string;
  scheduled_date: string;
  scheduled_time: string;
  status: 'scheduled' | 'active' | 'completed';
  doctor_name: string;
  can_join: boolean;
}

export function ParticipantInterviewPortal() {
  const { user } = useAuth();
  const [interview, setInterview] = useState<ScheduledInterview | null>(null);
  const [testProgress, setTestProgress] = useState(45);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInterviewSchedule();
  }, []);

  const loadInterviewSchedule = async () => {
    try {
      const { data, error } = await supabase
        .from('interview_sessions')
        .select(`
          *,
          users!doctor_id (
            full_name
          )
        `)
        .eq('participant_id', user?.id)
        .order('scheduled_date', { ascending: true })
        .limit(1)
        .single();

      if (error) throw error;
      
      // Check if can join (5 minutes before scheduled time)
      const scheduledTime = new Date(`${data.scheduled_date}T${data.scheduled_time}`);
      const now = new Date();
      const canJoin = (scheduledTime.getTime() - now.getTime()) <= 5 * 60 * 1000;

      setInterview({
        ...data,
        doctor_name: data.users?.full_name || 'Dokter Spesialis',
        can_join: canJoin
      });
    } catch (error) {
      console.error('Error loading interview:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 dark:bg-primary/20 rounded-2xl mb-6">
            <span className="material-icons-outlined text-primary text-3xl">task_alt</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            Selamat Datang di Portal Peserta
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">
            Silakan selesaikan rangkaian tes MMPI-2 dan pastikan Anda hadir tepat waktu untuk sesi wawancara klinis terjadwal.
          </p>
        </div>

        {/* Main Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* MMPI-2 Test Card */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-start justify-between mb-8">
              <div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-primary text-xs font-bold uppercase tracking-widest mb-4">
                  Tahap 01
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Inventori MMPI-2</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  Tes kepribadian komprehensif dengan 567 butir soal pernyataan.
                </p>
              </div>
              <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center">
                <span className="material-icons-outlined text-primary text-3xl">assignment</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold">Progres Pengerjaan</span>
                  <span className="text-sm font-bold text-primary">{testProgress}% Selesai</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${testProgress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 flex items-center gap-1">
                  <span className="material-icons-outlined text-sm">history</span>
                  Terakhir dikerjakan: Hari ini, 09:15 WIB
                </p>
              </div>

              <button className="w-full bg-primary hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/30 transition-all transform active:scale-[0.98]">
                <span className="material-icons-outlined">play_arrow</span>
                Lanjutkan Tes MMPI-2
              </button>

              <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-4 flex gap-3">
                <span className="material-icons-outlined text-blue-500 text-xl">info</span>
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  Jawaban tersimpan otomatis. Anda dapat beristirahat dan melanjutkan kapan saja.
                </p>
              </div>
            </div>
          </div>

          {/* Interview Card */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col">
            <div className="flex items-start justify-between mb-8">
              <div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
                  Tahap 02
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Wawancara Klinis</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  Sesi video call dengan Dokter Spesialis Kedokteran Jiwa.
                </p>
              </div>
              <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center">
                <span className="material-icons-outlined text-emerald-600 dark:text-emerald-400 text-3xl">
                  videocam
                </span>
              </div>
            </div>

            <div className="flex-grow flex flex-col justify-between space-y-6">
              {interview ? (
                <>
                  <div className="bg-emerald-50/30 dark:bg-emerald-900/10 border border-dashed border-emerald-200 dark:border-emerald-800 rounded-2xl p-6">
                    <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-4">
                      Jadwal Terkonfirmasi
                    </h4>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl flex flex-col items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm">
                        <span className="text-[10px] uppercase font-bold text-slate-400 leading-none">
                          {new Date(interview.scheduled_date).toLocaleDateString('id-ID', { month: 'short' })}
                        </span>
                        <span className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                          {new Date(interview.scheduled_date).getDate()}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {formatDate(interview.scheduled_date)}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                          <span className="material-icons-outlined text-base">schedule</span>
                          <span>{interview.scheduled_time} WIB</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
                      <span className="text-sm font-medium">Status Ruangan:</span>
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                            interview.can_join ? 'bg-green-400' : 'bg-slate-400'
                          } opacity-75`}></span>
                          <span className={`relative inline-flex rounded-full h-3 w-3 ${
                            interview.can_join ? 'bg-green-500' : 'bg-slate-400'
                          }`}></span>
                        </span>
                        <span className={`text-sm font-bold ${
                          interview.can_join ? 'text-green-600' : 'text-slate-500 italic'
                        }`}>
                          {interview.can_join ? 'Siap Bergabung' : 'Menunggu Waktu Jadwal'}
                        </span>
                      </div>
                    </div>

                    <button
                      disabled={!interview.can_join}
                      className={`w-full font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all ${
                        interview.can_join
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/30 transform active:scale-[0.98]'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <span className="material-icons-outlined">video_call</span>
                      Masuk Ruang Wawancara
                    </button>

                    {!interview.can_join && (
                      <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 italic">
                        Tombol akan aktif 5 menit sebelum jadwal dimulai
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <span className="material-icons-outlined text-4xl text-slate-300 mb-2">event_busy</span>
                  <p className="text-slate-400">Belum ada jadwal wawancara</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Help Banner */}
        <div className="mt-12">
          <div className="bg-teal-600 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-teal-600/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <span className="material-icons-outlined text-white text-2xl">help_outline</span>
              </div>
              <div className="text-center md:text-left">
                <h4 className="text-lg font-bold text-white">Butuh bantuan atau panduan?</h4>
                <p className="text-teal-50 text-sm opacity-90">
                  Lihat pertanyaan umum atau hubungi operator kami jika ada kendala teknis.
                </p>
              </div>
            </div>
            <button className="bg-white text-teal-700 hover:bg-teal-50 px-8 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap flex items-center gap-2">
              Buka FAQ
              <span className="material-icons-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: 'verified_user', color: 'indigo', label: 'Privasi', value: 'Data Terenkripsi' },
            { icon: 'bolt', color: 'orange', label: 'Respon', value: 'Real-time Sync' },
            { icon: 'devices', color: 'blue', label: 'Akses', value: 'Multi-perangkat' },
            { icon: 'support_agent', color: 'purple', label: 'Support', value: 'Operator Siaga' }
          ].map((feature, index) => (
            <div key={index} className="bg-white dark:bg-slate-800/50 p-4 rounded-2xl flex items-center gap-3">
              <div className={`p-2 bg-${feature.color}-50 dark:bg-${feature.color}-900/30 rounded-lg`}>
                <span className={`material-icons-outlined text-${feature.color}-500 text-xl`}>
                  {feature.icon}
                </span>
              </div>
              <div className="overflow-hidden">
                <p className="text-[10px] uppercase font-bold text-slate-400">{feature.label}</p>
                <p className="text-xs font-semibold truncate">{feature.value}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
