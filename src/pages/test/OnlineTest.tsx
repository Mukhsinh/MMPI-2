import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTest } from '../../hooks/useTest';

export function OnlineTest() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');
    
    const {
        session,
        participant,
        currentQuestion,
        currentQuestionIndex,
        currentQuestionAnswer,
        progress,
        loading,
        error,
        saving,
        submitting,
        saveAnswer,
        submitTest,
        goToQuestion,
        goToNextQuestion,
        goToPreviousQuestion
    } = useTest(token);

    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());

    // Handle keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.key === 'y' || e.key === 'Y') {
                handleAnswer(true);
            } else if (e.key === 't' || e.key === 'T' || e.key === 'n' || e.key === 'N') {
                handleAnswer(false);
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [currentQuestion]);

    const handleAnswer = async (answer: boolean) => {
        if (!currentQuestion) return;
        
        try {
            await saveAnswer(currentQuestion.number, answer);
            
            // Auto-advance to next question after successful save
            setTimeout(() => {
                goToNextQuestion();
            }, 300);
        } catch (err) {
            console.error('Error saving answer:', err);
            alert('Gagal menyimpan jawaban. Silakan coba lagi.');
        }
    };

    const toggleFlag = () => {
        if (!currentQuestion) return;
        setFlaggedQuestions(prev => {
            const newSet = new Set(prev);
            if (newSet.has(currentQuestion.number)) {
                newSet.delete(currentQuestion.number);
            } else {
                newSet.add(currentQuestion.number);
            }
            return newSet;
        });
    };

    const handleSubmit = async () => {
        try {
            const result = await submitTest();
            if (result.success) {
                // Redirect ke halaman hasil klinis setelah test selesai
                navigate(`/clinical-results?token=${token}`);
            } else {
                alert(result.error || 'Gagal menyelesaikan tes. Silakan coba lagi.');
            }
        } catch (err) {
            console.error('Error submitting test:', err);
            alert('Terjadi kesalahan saat menyelesaikan tes. Silakan coba lagi.');
        } finally {
            setShowSubmitModal(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background-light dark:bg-background-dark">
                <div className="text-center">
                    <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
                    <p className="text-slate-600 dark:text-slate-400">Memuat tes...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error || !session || !participant || !currentQuestion) {
        return (
            <div className="flex h-screen items-center justify-center bg-background-light dark:bg-background-dark">
                <div className="max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-slate-900">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mx-auto">
                        <span className="material-symbols-outlined text-2xl text-red-600 dark:text-red-400">error</span>
                    </div>
                    <h2 className="mb-2 text-center text-xl font-bold text-slate-900 dark:text-white">Akses Ditolak</h2>
                    <p className="text-center text-slate-600 dark:text-slate-400">{error || 'Terjadi kesalahan'}</p>
                    <button
                        onClick={() => navigate('/')}
                        className="mt-6 w-full rounded-lg bg-primary px-4 py-2 text-white hover:bg-primary/90"
                    >
                        Kembali ke Beranda
                    </button>
                </div>
            </div>
        );
    }

    const isFlagged = flaggedQuestions.has(currentQuestion.number);
    const canSubmit = progress.answered === 567;

    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-white antialiased h-screen flex flex-col">
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900 sticky top-0 z-30">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                            <span className="material-symbols-outlined text-xl">psychology</span>
                        </div>
                        <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white hidden md:block">MMPI-2 Assessment</h1>
                    </div>
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden md:block"></div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">Peserta: {participant.name}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Token: {participant.test_token}</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                            <span className="material-symbols-outlined text-sm text-green-500">
                                {saving ? 'sync' : 'cloud_done'}
                            </span>
                            {saving ? 'Menyimpan...' : 'Tersimpan'}
                        </div>
                    </div>
                    <div className="hidden md:block w-48">
                        <div className="flex justify-between text-xs mb-1">
                            <span className="font-medium text-slate-700 dark:text-slate-200">Progress</span>
                            <span className="text-slate-500 dark:text-slate-400">{progress.answered}/{progress.total} ({progress.percentage}%)</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress.percentage}%` }}></div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowSubmitModal(true)}
                            disabled={submitting || progress.answered === 0}
                            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 ${
                                canSubmit 
                                    ? 'bg-green-600 hover:bg-green-700' 
                                    : 'bg-amber-600 hover:bg-amber-700'
                            }`}
                            title={canSubmit ? 'Selesaikan tes' : 'Akhiri tes lebih awal'}
                        >
                            <span className="material-symbols-outlined text-base">
                                {canSubmit ? 'check_circle' : 'stop_circle'}
                            </span>
                            <span className="hidden sm:inline">Selesai Test</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
                    <div className="border-b border-slate-200 p-4 dark:border-slate-800">
                        <h3 className="font-semibold text-slate-900 dark:text-white">Navigasi Soal</h3>
                        <div className="mt-2 flex items-center gap-4 text-xs">
                            <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded bg-primary"></span>
                                <span className="text-slate-500 dark:text-slate-400">Diisi</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded bg-amber-400"></span>
                                <span className="text-slate-500 dark:text-slate-400">Ragu</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"></span>
                                <span className="text-slate-500 dark:text-slate-400">Belum</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                        <div className="grid grid-cols-5 gap-2">
                            {Array.from({ length: 567 }, (_, i) => i + 1).map(num => {
                                const answers = Array.isArray(session.answers) ? session.answers : [];
                                const isAnswered = answers.some((a: any) => a && a.question_number === num);
                                const isCurrent = num === currentQuestion.number;
                                const isFlagged = flaggedQuestions.has(num);

                                return (
                                    <button
                                        key={num}
                                        onClick={() => goToQuestion(num - 1)}
                                        className={`
                                            relative flex h-10 w-10 items-center justify-center rounded-lg text-xs font-medium transition-all
                                            ${isCurrent ? 'border-2 border-slate-900 bg-white text-slate-900 dark:border-white dark:bg-slate-800 dark:text-white' : ''}
                                            ${!isCurrent && isAnswered && !isFlagged ? 'bg-primary text-white hover:bg-primary/90' : ''}
                                            ${!isCurrent && isAnswered && isFlagged ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400' : ''}
                                            ${!isCurrent && !isAnswered ? 'border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400' : ''}
                                        `}
                                    >
                                        {num}
                                        {isFlagged && (
                                            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-500 dark:border-slate-900"></span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </aside>

                <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto bg-background-light px-4 py-8 dark:bg-background-dark sm:px-6 lg:px-8">
                    <div className="w-full max-w-3xl space-y-8">
                        <div className="relative overflow-hidden rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-slate-800 sm:p-12">
                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-50/50 blur-3xl dark:bg-blue-900/10"></div>
                            <div className="relative">
                                <div className="mb-6 flex items-center justify-between">
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        Pertanyaan {currentQuestion.number}
                                    </span>
                                    <button
                                        onClick={toggleFlag}
                                        className={`text-sm font-medium flex items-center gap-1 ${
                                            isFlagged
                                                ? 'text-amber-600 dark:text-amber-500'
                                                : 'text-slate-400 hover:text-amber-600 dark:text-slate-500 dark:hover:text-amber-400'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined text-lg">flag</span>
                                        {isFlagged ? 'Ditandai' : 'Tandai Ragu-ragu'}
                                    </button>
                                </div>
                                <h2 className="text-2xl font-semibold leading-relaxed text-slate-900 dark:text-white sm:text-3xl sm:leading-relaxed">
                                    "{currentQuestion.text}"
                                </h2>
                                <div className="mt-12 grid gap-4 sm:grid-cols-2">
                                    <button
                                        onClick={() => handleAnswer(true)}
                                        disabled={saving}
                                        className={`group relative flex items-center justify-center rounded-xl border-2 px-8 py-6 text-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 ${
                                            currentQuestionAnswer === true
                                                ? 'border-primary bg-blue-50 text-primary dark:bg-blue-900/20'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:bg-blue-50 hover:text-primary hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-primary dark:hover:bg-blue-900/20 dark:hover:text-primary'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined mr-3 text-2xl group-hover:scale-110 transition-transform">check_circle</span>
                                        Ya / Benar
                                    </button>
                                    <button
                                        onClick={() => handleAnswer(false)}
                                        disabled={saving}
                                        className={`group relative flex items-center justify-center rounded-xl border-2 px-8 py-6 text-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 ${
                                            currentQuestionAnswer === false
                                                ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-900/20'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-red-500 hover:bg-red-50 hover:text-red-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-500'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined mr-3 text-2xl group-hover:scale-110 transition-transform">cancel</span>
                                        Tidak / Salah
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between px-4">
                            <button
                                onClick={goToPreviousQuestion}
                                disabled={currentQuestionIndex === 0}
                                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-white"
                            >
                                <span className="material-symbols-outlined">arrow_back</span>
                                Sebelumnya
                            </button>
                            <div className="text-sm text-slate-400 dark:text-slate-500">
                                Tekan <kbd className="font-sans font-semibold text-slate-500 dark:text-slate-400">Y</kbd> untuk Ya, <kbd className="font-sans font-semibold text-slate-500 dark:text-slate-400">T</kbd> untuk Tidak
                            </div>
                            <button
                                onClick={goToNextQuestion}
                                disabled={currentQuestionIndex === 566}
                                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-white"
                            >
                                Selanjutnya
                                <span className="material-symbols-outlined">arrow_forward</span>
                            </button>
                        </div>
                    </div>

                    <div className="fixed bottom-0 left-0 right-0 border-t border-slate-200 bg-white p-4 lg:hidden dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex flex-1 flex-col gap-1">
                                <span className="text-xs font-medium text-slate-500">Progress</span>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div className="h-full rounded-full bg-primary" style={{ width: `${progress.percentage}%` }}></div>
                                </div>
                            </div>
                            <span className="text-xs text-slate-500">{progress.answered}/{progress.total}</span>
                        </div>
                    </div>
                </main>
            </div>

            {/* Submit Modal */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-slate-900">
                        <div className="mb-4 flex items-center gap-3">
                            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                canSubmit ? 'bg-green-100 dark:bg-green-900/30' : 'bg-amber-100 dark:bg-amber-900/30'
                            }`}>
                                <span className={`material-symbols-outlined text-2xl ${
                                    canSubmit ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'
                                }`}>
                                    {canSubmit ? 'check_circle' : 'warning'}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                {canSubmit ? 'Selesaikan Tes?' : 'Tes Belum Selesai'}
                            </h3>
                        </div>
                        
                        {canSubmit ? (
                            <p className="mb-6 text-slate-600 dark:text-slate-400">
                                Anda telah menjawab semua {progress.total} pertanyaan. Apakah Anda yakin ingin menyelesaikan tes? Anda tidak akan dapat mengubah jawaban setelah tes diselesaikan.
                            </p>
                        ) : (
                            <div className="mb-6 space-y-3">
                                <p className="text-slate-600 dark:text-slate-400">
                                    Anda baru menjawab <span className="font-semibold text-slate-900 dark:text-white">{progress.answered} dari {progress.total}</span> pertanyaan ({progress.percentage}%).
                                </p>
                                <p className="text-slate-600 dark:text-slate-400">
                                    Masih ada <span className="font-semibold text-amber-600 dark:text-amber-400">{progress.total - progress.answered} pertanyaan</span> yang belum dijawab.
                                </p>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Apakah Anda yakin ingin mengakhiri tes sekarang? Hasil tes mungkin tidak akurat jika tidak semua pertanyaan dijawab.
                                </p>
                            </div>
                        )}
                        
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowSubmitModal(false)}
                                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
                                    canSubmit 
                                        ? 'bg-green-600 hover:bg-green-700' 
                                        : 'bg-amber-600 hover:bg-amber-700'
                                }`}
                            >
                                {submitting ? 'Mengirim...' : (canSubmit ? 'Ya, Selesaikan' : 'Akhiri Tes')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
