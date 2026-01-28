import { useState } from 'react';
import { Header } from '../components/Header';
import { Icon } from '../components/Icon';
import { useDashboard } from '../hooks/useDashboard';
import { exportDashboardToPDF } from '../utils/pdfExport';
import type { StatisticsFilters } from '../services/dashboard.service';

export function Dashboard() {
    const [filters, setFilters] = useState<StatisticsFilters>({
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
    });
    const [showDatePicker, setShowDatePicker] = useState(false);

    const {
        statistics,
        trends,
        topUsers,
        activeBatches,
        averageCompletionTime,
        scoreDistributions,
        loading,
        error,
        refresh,
    } = useDashboard(filters);

    const handleRefresh = () => {
        refresh();
    };

    const handleExport = () => {
        if (!statistics || !trends) {
            alert('Tidak ada data untuk diunduh');
            return;
        }

        try {
            exportDashboardToPDF({
                statistics,
                trends,
                topUsers,
                activeBatches,
                averageCompletionTime,
                scoreDistributions,
                filters,
            });
        } catch (error) {
            console.error('Error exporting PDF:', error);
            alert('Gagal mengunduh data ke PDF');
        }
    };

    const handleDateRangeChange = (range: 'today' | 'week' | 'month' | 'year' | 'custom') => {
        const now = new Date();
        let startDate: string;
        let endDate = now.toISOString().split('T')[0];

        switch (range) {
            case 'today':
                startDate = endDate;
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                break;
            case 'month':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                break;
            case 'year':
                startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                break;
            case 'custom':
                setShowDatePicker(true);
                return;
        }

        setFilters({ startDate, endDate });
        setShowDatePicker(false);
    };

    const handleCustomDateChange = (field: 'startDate' | 'endDate', value: string) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    if (error) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="text-center">
                    <Icon name="error" className="mx-auto mb-4 text-6xl text-red-500" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Gagal Memuat Data</h3>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
                    >
                        Coba Lagi
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'System', href: '#' },
                    { label: 'Global Statistics' }
                ]}
            >
                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                    <Icon name="refresh" className={loading ? 'animate-spin' : ''} />
                </button>
            </Header>

            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mx-auto max-w-7xl space-y-8">

                    {/* Heading & Actions */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Global System Overview</h2>
                            </div>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Real-time statistics for all MMPI-2 testing activities across all nodes.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Date Range Filter */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowDatePicker(!showDatePicker)}
                                    className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                >
                                    <Icon name="date_range" className="mr-2 !text-[20px]" />
                                    {filters.startDate === filters.endDate 
                                        ? 'Hari Ini'
                                        : `${filters.startDate} - ${filters.endDate}`}
                                </button>
                                
                                {showDatePicker && (
                                    <div className="absolute right-0 z-10 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    onClick={() => handleDateRangeChange('today')}
                                                    className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                                                >
                                                    Hari Ini
                                                </button>
                                                <button
                                                    onClick={() => handleDateRangeChange('week')}
                                                    className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                                                >
                                                    7 Hari
                                                </button>
                                                <button
                                                    onClick={() => handleDateRangeChange('month')}
                                                    className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                                                >
                                                    30 Hari
                                                </button>
                                                <button
                                                    onClick={() => handleDateRangeChange('year')}
                                                    className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                                                >
                                                    1 Tahun
                                                </button>
                                            </div>
                                            
                                            <div className="space-y-2">
                                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                                    Tanggal Mulai
                                                </label>
                                                <input
                                                    type="date"
                                                    value={filters.startDate}
                                                    onChange={(e) => handleCustomDateChange('startDate', e.target.value)}
                                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                                                />
                                            </div>
                                            
                                            <div className="space-y-2">
                                                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                                    Tanggal Akhir
                                                </label>
                                                <input
                                                    type="date"
                                                    value={filters.endDate}
                                                    onChange={(e) => handleCustomDateChange('endDate', e.target.value)}
                                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                                                />
                                            </div>
                                            
                                            <button
                                                onClick={() => setShowDatePicker(false)}
                                                className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
                                            >
                                                Terapkan
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Export Button */}
                            <button
                                onClick={handleExport}
                                disabled={loading || !statistics}
                                className="inline-flex h-9 items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                            >
                                <Icon name="download" className="mr-2 !text-[20px]" />
                                Unduh Data
                            </button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    {loading ? (
                        <div className="grid gap-4 md:grid-cols-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                    <div className="animate-pulse space-y-3">
                                        <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700"></div>
                                        <div className="h-8 w-16 rounded bg-slate-200 dark:bg-slate-700"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : statistics ? (
                        <div className="grid gap-4 md:grid-cols-4">
                            {/* Total Users */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Pengguna</p>
                                        <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{statistics.totalUsers}</h3>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                        <Icon name="people" />
                                    </div>
                                </div>
                            </div>

                            {/* Total Batches */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Batch</p>
                                        <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{statistics.totalBatches}</h3>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                                        <Icon name="folder" />
                                    </div>
                                </div>
                            </div>

                            {/* Total Patients */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Pasien</p>
                                        <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{statistics.totalPatients}</h3>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                                        <Icon name="person" />
                                    </div>
                                </div>
                            </div>

                            {/* Total Tests */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Tes</p>
                                        <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{statistics.totalTests}</h3>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <Icon name="leaderboard" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center gap-2 text-xs">
                                    <span className="text-green-600 dark:text-green-400">{statistics.completedTests} selesai</span>
                                    <span className="text-slate-400">•</span>
                                    <span className="text-amber-600 dark:text-amber-400">{statistics.inProgressTests} berjalan</span>
                                    <span className="text-slate-400">•</span>
                                    <span className="text-slate-500 dark:text-slate-400">{statistics.pendingTests} tertunda</span>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {/* Active Batches & Top Users */}
                    <div className="grid gap-4 md:grid-cols-2">
                        {/* Active Batches */}
                        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Batch Aktif</h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Batch dengan tingkat penyelesaian tertinggi</p>
                            </div>
                            <div className="p-4">
                                {loading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="animate-pulse space-y-2">
                                                <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700"></div>
                                                <div className="h-2 w-full rounded bg-slate-200 dark:bg-slate-700"></div>
                                            </div>
                                        ))}
                                    </div>
                                ) : activeBatches.length > 0 ? (
                                    <div className="space-y-4">
                                        {activeBatches.slice(0, 5).map(batch => (
                                            <div key={batch.batchId}>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="font-medium text-slate-700 dark:text-slate-200">{batch.batchName}</span>
                                                    <span className="text-slate-500 dark:text-slate-400">{batch.completionRate}%</span>
                                                </div>
                                                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                    <span>{batch.completedTests}/{batch.totalParticipants} selesai</span>
                                                </div>
                                                <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-primary"
                                                        style={{ width: `${batch.completionRate}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Tidak ada batch aktif</p>
                                )}
                            </div>
                        </div>

                        {/* Top Users */}
                        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Pengguna Teraktif</h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Berdasarkan aktivitas sistem</p>
                            </div>
                            <div className="p-4">
                                {loading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="flex items-center gap-3 animate-pulse">
                                                <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                                                <div className="flex-1 space-y-2">
                                                    <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700"></div>
                                                    <div className="h-3 w-16 rounded bg-slate-200 dark:bg-slate-700"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : topUsers.length > 0 ? (
                                    <div className="space-y-3">
                                        {topUsers.slice(0, 5).map((user, index) => (
                                            <div key={user.userId} className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{user.userName}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{user.role} • {user.activityCount} aktivitas</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Tidak ada data aktivitas</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Additional Stats */}
                    {!loading && statistics && (
                        <div className="grid gap-4 md:grid-cols-2">
                            {/* Average Completion Time */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Rata-rata Waktu Penyelesaian</p>
                                        <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{averageCompletionTime} menit</h3>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                                        <Icon name="schedule" />
                                    </div>
                                </div>
                            </div>

                            {/* Completion Rate */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Tingkat Penyelesaian</p>
                                        <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                                            {statistics.totalTests > 0 
                                                ? Math.round((statistics.completedTests / statistics.totalTests) * 100) 
                                                : 0}%
                                        </h3>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                                        <Icon name="check_circle" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Score Distributions */}
                    {!loading && scoreDistributions.length > 0 && (
                        <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Distribusi Skor T-Score</h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Distribusi skor untuk skala klinis utama</p>
                            </div>
                            <div className="p-4">
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {scoreDistributions.slice(0, 6).map(distribution => (
                                        <div key={distribution.scaleName}>
                                            <h4 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                {distribution.scaleName}
                                            </h4>
                                            <div className="space-y-2">
                                                {distribution.ranges.map(range => (
                                                    <div key={range.range}>
                                                        <div className="flex items-center justify-between text-xs">
                                                            <span className="font-medium text-slate-600 dark:text-slate-300">{range.range}</span>
                                                            <span className="text-slate-500 dark:text-slate-400">
                                                                {range.count} ({range.percentage}%)
                                                            </span>
                                                        </div>
                                                        <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${
                                                                    range.range.includes('≥ 80') || range.range.includes('65-79')
                                                                        ? 'bg-red-500'
                                                                        : range.range.includes('55-64')
                                                                        ? 'bg-amber-500'
                                                                        : 'bg-green-500'
                                                                }`}
                                                                style={{ width: `${range.percentage}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
