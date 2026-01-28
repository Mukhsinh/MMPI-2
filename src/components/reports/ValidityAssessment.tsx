import type { TScores, RawScores } from '../../services/scoring.service';
import { generateValidityAssessment } from '../../services/report.service';

interface ValidityAssessmentProps {
  tScores: TScores;
  rawScores: RawScores;
}

export function ValidityAssessment({ tScores, rawScores }: ValidityAssessmentProps) {
  const validityText = generateValidityAssessment(tScores, rawScores);

  // Parse the validity text to extract sections
  const sections = validityText.split('\n\n');

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-primary text-[24px]">
          verified_user
        </span>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Penilaian Validitas Tes
        </h3>
      </div>

      <div className="space-y-4">
        {sections.map((section, index) => {
          // Check if this is a warning section
          const isWarning = section.includes('⚠️') || section.includes('PERHATIAN');
          const isValid = section.includes('✓');

          return (
            <div
              key={index}
              className={`p-4 rounded-lg border ${
                isWarning
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/30'
                  : isValid
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/30'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 dark:text-slate-300">
                  {section}
                </pre>
              </div>
            </div>
          );
        })}
      </div>

      {/* Validity Scale Summary */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            VRIN
          </div>
          <div className={`text-lg font-bold ${
            tScores.validity.VRIN >= 80 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'
          }`}>
            T = {tScores.validity.VRIN.toFixed(1)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {tScores.validity.VRIN >= 80 ? 'Sangat Tinggi' : tScores.validity.VRIN >= 70 ? 'Tinggi' : 'Normal'}
          </div>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            TRIN
          </div>
          <div className={`text-lg font-bold ${
            tScores.validity.TRIN >= 80 || tScores.validity.TRIN <= 40 
              ? 'text-red-600 dark:text-red-400' 
              : 'text-slate-900 dark:text-white'
          }`}>
            T = {tScores.validity.TRIN.toFixed(1)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {tScores.validity.TRIN >= 80 ? 'Acquiescence' : tScores.validity.TRIN <= 40 ? 'Nay-saying' : 'Normal'}
          </div>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            F
          </div>
          <div className={`text-lg font-bold ${
            tScores.validity.F >= 80 ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'
          }`}>
            T = {tScores.validity.F.toFixed(1)}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {tScores.validity.F >= 100 ? 'Sangat Tinggi' : tScores.validity.F >= 80 ? 'Tinggi' : tScores.validity.F >= 65 ? 'Moderat' : 'Normal'}
          </div>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            L & K
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white">
            L = {tScores.validity.L.toFixed(1)}
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
            K = {tScores.validity.K.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-900/30">
        <div className="flex items-start gap-2">
          <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-[18px] mt-0.5">
            info
          </span>
          <p className="text-xs text-blue-800 dark:text-blue-200">
            <strong>Catatan:</strong> Penilaian validitas sangat penting untuk menentukan apakah profil dapat diinterpretasi secara klinis. 
            Profil dengan masalah validitas yang signifikan harus diinterpretasi dengan sangat hati-hati atau mungkin tidak valid.
          </p>
        </div>
      </div>
    </div>
  );
}
