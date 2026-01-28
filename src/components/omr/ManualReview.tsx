import { useState, useEffect } from 'react';
import type { TestAnswer } from '../../services/omr.service';

interface ManualReviewProps {
  answers: TestAnswer[];
  flaggedQuestions: number[];
  onSaveCorrections: (corrections: { question_number: number; answer: boolean }[]) => void;
  onClose: () => void;
}

export function ManualReview({ 
  answers, 
  flaggedQuestions, 
  onSaveCorrections, 
  onClose 
}: ManualReviewProps) {
  const [corrections, setCorrections] = useState<Map<number, boolean>>(new Map());
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const flaggedAnswers = answers.filter(a => 
    flaggedQuestions.includes(a.question_number)
  );

  const currentAnswer = flaggedAnswers[currentQuestionIndex];

  useEffect(() => {
    // Initialize corrections dengan jawaban yang ada
    const initialCorrections = new Map<number, boolean>();
    flaggedAnswers.forEach(answer => {
      initialCorrections.set(answer.question_number, answer.answer);
    });
    setCorrections(initialCorrections);
  }, [flaggedAnswers]);

  const handleAnswerChange = (questionNumber: number, answer: boolean) => {
    const newCorrections = new Map(corrections);
    newCorrections.set(questionNumber, answer);
    setCorrections(newCorrections);
  };

  const handleNext = () => {
    if (currentQuestionIndex < flaggedAnswers.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSave = () => {
    const correctionsList = Array.from(corrections.entries()).map(([question_number, answer]) => ({
      question_number,
      answer
    }));
    onSaveCorrections(correctionsList);
  };

  if (!currentAnswer) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-md w-full mx-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Manual Review
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Tidak ada pertanyaan yang perlu direview.
          </p>
          <button
            onClick={onClose}
            className="mt-4 w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Review Manual - Pertanyaan Ditandai
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {currentQuestionIndex + 1} dari {flaggedAnswers.length} pertanyaan
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / flaggedAnswers.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Current Question */}
        <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="flex-shrink-0 w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-yellow-600 dark:text-yellow-400">
                warning
              </span>
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Pertanyaan #{currentAnswer.question_number}
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Jawaban terdeteksi ambigu atau tidak jelas. Silakan verifikasi jawaban yang benar.
              </p>
            </div>
          </div>

          {/* Answer Options */}
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-lg border-2 border-slate-200 dark:border-slate-700 cursor-pointer hover:border-primary transition-colors">
              <input
                type="radio"
                name={`question-${currentAnswer.question_number}`}
                checked={corrections.get(currentAnswer.question_number) === true}
                onChange={() => handleAnswerChange(currentAnswer.question_number, true)}
                className="w-5 h-5 text-primary"
              />
              <div className="flex-1">
                <span className="text-base font-medium text-slate-900 dark:text-white">
                  Benar (B)
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-lg border-2 border-slate-200 dark:border-slate-700 cursor-pointer hover:border-primary transition-colors">
              <input
                type="radio"
                name={`question-${currentAnswer.question_number}`}
                checked={corrections.get(currentAnswer.question_number) === false}
                onChange={() => handleAnswerChange(currentAnswer.question_number, false)}
                className="w-5 h-5 text-primary"
              />
              <div className="flex-1">
                <span className="text-base font-medium text-slate-900 dark:text-white">
                  Salah (S)
                </span>
              </div>
            </label>
          </div>

          {/* Original Detection Info */}
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-xs text-blue-800 dark:text-blue-400">
              <strong>Deteksi Awal:</strong> {currentAnswer.answer ? 'Benar (B)' : 'Salah (S)'}
            </p>
          </div>
        </div>

        {/* Navigation & Actions */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            <span>Sebelumnya</span>
          </button>

          <div className="flex gap-2">
            {currentQuestionIndex === flaggedAnswers.length - 1 ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">check</span>
                <span>Simpan Semua Koreksi</span>
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors"
              >
                <span>Selanjutnya</span>
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {flaggedAnswers.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Total Ditandai
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {currentQuestionIndex + 1}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Sudah Direview
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {flaggedAnswers.length - currentQuestionIndex - 1}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Tersisa
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
