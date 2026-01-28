import { useState, useEffect } from 'react';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { useLJK } from '../../hooks/useLJK';
import type { Database } from '../../types/database.types';

type Batch = Database['public']['Tables']['batches']['Row'];
type Participant = Database['public']['Tables']['participants']['Row'];

export function LJKGenerator() {
    const { loading, generateSingleLJK, generateBatchLJK, fetchBatches, fetchParticipants } = useLJK();
    
    const [batches, setBatches] = useState<Batch[]>([]);
    const [selectedBatchId, setSelectedBatchId] = useState<string>('');
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [selectedParticipantId, setSelectedParticipantId] = useState<string>('');
    
    // Layout options
    const [paperSize, setPaperSize] = useState<'a4' | 'letter'>('a4');
    const [columns, setColumns] = useState<number>(4);
    const [bubbleSize, setBubbleSize] = useState<number>(3);
    
    const [loadingBatches, setLoadingBatches] = useState(true);
    const [loadingParticipants, setLoadingParticipants] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Debug logging
    console.log('LJKGenerator render', {
        batchesCount: batches.length,
        selectedBatchId,
        participantsCount: participants.length,
        selectedParticipantId,
        loading,
        loadingBatches,
        loadingParticipants
    });

    // Load batches on mount
    useEffect(() => {
        loadBatches();
    }, []);

    // Load participants when batch is selected
    useEffect(() => {
        if (selectedBatchId) {
            loadParticipants(selectedBatchId);
        } else {
            setParticipants([]);
            setSelectedParticipantId('');
        }
    }, [selectedBatchId]);

    const loadBatches = async () => {
        try {
            setLoadingBatches(true);
            const data = await fetchBatches();
            setBatches(data);
        } catch (err) {
            console.error('Error loading batches:', err);
        } finally {
            setLoadingBatches(false);
        }
    };

    const loadParticipants = async (batchId: string) => {
        try {
            setLoadingParticipants(true);
            const data = await fetchParticipants(batchId);
            setParticipants(data);
        } catch (err) {
            console.error('Error loading participants:', err);
        } finally {
            setLoadingParticipants(false);
        }
    };

    const handleGenerateSingle = async () => {
        console.log('handleGenerateSingle called', { selectedParticipantId, loading });
        
        if (!selectedParticipantId) {
            setError('Pilih peserta terlebih dahulu');
            setSuccessMessage(null);
            return;
        }

        const participant = participants.find(p => p.id === selectedParticipantId);
        if (!participant) {
            setError('Data peserta tidak ditemukan');
            setSuccessMessage(null);
            return;
        }

        try {
            setError(null);
            setSuccessMessage(null);
            console.log('Generating single LJK for:', participant.name);
            
            await generateSingleLJK(selectedParticipantId, {
                paperSize,
                columns,
                bubbleSize
            });
            
            console.log('LJK generated successfully');
            setSuccessMessage(`LJK berhasil diunduh untuk ${participant.name}`);
            setTimeout(() => setSuccessMessage(null), 5000);
        } catch (err) {
            console.error('Error generating LJK:', err);
            setError(err instanceof Error ? err.message : 'Gagal generate LJK');
        }
    };

    const handleGenerateBulk = async () => {
        console.log('handleGenerateBulk called', { selectedBatchId, participantsCount: participants.length, loading });
        
        if (!selectedBatchId) {
            setError('Pilih batch terlebih dahulu');
            setSuccessMessage(null);
            return;
        }

        const batch = batches.find(b => b.id === selectedBatchId);
        if (!batch) {
            setError('Data batch tidak ditemukan');
            setSuccessMessage(null);
            return;
        }

        if (participants.length === 0) {
            setError('Tidak ada peserta dalam batch ini');
            setSuccessMessage(null);
            return;
        }

        // Konfirmasi sebelum generate bulk
        const confirmed = window.confirm(
            `Anda akan mencetak ${participants.length} LJK untuk batch "${batch.name}".\n\nLanjutkan?`
        );

        if (!confirmed) {
            console.log('User cancelled bulk generation');
            return;
        }

        try {
            setError(null);
            setSuccessMessage(null);
            console.log('Generating bulk LJK for batch:', batch.name);
            
            await generateBatchLJK(selectedBatchId, {
                paperSize,
                columns,
                bubbleSize
            });
            
            console.log('Bulk LJK generated successfully');
            setSuccessMessage(`${participants.length} LJK berhasil diunduh untuk batch ${batch.name}`);
            setTimeout(() => setSuccessMessage(null), 5000);
        } catch (err) {
            console.error('Error generating bulk LJK:', err);
            setError(err instanceof Error ? err.message : 'Gagal generate LJK batch');
        }
    };

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'Tools', href: '#' },
                    { label: 'LJK Generator' }
                ]}
            />

            <div className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="mx-auto max-w-[1600px] space-y-6">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Physical LJK Generator</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Konfigurasi dan cetak lembar jawab komputer (LJK) untuk pemindaian OMR.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={handleGenerateSingle}
                                disabled={loading || !selectedParticipantId}
                                className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium shadow-sm transition-all ${
                                    loading || !selectedParticipantId
                                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 cursor-pointer'
                                }`}
                                title={!selectedParticipantId ? 'Pilih peserta terlebih dahulu' : 'Unduh LJK untuk peserta terpilih'}
                            >
                                {loading ? (
                                    <>
                                        <Icon name="refresh" className="animate-spin" /> 
                                        Membuat PDF...
                                    </>
                                ) : (
                                    <>
                                        <Icon name="download" /> 
                                        Unduh PDF LJK
                                    </>
                                )}
                            </button>
                            <button 
                                onClick={handleGenerateBulk}
                                disabled={loading || !selectedBatchId || participants.length === 0}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all ${
                                    loading || !selectedBatchId || participants.length === 0
                                        ? 'bg-blue-300 text-blue-100 cursor-not-allowed'
                                        : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md cursor-pointer'
                                }`}
                                title={!selectedBatchId ? 'Pilih batch terlebih dahulu' : participants.length === 0 ? 'Tidak ada peserta dalam batch' : `Cetak ${participants.length} LJK sekaligus`}
                            >
                                {loading ? (
                                    <>
                                        <Icon name="refresh" className="animate-spin" /> 
                                        Membuat PDF...
                                    </>
                                ) : (
                                    <>
                                        <Icon name="print" /> 
                                        Cetak Massal ({participants.length})
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-2">
                            <Icon name="error" className="text-red-600 flex-shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && (
                        <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800 flex items-start gap-2">
                            <Icon name="check_circle" className="text-green-600 flex-shrink-0 mt-0.5" />
                            <span>{successMessage}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 h-full">
                        {/* Settings Sidebar */}
                        <div className="lg:col-span-4 xl:col-span-3 space-y-6">
                            {/* Batch Selection */}
                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">Pilih Batch</h3>
                                    <Icon name="users" className="text-slate-400" />
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">Batch</label>
                                        <select 
                                            value={selectedBatchId}
                                            onChange={(e) => {
                                                setSelectedBatchId(e.target.value);
                                                setSelectedParticipantId('');
                                                setError(null);
                                                setSuccessMessage(null);
                                            }}
                                            disabled={loadingBatches}
                                            className="block w-full rounded-lg border border-slate-300 bg-white text-sm shadow-sm p-2.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:bg-slate-100 disabled:cursor-not-allowed transition-all"
                                        >
                                            <option value="">
                                                {loadingBatches ? 'Memuat batch...' : '-- Pilih Batch --'}
                                            </option>
                                            {batches.map(batch => (
                                                <option key={batch.id} value={batch.id}>
                                                    {batch.name}
                                                </option>
                                            ))}
                                        </select>
                                        {batches.length > 0 && !loadingBatches && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                {batches.length} batch tersedia
                                            </p>
                                        )}
                                    </div>
                                    {selectedBatchId && (
                                        <div>
                                            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                                                Peserta (Opsional - untuk LJK individual)
                                            </label>
                                            <select 
                                                value={selectedParticipantId}
                                                onChange={(e) => {
                                                    setSelectedParticipantId(e.target.value);
                                                    setError(null);
                                                    setSuccessMessage(null);
                                                }}
                                                disabled={loadingParticipants}
                                                className="block w-full rounded-lg border border-slate-300 bg-white text-sm shadow-sm p-2.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:bg-slate-100 disabled:cursor-not-allowed transition-all"
                                            >
                                                <option value="">
                                                    {loadingParticipants ? 'Memuat peserta...' : '-- Pilih Peserta --'}
                                                </option>
                                                {participants.map(participant => (
                                                    <option key={participant.id} value={participant.id}>
                                                        {participant.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {participants.length > 0 && !loadingParticipants && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {participants.length} peserta dalam batch ini
                                                </p>
                                            )}
                                            {participants.length === 0 && !loadingParticipants && (
                                                <p className="mt-1 text-xs text-amber-600">
                                                    Tidak ada peserta dalam batch ini
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Layout Settings */}
                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">Pengaturan Layout</h3>
                                    <Icon name="tune" className="text-slate-400" />
                                </div>
                                <div className="space-y-5">
                                    <div>
                                        <label className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">Ukuran Kertas</label>
                                        <select 
                                            value={paperSize}
                                            onChange={(e) => setPaperSize(e.target.value as 'a4' | 'letter')}
                                            className="block w-full rounded-lg border border-slate-300 bg-white text-sm shadow-sm p-2.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                                        >
                                            <option value="a4">A4 (210mm x 297mm)</option>
                                            <option value="letter">Letter (8.5" x 11")</option>
                                        </select>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                Jumlah Kolom
                                            </label>
                                            <span className="text-sm font-semibold text-blue-600">{columns}</span>
                                        </div>
                                        <input 
                                            type="range"
                                            min="2"
                                            max="6"
                                            value={columns}
                                            onChange={(e) => setColumns(parseInt(e.target.value))}
                                            className="block w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                        />
                                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                                            <span>2 kolom</span>
                                            <span>6 kolom</span>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                Ukuran Bubble
                                            </label>
                                            <span className="text-sm font-semibold text-blue-600">{bubbleSize}mm</span>
                                        </div>
                                        <input 
                                            type="range"
                                            min="2"
                                            max="5"
                                            step="0.5"
                                            value={bubbleSize}
                                            onChange={(e) => setBubbleSize(parseFloat(e.target.value))}
                                            className="block w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                        />
                                        <div className="flex justify-between text-xs text-slate-500 mt-1">
                                            <span>2mm</span>
                                            <span>5mm</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Preview Area */}
                        <div className="lg:col-span-8 xl:col-span-9 flex flex-col h-full rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
                            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                                <span className="text-sm font-medium">Live Preview</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">
                                        {selectedBatchId ? `Batch: ${batches.find(b => b.id === selectedBatchId)?.name}` : 'Pilih batch untuk preview'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto p-8 flex justify-center items-start bg-slate-200/50">
                                {/* A4 Paper Preview */}
                                <div className="bg-white shadow-lg relative" style={{ width: '210mm', minHeight: '297mm', padding: '10mm' }}>
                                    {/* Scanner Anchors */}
                                    <div className="absolute top-8 left-8 w-5 h-5 bg-black"></div>
                                    <div className="absolute top-8 right-8 w-5 h-5 bg-black"></div>
                                    <div className="absolute bottom-8 left-8 w-5 h-5 bg-black"></div>
                                    <div className="absolute bottom-8 right-8 w-5 h-5 bg-black"></div>

                                    <div className="flex justify-between items-start mb-8 px-4">
                                        <div>
                                            <h1 className="text-2xl font-bold uppercase tracking-wide text-gray-900">MMPI-2 ANSWER SHEET</h1>
                                            <div className="text-sm text-gray-500 mt-1">Lembar Jawab Komputer (LJK)</div>
                                        </div>
                                        <div className="w-24 h-24 border border-gray-300 bg-white p-1">
                                            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-[10px] text-gray-400">QR Code</div>
                                        </div>
                                    </div>

                                    {/* Participant Info Box */}
                                    <div className="border border-gray-300 p-3 mb-4 mx-4" style={{ width: '65%' }}>
                                        <div className="text-xs space-y-1">
                                            <div>Nama: {selectedParticipantId ? participants.find(p => p.id === selectedParticipantId)?.name : '[Nama Peserta]'}</div>
                                            <div>ID Peserta: {selectedParticipantId ? participants.find(p => p.id === selectedParticipantId)?.id.substring(0, 8) : '[ID]'}</div>
                                            <div>Batch: {selectedBatchId ? batches.find(b => b.id === selectedBatchId)?.name : '[Batch]'}</div>
                                            <div>Token: {selectedParticipantId ? participants.find(p => p.id === selectedParticipantId)?.test_token : '[Token]'}</div>
                                        </div>
                                    </div>

                                    <div className="text-[8px] italic text-gray-600 mb-4 px-4">
                                        Petunjuk: Hitamkan bulatan dengan pensil 2B. Jangan melipat atau mengotori lembar ini.
                                    </div>

                                    {/* Questions Grid Preview */}
                                    <div className={`grid gap-8 px-4 text-[10px] font-mono leading-relaxed`} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
                                        {Array.from({ length: columns }).map((_, col) => (
                                            <div key={col}>
                                                <div className="flex justify-between font-bold border-b border-gray-300 mb-1">
                                                    <span>No.</span>
                                                    <span>T</span>
                                                    <span>F</span>
                                                </div>
                                                {Array.from({ length: 20 }).map((_, r) => {
                                                    const questionNum = (col * Math.ceil(567 / columns)) + r + 1;
                                                    if (questionNum > 567) return null;
                                                    return (
                                                        <div key={r} className="flex justify-between items-center mb-1">
                                                            <span className="w-4">{questionNum}</span>
                                                            <div className="flex gap-2">
                                                                <div 
                                                                    className="rounded-full border border-gray-400" 
                                                                    style={{ width: `${bubbleSize}mm`, height: `${bubbleSize}mm` }}
                                                                ></div>
                                                                <div 
                                                                    className="rounded-full border border-gray-400"
                                                                    style={{ width: `${bubbleSize}mm`, height: `${bubbleSize}mm` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Footer */}
                                    <div className="absolute bottom-4 left-0 right-0 text-center text-[8px] text-gray-500">
                                        LJK-{selectedParticipantId ? participants.find(p => p.id === selectedParticipantId)?.test_token : '[TOKEN]'} | Halaman 1/1
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
