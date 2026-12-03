import type { TScores, RawScores } from '../../services/scoring.service';
import { generateValidityAssessment } from '../../services/report.service';

interface ValidityAssessmentProps {
  tScores: TScores;
  rawScores: RawScores;
}

export function ValidityAssessment({ tScores, rawScores }: ValidityAssessmentProps) {
  const validityText = generateValidityAssessment(tScores, rawScores);
  const sections = validityText.split('\n\n');
  const trinLabel = tScores.trinDisplay || tScores.validity.TRIN.toFixed(0);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            <span className="material-symbols-outlined text-[22px]">verified_user</span>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Penilaian Validitas Profil MMPI-2
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ringkasan 8 skala validitas (L, F, K, VRIN, TRIN, FB, Fp, S)
            </p>
          </div>
        </div>
      </div>

      {/* Complete 8 Validity Scale Cards */}
      <div className="mb-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { code: 'L', name: 'Lie', raw: rawScores.validity.L, t: tScores.validity.L.toFixed(0) },
          { code: 'F', name: 'Infrequency', raw: rawScores.validity.F, t: tScores.validity.F.toFixed(0) },
          { code: 'K', name: 'Correction', raw: rawScores.validity.K, t: tScores.validity.K.toFixed(0) },
          { code: 'VRIN', name: 'Variable Inconsistency', raw: rawScores.validity.VRIN, t: tScores.validity.VRIN.toFixed(0) },
          { code: 'TRIN', name: 'True Inconsistency', raw: rawScores.validity.TRIN, t: trinLabel },
          { code: 'FB', name: 'Back Infrequency', raw: rawScores.validity.Fb, t: (tScores.validity.Fb ?? 50).toFixed(0) },
          { code: 'Fp', name: 'Infrequency-Psychopathology', raw: rawScores.validity.Fp, t: (tScores.validity.Fp ?? 50).toFixed(0) },
          { code: 'S', name: 'Superlative Self-Presentation', raw: rawScores.validity.S, t: (tScores.validity.S ?? 50).toFixed(0) },
        ].map((item) => (
          <div
            key={item.code}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                {item.code}
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Raw {item.raw ?? 0}
              </span>
            </div>
            <div className="mt-1 font-mono text-xl font-extrabold text-teal-700 dark:text-teal-400">
              T = {item.t}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {item.name}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {sections.map((section, index) => {
          const isWarning = section.includes('⚠️') || section.includes('PERHATIAN');
          const isValid = section.includes('✓');

          return (
            <div
              key={index}
              className={`p-4 rounded-xl border ${
                isWarning
                  ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/40'
                  : isValid
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/40'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70'
              }`}
            >
              <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {section}
              </pre>
            </div>
          );
        })}
      </div>

      {/* Methodological Info Box */}
      <div className="mt-4 p-3.5 bg-sky-50/80 dark:bg-sky-950/30 rounded-xl border border-sky-200/80 dark:border-sky-900/40">
        <div className="flex items-start gap-2.5">
          <span className="material-symbols-outlined text-sky-600 dark:text-sky-400 text-[18px] mt-0.5">
            info
          </span>
          <p className="text-xs leading-relaxed text-sky-900 dark:text-sky-200">
            <strong>Catatan Metodologis:</strong> Validitas profil wajib dievaluasi sebelum menafsirkan skala klinis maupun supplementary. Penetapan kelayakan interpretasi dilakukan oleh tenaga profesional berdasarkan pedoman validitas yang terverifikasi, bukan hanya satu angka T-score.
          </p>
        </div>
      </div>
    </div>
  );
}
