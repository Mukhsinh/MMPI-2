import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { useQueue } from '../../hooks/useQueue';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorModal } from '../../components/common/ErrorModal';

export function PsychiatristQueue() {
  const navigate = useNavigate();
  const { queue, loading, error, claimTest, fetchQueue } = useQueue();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchQueue();
  }, []);

  const getUrgencyBadge = (priority: number) => {
    if (priority >= 3) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-900/30 dark:text-red-400">
          <span className="h-1 w-1 animate-pulse rounded-full bg-red-500"></span>
          CITO / URGENT
        </span>
      );
    }
    if (priority === 2) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
          SEDANG
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
        NORMAL
      </span>
    );
  };

  const handleInterpret = async (testSessionId: string) => {
    navigate(`/reports/${testSessionId}`);
  };

  const filteredQueue = queue.filter(item =>
    searchTerm === '' ||
    item.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.medical_record?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && queue.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {error && <ErrorModal message={error} onClose={() => fetchQueue()} />}

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Dashboard Klinis</h2>
            <p className="text-xs text-slate-500">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 md:flex">
              <Icon name="priority_high" className="!text-[16px]" />
              {queue.filter(q => q.priority >= 3).length} Perlu Segera Dilihat
            </div>
            <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
              <Icon name="notifications" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 p-6 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Antrean</p>
            <Icon name="pending_actions" className="text-clinical-blue" />
          </div>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{queue.length}</h3>
          <p className="mt-1 text-[10px] text-slate-400">Menunggu interpretasi</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Urgensi Tinggi</p>
            <Icon name="emergency" className="text-red-500" />
          </div>
          <h3 className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
            {queue.filter(q => q.priority >= 3).length}
          </h3>
          <p className="mt-1 text-[10px] text-red-400">Segera berikan narasi klinis</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Selesai (Hari Ini)</p>
            <Icon name="check_circle" className="text-green-500" />
          </div>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {queue.filter(q => q.review_status === 'completed').length}
          </h3>
          <p className="mt-1 text-[10px] text-green-500">Target harian tercapai</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Avg. Turnaround</p>
            <Icon name="timer" className="text-slate-400" />
          </div>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            4.2<span className="ml-1 text-sm font-normal text-slate-500">jam</span>
          </h3>
          <p className="mt-1 text-[10px] text-slate-400">Waktu penyelesaian rata-rata</p>
        </div>
      </div>

      {/* Queue Table */}
      <div className="flex flex-1 flex-col overflow-hidden px-6 pb-6">
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Antrean Interpretasi Pasien</h3>
              <p className="text-xs text-slate-500">Daftar tes selesai yang membutuhkan verifikasi & narasi klinis</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 !text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 w-64 rounded-lg border-slate-300 bg-slate-50 pl-10 text-xs focus:ring-clinical-blue dark:border-slate-700 dark:bg-slate-800"
                  placeholder="Cari nama atau RM..."
                />
              </div>
              <button className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 px-3 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                <Icon name="filter_list" className="!text-[18px]" />
                Filter
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Pasien</th>
                  <th className="px-6 py-3">Waktu Selesai Tes</th>
                  <th className="px-6 py-3">Profil Validitas</th>
                  <th className="px-6 py-3">Urgensi</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {filteredQueue.map((item) => (
                  <tr key={item.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-400">
                            {item.patient_name?.substring(0, 2).toUpperCase() || 'UN'}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{item.patient_name}</div>
                          <div className="text-[10px] uppercase tracking-tighter text-slate-500">
                            RM: {item.medical_record} • {item.gender} • {item.age} Thn
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="text-xs text-slate-700 dark:text-slate-300">
                        {new Date(item.completed_at).toLocaleDateString('id-ID')}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Menunggu: {Math.floor((Date.now() - new Date(item.completed_at).getTime()) / 3600000)} jam
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400">L/F/K:</span>
                          <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                            {item.validity_scores?.L || 0} / {item.validity_scores?.F || 0} / {item.validity_scores?.K || 0}
                          </span>
                        </div>
                        {item.validity_scores?.F > 80 && (
                          <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600 dark:bg-red-900/20">
                            F Tinggi
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">{getUrgencyBadge(item.priority)}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className="text-xs font-medium text-slate-500">
                        {item.review_status === 'draft' ? 'Draft Tersimpan' : 'Ready for Interpretation'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <button
                        onClick={() => handleInterpret(item.id)}
                        className="inline-flex items-center justify-center rounded-lg bg-clinical-blue px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-blue-600"
                      >
                        {item.review_status === 'draft' ? 'Lanjutkan' : 'Interpretasi'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
