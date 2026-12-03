import { useState } from 'react';
import { Icon } from '../Icon';
import type { ExtendedMMPI2Scores } from '../../services/scoring.service';
import { SUPPLEMENTARY_SCALE_CODES } from '../../config/mmpi2Scales.config';

interface SupplementaryScalesPanelProps {
  extendedScores: ExtendedMMPI2Scores;
}

export function SupplementaryScalesPanel({ extendedScores }: SupplementaryScalesPanelProps) {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [searchQuery, setSearchQuery] = useState('');

  const items = SUPPLEMENTARY_SCALE_CODES.map((code) => extendedScores.supplementary[code]).filter(
    (sc) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        sc.code.toLowerCase().includes(q) ||
        sc.name.toLowerCase().includes(q) ||
        sc.indonesianName.toLowerCase().includes(q) ||
        sc.description.toLowerCase().includes(q)
      );
    }
  );

  // Visual bar width normalized across T-score range [30..120]
  const getBarPercent = (tScore: number) => {
    const clamped = Math.max(30, Math.min(120, tScore));
    return ((clamped - 30) / 90) * 100;
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-indigo-50/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Icon name="analytics" className="text-[22px]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Supplementary Scales
              </h3>
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/30">
                15 Skala Tambahan
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Pemetaan butir terverifikasi dengan pemisahan kunci Benar (1) / Tidak (2) serta konversi T-score normatif workbook.
            </p>
          </div>
        </div>

        {/* Controls: Search + View Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Icon
              name="search"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[18px] text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari skala (mis. A, Es, MAC-R)..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-52 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon name="table_rows" className="text-[16px]" />
              Tabel
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon name="grid_view" className="text-[16px]" />
              Kartu
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="px-5 py-3">Skala</th>
                <th className="px-4 py-3 text-center">Butir</th>
                <th className="px-4 py-3 text-right">Raw (P.Direct)</th>
                <th className="px-4 py-3 text-right">T-Score (P.Typical)</th>
                <th className="hidden px-4 py-3 md:table-cell w-44">Profil T (30–120)</th>
                <th className="px-5 py-3">Fungsi Konseptual & Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((sc) => (
                <tr
                  key={sc.code}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-3.5 align-top">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex min-w-[3.25rem] justify-center rounded-lg bg-indigo-50 px-2 py-1 font-mono text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
                        {sc.code}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {sc.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {sc.indonesianName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-center align-top font-mono text-xs text-slate-500 dark:text-slate-400">
                    {sc.itemCount}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {sc.rawScore}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top">
                    <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-sm font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                      {sc.tScoreDisplay}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3.5 align-middle md:table-cell">
                    <div className="relative h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {/* Reference tick at T=50 ((50-30)/90 = 22.2%) */}
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-400/70 z-10"
                        style={{ left: '22.2%' }}
                        title="T = 50 (Mean normatif)"
                      />
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-500 transition-all"
                        style={{ width: `${getBarPercent(sc.tScore)}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                      <span>30</span>
                      <span>50</span>
                      <span>120</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 align-top max-w-md">
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {sc.description}
                    </p>
                    {sc.contextRestriction && (
                      <div className="mt-1.5 inline-flex items-start gap-1.5 rounded-md bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-800/50">
                        <Icon name="info" className="mt-0.5 shrink-0 text-[14px]" />
                        <span>{sc.contextRestriction}</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    Tidak ada skala yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
          {items.map((sc) => (
            <div
              key={sc.code}
              className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 transition-all hover:border-indigo-300 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-700/60"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex rounded-md bg-indigo-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
                      {sc.code}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {sc.itemCount} butir
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                      T {sc.tScoreDisplay}
                    </span>
                    <span className="ml-2 font-mono text-xs text-slate-500">
                      (Raw {sc.rawScore})
                    </span>
                  </div>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {sc.name}
                </h4>
                <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-500"
                    style={{ width: `${getBarPercent(sc.tScore)}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {sc.description}
                </p>
              </div>
              {sc.contextRestriction && (
                <div className="mt-3 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  {sc.contextRestriction}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Methodological Footer */}
      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
          <Icon name="menu_book" className="mt-0.5 shrink-0 text-[16px] text-slate-400" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-slate-700 dark:text-slate-300">Catatan Metodologis:</strong>{' '}
            T-score merupakan hasil konversi normatif dari skor mentah (bukan persentase jawaban Ya). Batas kategori interpretasi psikologis (rendah/normal/tinggi/sangat tinggi) tidak ditetapkan secara otomatis karena belum tersedia dalam materi referensi; interpretasi klinis wajib dilakukan oleh tenaga profesional yang kompeten.
          </p>
        </div>
      </div>
    </section>
  );
}

