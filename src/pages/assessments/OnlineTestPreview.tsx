import { useState } from 'react';
import { Header } from '../../components/Header';
import { Icon } from '../../components/Icon';

/**
 * Halaman preview untuk superadmin melihat tampilan tes online
 * Tidak memerlukan token, hanya untuk demo/preview
 */
export function OnlineTestPreview() {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);

    // Sample questions untuk demo
    const sampleQuestions = [
        { number: 1, text: "Saya suka membaca artikel tentang kejahatan" },
        { number: 2, text: "Saya memiliki nafsu makan yang baik" },
        { number: 3, text: "Saya mudah terbangun di pagi hari" },
        { number: 4, text: "Saya pikir saya akan menyukai pekerjaan sebagai pustakawan" },
        { number: 5, text: "Saya mudah terbangun oleh suara" }
    ];

    const currentQuestion = sampleQuestions[currentQuestionIndex];
    const progress = {
        answered: currentQuestionIndex + 1,
        total: 567,
        percentage: Math.round(((currentQuestionIndex + 1) / 567) * 100)
    };

    const handleAnswer = (answer: boolean) => {
        setSelectedAnswer(answer);
        setTimeout(() => {
            if (currentQuestionIndex < sampleQuestions.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
                setSelectedAnswer(null);
            }
        }, 300);
    };

    const goToNext = () => {
        if (currentQuestionIndex < sampleQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedAnswer(null);
        }
    };

    const goToPrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
            setSelectedAnswer(null);
        }
    };

    return (
        <>
            <Header
                breadcrumbs={[
                    { label: 'Assessments', href: '#' },
                    { label: 'Preview Tes Online' }
                ]}
            />

            <div className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark">
                {/* Info Banner */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 px-6 py-3">
                    <div className="flex items-center gap-3">
                        <Icon name="info" className="text-blue-600 dark:text-blue-400" />
                        <div>
                            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                Mode Preview - Hanya untuk Superadmin
                            </p>
                            <p className="text-xs text-blue-700 dark:text-blue-300">
                                Ini adalah tampilan demo dari halaman tes online. Peserta mengakses halaman ini menggunakan token unik.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Test Header */}
                <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                                <Icon name="psychology" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                    MMPI-2 Assessment
                                </h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Preview Mode - Demo Peserta
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                                <Icon name="cloud_done" className="text-green-500" />
                                Tersimpan
                            </div>
                            <div className="w-48">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-medium text-slate-700 dark:text-slate-200">Progress</span>
                                    <span className="text-slate-500">{progress.answered}/{progress.total} ({progress.percentage}%)</span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div 
                                        className="h-full rounded-full bg-primary transition-all duration-500" 
                                        style={{ width: `${progress.percentage}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Question Content */}
                <div className="flex items-center justify-center px-4 py-12">
                    <div className="w-full max-w-3xl">
                        <div className="relative overflow-hidden rounded-2xl bg-white p-12 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-slate-800">
                            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-50/50 blur-3xl dark:bg-blue-900/10" />
                            
                            <div className="relative">
                                <div className="mb-6 flex items-center justify-between">
                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        Pertanyaan {currentQuestion.number}
                                    </span>
                                    <button className="text-sm font-medium flex items-center gap-1 text-slate-400 hover:text-amber-600">
                                        <Icon name="flag" />
                                        Tandai Ragu-ragu
                                    </button>
                                </div>

                                <h2 className="text-3xl font-semibold leading-relaxed text-slate-900 dark:text-white mb-12">
                                    "{currentQuestion.text}"
                                </h2>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <button
                                        onClick={() => handleAnswer(true)}
                                        className={`group relative flex items-center justify-center rounded-xl border-2 px-8 py-6 text-lg font-medium transition-all ${
                                            selectedAnswer === true
                                                ? 'border-primary bg-blue-50 text-primary dark:bg-blue-900/20'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-primary hover:bg-blue-50 hover:text-primary hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                                        }`}
                                    >
                                        <Icon name="check_circle" className="mr-3 text-2xl group-hover:scale-110 transition-transform" />
                                        Ya / Benar
                                    </button>
                                    <button
                                        onClick={() => handleAnswer(false)}
                                        className={`group relative flex items-center justify-center rounded-xl border-2 px-8 py-6 text-lg font-medium transition-all ${
                                            selectedAnswer === false
                                                ? 'border-red-500 bg-red-50 text-red-600 dark:bg-red-900/20'
                                                : 'border-slate-200 bg-white text-slate-700 hover:border-red-500 hover:bg-red-50 hover:text-red-600 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                                        }`}
                                    >
                                        <Icon name="cancel" className="mr-3 text-2xl group-hover:scale-110 transition-transform" />
                                        Tidak / Salah
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="flex items-center justify-between px-4 mt-8">
                            <button
                                onClick={goToPrevious}
                                disabled={currentQuestionIndex === 0}
                                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-white"
                            >
                                <Icon name="arrow_back" />
                                Sebelumnya
                            </button>
                            <div className="text-sm text-slate-400">
                                Tekan <kbd className="font-sans font-semibold text-slate-500">Y</kbd> untuk Ya, <kbd className="font-sans font-semibold text-slate-500">T</kbd> untuk Tidak
                            </div>
                            <button
                                onClick={goToNext}
                                disabled={currentQuestionIndex === sampleQuestions.length - 1}
                                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-white"
                            >
                                Selanjutnya
                                <Icon name="arrow_forward" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
