
import { useState, useEffect, useRef } from 'react';
import { useOMR } from '../../hooks/useOMR';
import { useAuth } from '../../hooks/useAuth';
import type { OMRScan, TestAnswer } from '../../services/omr.service';
import { ManualReview } from '../../components/omr/ManualReview';

export function OMRProcessor() {
    const { user } = useAuth();
    const { upload, process, getScan, saveCorrections, submit, loading, error } = useOMR();
    
    const [currentScan, setCurrentScan] = useState<OMRScan | null>(null);
    const [extractedAnswers, setExtractedAnswers] = useState<TestAnswer[]>([]);
    const [flaggedQuestions, setFlaggedQuestions] = useState<number[]>([]);
    const [selectedParticipantId, setSelectedParticipantId] = useState<string>('');
    const [processingProgress, setProcessingProgress] = useState(0);
    const [showAnswerGrid, setShowAnswerGrid] = useState(false);
    const [showManualReview, setShowManualReview] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !selectedParticipantId) {
            alert('Pilih participant terlebih dahulu');
            return;
        }

        try {
            // Upload scan
            const scan = await upload(selectedParticipantId, file);
            if (scan) {
                setCurrentScan(scan);
                
                // Auto-process setelah upload
                setProcessingProgress(0);
                const result = await process(scan.id);
                
                if (result) {
                    setExtractedAnswers(result.extracted_answers);
                    setFlaggedQuestions(result.flagged_questions);
                    setProcessingProgress(100);
                    
                    // Refresh scan data
                    const updatedScan = await getScan(scan.id);
                    if (updatedScan) {
                        setCurrentScan(updatedScan);
                    }
                }
            }
        } catch (err) {
            console.error('Error uploading/processing scan:', err);
            alert('Gagal upload atau memproses scan');
        }
    };

    const handleAddScans = () => {
        fileInputRef.current?.click();
    };

    const toggleAnswerGrid = () => {
        setShowAnswerGrid(!showAnswerGrid);
    };

    const handleOpenManualReview = () => {
        setShowManualReview(true);
    };

    const handleSaveCorrections = async (corrections: { question_number: number; answer: boolean }[]) => {
        if (!currentScan || !user) return;

        try {
            await saveCorrections(currentScan.id, corrections, user.id);
            
            // Refresh scan data
            const updatedScan = await getScan(currentScan.id);
            if (updatedScan) {
                setCurrentScan(updatedScan);
                setExtractedAnswers((updatedScan.extracted_answers as TestAnswer[]) || []);
                setFlaggedQuestions((updatedScan.flagged_questions as number[]) || []);
            }
            
            setShowManualReview(false);
            alert('Koreksi berhasil disimpan');
        } catch (err) {
            console.error('Error saving corrections:', err);
            alert('Gagal menyimpan koreksi');
        }
    };

    const handleSubmitAnswers = async () => {
        if (!currentScan || !selectedParticipantId) {
            alert('Tidak ada scan yang aktif');
            return;
        }

        // Validate all questions answered
        if (extractedAnswers.length !== 567) {
            alert(`Tidak semua pertanyaan dijawab. Hanya ${extractedAnswers.length} dari 567 pertanyaan.`);
            return;
        }

        // Check for flagged questions
        if (flaggedQuestions.length > 0) {
            const confirm = window.confirm(
                `Masih ada ${flaggedQuestions.length} pertanyaan yang ditandai untuk review. ` +
                `Apakah Anda yakin ingin melanjutkan?`
            );
            if (!confirm) return;
        }

        try {
            const result = await submit(currentScan.id, selectedParticipantId);
            if (result) {
                alert('Jawaban berhasil disubmit dan scoring akan dimulai');
                // Reset state
                setCurrentScan(null);
                setExtractedAnswers([]);
                setFlaggedQuestions([]);
                setSelectedParticipantId('');
            }
        } catch (err) {
            console.error('Error submitting answers:', err);
        }
    };

    return (
        <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-50 font-display overflow-hidden flex flex-col h-screen">
            {/* Top Navigation */}
            <header className="flex-none flex items-center justify-between whitespace-nowrap border-b border-solid border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark px-6 py-3 z-20">
                <div className="flex items-center gap-4 text-[#0d141b] dark:text-white">
                    <div className="size-8 flex items-center justify-center text-primary bg-primary/10 rounded-lg">
                        <span className="material-symbols-outlined text-[24px]">psychology</span>
                    </div>
                    <h2 className="text-[#0d141b] dark:text-white text-lg font-bold leading-tight tracking-[-0.015em]">MMPI-2 Clinical System</h2>
                </div>
                <div className="flex flex-1 justify-end gap-8">
                    <div className="hidden md:flex items-center gap-9">
                        <a className="text-slate-600 dark:text-slate-300 hover:text-primary text-sm font-medium leading-normal transition-colors" href="#">Dashboard</a>
                        <a className="text-slate-600 dark:text-slate-300 hover:text-primary text-sm font-medium leading-normal transition-colors" href="#">Evaluations</a>
                        <a className="text-slate-600 dark:text-slate-300 hover:text-primary text-sm font-medium leading-normal transition-colors" href="#">Patients</a>
                        <a className="text-slate-600 dark:text-slate-300 hover:text-primary text-sm font-medium leading-normal transition-colors" href="#">Settings</a>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex flex-col items-end hidden sm:flex">
                            <span className="text-xs font-semibold">Dr. Sarah Chen</span>
                            <span className="text-[10px] text-slate-500">Chief Psychologist</span>
                        </div>
                        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border border-slate-200 dark:border-slate-700" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuA3Ttv3YkBHgrUQyFEiUj7WKcznQiSACRbYt_QoY8unY9bfbLq85k7l3P26F86tmI1VWDVH3ofPJR8MBcY5iNg4hnzAoD1RnJUO0Xy_UY5JUvNgITQNUv2ADWwWa7YWTcfhvRbSxpRB2ldQ-xu7J-_hJLGsPr49R7IaVDJWxvWdNFRotqH2V1WxjrUw3uPtSEgcpYvdpTlQwjV5bWgaSA3-qlbxAvz7k-4u_kBb386RU_ZfUNjZoJZ8OulgvQZX3Uey8dNpDVfEZdA")' }}></div>
                    </div>
                </div>
            </header>

            {/* Sub-header / Breadcrumbs */}
            <div className="flex-none bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 px-6 py-2 flex items-center justify-between">
                <div className="flex flex-wrap gap-2 items-center">
                    <a className="text-slate-500 hover:text-primary text-sm font-medium leading-normal" href="#">Home</a>
                    <span className="material-symbols-outlined text-slate-400 text-sm">chevron_right</span>
                    <a className="text-slate-500 hover:text-primary text-sm font-medium leading-normal" href="#">MMPI-2 Evaluation</a>
                    <span className="material-symbols-outlined text-slate-400 text-sm">chevron_right</span>
                    <span className="text-slate-900 dark:text-white text-sm font-medium leading-normal bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">Batch OMR Processor</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
                    System Online
                </div>
            </div>

            {/* Main Workspace Layout */}
            <main className="flex-1 flex overflow-hidden">
                {/* Left: Scanner Canvas (Dark Workspace) */}
                <section className="flex-1 relative bg-[#1f2937] flex flex-col overflow-hidden group/canvas">
                    {/* Canvas Toolbar */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm shadow-lg rounded-full px-4 py-2 border border-white/20">
                        <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors tooltip" title="Zoom In">
                            <span className="material-symbols-outlined text-[20px]">add</span>
                        </button>
                        <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors tooltip" title="Zoom Out">
                            <span className="material-symbols-outlined text-[20px]">remove</span>
                        </button>
                        <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 my-auto mx-1"></div>
                        <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors tooltip" title="Rotate">
                            <span className="material-symbols-outlined text-[20px]">rotate_right</span>
                        </button>
                        <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors tooltip" title="Crop Tool">
                            <span className="material-symbols-outlined text-[20px]">crop</span>
                        </button>
                        <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 my-auto mx-1"></div>
                        <button 
                            onClick={toggleAnswerGrid}
                            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-white bg-primary hover:bg-primary/90 rounded-full transition-colors"
                        >
                            <span className="material-symbols-outlined text-[16px]">visibility</span>
                            <span>{showAnswerGrid ? 'Sembunyikan' : 'Tampilkan'} Grid</span>
                        </button>
                    </div>

                    {/* Image Viewport */}
                    <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
                        {/* Simulated Paper */}
                        <div className="relative w-auto h-[90%] aspect-[8.5/11] bg-white shadow-2xl transition-transform duration-300 ease-out border border-slate-600">
                            {/* The Scanned Image */}
                            <div className="absolute inset-0 bg-cover bg-center opacity-90 grayscale" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBwjEy9j8XyIQLoJlKoOAMG9GCQB3DUnCZfhL21T5WJyWn1R9sxe3ek7X5buUSiT_ewJNvFmiPfdih8qX_FGI_MsrLsgdBjyYjrp5m1mxZmXfd6U6TdtIX5jDtDOEqbkGI1QNM8luViAhLoY24eCEMkVdw3I1ngOBAKmUmnsInrAWPokDi1WMuB-BVkCVjHN-yOdwNOEc-EAkuJ_5Rs45EokrlmkP76EFLE1PMAhsYN_WNVSDJlVdDUrjOu94lU6NKDcRBSc-6-cVU')" }}></div>

                            {/* Overlay: Anchor Points (Simulated) */}
                            <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-primary/80"></div>
                            <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-primary/80"></div>
                            <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-primary/80"></div>
                            <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-primary/80"></div>

                            {/* Overlay: Detected Bubbles */}
                            {/* Valid Marks (Green) */}
                            <div className="absolute top-[20%] left-[15%] w-3 h-3 rounded-full bg-green-500/50 ring-1 ring-green-600"></div>
                            <div className="absolute top-[22%] left-[15%] w-3 h-3 rounded-full bg-green-500/50 ring-1 ring-green-600"></div>
                            <div className="absolute top-[24%] left-[15%] w-3 h-3 rounded-full bg-green-500/50 ring-1 ring-green-600"></div>

                            {/* Invalid/Ambiguous Mark (Red) */}
                            <div className="absolute top-[26%] left-[15%] w-3 h-3 rounded-full bg-red-500/50 ring-1 ring-red-600 animate-pulse"></div>

                            {/* Tooltip for error */}
                            <div className="absolute top-[26%] left-[18%] bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded shadow-lg whitespace-nowrap z-20">Double mark detected</div>

                            {/* Processing Grid Lines (Visual Flair) */}
                            <div className="absolute inset-x-8 top-[35%] h-px bg-blue-400/30"></div>
                            <div className="absolute inset-x-8 top-[37%] h-px bg-blue-400/30"></div>

                            {/* Scanning Beam (Animation) */}
                            <div className="absolute inset-x-0 top-0 h-1 bg-primary/60 shadow-[0_0_15px_rgba(19,127,236,0.6)] animate-[scan_4s_ease-in-out_infinite]" style={{ animationName: 'scan', animationDuration: '3s', animationIterationCount: 'infinite', animationDirection: 'alternate' }}></div>

                            <style>{`
                @keyframes scan {
                  0% { top: 0%; opacity: 0; }
                  10% { opacity: 1; }
                  90% { opacity: 1; }
                  100% { top: 100%; opacity: 0; }
                }
              `}</style>
                        </div>
                    </div>

                    {/* Bottom Status Bar for Canvas */}
                    <div className="absolute bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur text-slate-300 px-6 py-2 flex justify-between items-center text-xs border-t border-white/10">
                        <div className="flex gap-4">
                            <span>File: <strong className="text-white">{currentScan?.image_url.split('/').pop() || 'Tidak ada file'}</strong></span>
                            <span>Status: <strong className="text-white">{currentScan?.processing_status || 'N/A'}</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${
                                currentScan?.processing_status === 'completed' ? 'bg-green-500' :
                                currentScan?.processing_status === 'review_needed' ? 'bg-yellow-500' :
                                currentScan?.processing_status === 'failed' ? 'bg-red-500' :
                                'bg-gray-500'
                            }`}></span>
                            <span>
                                {currentScan?.processing_status === 'review_needed' 
                                    ? `Perlu Review: ${flaggedQuestions.length} pertanyaan`
                                    : currentScan?.processing_status === 'completed'
                                    ? 'Selesai'
                                    : 'Menunggu'}
                            </span>
                        </div>
                    </div>

                    {/* Answer Grid Overlay */}
                    {showAnswerGrid && extractedAnswers.length > 0 && (
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-30 overflow-auto p-8">
                            <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-6xl mx-auto">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                        Jawaban Terekstrak ({extractedAnswers.length}/567)
                                    </h3>
                                    <button 
                                        onClick={toggleAnswerGrid}
                                        className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                    >
                                        <span className="material-symbols-outlined">close</span>
                                    </button>
                                </div>
                                
                                <div className="grid grid-cols-10 gap-2 max-h-[600px] overflow-y-auto">
                                    {extractedAnswers.map((answer) => (
                                        <div
                                            key={answer.question_number}
                                            className={`p-2 rounded text-center text-sm font-medium ${
                                                flaggedQuestions.includes(answer.question_number)
                                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 ring-2 ring-red-500'
                                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                                            }`}
                                        >
                                            <div className="text-xs text-slate-500 dark:text-slate-400">Q{answer.question_number}</div>
                                            <div className="font-bold">{answer.answer ? 'B' : 'S'}</div>
                                        </div>
                                    ))}
                                </div>

                                {flaggedQuestions.length > 0 && (
                                    <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                        <p className="text-sm text-yellow-800 dark:text-yellow-400">
                                            <strong>{flaggedQuestions.length} pertanyaan</strong> ditandai untuk review manual
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </section>

                {/* Right: Processing Sidebar */}
                <aside className="w-[400px] bg-white dark:bg-background-dark border-l border-slate-200 dark:border-slate-800 flex flex-col z-10 shadow-xl">
                    {/* Sidebar Header */}
                    <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h2 className="text-slate-900 dark:text-white text-lg font-bold">Batch Queue #2023-10-A</h2>
                                <p className="text-slate-500 text-sm mt-1">Uploaded today at 09:42 AM</p>
                            </div>
                            <button className="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
                                <span className="material-symbols-outlined">more_vert</span>
                            </button>
                        </div>
                        {/* Progress */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                                <span>Progress</span>
                                <span>45 / 52 Scanned</span>
                            </div>
                            <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div className="h-full bg-primary w-[86%] rounded-full"></div>
                            </div>
                        </div>
                    </div>

                    {/* Queue List */}
                    <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
                        {/* Active Item (Currently in view) */}
                        <div className="bg-primary/5 dark:bg-primary/10 border border-primary/30 rounded-lg p-3 cursor-pointer relative group transition-all hover:shadow-md">
                            <div className="flex items-start gap-3">
                                <div className="w-12 h-16 bg-slate-200 dark:bg-slate-700 rounded overflow-hidden flex-shrink-0 relative">
                                    <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAFHQ8J13oCbnsKfD74ech-Wlfpvr_yULdE0Oo8TWvr8oD7wE5X9M3xMwC5lspNmcfS9Ejl9ZCggGMvkZzljl8cwAu8PqfzgX1mYWFMsCOuY8oCyCKkgecB2ASj-E2dZID6AKfFu3P3BBCxCwUhbL_cNw6F-nBIDxe6YF-zoeRL7AiM2j1ktu02YU0sxklZNmLB0rO21-oH7XJi9PTVY2ZKvwvEN_90JblCVOx2M2VWeL2ejzzd30DXYdu6XAnEcxjDB7SWq1HDkB4')" }}></div>
                                    {/* Overlay Icon */}
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                        <span className="material-symbols-outlined text-white text-sm">visibility</span>
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">scan_batch_45_item_12.jpg</h4>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">REVIEW</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">12 anomalies detected</p>
                                    <p className="text-xs text-slate-400 mt-0.5">Confidence: 89%</p>
                                </div>
                            </div>
                            <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="text-xs text-primary font-medium hover:underline">Edit</button>
                            </div>
                        </div>

                        {/* Failed Item */}
                        <div className="bg-white dark:bg-slate-800 border border-red-200 dark:border-red-900/50 rounded-lg p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all">
                            <div className="flex items-start gap-3">
                                <div className="w-12 h-16 bg-red-50 dark:bg-red-900/20 rounded flex items-center justify-center flex-shrink-0 text-red-500">
                                    <span className="material-symbols-outlined text-[20px]">broken_image</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <h4 className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">scan_batch_45_item_13.jpg</h4>
                                        <span className="material-symbols-outlined text-red-500 text-[18px]">error</span>
                                    </div>
                                    <p className="text-xs text-red-500 mt-1">Failed: Excessive skew &gt; 15°</p>
                                </div>
                            </div>
                            <div className="mt-2 flex justify-end">
                                <button className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 hover:text-primary transition-colors border border-slate-200 dark:border-slate-600 px-2 py-1 rounded">
                                    <span className="material-symbols-outlined text-[14px]">restart_alt</span>
                                    Retry Processing
                                </button>
                            </div>
                        </div>

                        {/* Processing Item */}
                        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-16 bg-slate-100 dark:bg-slate-700 rounded flex items-center justify-center flex-shrink-0">
                                    <span className="material-symbols-outlined text-primary animate-spin text-[20px]">progress_activity</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">scan_batch_45_item_14.jpg</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs text-primary font-medium">Processing...</span>
                                        <span className="text-[10px] text-slate-400">Task ID: #8821</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Success Items */}
                        <div className="space-y-2 opacity-75">
                            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-lg p-2 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600">
                                    <span className="material-symbols-outlined text-[18px]">check</span>
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xs font-medium text-slate-600 dark:text-slate-300">scan_batch_45_item_11.jpg</h4>
                                </div>
                                <span className="text-[10px] text-green-600 font-medium px-2 py-0.5 bg-green-50 dark:bg-green-900/20 rounded">OK</span>
                            </div>
                            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-lg p-2 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600">
                                    <span className="material-symbols-outlined text-[18px]">check</span>
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xs font-medium text-slate-600 dark:text-slate-300">scan_batch_45_item_10.jpg</h4>
                                </div>
                                <span className="text-[10px] text-green-600 font-medium px-2 py-0.5 bg-green-50 dark:bg-green-900/20 rounded">OK</span>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Footer / Controls */}
                    <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
                        {/* Settings Toggles */}
                        <div className="space-y-3 mb-6">
                            <label className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-slate-400 text-[18px]">panorama</span>
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Auto-Perspective</span>
                                </div>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input defaultChecked type="checkbox" className="sr-only peer" />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                </div>
                            </label>
                            <label className="flex items-center justify-between cursor-pointer group">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-slate-400 text-[18px]">front_hand</span>
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Stop on Error</span>
                                </div>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input defaultChecked type="checkbox" className="sr-only peer" />
                                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                                </div>
                            </label>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={handleAddScans}
                                disabled={loading}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 rounded-lg shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="material-symbols-outlined">upload</span>
                                {loading ? 'Memproses...' : 'Upload & Proses Scan'}
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            
                            {error && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                                </div>
                            )}

                            {currentScan && (
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <p className="text-xs text-blue-800 dark:text-blue-400">
                                        Status: <strong>{currentScan.processing_status}</strong>
                                    </p>
                                    <p className="text-xs text-blue-800 dark:text-blue-400 mt-1">
                                        Jawaban: <strong>{extractedAnswers.length}/567</strong>
                                    </p>
                                    {flaggedQuestions.length > 0 && (
                                        <>
                                            <p className="text-xs text-yellow-800 dark:text-yellow-400 mt-1">
                                                {flaggedQuestions.length} pertanyaan perlu review
                                            </p>
                                            <button
                                                onClick={handleOpenManualReview}
                                                className="mt-2 w-full text-xs bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">edit</span>
                                                <span>Review Manual</span>
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Submit Button */}
                            {currentScan && currentScan.processing_status === 'completed' && (
                                <button
                                    onClick={handleSubmitAnswers}
                                    disabled={loading || extractedAnswers.length !== 567}
                                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="material-symbols-outlined">check_circle</span>
                                    Submit Jawaban & Mulai Scoring
                                </button>
                            )}

                            {/* Validation Warning */}
                            {currentScan && extractedAnswers.length !== 567 && (
                                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                    <p className="text-xs text-yellow-800 dark:text-yellow-400">
                                        <strong>Peringatan:</strong> Belum semua pertanyaan dijawab. 
                                        Diperlukan 567 jawaban untuk submit.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            </main>

            {/* Manual Review Modal */}
            {showManualReview && (
                <ManualReview
                    answers={extractedAnswers}
                    flaggedQuestions={flaggedQuestions}
                    onSaveCorrections={handleSaveCorrections}
                    onClose={() => setShowManualReview(false)}
                />
            )}
        </div>
    );
}
