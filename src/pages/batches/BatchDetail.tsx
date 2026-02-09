import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBatch } from '../../hooks/useBatch';
import { useParticipants } from '../../hooks/useParticipant';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorModal } from '../../components/common/ErrorModal';
import { EditParticipantModal } from '../../components/participants/EditParticipantModal';
import { exportBatchReportToPDF } from '../../utils/batchPdfExport';
import type { Participant } from '../../services/participant.service';
import { createErrorResponse, ErrorCode } from '../../utils/errors';

export function BatchDetail() {
    const { batchId } = useParams<{ batchId: string }>();
    const navigate = useNavigate();
    const { batch, statistics, loading: batchLoading, error: batchError } = useBatch(batchId || null);
    const { participants, loading: participantsLoading, error: participantsError, exportToCSV, updateParticipantData, removeParticipant } = useParticipants(batchId);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [modeFilter, setModeFilter] = useState<string>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [showError, setShowError] = useState(false);
    const [editingParticipant, setEditingParticipant] = useState<Participant | null>(null);
    const itemsPerPage = 10;

    const error = batchError || participantsError;

    useEffect(() => {
        if (error) {
            setShowError(true);
        }
    }, [error]);

    if (batchLoading || participantsLoading) {
        return <LoadingSpinner />;
    }

    if (!batch) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="text-center">
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">Batch tidak ditemukan</h3>
                    <button 
                        onClick={() => navigate('/batches')}
                        className="mt-4 text-primary hover:underline"
                    >
                        Kembali ke daftar batch
                    </button>
                </div>
            </div>
        );
    }

    // Filter participants
    const filteredParticipants = participants.filter(p => {
        const matchesSearch = searchQuery === '' || 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.test_token.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || p.test_status === statusFilter;
        
        // Mode filter: online = completed/in_progress, paper = pending
        const matchesMode = modeFilter === 'all' || 
            (modeFilter === 'online' && (p.test_status === 'completed' || p.test_status === 'in_progress')) ||
            (modeFilter === 'paper' && p.test_status === 'pending');
        
        return matchesSearch && matchesStatus && matchesMode;
    });

    // Pagination
    const totalPages = Math.ceil(filteredParticipants.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedParticipants = filteredParticipants.slice(startIndex, startIndex + itemsPerPage);

    // Calculate statistics
    const totalCandidates = statistics?.total_participants || 0;
    const completedTests = statistics?.completed_tests || 0;
    const pendingTests = statistics?.pending_tests || 0;
    const completionPercentage = totalCandidates > 0 ? Math.round((completedTests / totalCandidates) * 100) : 0;

    const getStatusBadge = (status: string | null) => {
        switch (status) {
            case 'completed':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
                        Selesai
                    </span>
                );
            case 'in_progress':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                        Sedang Berjalan
                    </span>
                );
            case 'pending':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                        Menunggu
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                        Tidak Diketahui
                    </span>
                );
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '--';
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { 
            day: 'numeric', 
            month: 'short', 
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handlePrintLJK = () => {
        navigate(`/tools/ljk-generator?batchId=${batchId}`);
    };

    const handleUploadScans = () => {
        navigate(`/batches/${batchId}/omr`);
    };

    const handleGenerateTokens = () => {
        // TODO: Implement token generation modal
        alert('Fitur generate tokens akan segera hadir');
    };

    const handleExport = () => {
        exportToCSV();
    };


    const handleEditParticipant = (participant: Participant) => {
        setEditingParticipant(participant);
    };

    const handleSaveParticipant = async (participantId: string, data: any) => {
        await updateParticipantData(participantId, data);
        setEditingParticipant(null);
    };

    const handleDeleteParticipant = async (participantId: string) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus peserta ini?')) {
            try {
                await removeParticipant(participantId);
            } catch (error) {
                console.error('Error deleting participant:', error);
                alert('Gagal menghapus peserta');
            }
        }
    };

    const handleDownloadReport = () => {
        if (!batch || !statistics) return;
        
        exportBatchReportToPDF({
            batch,
            participants,
            statistics,
        });
    };

    return (
        <>
            {editingParticipant && (
                <EditParticipantModal
                    participant={editingParticipant}
                    isOpen={!!editingParticipant}
                    onClose={() => setEditingParticipant(null)}
                    onSave={handleSaveParticipant}
                />
            )}

            <ErrorModal
                isOpen={showError}
                error={error ? createErrorResponse(ErrorCode.UNKNOWN_ERROR, error) : null}
                onClose={() => setShowError(false)}
            />

            <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-4">
                    <button className="text-slate-500 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:text-slate-200">
                        <span className="material-symbols-outlined">menu</span>
                    </button>
                    <nav aria-label="Breadcrumb" className="flex">
                        <ol className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><a className="hover:text-primary hover:underline" href="/">Home</a></li>
                            <li><span className="material-symbols-outlined text-base text-slate-400">chevron_right</span></li>
                            <li><a className="hover:text-primary hover:underline" href="/batches">Batches</a></li>
                            <li><span className="material-symbols-outlined text-base text-slate-400">chevron_right</span></li>
                            <li className="font-medium text-slate-900 dark:text-white">{batch.name}</li>
                        </ol>
                    </nav>
                </div>
                <div className="flex items-center gap-3">
                    <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                    <button className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
                        <span className="material-symbols-outlined">help</span>
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mx-auto max-w-7xl space-y-8">
                    {/* Page Heading & Actions */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{batch.name}</h2>
                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    batch.status === 'active' 
                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                        : batch.status === 'closed'
                                        ? 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                }`}>
                                    {batch.status === 'active' ? 'Aktif' : batch.status === 'closed' ? 'Ditutup' : 'Diarsipkan'}
                                </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                {batch.description || 'Tidak ada deskripsi'} • Dibuat {formatDate(batch.created_at)}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <button 
                                onClick={handleDownloadReport}
                                className="inline-flex h-9 items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                            >
                                <span className="material-symbols-outlined mr-2 !text-[20px]">download</span>
                                Unduh Laporan
                            </button>
                            <button 
                                onClick={handlePrintLJK}
                                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                                <span className="material-symbols-outlined mr-2 !text-[20px]">print</span>
                                Print LJK
                            </button>
                            <button 
                                onClick={handleUploadScans}
                                className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                                <span className="material-symbols-outlined mr-2 !text-[20px]">upload_file</span>
                                Upload Scan
                            </button>
                            <button 
                                onClick={handleGenerateTokens}
                                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                            >
                                <span className="material-symbols-outlined mr-2 !text-[20px]">key</span>
                                Generate Token
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Kandidat</p>
                                    <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{totalCandidates}</h3>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                    <span className="material-symbols-outlined">groups</span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Tes Selesai</p>
                                    <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{completedTests}</h3>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                                    <span className="material-symbols-outlined">cloud_done</span>
                                </div>
                            </div>
                            <div className="mt-4">
                                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                    <span>{completionPercentage}% Selesai</span>
                                    <span>Target: 100%</span>
                                </div>
                                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div className="h-full rounded-full bg-green-500" style={{ width: `${completionPercentage}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Menunggu</p>
                                    <h3 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{pendingTests}</h3>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                                    <span className="material-symbols-outlined">warning</span>
                                </div>
                            </div>
                            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <span className="font-medium text-amber-600 dark:text-amber-400">Perlu Perhatian</span>
                            </div>
                        </div>
                    </div>

                    {/* Main Data Table Section */}
                    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        {/* Toolbar */}
                        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-slate-800 md:flex-row md:items-center md:justify-between">
                            <div className="relative w-full md:max-w-xs">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span className="material-symbols-outlined text-slate-400 !text-[20px]">search</span>
                                </div>
                                <input 
                                    className="block w-full rounded-lg border-slate-300 bg-slate-50 py-2 pl-10 pr-3 text-sm placeholder-slate-500 focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-400 dark:focus:bg-slate-900" 
                                    placeholder="Cari nama, ID atau token..." 
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="hidden md:flex items-center gap-2 mr-2">
                                    <span className="text-sm text-slate-500 dark:text-slate-400">Filter:</span>
                                    <select 
                                        className="rounded-lg border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                    >
                                        <option value="all">Status: Semua</option>
                                        <option value="completed">Selesai</option>
                                        <option value="in_progress">Sedang Berjalan</option>
                                        <option value="pending">Menunggu</option>
                                    </select>
                                    <select 
                                        className="rounded-lg border-slate-300 bg-white py-1.5 pl-3 pr-8 text-sm focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                        value={modeFilter}
                                        onChange={(e) => setModeFilter(e.target.value)}
                                    >
                                        <option value="all">Mode: Semua</option>
                                        <option value="online">Online</option>
                                        <option value="paper">LJK</option>
                                    </select>
                                </div>
                                <button 
                                    onClick={handleExport}
                                    className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                                    title="Export ke CSV"
                                >
                                    <span className="material-symbols-outlined !text-[20px]">download</span>
                                </button>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                                    <tr>
                                        <th className="px-6 py-3 font-medium" scope="col">Nama Kandidat</th>
                                        <th className="px-6 py-3 font-medium" scope="col">Mode Tes</th>
                                        <th className="px-6 py-3 font-medium" scope="col">Token / Ref</th>
                                        <th className="px-6 py-3 font-medium" scope="col">Status</th>
                                        <th className="px-6 py-3 font-medium" scope="col">Aktivitas Terakhir</th>
                                        <th className="px-6 py-3 text-right font-medium" scope="col">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                    {paginatedParticipants.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                                {searchQuery || statusFilter !== 'all' || modeFilter !== 'all' 
                                                    ? 'Tidak ada data yang sesuai dengan filter'
                                                    : 'Belum ada peserta dalam batch ini'
                                                }
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedParticipants.map((participant) => (
                                            <tr key={participant.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                                            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-500">
                                                                {getInitials(participant.name)}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-900 dark:text-white">{participant.name}</div>
                                                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                                                {participant.gender === 'male' ? 'L' : 'P'}, {participant.age} tahun
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {participant.test_mode === 'online' ? (
                                                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-900/20 dark:text-blue-400 dark:ring-blue-400/30">
                                                            <span className="material-symbols-outlined mr-1 !text-[14px]">laptop_mac</span>
                                                            Online
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10 dark:bg-purple-900/20 dark:text-purple-400 dark:ring-purple-400/30">
                                                            <span className="material-symbols-outlined mr-1 !text-[14px]">description</span>
                                                            LJK
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                                                    {participant.test_token}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {getStatusBadge(participant.test_status)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-slate-500 dark:text-slate-400">
                                                    {formatDate(participant.test_completed_at || participant.test_started_at)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {participant.test_status === 'completed' && participant.test_session_id && (
                                                            <button 
                                                                onClick={() => navigate(`/reports/${participant.test_session_id}`)}
                                                                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-primary hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20"
                                                                title="Lihat Laporan"
                                                            >
                                                                <span className="material-symbols-outlined !text-[18px]">description</span>
                                                                Lihat Laporan
                                                            </button>
                                                        )}
                                                        <button 
                                                            onClick={() => handleEditParticipant(participant)}
                                                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                                                            title="Edit"
                                                        >
                                                            <span className="material-symbols-outlined !text-[20px]">edit</span>
                                                        </button>
                                                        <button 
                                                            onClick={() => handleDeleteParticipant(participant.id)}
                                                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300"
                                                            title="Hapus"
                                                        >
                                                            <span className="material-symbols-outlined !text-[20px]">delete</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {filteredParticipants.length > 0 && (
                            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
                                <div className="flex flex-1 justify-between sm:hidden">
                                    <button 
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="relative inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Sebelumnya
                                    </button>
                                    <button 
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="relative ml-3 inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Selanjutnya
                                    </button>
                                </div>
                                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm text-slate-700 dark:text-slate-400">
                                            Menampilkan <span className="font-medium">{startIndex + 1}</span> sampai{' '}
                                            <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredParticipants.length)}</span> dari{' '}
                                            <span className="font-medium">{filteredParticipants.length}</span> hasil
                                        </p>
                                    </div>
                                    <div>
                                        <nav aria-label="Pagination" className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                                            <button
                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                disabled={currentPage === 1}
                                                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-20 focus:outline-offset-0 dark:ring-slate-700 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <span className="sr-only">Sebelumnya</span>
                                                <span className="material-symbols-outlined !text-[20px]">chevron_left</span>
                                            </button>
                                            
                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                let pageNum;
                                                if (totalPages <= 5) {
                                                    pageNum = i + 1;
                                                } else if (currentPage <= 3) {
                                                    pageNum = i + 1;
                                                } else if (currentPage >= totalPages - 2) {
                                                    pageNum = totalPages - 4 + i;
                                                } else {
                                                    pageNum = currentPage - 2 + i;
                                                }
                                                
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => setCurrentPage(pageNum)}
                                                        className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                                                            currentPage === pageNum
                                                                ? 'z-10 bg-primary text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                                                                : 'text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-20 focus:outline-offset-0 dark:text-white dark:ring-slate-700 dark:hover:bg-slate-800'
                                                        }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                            
                                            <button
                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                disabled={currentPage === totalPages}
                                                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-20 focus:outline-offset-0 dark:ring-slate-700 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <span className="sr-only">Selanjutnya</span>
                                                <span className="material-symbols-outlined !text-[20px]">chevron_right</span>
                                            </button>
                                        </nav>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
