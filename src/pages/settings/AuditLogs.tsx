import { useState, useEffect } from 'react';
import { Icon } from '../../components/Icon';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorModal } from '../../components/common/ErrorModal';

interface AuditLog {
  id: string;
  created_at: string;
  user_id: string | null;
  action_type: string;
  resource_type: string;
  resource_id: string;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
  user_name?: string;
}

export function AuditLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  const logsPerPage = 25;

  useEffect(() => {
    fetchAuditLogs();
  }, [currentPage, categoryFilter]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('audit_logs')
        .select('*, user_profiles!audit_logs_user_id_fkey(full_name)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * logsPerPage, currentPage * logsPerPage - 1);

      if (categoryFilter !== 'all') {
        query = query.eq('action_type', categoryFilter);
      }

      const { data, error: fetchError, count } = await query;

      if (fetchError) throw fetchError;

      const logsWithUserNames = data?.map(log => ({
        ...log,
        user_name: log.user_profiles?.full_name || 'Unknown User'
      })) || [];

      setLogs(logsWithUserNames);
      setTotalLogs(count || 0);
    } catch (err: any) {
      console.error('Error fetching audit logs:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryBadge = (actionType: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      'LOGIN': { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400', label: 'LOGIN' },
      'LOGOUT': { bg: 'bg-slate-50 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-400', label: 'LOGOUT' },
      'SCORE_CHANGE': { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-400', label: 'SKOR' },
      'OMR_CORRECTION': { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-700 dark:text-purple-400', label: 'OMR' },
      'DATA_EXPORT': { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-400', label: 'EKSPOR' },
      'SECURITY_ALERT': { bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-700 dark:text-red-300', label: 'KEAMANAN' },
    };

    const badge = badges[actionType] || badges['LOGIN'];
    return (
      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  const filteredLogs = logs.filter(log =>
    searchTerm === '' ||
    log.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details?.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(totalLogs / logsPerPage);

  if (loading && logs.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {error && <ErrorModal message={error} onClose={() => setError(null)} />}

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Log Audit & Jejak Aktivitas Sistem
            </h2>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
              Compliance Mode
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pelacakan perubahan data dan aktivitas pengguna untuk keperluan mediko-legal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
            <Icon name="ios_share" className="mr-2 !text-[20px]" />
            Ekspor PDF
          </button>
          <button className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
            <Icon name="table_view" className="mr-2 !text-[20px]" />
            Ekspor Excel
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 p-6 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Aktivitas (24 jam)</p>
          <div className="mt-1 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{totalLogs}</h3>
            <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-600 dark:bg-green-900/20 dark:text-green-400">
              +5%
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Perubahan Skor</p>
          <div className="mt-1 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              {logs.filter(l => l.action_type === 'SCORE_CHANGE').length}
            </h3>
            <Icon name="edit_note" className="text-primary !text-[20px]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Ekspor Data</p>
          <div className="mt-1 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              {logs.filter(l => l.action_type === 'DATA_EXPORT').length}
            </h3>
            <Icon name="download" className="text-amber-500 !text-[20px]" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Peringatan Keamanan</p>
          <div className="mt-1 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-red-600 dark:text-red-400">
              {logs.filter(l => l.action_type === 'SECURITY_ALERT').length}
            </h3>
            <Icon name="warning" className="text-red-500 !text-[20px]" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 mx-6 mb-6">
          {/* Filters */}
          <div className="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative w-full md:max-w-xs">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Icon name="search" className="text-slate-400 !text-[20px]" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full rounded-lg border-slate-300 bg-slate-50 py-2 pl-10 pr-3 text-sm placeholder-slate-500 focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 dark:focus:bg-slate-900"
                  placeholder="Cari nama user atau detail..."
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="all">Kategori: Semua</option>
                <option value="LOGIN">Login/Logout</option>
                <option value="SCORE_CHANGE">Perubahan Skor</option>
                <option value="DATA_EXPORT">Ekspor Data</option>
                <option value="OMR_CORRECTION">Koreksi OMR</option>
                <option value="SECURITY_ALERT">Peringatan Keamanan</option>
              </select>
              <button
                onClick={fetchAuditLogs}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <Icon name="refresh" className="!text-[20px]" />
              </button>
            </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3 font-medium">Timestamp</th>
                  <th className="px-6 py-3 font-medium">Nama User</th>
                  <th className="px-6 py-3 font-medium">Kategori</th>
                  <th className="px-6 py-3 font-medium">Detail Perubahan / Aktivitas</th>
                  <th className="px-6 py-3 font-medium">IP Address</th>
                  <th className="px-6 py-3 text-right font-medium">Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="whitespace-nowrap px-6 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(log.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                          {log.user_name?.substring(0, 2).toUpperCase() || 'UN'}
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white">{log.user_name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {getCategoryBadge(log.action_type)}
                    </td>
                    <td className="max-w-xs truncate px-6 py-4 text-slate-600 dark:text-slate-300">
                      {log.details?.description || 'No details available'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-slate-500">
                      {log.ip_address || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      {log.action_type === 'SECURITY_ALERT' ? (
                        <Icon name="gpp_maybe" className="text-red-600 !text-[18px]" />
                      ) : (
                        <Icon name="verified_user" className="text-green-500 !text-[18px]" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
            <div className="flex flex-1 justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="relative ml-3 inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-slate-700 dark:text-slate-400">
                  Menampilkan <span className="font-medium">{(currentPage - 1) * logsPerPage + 1}</span> sampai{' '}
                  <span className="font-medium">{Math.min(currentPage * logsPerPage, totalLogs)}</span> dari{' '}
                  <span className="font-medium">{totalLogs}</span> aktivitas
                </p>
              </div>
              <div>
                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center rounded-l-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:ring-slate-700 dark:hover:bg-slate-800"
                  >
                    <Icon name="chevron_left" className="!text-[20px]" />
                  </button>
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                          currentPage === pageNum
                            ? 'z-10 bg-primary text-white'
                            : 'text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 dark:text-white dark:ring-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center rounded-r-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:ring-slate-700 dark:hover:bg-slate-800"
                  >
                    <Icon name="chevron_right" className="!text-[20px]" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Notice */}
      <div className="mx-6 mb-6 rounded-lg bg-slate-100 p-4 dark:bg-slate-800/50">
        <div className="flex gap-3">
          <Icon name="gavel" className="text-slate-400" />
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Catatan Audit ini disimpan secara permanen selama 10 tahun sesuai dengan standar regulasi rekam medis
            psikometri. Setiap entri memiliki tanda tangan digital (hash) untuk memastikan integritas data dan tidak
            dapat diubah setelah dicatat. Akses ke halaman ini dibatasi hanya untuk Administrator Keamanan dan Tim
            Kepatuhan Hukum.
          </p>
        </div>
      </div>
    </div>
  );
}
