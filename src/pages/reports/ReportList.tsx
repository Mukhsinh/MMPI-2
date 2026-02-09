import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/common/Toast';

interface TestSessionWithParticipant {
  id: string;
  started_at: string;
  completed_at: string | null;
  status: string;
  participants: {
    id: string;
    name: string;
    gender: string;
    age: number;
  };
  patients?: {
    id: string;
    name: string;
  };
  clinical_reports?: Array<{
    id: string;
    report_type: string;
    published: boolean;
  }>;
}

export function ReportList() {
  const navigate = useNavigate();
  const { toasts, removeToast, success, error: showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [testSessions, setTestSessions] = useState<TestSessionWithParticipant[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('completed');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadTestSessions();
  }, [filterStatus]);

  const loadTestSessions = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('test_sessions')
        .select(`
          id,
          started_at,
          completed_at,
          status,
          participants (
            id,
            name,
            gender,
            age
          ),
          patients (
            id,
            name
          ),
          clinical_reports (
            id,
            report_type,
            published
          )
        `)
        .order('completed_at', { ascending: false, nullsFirst: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading test sessions:', error);
        showError('Gagal memuat data sesi tes');
        return;
      }

      setTestSessions(data || []);
    } catch (err) {
      console.error('Error:', err);
      showError('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  };

  const filteredSessions = testSessions.filter(session => {
    if (!searchTerm) return true;
    
    const participant = Array.isArray(session.participants) 
      ? session.participants[0] 
      : session.participants;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      participant?.name?.toLowerCase().includes(searchLower) ||
      session.id.toLowerCase().includes(searchLower)
    );
  });

  const handleViewReport = (testSessionId: string) => {
    navigate(`/reports/${testSessionId}`);
  };

  const handleEditReport = (testSessionId: string) => {
    navigate(`/reports/${testSessionId}`);
  };

  const handleDeleteReport = async (testSessionId: string) => {
    try {
      // Get all reports for this test session
      const { data: reports, error: fetchError } = await supabase
        .from('clinical_reports')
        .select('id, pdf_url')
        .eq('test_session_id', testSessionId);

      if (fetchError) {
        showError('Gagal memuat data laporan');
        return;
      }

      if (!reports || reports.length === 0) {
        showError('Tidak ada laporan yang ditemukan');
        return;
      }

      // Delete PDF files from storage
      for (const report of reports) {
        if (report.pdf_url) {
          const fileName = report.pdf_url.split('/').pop();
          if (fileName) {
            await supabase.storage
              .from('reports')
              .remove([`reports/${fileName}`]);
          }
        }
      }

      // Delete reports from database
      const { error: deleteError } = await supabase
        .from('clinical_reports')
        .delete()
        .eq('test_session_id', testSessionId);

      if (deleteError) {
        showError('Gagal menghapus laporan');
        return;
      }

      success('Laporan berhasil dihapus');
      setDeleteConfirm(null);
      loadTestSessions();
    } catch (err) {
      console.error('Error deleting report:', err);
      showError('Terjadi kesalahan saat menghapus laporan');
    }
  };

  return (
    <>
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            type={toast.type}
            message={toast.message}
            onClose={removeToast}
            duration={toast.duration}
          />
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-red-600 dark:text-red-400">warning</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Hapus Laporan</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>
            <p className="text-slate-700 dark:text-slate-300 mb-6">
              Apakah Anda yakin ingin menghapus laporan ini? Semua data laporan dan file PDF akan dihapus secara permanen.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                Batal
              </button>
              <button
                onClick={() => handleDeleteReport(deleteConfirm)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Hapus Laporan
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6">
        <div className="flex items-center gap-4">
          <button className="md:hidden text-slate-500 hover:text-slate-700">
            <span className="material-symbols-outlined">menu</span>
          </button>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Laporan Klinis</h2>
        </div>
        <div className="flex items-center gap-6">
          <button className="relative text-slate-500 hover:text-slate-700 dark:text-slate-400">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-red-500"></span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Search and Filter */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Cari berdasarkan nama peserta atau ID sesi..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:text-white"
                >
                  <option value="all">Semua Status</option>
                  <option value="completed">Selesai</option>
                  <option value="in_progress">Sedang Berlangsung</option>
                  <option value="abandoned">Dibatalkan</option>
                </select>
              </div>
            </div>
          </div>

          {/* Test Sessions List */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Daftar Sesi Tes ({filteredSessions.length})
              </h3>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-slate-600">Memuat data...</p>
                </div>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                <span className="material-symbols-outlined text-6xl mb-4">description</span>
                <p className="text-lg font-medium">Tidak ada sesi tes ditemukan</p>
                <p className="text-sm">Coba ubah filter atau kata kunci pencarian</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase text-xs">
                    <tr>
                      <th className="px-6 py-3">Peserta</th>
                      <th className="px-6 py-3">Jenis Kelamin</th>
                      <th className="px-6 py-3">Usia</th>
                      <th className="px-6 py-3">Tanggal Tes</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Laporan</th>
                      <th className="px-6 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSessions.map((session) => {
                      const participant = Array.isArray(session.participants) 
                        ? session.participants[0] 
                        : session.participants;
                      
                      const reports = session.clinical_reports || [];
                      const hasReport = reports.length > 0;
                      
                      return (
                        <tr key={session.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 flex-shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                <span className="material-symbols-outlined text-slate-400">person</span>
                              </div>
                              <div>
                                <div className="font-medium text-slate-900 dark:text-white">
                                  {participant?.name || 'N/A'}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  ID: {session.id.slice(0, 8)}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                            {participant?.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                          </td>
                          <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                            {participant?.age || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                            {session.completed_at 
                              ? new Date(session.completed_at).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })
                              : new Date(session.started_at).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })
                            }
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              session.status === 'completed' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                : session.status === 'in_progress'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'
                            }`}>
                              {session.status === 'completed' && 'Selesai'}
                              {session.status === 'in_progress' && 'Berlangsung'}
                              {session.status === 'abandoned' && 'Dibatalkan'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {hasReport ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                <span className="material-symbols-outlined text-[14px]">description</span>
                                {reports.length} Laporan
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                Belum Ada
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleViewReport(session.id)}
                                disabled={session.status !== 'completed'}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Lihat Laporan"
                              >
                                <span className="material-symbols-outlined text-[18px]">visibility</span>
                              </button>
                              <button
                                onClick={() => handleEditReport(session.id)}
                                disabled={session.status !== 'completed'}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Edit Laporan"
                              >
                                <span className="material-symbols-outlined text-[18px]">edit</span>
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(session.id)}
                                disabled={!hasReport}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Hapus Laporan"
                              >
                                <span className="material-symbols-outlined text-[18px]">delete</span>
                              </button>
                            </div>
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
      </div>
    </>
  );
}
