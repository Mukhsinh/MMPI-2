import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBatches } from '../../hooks/useBatch';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorModal } from '../../components/common/ErrorModal';
import { createErrorResponse } from '../../utils/errors';
import { updateBatch } from '../../services/batch.service';

export function BatchList() {
    const navigate = useNavigate();
    const [includeArchived, setIncludeArchived] = useState(false);
    const { batches, loading, error, refresh } = useBatches(includeArchived);
    const [searchQuery, setSearchQuery] = useState('');
    const [archiving, setArchiving] = useState<string | null>(null);

    const filteredBatches = batches.filter(batch => 
        batch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (batch.description && batch.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const handleCreateBatch = () => {
        navigate('/batches/new');
    };

    const handleViewBatch = (batchId: string) => {
        navigate(`/batches/${batchId}`);
    };

    const handleArchiveBatch = async (batchId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        
        if (!confirm('Apakah Anda yakin ingin mengarsipkan batch ini?')) {
            return;
        }

        try {
            setArchiving(batchId);
            await updateBatch(batchId, { status: 'archived' });
            await refresh();
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Gagal mengarsipkan batch');
        } finally {
            setArchiving(null);
        }
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'Tidak diketahui';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { 
            day: 'numeric', 
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusBadge = (status: string | null) => {
        if (!status) return null;
        
        switch (status) {
            case 'active':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                        Aktif
                    </span>
                );
            case 'closed':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                        Ditutup
                    </span>
                );
            case 'archived':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        Diarsipkan
                    </span>
                );
            default:
                return null;
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (error) {
        const errorObj = createErrorResponse('UNKNOWN_ERROR' as any, error);
        return <ErrorModal isOpen={true} error={errorObj} onClose={() => navigate('/dashboard')} />;
    }

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'System', href: '#' },
                    { label: 'Batch Management' }
                ]}
            >
                <button
                    onClick={refresh}
                    disabled={loading}
                    className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                    <Icon name="refresh" className={loading ? 'animate-spin' : ''} />
                </button>
            </Header>

            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Page Heading & Actions */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Manajemen Batch</h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Kelola batch tes MMPI-2 untuk berbagai kelompok peserta
                            </p>
                        </div>
                        <button
                            onClick={handleCreateBatch}
                            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-600"
                        >
                            <Icon name="add" className="mr-2 !text-[20px]" />
                            Buat Batch Baru
                        </button>
                    </div>

                    {/* Search & Filter */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="relative w-full md:max-w-md">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <Icon name="search" className="text-slate-400 !text-[20px]" />
                            </div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari batch..."
                                className="block w-full rounded-lg border-slate-300 bg-slate-50 py-2 pl-10 pr-3 text-sm placeholder-slate-500 focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400"
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <input
                                type="checkbox"
                                checked={includeArchived}
                                onChange={(e) => setIncludeArchived(e.target.checked)}
                                className="rounded border-slate-300 text-primary focus:ring-primary"
                            />
                            Tampilkan batch yang diarsipkan
                        </label>
                    </div>

                    {/* Batch List */}
                    {filteredBatches.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white p-12 dark:border-slate-800 dark:bg-slate-900">
                            <Icon name="folder_open" className="mb-4 text-6xl text-slate-300 dark:text-slate-700" />
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                                {searchQuery ? 'Tidak ada batch yang ditemukan' : 'Belum ada batch'}
                            </h3>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                {searchQuery 
                                    ? 'Coba ubah kata kunci pencarian Anda'
                                    : 'Mulai dengan membuat batch baru untuk mengelola peserta tes'
                                }
                            </p>
                            {!searchQuery && (
                                <button
                                    onClick={handleCreateBatch}
                                    className="mt-6 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
                                >
                                    <Icon name="add" className="mr-2 !text-[20px]" />
                                    Buat Batch Pertama
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredBatches.map((batch) => (
                                <div
                                    key={batch.id}
                                    className="group flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                                >
                                    {/* Status Badge */}
                                    <div className="flex-shrink-0">
                                        {getStatusBadge(batch.status || 'active')}
                                    </div>

                                    {/* Batch Info */}
                                    <div 
                                        className="flex-1 cursor-pointer"
                                        onClick={() => handleViewBatch(batch.id)}
                                    >
                                        <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-primary">
                                            {batch.name}
                                        </h3>
                                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                                            {batch.description || 'Tidak ada deskripsi'}
                                        </p>
                                        <div className="mt-2 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                                            <div className="flex items-center gap-1.5">
                                                <Icon name="calendar_today" className="!text-[16px] text-slate-400" />
                                                <span>{formatDate(batch.created_at || new Date().toISOString())}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Icon name="groups" className="!text-[16px] text-slate-400" />
                                                <span>Peserta akan dimuat...</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2">
                                        {batch.status !== 'archived' && (
                                            <button
                                                onClick={(e) => handleArchiveBatch(batch.id, e)}
                                                disabled={archiving === batch.id}
                                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                title="Arsipkan batch"
                                            >
                                                <Icon name="archive" className="!text-[20px]" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleViewBatch(batch.id)}
                                            className="rounded-lg p-2 text-primary hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                            title="Lihat detail"
                                        >
                                            <Icon name="arrow_forward" className="!text-[20px]" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
