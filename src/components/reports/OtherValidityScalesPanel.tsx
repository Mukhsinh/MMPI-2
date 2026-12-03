import { Icon } from '../Icon';
import type { ExtendedMMPI2Scores } from '../../services/scoring.service';
import { OTHER_VALIDITY_SCALE_CODES } from '../../config/mmpi2Scales.config';

interface OtherValidityScalesPanelProps {
  extendedScores: ExtendedMMPI2Scores;
  compact?: boolean;
}

export function OtherValidityScalesPanel({
  extendedScores,
  compact = false,
}: OtherValidityScalesPanelProps) {
  const { otherValidity, responseSummary } = extendedScores;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-teal-50/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/20">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            <Icon name="verified_user" className="text-[22px]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Other Scales of Validity
              </h3>
              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-600/20 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/30">
                5 Skala Validitas Tambahan
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Evaluasi konsistensi respons (VRIN, TRIN), infrequency (FB, Fp), dan penyajian diri superlatif (S) sebelum interpretasi klinis.
            </p>
          </div>
        </div>

        {/* Response Summary Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Ya: <strong className="font-mono">{responseSummary.trueCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Tidak: <strong className="font-mono">{responseSummary.falseCount}</strong>
          </span>
          {responseSummary.neutralOrBlankCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-medium text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-300">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Netral/Kosong: <strong className="font-mono">{responseSummary.neutralOrBlankCount}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Validity-First Notice */}
      <div className="mx-5 mt-4 flex items-start gap-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-xs text-sky-900 sm:mx-6 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">
        <Icon name="shield" className="mt-0.5 shrink-0 text-[18px] text-sky-600 dark:text-sky-400" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Prinsip Validitas Terlebih Dahulu:</strong> Skor Skala Supplementary dan Klinis tidak seharusnya ditafsirkan secara langsung sebelum pola konsistensi (VRIN/TRIN), infrequency (FB/Fp), dan defensif (S) dievaluasi oleh tenaga profesional. Penanda arah <strong className="font-mono">V/T</strong> atau <strong className="font-mono">F</strong> pada TRIN wajib dipertahankan.
        </p>
      </div>

      {/* 5 Cards Grid */}
      <div className={`grid gap-3.5 p-5 sm:p-6 ${compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-5'}`}>
        {OTHER_VALIDITY_SCALE_CODES.map((code) => {
          const item = otherValidity[code];
          const isTrin = code === 'TRIN';
          const unitLabel = code === 'VRIN' ? '67 pasang' : code === 'TRIN' ? '14T / 9F (+9)' : `${item.itemCount} butir`;

          return (
            <div
              key={code}
              className="group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 transition-all hover:border-teal-300 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-teal-700/60 dark:hover:bg-slate-800/80"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-white dark:bg-teal-600">
                        {item.code}
                      </span>
                      {isTrin && item.direction && (
                        <span
                          className={`inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                            item.direction === 'V'
                              ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                          }`}
                          title={item.direction === 'V' ? 'Arah True / Verdadero (V/T)' : 'Arah False (F)'}
                        >
                          Arah {item.direction}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                      {item.name}
                    </h4>
                  </div>
                  <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700">
                    {unitLabel}
                  </span>
                </div>

                {/* Scores Row */}
                <div className="mt-4 flex items-end justify-between border-y border-slate-200/70 py-2.5 dark:border-slate-700/60">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      Raw (P.Direct)
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-700 dark:text-slate-200">
                      {item.rawScore}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      T-Score (P.Typical)
                    </div>
                    <div className="font-mono text-2xl font-extrabold tracking-tight text-teal-700 dark:text-teal-400">
                      {item.tScoreDisplay}
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                {item.conceptualNote}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

