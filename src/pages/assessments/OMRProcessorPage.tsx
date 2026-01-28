import { useState } from 'react';
import { Icon } from '../../components/Icon';

interface ScanItem {
  id: string;
  filename: string;
  status: 'success' | 'review' | 'processing' | 'failed';
  confidence?: number;
  anomalies?: number;
  thumbnail?: string;
}

export function OMRProcessorPage() {
  const [scans] = useState<ScanItem[]>([
    {
      id: '12',
      filename: 'scan_batch_45_item_12.jpg',
      status: 'review',
      confidence: 89,
      anomalies: 12,
    },
    {
      id: '13',
      filename: 'scan_batch_45_item_13.jpg',
      status: 'failed',
    },
    {
      id: '14',
      filename: 'scan_batch_45_item_14.jpg',
      status: 'processing',
    },
    {
      id: '11',
      filename: 'scan_batch_45_item_11.jpg',
      status: 'success',
    },
    {
      id: '10',
      filename: 'scan_batch_45_item_10.jpg',
      status: 'success',
    },
  ]);

  const [currentScan] = useState(scans[0]);
  const [autoPerspective, setAutoPerspective] = useState(true);
  const [stopOnError, setStopOnError] = useState(true);

  return (
    <div className="flex h-screen flex-col bg-background-light dark:bg-background-dark">
      {/* Header */}
      <header className="flex-none flex items-center justify-between whitespace-nowrap border-b border-solid border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark px-6 py-3 z-20">
        <div className="flex items-center gap-4 text-slate-900 dark:text-white">
          <div className="size-8 flex items-center justify-center text-primary bg-primary/10 rounded-lg">
            <Icon name="psychology" />
          </div>
          <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight">
            Sistem Klinis MMPI-2
          </h2>
        </div>
      </header>

      {/* Breadcrumbs */}
      <div className="flex-none bg-white dark:bg-background-dark border-b border-slate-200 dark:border-slate-800 px-6 py-2 flex items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <a className="text-slate-500 hover:text-primary text-sm font-medium leading-normal" href="/dashboard">
            Beranda
          </a>
          <Icon name="chevron_right" className="text-slate-400 text-sm" />
          <a className="text-slate-500 hover:text-primary text-sm font-medium leading-normal" href="/assessments">
            Evaluasi MMPI-2
          </a>
          <Icon name="chevron_right" className="text-slate-400 text-sm" />
          <span className="text-slate-900 dark:text-white text-sm font-medium leading-normal bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
            Prosesor OMR Batch
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="flex h-2 w-2 rounded-full bg-green-500"></span>
          Sistem Online
        </div>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden">
        {/* Canvas Area */}
        <section className="flex-1 relative bg-slate-800 flex flex-col overflow-hidden">
          {/* Canvas Toolbar */}
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm shadow-lg rounded-full px-4 py-2 border border-white/20">
            <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
              <Icon name="add" />
            </button>
            <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
              <Icon name="remove" />
            </button>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 my-auto mx-1"></div>
            <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
              <Icon name="rotate_right" />
            </button>
            <button className="p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
              <Icon name="crop" />
            </button>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 my-auto mx-1"></div>
            <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-white bg-primary hover:bg-primary/90 rounded-full transition-colors">
              <Icon name="visibility" className="text-base" />
              <span>Diproses</span>
            </button>
          </div>

          {/* Image Viewport */}
          <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
            <div className="relative w-auto h-[90%] aspect-[8.5/11] bg-white shadow-2xl transition-transform duration-300 ease-out border border-slate-600">
              {/* Simulated Scanned Image */}
              <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
                <div className="text-center text-slate-400">
                  <Icon name="description" className="text-6xl mb-4" />
                  <p>Lembar OMR yang Dipindai</p>
                  <p className="text-sm mt-2">{currentScan.filename}</p>
                </div>
              </div>

              {/* Anchor Points */}
              <div className="absolute top-8 left-8 w-8 h-8 border-t-4 border-l-4 border-primary/80"></div>
              <div className="absolute top-8 right-8 w-8 h-8 border-t-4 border-r-4 border-primary/80"></div>
              <div className="absolute bottom-8 left-8 w-8 h-8 border-b-4 border-l-4 border-primary/80"></div>
              <div className="absolute bottom-8 right-8 w-8 h-8 border-b-4 border-r-4 border-primary/80"></div>

              {/* Detected Bubbles */}
              <div className="absolute top-[20%] left-[15%] w-3 h-3 rounded-full bg-green-500/50 ring-1 ring-green-600"></div>
              <div className="absolute top-[22%] left-[15%] w-3 h-3 rounded-full bg-green-500/50 ring-1 ring-green-600"></div>
              <div className="absolute top-[24%] left-[15%] w-3 h-3 rounded-full bg-green-500/50 ring-1 ring-green-600"></div>
              <div className="absolute top-[26%] left-[15%] w-3 h-3 rounded-full bg-red-500/50 ring-1 ring-red-600 animate-pulse"></div>
              <div className="absolute top-[26%] left-[18%] bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded shadow-lg whitespace-nowrap z-20">
                Terdeteksi tanda ganda
              </div>
            </div>
          </div>

          {/* Bottom Status Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur text-slate-300 px-6 py-2 flex justify-between items-center text-xs border-t border-white/10">
            <div className="flex gap-4">
              <span>File: <strong className="text-white">{currentScan.filename}</strong></span>
              <span>Dimensi: <strong className="text-white">2480 x 3508 px</strong></span>
              <span>DPI: <strong className="text-white">300</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
              <span>Kepercayaan: {currentScan.confidence}% (Perlu Ditinjau)</span>
            </div>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="w-[400px] bg-white dark:bg-background-dark border-l border-slate-200 dark:border-slate-800 flex flex-col z-10 shadow-xl">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-slate-900 dark:text-white text-lg font-bold">Antrian Batch #2023-10-A</h2>
                <p className="text-slate-500 text-sm mt-1">Diunggah hari ini pukul 09:42</p>
              </div>
              <button className="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
                <Icon name="more_vert" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Progres</span>
                <span>45 / 52 Dipindai</span>
              </div>
              <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[86%] rounded-full"></div>
              </div>
            </div>
          </div>

          {/* Queue List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {scans.map((scan) => (
              <div
                key={scan.id}
                className={`rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${
                  scan.status === 'review'
                    ? 'bg-primary/5 dark:bg-primary/10 border border-primary/30'
                    : scan.status === 'failed'
                    ? 'bg-white dark:bg-slate-800 border border-red-200 dark:border-red-900/50'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-16 rounded flex items-center justify-center flex-shrink-0 ${
                    scan.status === 'failed' ? 'bg-red-50 dark:bg-red-900/20 text-red-500' :
                    scan.status === 'processing' ? 'bg-slate-100 dark:bg-slate-700' :
                    'bg-slate-200 dark:bg-slate-700'
                  }`}>
                    {scan.status === 'failed' ? (
                      <Icon name="broken_image" />
                    ) : scan.status === 'processing' ? (
                      <Icon name="progress_activity" className="animate-spin text-primary" />
                    ) : (
                      <Icon name="description" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {scan.filename}
                      </h4>
                      {scan.status === 'review' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                          TINJAU
                        </span>
                      )}
                      {scan.status === 'success' && (
                        <Icon name="check" className="text-green-600" />
                      )}
                      {scan.status === 'failed' && (
                        <Icon name="error" className="text-red-500" />
                      )}
                    </div>
                    {scan.status === 'review' && (
                      <>
                        <p className="text-xs text-slate-500 mt-1">{scan.anomalies} anomali terdeteksi</p>
                        <p className="text-xs text-slate-400 mt-0.5">Kepercayaan: {scan.confidence}%</p>
                      </>
                    )}
                    {scan.status === 'failed' && (
                      <p className="text-xs text-red-500 mt-1">Gagal: Kemiringan berlebihan &gt; 15°</p>
                    )}
                    {scan.status === 'processing' && (
                      <p className="text-xs text-primary font-medium mt-1">Memproses...</p>
                    )}
                  </div>
                </div>
                {scan.status === 'failed' && (
                  <div className="mt-2 flex justify-end">
                    <button className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 hover:text-primary transition-colors border border-slate-200 dark:border-slate-600 px-2 py-1 rounded">
                      <Icon name="restart_alt" className="text-sm" />
                      Coba Lagi
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Sidebar Footer */}
          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-background-dark shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
            <div className="space-y-3 mb-6">
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2">
                  <Icon name="panorama" className="text-slate-400" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Perspektif Otomatis</span>
                </div>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPerspective}
                    onChange={(e) => setAutoPerspective(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </div>
              </label>
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2">
                  <Icon name="front_hand" className="text-slate-400" />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Berhenti Saat Error</span>
                </div>
                <div className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stopOnError}
                    onChange={(e) => setStopOnError(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </div>
              </label>
            </div>
            <div className="flex flex-col gap-3">
              <button className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 rounded-lg shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
                <Icon name="save_alt" />
                Konfirmasi Impor Batch
              </button>
              <div className="flex gap-3">
                <button className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 text-sm">
                  <Icon name="upload" />
                  Tambah Scan
                </button>
                <button className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-red-600 font-medium py-2 px-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center justify-center gap-2 text-sm">
                  <Icon name="cancel" />
                  Buang
                </button>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
