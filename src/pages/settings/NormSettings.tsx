import { useState, useEffect } from 'react';
import {
  getNormTables,
  getAllKCorrectionConfigs,
  configureKCorrection,
  previewNormTableApplication,
  type NormTable,
  type KCorrectionConfig
} from '../../services/norm.service';

export function NormSettings() {
    const [normTables, setNormTables] = useState<NormTable[]>([]);
    const [kConfigs, setKConfigs] = useState<KCorrectionConfig[]>([]);
    const [selectedGender, setSelectedGender] = useState<'male' | 'female'>('male');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [previewRawScore, setPreviewRawScore] = useState<number>(10);
    const [previewKScore, setPreviewKScore] = useState<number>(15);

    // Load norm tables and K-correction configs
    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            setLoading(true);
            const [tables, configs] = await Promise.all([
                getNormTables(),
                Promise.resolve(getAllKCorrectionConfigs())
            ]);
            setNormTables(tables);
            setKConfigs(configs);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal memuat data');
        } finally {
            setLoading(false);
        }
    }

    // Handle K-correction config change
    function handleKConfigChange(scaleName: string, newFactor: number) {
        try {
            configureKCorrection({
                scale_name: scaleName,
                k_factor: newFactor,
                enabled: true
            });
            setKConfigs(getAllKCorrectionConfigs());
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal mengupdate K-correction');
        }
    }

    // Get norm tables for selected gender
    const filteredTables = normTables.filter(t => t.gender === selectedGender);

    // Group by scale name and get latest version
    const tablesByScale = filteredTables.reduce((acc, table) => {
        if (!acc[table.scale_name] || acc[table.scale_name].version < table.version) {
            acc[table.scale_name] = table;
        }
        return acc;
    }, {} as Record<string, NormTable>);

    // Get all scales
    const allScales = ['L', 'F', 'K', 'Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];

    // Calculate preview T-scores
    const previewScores = allScales.map(scale => {
        const table = tablesByScale[scale];
        if (!table) return { scale, t_score: '-' };
        
        const result = previewNormTableApplication(previewRawScore, table, previewKScore);
        return { scale, t_score: result.t_score.toFixed(2) };
    });

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                    <p className="text-slate-600 dark:text-slate-400">Memuat data...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-4">
                    <button className="text-slate-500 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:text-slate-200">
                        <span className="material-symbols-outlined">menu</span>
                    </button>
                    <nav aria-label="Breadcrumb" className="flex">
                        <ol className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
                            <li><a className="hover:text-primary hover:underline" href="#">Home</a></li>
                            <li><span className="material-symbols-outlined text-base text-slate-400">chevron_right</span></li>
                            <li><a className="hover:text-primary hover:underline" href="#">Settings</a></li>
                            <li><span className="material-symbols-outlined text-base text-slate-400">chevron_right</span></li>
                            <li className="font-medium text-slate-900 dark:text-white">Norm Tables & Scoring</li>
                        </ol>
                    </nav>
                </div>
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">v2.4.0-stable</span>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mx-auto max-w-full space-y-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Pengaturan Tabel Norma & Skoring</h2>
                            </div>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Konfigurasi nilai konversi T-Score dan parameter K-Correction untuk MMPI-2.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <button className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined mr-2 !text-[20px]">history</span>
                                History Versi
                            </button>
                            <button className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined mr-2 !text-[20px]">file_upload</span>
                                Import CSV
                            </button>
                            <button className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                                <span className="material-symbols-outlined mr-2 !text-[20px]">save</span>
                                Simpan Perubahan
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
                            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
                        </div>
                    )}

                    <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                            <h3 className="text-base font-semibold leading-6 text-slate-900 dark:text-white">Parameter K-Correction</h3>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Faktor koreksi yang ditambahkan pada Raw Score sebelum konversi T-Score.</p>
                        </div>
                        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2 lg:grid-cols-5">
                            {kConfigs.map(config => (
                                <div key={config.scale_name} className="relative rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                                        Scale {config.scale_name}
                                    </label>
                                    <div className="mt-2 flex items-center gap-2">
                                        <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">Raw +</span>
                                        <input 
                                            className="block w-full rounded-md border-0 py-1.5 text-center text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 dark:bg-slate-900 dark:text-white dark:ring-slate-700" 
                                            step="0.1" 
                                            type="number" 
                                            value={config.k_factor}
                                            onChange={(e) => handleKConfigChange(config.scale_name, parseFloat(e.target.value))}
                                        />
                                        <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300">K</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Preview Section */}
                    <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                            <h3 className="text-base font-semibold leading-6 text-slate-900 dark:text-white">Preview Konversi T-Score</h3>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Lihat hasil konversi untuk raw score tertentu.</p>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Raw Score</label>
                                    <input 
                                        type="number" 
                                        value={previewRawScore}
                                        onChange={(e) => setPreviewRawScore(parseInt(e.target.value))}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">K Score</label>
                                    <input 
                                        type="number" 
                                        value={previewKScore}
                                        onChange={(e) => setPreviewKScore(parseInt(e.target.value))}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                                {previewScores.map(({ scale, t_score }) => (
                                    <div key={scale} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-700 dark:bg-slate-800/50">
                                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{scale}</div>
                                        <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{t_score}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col border-b border-slate-200 dark:border-slate-800">
                            <div className="flex items-center justify-between p-2 pl-4">
                                <div className="flex gap-1">
                                    <button 
                                        onClick={() => setSelectedGender('male')}
                                        className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                                            selectedGender === 'male'
                                                ? 'bg-primary/10 text-primary ring-1 ring-inset ring-primary/20'
                                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined icon-fill !text-[18px]">man</span>
                                        Norma Pria
                                    </button>
                                    <button 
                                        onClick={() => setSelectedGender('female')}
                                        className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                                            selectedGender === 'female'
                                                ? 'bg-primary/10 text-primary ring-1 ring-inset ring-primary/20'
                                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <span className="material-symbols-outlined !text-[18px]">woman</span>
                                        Norma Wanita
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 p-2">
                                    <span className="text-sm text-slate-600 dark:text-slate-400">
                                        {Object.keys(tablesByScale).length} skala tersedia
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="custom-scrollbar w-full overflow-x-auto">
                            <table className="w-full border-collapse text-center text-sm">
                                <thead>
                                    <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                                        <th className="sticky left-0 z-10 border-b border-r border-slate-200 bg-slate-50 px-2 py-3 dark:border-slate-700 dark:bg-slate-900" style={{ minWidth: '80px' }}>Raw</th>
                                        {allScales.map(scale => (
                                            <th 
                                                key={scale}
                                                className={`border-b border-slate-200 px-1 py-3 dark:border-slate-700 ${
                                                    ['L', 'F', 'K'].includes(scale) 
                                                        ? 'bg-blue-50/50 text-blue-700 dark:bg-blue-900/10 dark:text-blue-400'
                                                        : ''
                                                }`}
                                                style={{ minWidth: '60px' }}
                                            >
                                                {scale}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                                    {/* Display conversion data for each raw score */}
                                    {Array.from({ length: 60 }, (_, i) => i).map(rawScore => (
                                        <tr key={rawScore} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <td className="sticky left-0 z-10 border-r border-slate-200 bg-slate-50 px-2 py-0 font-mono text-xs font-bold text-slate-500 group-hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:group-hover:bg-slate-800">
                                                {rawScore}
                                            </td>
                                            {allScales.map(scale => {
                                                const table = tablesByScale[scale];
                                                if (!table) {
                                                    return (
                                                        <td key={scale} className="p-0 border-r border-slate-100 dark:border-slate-800">
                                                            <div className="cell-input text-slate-400 dark:text-slate-600">-</div>
                                                        </td>
                                                    );
                                                }
                                                
                                                const entry = table.conversion_data.find(d => d.raw_score === rawScore);
                                                const tScore = entry ? entry.t_score : '-';
                                                
                                                return (
                                                    <td key={scale} className="p-0 border-r border-slate-100 dark:border-slate-800">
                                                        <div className="cell-input text-slate-700 dark:text-slate-300">
                                                            {tScore}
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-6">
                            <div className="flex flex-1 justify-between sm:hidden">
                                <span className="text-sm text-slate-700 dark:text-slate-400">
                                    Menampilkan {Object.keys(tablesByScale).length} tabel norma
                                </span>
                            </div>
                            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-slate-700 dark:text-slate-400">
                                        Menampilkan <span className="font-medium">{Object.keys(tablesByScale).length}</span> tabel norma untuk <span className="font-medium">{selectedGender === 'male' ? 'Pria' : 'Wanita'}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        .custom-scrollbar::-webkit-scrollbar {
            height: 8px;
            width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
            background-color: #cbd5e1;
            border-radius: 4px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
            background-color: #334155;
        }
        .cell-input {
            width: 100%;
            height: 100%;
            background: transparent;
            border: none;
            text-align: center;
            padding: 0.5rem;
            outline: none;
        }
        .cell-input:focus {
            background-color: rgba(19, 127, 236, 0.05);
            box-shadow: inset 0 0 0 2px #137fec;
            border-radius: 0;
        }
      `}</style>
        </>
    );
}
