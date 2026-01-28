import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface InterviewSession {
  id: string;
  participant_id: string;
  participant_name: string;
  participant_token: string;
  scheduled_date: string;
  scheduled_time: string;
  status: 'waiting' | 'ongoing' | 'completed';
  doctor_id: string;
}

export function InterviewSchedule() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, [selectedDate]);

  const loadSessions = async () => {
    try {
      const { data, error } = await supabase
        .from('interview_sessions')
        .select(`
          *,
          participants (
            full_name,
            token
          )
        `)
        .eq('doctor_id', user?.id)
        .gte('scheduled_date', selectedDate.toISOString().split('T')[0])
        .order('scheduled_time', { ascending: true });

      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      waiting: 'bg-slate-100 dark:bg-slate-800 text-slate-500',
      ongoing: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
      completed: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
    };
    const labels = {
      waiting: 'Menunggu',
      ongoing: 'Sedang Berlangsung',
      completed: 'Selesai'
    };
    return (
      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${badges[status as keyof typeof badges]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold">Manajemen Jadwal Wawancara</h2>
        <p className="text-slate-500 dark:text-slate-400">
          Atur slot waktu wawancara klinis dan pantau antrean peserta hari ini.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Calendar Section */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-semibold">
                Antrean Wawancara - {selectedDate.toLocaleDateString('id-ID', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {sessions.length} Sesi Terjadwal
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sessions.map((session) => (
                <div 
                  key={session.id}
                  className={`p-4 flex items-center gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors ${
                    session.status === 'ongoing' ? 'bg-primary/5 border-l-4 border-primary' : ''
                  }`}
                >
                  <div className={`w-20 text-sm ${session.status === 'ongoing' ? 'font-bold text-primary' : 'font-medium text-slate-500'}`}>
                    {session.scheduled_time}
                  </div>
                  
                  <div className="flex-1 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                      session.status === 'ongoing' 
                        ? 'bg-indigo-500 shadow-lg shadow-primary/20' 
                        : 'bg-indigo-100 dark:bg-indigo-900/30 text-primary'
                    }`}>
                      {session.participant_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className={session.status === 'ongoing' ? 'font-bold' : 'font-semibold'}>
                        {session.participant_name}
                      </p>
                      <p className="text-xs text-slate-500">Token: {session.participant_token}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {getStatusBadge(session.status)}
                    {session.status === 'ongoing' && (
                      <button 
                        onClick={() => window.location.href = `/interview/room/${session.id}`}
                        className="bg-primary hover:bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-all"
                      >
                        <span className="material-icons-outlined text-sm">video_call</span>
                        Bergabung
                      </button>
                    )}
                    {session.status === 'completed' && (
                      <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                        <span className="material-icons-outlined text-lg">visibility</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {sessions.length === 0 && (
                <div className="p-8 text-center text-slate-400">
                  <span className="material-icons-outlined text-4xl mb-2">event_busy</span>
                  <p>Tidak ada jadwal wawancara untuk hari ini</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="material-icons-outlined text-primary">add_task</span>
              Buat Jadwal Baru
            </h3>
            
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Cari Peserta / Token
                </label>
                <div className="relative">
                  <span className="material-icons-outlined absolute left-3 top-2.5 text-slate-400 text-sm">
                    search
                  </span>
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-transparent focus:ring-2 focus:ring-primary rounded-lg text-sm"
                    placeholder="Masukkan nama atau token..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-transparent focus:ring-2 focus:ring-primary rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Waktu
                  </label>
                  <input
                    type="time"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-transparent focus:ring-2 focus:ring-primary rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="mt-1 rounded text-primary focus:ring-primary"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Kirim notifikasi otomatis via Email & WhatsApp kepada peserta saat jadwal disimpan.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-primary hover:bg-indigo-600 text-white font-semibold py-2.5 rounded-lg shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-icons-outlined text-sm">save</span>
                Simpan Jadwal
              </button>
            </form>
          </div>

          <div className="bg-gradient-to-br from-primary to-indigo-700 rounded-xl shadow-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">Status Ketersediaan</h3>
              <span className="material-icons-outlined opacity-50">toggle_on</span>
            </div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <span className="material-icons-outlined">event_available</span>
              </div>
              <div>
                <p className="text-2xl font-bold">Tersedia</p>
                <p className="text-white/70 text-xs">Menerima antrean wawancara otomatis</p>
              </div>
            </div>
            <button className="w-full bg-white/10 hover:bg-white/20 border border-white/30 text-white text-sm font-semibold py-2 rounded-lg transition-colors">
              Ubah Jadwal Rutin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
