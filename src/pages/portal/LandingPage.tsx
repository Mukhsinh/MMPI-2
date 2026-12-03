import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateTokenAndGetRedirect } from '../../services/portal.service';
import { useAuth } from '../../hooks/useAuth';

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [token, setToken] = useState('');
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'guide' | 'faq'>('home');
  const [showFAQSheet, setShowFAQSheet] = useState(false);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/25">
            <span className="material-symbols-outlined text-3xl animate-pulse">psychology</span>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Menyiapkan portal tes...</p>
        </div>
      </div>
    );
  }

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTokenError(null);

    if (!token.trim()) {
      setTokenError('Silakan masukkan token tes Anda terlebih dahulu.');
      return;
    }

    setValidating(true);

    try {
      const result = await validateTokenAndGetRedirect(token.trim());
      if (result.valid && result.redirectTo) {
        navigate(result.redirectTo);
      } else {
        setTokenError(result.error || 'Token tidak valid atau tidak ditemukan.');
      }
    } catch (error) {
      console.error('Error validating token:', error);
      setTokenError('Terjadi kesalahan jaringan saat memvalidasi token.');
    } finally {
      setValidating(false);
    }
  };

  const faqs = [
    {
      question: 'Apa itu tes MMPI-2 Online?',
      answer:
        'MMPI-2 (Minnesota Multiphasic Personality Inventory-2) adalah instrumen psikodiagnostik standar klinis berisi 567 pernyataan dengan pilihan jawaban Ya/Benar atau Tidak/Salah untuk membantu tenaga profesional menilai profil kepribadian dan kesehatan mental.',
    },
    {
      question: 'Berapa lama waktu pengerjaan tes?',
      answer:
        'Rata-rata peserta menyelesaikan tes dalam 60–90 menit. Tidak ada batas waktu ketat, sehingga Anda dapat menjawab dengan tenang dan jujur sesuai kondisi diri.',
    },
    {
      question: 'Apakah saya bisa berhenti sejenak dan melanjutkan nanti?',
      answer:
        'Ya. Setiap jawaban tersimpan otomatis (auto-save). Anda dapat menutup halaman dan melanjutkan kapan saja menggunakan token yang sama.',
    },
    {
      question: 'Bagaimana cara menjawab pernyataan dengan tepat?',
      answer:
        'Pilih "Benar/Ya" jika pernyataan sebagian besar sesuai dengan diri Anda, atau "Tidak" jika sebagian besar tidak sesuai. Tidak ada jawaban benar atau salah — kejujuran sangat penting untuk validitas profil.',
    },
    {
      question: 'Apakah kerahasiaan data saya terjamin?',
      answer:
        'Seluruh jawaban dan hasil evaluasi dilindungi enkripsi dan hanya dapat diakses oleh psikolog/psikiater serta administrator berwenang.',
    },
    {
      question: 'Bagaimana jika saya lupa atau belum memiliki token?',
      answer:
        'Hubungi operator atau administrator penyelenggara asesmen Anda untuk mendapatkan ulang token akses pribadi.',
    },
  ];

  const steps = [
    {
      icon: 'vpn_key',
      color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
      title: 'Masukkan Token',
      desc: 'Gunakan kode token unik yang diberikan penyelenggara.',
    },
    {
      icon: 'fact_check',
      color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
      title: 'Jawab 567 Pernyataan',
      desc: 'Baca dengan tenang dan pilih sesuai kondisi diri Anda.',
    },
    {
      icon: 'cloud_done',
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      title: 'Tersimpan Otomatis',
      desc: 'Progres aman setiap saat dan dapat dilanjutkan kembali.',
    },
    {
      icon: 'verified_user',
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      title: 'Evaluasi Profesional',
      desc: 'Hasil diproses dan ditinjau oleh psikolog/psikiater klinis.',
    },
  ];

  const quickFeatures = [
    {
      icon: 'lock',
      label: 'Terenkripsi',
      sub: 'Privasi terjaga',
      bg: 'bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
    },
    {
      icon: 'sync',
      label: 'Auto-Save',
      sub: 'Anti hilang',
      bg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    },
    {
      icon: 'smartphone',
      label: 'Mobile Ready',
      sub: 'Nyaman di HP',
      bg: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    },
    {
      icon: 'medical_services',
      label: 'Standar Klinis',
      sub: '567 butir resmi',
      bg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7f8] dark:bg-slate-950 pb-24 lg:pb-12">
      {/* Android-Style Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/25">
              <span className="material-symbols-outlined text-[22px]">psychology</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  MMPI-2 Online
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Aktif
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Portal Asesmen Psikodiagnostik
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-700 transition-all dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-teal-600"
          >
            <span className="material-symbols-outlined text-[17px]">admin_panel_settings</span>
            <span>Login Staff</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 sm:pt-8 space-y-6">
        {/* Android Material You Hero Banner */}
        <section
          className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-900 p-6 sm:p-8 text-white shadow-xl shadow-teal-950/15 ${
            activeTab !== 'home' ? 'hidden lg:block' : ''
          }`}
        >
          {/* Decorative soft glow */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl" />

          <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-3.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 backdrop-blur-md ring-1 ring-white/15">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                <span>Asesmen Resmi · 567 Pernyataan</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight leading-tight">
                Tes Psikometri MMPI-2 Lebih Nyaman &amp; Aman
              </h2>
              <p className="text-sm text-teal-100/85 leading-relaxed max-w-md">
                Kerjakan asesmen kepribadian secara online dari smartphone maupun komputer Anda dengan penyimpanan otomatis dan standar klinis profesional.
              </p>

              <div className="hidden sm:flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
                  <span className="material-symbols-outlined text-[16px] text-teal-300">schedule</span>
                  60–90 Menit
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90">
                  <span className="material-symbols-outlined text-[16px] text-emerald-300">cloud_done</span>
                  Auto-Save Real-time
                </span>
              </div>
            </div>

            {/* Embedded Material You Token Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-white p-5 sm:p-6 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-white ring-1 ring-slate-200/80 dark:ring-slate-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                    <span className="material-symbols-outlined text-[24px]">key</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Masuk dengan Token Tes
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Masukkan token unik Anda untuk memulai atau melanjutkan
                    </p>
                  </div>
                </div>

                <form onSubmit={handleTokenSubmit} className="space-y-3.5">
                  <div>
                    <div className="relative">
                      <span className="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-slate-400">
                        confirmation_number
                      </span>
                      <input
                        type="text"
                        id="token"
                        value={token}
                        onChange={(e) => {
                          setToken(e.target.value);
                          if (tokenError) setTokenError(null);
                        }}
                        placeholder="Contoh: MMPI-XXXX-1234"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/80 pl-11 pr-4 py-3.5 text-base font-mono font-semibold tracking-wide text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-teal-400 transition-all"
                        autoComplete="off"
                        required
                      />
                    </div>

                    {tokenError && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                        <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">error</span>
                        <span>{tokenError}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={validating}
                    className="w-full rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 hover:from-teal-700 hover:to-emerald-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {validating ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        <span>Memvalidasi Token...</span>
                      </>
                    ) : (
                      <>
                        <span>Akses Portal Tes</span>
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
                  <span className="material-symbols-outlined text-[16px] text-teal-600 dark:text-teal-400">
                    support_agent
                  </span>
                  <span>Belum punya token? Hubungi operator atau penyelenggara tes Anda.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Android Quick-Feature Squircle Grid */}
        <section className={activeTab !== 'home' ? 'hidden lg:block' : ''}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickFeatures.map((feat) => (
              <div
                key={feat.label}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${feat.bg}`}>
                  <span className="material-symbols-outlined text-[22px]">{feat.icon}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {feat.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {feat.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Guide & Info Grid */}
        <div
          className={`grid gap-5 lg:grid-cols-12 ${
            activeTab === 'faq' ? 'hidden lg:grid' : ''
          }`}
        >
          {/* Alur Pengerjaan */}
          <section className="lg:col-span-7 rounded-3xl border border-slate-200/70 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <span className="material-symbols-outlined text-[22px]">route</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Alur Pengerjaan Tes
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    4 langkah mudah menyelesaikan asesmen MMPI-2
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="flex items-start gap-3 rounded-2xl bg-slate-50/80 p-3.5 ring-1 ring-inset ring-slate-200/60 dark:bg-slate-800/50 dark:ring-slate-700/50"
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${step.color}`}>
                    <span className="material-symbols-outlined text-[20px]">{step.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Langkah {index + 1}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Tentang MMPI-2 + Quick FAQ Card */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <section className="rounded-3xl border border-slate-200/70 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <span className="material-symbols-outlined text-[22px]">clinical_notes</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Tentang MMPI-2
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                MMPI-2 adalah salah satu instrumen psikodiagnostik kepribadian yang paling luas digunakan secara klinis di dunia. Hasil pemeriksaan dievaluasi secara objektif oleh psikolog atau psikiater berwenang.
              </p>
            </section>

            <button
              type="button"
              onClick={() => setShowFAQSheet(true)}
              className="group w-full rounded-3xl bg-gradient-to-r from-slate-900 to-teal-900 p-5 text-left text-white shadow-lg hover:from-slate-800 hover:to-teal-800 active:scale-[0.99] transition-all"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                    <span className="material-symbols-outlined text-[22px] text-teal-300">quiz</span>
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold">Pertanyaan Umum (FAQ)</h3>
                    <p className="text-xs text-teal-100/80">
                      Panduan singkat &amp; jawaban kendala tes
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-teal-300 transition-transform group-hover:translate-x-1">
                  chevron_right
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Inline FAQ Section on Mobile when FAQ tab active */}
        {activeTab === 'faq' && (
          <section className="lg:hidden rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                <span className="material-symbols-outlined text-[20px]">help</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Pertanyaan Umum (FAQ)
              </h3>
            </div>
            {faqs.map((faq, index) => (
              <details
                key={index}
                className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <summary className="flex cursor-pointer items-center justify-between p-4 text-sm font-semibold text-slate-900 dark:text-white">
                  <span>{faq.question}</span>
                  <span className="material-symbols-outlined text-slate-400 transition-transform group-open:rotate-180">
                    expand_more
                  </span>
                </summary>
                <div className="border-t border-slate-200/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  {faq.answer}
                </div>
              </details>
            ))}
          </section>
        )}

        {/* Footer */}
        <footer className="pt-4 pb-6 text-center text-xs text-slate-400 dark:text-slate-500">
          <p className="font-medium text-slate-500 dark:text-slate-400">
            MMPI-2 Clinical Assessment System · Standar Keamanan &amp; Privasi Klinis
          </p>
        </footer>
      </main>

      {/* Android Material You Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-lg lg:hidden dark:border-slate-800 dark:bg-slate-900/95 safe-bottom">
        <div className="mx-auto grid max-w-md grid-cols-3 px-2 py-2">
          {[
            { id: 'home' as const, label: 'Beranda', icon: 'home' },
            { id: 'guide' as const, label: 'Panduan', icon: 'menu_book' },
            { id: 'faq' as const, label: 'FAQ', icon: 'help' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center justify-center gap-1 py-1"
              >
                <span
                  className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors ${
                    active
                      ? 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <span className={`material-symbols-outlined text-[20px] ${active ? 'icon-fill' : ''}`}>
                    {tab.icon}
                  </span>
                </span>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? 'text-teal-700 dark:text-teal-300' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Android Bottom-Sheet Style FAQ Modal */}
      {showFAQSheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl dark:bg-slate-900 max-h-[85vh] flex flex-col overflow-hidden">
            {/* Android Sheet Handle */}
            <div className="flex justify-center pt-3 sm:hidden">
              <div className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <span className="material-symbols-outlined text-[20px]">quiz</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Pertanyaan Umum (FAQ)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFAQSheet(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-5 space-y-3 overflow-y-auto custom-scrollbar">
              {faqs.map((faq, index) => (
                <details
                  key={index}
                  className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <summary className="flex cursor-pointer items-center justify-between p-4 text-sm font-semibold text-slate-900 dark:text-white">
                    <span>{faq.question}</span>
                    <span className="material-symbols-outlined text-slate-400 transition-transform group-open:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <div className="border-t border-slate-200/70 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-600 dark:border-slate-700 dark:text-slate-300">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>

            <div className="border-t border-slate-100 p-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowFAQSheet(false)}
                className="w-full rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 dark:bg-teal-600 dark:hover:bg-teal-700 transition-colors"
              >
                Mengerti &amp; Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
