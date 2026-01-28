import { useState, useEffect } from 'react';
import { useQueue } from '../../hooks/useQueue';
import type { QueueFilters } from '../../services/queue.service';
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  Filter,
  SortAsc,
  Flag,
  User,
  FileText,
} from 'lucide-react';

export function PsychiatristDashboard() {
  const { tests, loading, error, fetchPendingTests, claimTest, updatePriority } = useQueue();
  const [sortBy, setSortBy] = useState<'priority' | 'date' | 'appointment'>('priority');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<QueueFilters>({});

  useEffect(() => {
    fetchPendingTests(filters, sortBy);
  }, [sortBy]);

  const handleApplyFilters = () => {
    fetchPendingTests(filters, sortBy);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setFilters({});
    fetchPendingTests({}, sortBy);
    setShowFilters(false);
  };

  const handleClaimTest = async (testId: string) => {
    try {
      await claimTest(testId);
    } catch (err) {
      console.error('Error claiming test:', err);
    }
  };

  const handlePriorityChange = async (testId: string, priority: number) => {
    try {
      await updatePriority(testId, priority);
    } catch (err) {
      console.error('Error updating priority:', err);
    }
  };

  const getPriorityColor = (priority: number | null) => {
    if (!priority) return 'text-gray-600 bg-gray-50';
    if (priority >= 3) return 'text-red-600 bg-red-50';
    if (priority >= 2) return 'text-orange-600 bg-orange-50';
    if (priority >= 1) return 'text-yellow-600 bg-yellow-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getPriorityLabel = (priority: number | null) => {
    if (!priority) return 'Normal';
    if (priority >= 3) return 'Urgent';
    if (priority >= 2) return 'Tinggi';
    if (priority >= 1) return 'Sedang';
    return 'Normal';
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Antrian Review Tes</h1>
        <p className="text-gray-600 mt-1">
          Kelola dan review hasil tes yang menunggu interpretasi
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {tests.filter((t) => t.review_status === 'pending').length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Diklaim</p>
              <p className="text-2xl font-bold text-gray-900">
                {tests.filter((t) => t.review_status === 'claimed').length}
              </p>
            </div>
            <User className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Dalam Review</p>
              <p className="text-2xl font-bold text-gray-900">
                {tests.filter((t) => t.review_status === 'in_review').length}
              </p>
            </div>
            <FileText className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Urgent</p>
              <p className="text-2xl font-bold text-gray-900">
                {tests.filter((t) => t.priority !== null && t.priority >= 3).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <SortAsc className="w-5 h-5 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="priority">Urutkan: Prioritas</option>
                <option value="date">Urutkan: Tanggal Tes</option>
                <option value="appointment">Urutkan: Jadwal</option>
              </select>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-5 h-5" />
              Filter
            </button>
          </div>

          <button
            onClick={() => fetchPendingTests(filters, sortBy)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Batch
                </label>
                <input
                  type="text"
                  placeholder="ID Batch"
                  value={filters.batch_id || ''}
                  onChange={(e) => setFilters({ ...filters, batch_id: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Dari
                </label>
                <input
                  type="date"
                  value={filters.test_date_from || ''}
                  onChange={(e) => setFilters({ ...filters, test_date_from: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Sampai
                </label>
                <input
                  type="date"
                  value={filters.test_date_to || ''}
                  onChange={(e) => setFilters({ ...filters, test_date_to: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={filters.gender || ''}
                  onChange={(e) =>
                    setFilters({ ...filters, gender: e.target.value as any })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Semua</option>
                  <option value="male">Laki-laki</option>
                  <option value="female">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usia Min
                </label>
                <input
                  type="number"
                  placeholder="18"
                  value={filters.age_min || ''}
                  onChange={(e) =>
                    setFilters({ ...filters, age_min: parseInt(e.target.value) || undefined })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usia Max
                </label>
                <input
                  type="number"
                  placeholder="100"
                  value={filters.age_max || ''}
                  onChange={(e) =>
                    setFilters({ ...filters, age_max: parseInt(e.target.value) || undefined })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={handleApplyFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Terapkan Filter
              </button>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Reset Filter
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Test Queue */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Memuat antrian...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      ) : tests.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Tidak Ada Tes Pending
          </h3>
          <p className="text-gray-600">
            Semua tes telah direview. Silakan cek kembali nanti.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tests.map((test) => (
            <div key={test.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {test.participant?.name || 'Unknown'}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(
                        test.priority
                      )}`}
                    >
                      <Flag className="w-3 h-3 inline mr-1" />
                      {getPriorityLabel(test.priority)}
                    </span>
                    <span className="px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700">
                      {test.review_status === 'pending' && 'Pending'}
                      {test.review_status === 'claimed' && 'Diklaim'}
                      {test.review_status === 'in_review' && 'Dalam Review'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Batch:</span>{' '}
                      {test.participant?.batch_id || '-'}
                    </div>
                    <div>
                      <span className="font-medium">Jenis Kelamin:</span>{' '}
                      {test.participant?.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                    </div>
                    <div>
                      <span className="font-medium">Usia:</span> {test.participant?.age} tahun
                    </div>
                    <div>
                      <span className="font-medium">Selesai:</span>{' '}
                      {test.completed_at
                        ? new Date(test.completed_at).toLocaleDateString('id-ID')
                        : '-'}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <select
                    value={test.priority ?? 0}
                    onChange={(e) => handlePriorityChange(test.id, parseInt(e.target.value))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm"
                  >
                    <option value="0">Normal</option>
                    <option value="1">Sedang</option>
                    <option value="2">Tinggi</option>
                    <option value="3">Urgent</option>
                  </select>

                  {test.review_status === 'pending' && (
                    <button
                      onClick={() => handleClaimTest(test.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Klaim
                    </button>
                  )}

                  <button
                    onClick={() => (window.location.href = `/reports/${test.id}`)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                  >
                    Lihat Detail
                  </button>
                </div>
              </div>

              {/* Summary Statistics */}
              {test.summary && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Skala Terangkat:
                      </p>
                      {test.summary.elevated_scales.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {test.summary.elevated_scales.map((scale) => (
                            <span
                              key={scale}
                              className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium"
                            >
                              {scale}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">Tidak ada</p>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Isu Validitas:
                      </p>
                      {test.summary.validity_issues.length > 0 ? (
                        <div className="space-y-1">
                          {test.summary.validity_issues.map((issue, idx) => (
                            <p key={idx} className="text-xs text-red-600 flex items-start gap-1">
                              <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                              {issue}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">Tidak ada</p>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Waktu Pengerjaan:
                      </p>
                      <p className="text-sm text-gray-600">
                        {test.summary.completion_time_minutes
                          ? `${test.summary.completion_time_minutes} menit`
                          : '-'}
                      </p>
                    </div>
                  </div>

                  {test.queue_notes && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Catatan:</p>
                      <p className="text-sm text-gray-600 bg-yellow-50 p-2 rounded">
                        {test.queue_notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
