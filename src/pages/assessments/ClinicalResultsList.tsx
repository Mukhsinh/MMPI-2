import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { supabase } from '../../lib/supabase';

interface TestSession {
  id: string;
  test_type: string | null;
  started_at: string;
  completed_at: string | null;
  status: string;
  participant?: {
    id: string;
    name: string;
    age: number;
    gender: string;
  };
  patient?: {
    id: string;
    name: string;
    date_of_birth: string;
    gender: string;
  };
}

export function ClinicalResultsList() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('selesai');

  useEffect(() => {
    loadSessions();
  }, [filterStatus]);

  async function loadSessions() {
    try {
      setLoading(true);
      
      let query = supabase
        .from('test_sessions')
        .select(`
          id,
          test_type,
          started_at,
          completed_at,
          status,
          participant_id,
          patient_id
        `)
        .order('completed_at', { ascending: false, nullsFirst: false });

      if (filterStatus === 'selesai') {
        query = query.eq('status', 'completed');
      }

      const { data: sessionsData, error } = await query;

      if (error) throw error;

      // Load participant and patient data
      const sessionsWithDetails = await Promise.all(
        (sessionsData || []).map(async (session) => {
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

          return {
            ...session,
            participant,
            patient
          };
        })
      );

      setSessions(sessionsWithDetails);
    } catch (err) {
      console.error('Error loading sessions:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredSessions = sessions.filter(session => {
    const name = session.patient?.name || session.participant?.name || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="flex h-full flex-col bg-background-light dark:bg-background-dark">
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Hasil Klinis Pasien</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Daftar hasil tes MMPI-2 yang telah selesai
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-8">
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama peserta atau ID sesi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="selesai">Selesai</option>
            <option value="semua">Semua Status</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-slate-600 dark:text-slate-400">Memuat data...</p>
            </div>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Icon name="description" className="text-6xl text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Tidak ada sesi tes ditemukan
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              Coba ubah filter atau kata kunci pencarian
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Peserta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Jenis Tes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Tanggal Selesai
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {filteredSessions.map((session) => {
                  const name = session.patient?.name || session.participant?.name || 'Tidak diketahui';
                  const age = session.patient 
                    ? new Date().getFullYear() - new Date(session.patient.date_of_birth).getFullYear()
                    : session.participant?.age || 0;
                  const gender = session.patient?.gender || session.participant?.gender || 'male';

                  return (
                    <tr 
                      key={session.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/assessments/clinical-results/${session.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Icon name="person" className="text-primary" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{name}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              {age} tahun • {gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          {session.test_type?.toUpperCase() || 'MMPI-2'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                        {session.completed_at 
                          ? new Date(session.completed_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : '-'
                        }
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          session.status === 'completed' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                          {session.status === 'completed' ? 'Selesai' : 'Dalam Proses'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/assessments/clinical-results/${session.id}`);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                        >
                          <Icon name="visibility" className="text-sm" />
                          Lihat Hasil
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
