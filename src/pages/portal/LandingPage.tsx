import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateTokenAndGetRedirect } from '../../services/portal.service';
import { useAuth } from '../../hooks/useAuth';

export function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [token, setToken] = useState('');
  const [showFAQ, setShowFAQ] = useState(false);
  const [validating, setValidating] = useState(false);

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Memuat...</p>
        </div>
      </div>
    );
  }

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token.trim()) {
      alert('Silakan masukkan token tes Anda');
      return;
    }

    setValidating(true);

    try {
      const result = await validateTokenAndGetRedirect(token);
      
      if (result.valid && result.redirectTo) {
        navigate(result.redirectTo);
      } else {
        alert(result.error || 'Token tidak valid');
      }
    } catch (error) {
      console.error('Error validating token:', error);
      alert('Terjadi kesalahan saat memvalidasi token');
    } finally {
      setValidating(false);
    }
  };

  const faqs = [
    {
      question: 'Apa itu MMPI-2?',
      answer: 'MMPI-2 (Minnesota Multiphasic Personality Inventory-2) adalah tes psikodiagnostik yang digunakan untuk menilai kepribadian dan psikopatologi. Tes ini terdiri dari 567 pertanyaan yang harus dijawab dengan "Benar" atau "Salah".'
    },
    {
      question: 'Berapa lama waktu yang dibutuhkan untuk menyelesaikan tes?',
      answer: 'Rata-rata waktu pengerjaan adalah 60-90 menit. Namun, tidak ada batasan waktu yang ketat. Anda dapat mengerjakan tes dengan kecepatan Anda sendiri dan bahkan melanjutkannya di lain waktu.'
    },
    {
      question: 'Apakah saya bisa menghentikan tes dan melanjutkannya nanti?',
      answer: 'Ya, jawaban Anda akan tersimpan otomatis. Anda dapat menutup browser dan melanjutkan tes kapan saja dengan menggunakan token yang sama.'
    },
    {
      question: 'Bagaimana cara menjawab pertanyaan?',
      answer: 'Jawab setiap pertanyaan dengan jujur berdasarkan perasaan dan pengalaman Anda. Pilih "Benar/Ya" jika pernyataan tersebut sebagian besar benar untuk Anda, atau "Salah/Tidak" jika sebagian besar salah. Tidak ada jawaban yang benar atau salah.'
    },
    {
      question: 'Apa yang terjadi setelah saya menyelesaikan tes?',
      answer: 'Setelah Anda menyelesaikan semua 567 pertanyaan, hasil tes akan diproses secara otomatis dan direview oleh psikiater profesional. Anda akan dihubungi ketika hasil sudah tersedia.'
    },
    {
      question: 'Apakah data saya aman?',
      answer: 'Ya, semua data Anda dilindungi dengan enkripsi dan hanya dapat diakses oleh profesional yang berwenang. Kami mematuhi standar keamanan dan privasi data yang ketat.'
    },
    {
      question: 'Bagaimana jika saya lupa token saya?',
      answer: 'Silakan hubungi administrator atau operator yang memberikan token kepada Anda. Mereka dapat membantu Anda mengakses kembali tes Anda.'
    },
    {
      question: 'Apakah saya perlu persiapan khusus?',
      answer: 'Tidak ada persiapan khusus yang diperlukan. Pastikan Anda berada di tempat yang tenang, memiliki koneksi internet yang stabil, dan cukup waktu untuk menyelesaikan tes tanpa terganggu.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg">
                <span className="material-symbols-outlined text-xl">psychology</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">MMPI-2 Assessment</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tes Psikodiagnostik Profesional</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <span className="material-symbols-outlined text-lg">login</span>
              <span className="hidden sm:inline">Login Staff</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="mb-16 text-center">
          <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-2xl">
            <span className="material-symbols-outlined text-4xl">psychology</span>
          </div>
          <h2 className="mb-4 text-4xl font-bold text-slate-900 dark:text-white sm:text-5xl">
            Selamat Datang di Sistem MMPI-2
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Sistem tes psikodiagnostik profesional untuk penilaian kepribadian dan kesehatan mental yang komprehensif
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Token Input Section */}
          <div className="rounded-2xl bg-white p-8 shadow-xl dark:bg-slate-900">
            <div className="mb-6">
              <h3 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Mulai Tes Anda</h3>
              <p className="text-slate-600 dark:text-slate-400">
                Masukkan token tes yang telah diberikan kepada Anda untuk memulai atau melanjutkan tes MMPI-2
              </p>
            </div>

            <form onSubmit={handleTokenSubmit} className="space-y-4">
              <div>
                <label htmlFor="token" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                  Token Tes
                </label>
                <input
                  type="text"
                  id="token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Masukkan token tes Anda"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-lg font-mono dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Token terdiri dari kombinasi huruf dan angka yang unik
                </p>
              </div>

              <button
                type="submit"
                disabled={validating}
                className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {validating ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                    Memvalidasi...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">arrow_forward</span>
                    Akses Portal Tes
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
                <div className="text-sm">
                  <p className="font-medium text-blue-900 dark:text-blue-100">Belum memiliki token?</p>
                  <p className="mt-1 text-blue-700 dark:text-blue-300">
                    Hubungi administrator atau operator yang mengelola tes untuk mendapatkan token akses Anda.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Information Section */}
          <div className="space-y-6">
            {/* About MMPI-2 */}
            <div className="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">description</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Tentang MMPI-2</h3>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                MMPI-2 adalah salah satu tes kepribadian yang paling banyak digunakan dan diteliti di dunia. 
                Tes ini membantu profesional kesehatan mental dalam menilai berbagai aspek kepribadian dan 
                mengidentifikasi potensi masalah psikologis.
              </p>
            </div>

            {/* Testing Process */}
            <div className="rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                  <span className="material-symbols-outlined text-purple-600 dark:text-purple-400">checklist</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Proses Pengerjaan</h3>
              </div>
              <ol className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    1
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Masukkan token tes yang diberikan kepada Anda
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    2
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Baca setiap pertanyaan dengan seksama
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    3
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Jawab dengan jujur - tidak ada jawaban benar atau salah
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    4
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Selesaikan semua 567 pertanyaan
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    5
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Hasil akan diproses dan direview oleh profesional
                  </span>
                </li>
              </ol>
            </div>

            {/* FAQ Button */}
            <button
              onClick={() => setShowFAQ(true)}
              className="w-full rounded-2xl bg-gradient-to-r from-green-600 to-teal-600 p-6 text-left shadow-xl hover:from-green-700 hover:to-teal-700 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                    <span className="material-symbols-outlined text-white">help</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Pertanyaan Umum (FAQ)</h3>
                    <p className="text-sm text-white/80">Temukan jawaban untuk pertanyaan Anda</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-white">arrow_forward</span>
              </div>
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 text-center shadow-lg dark:bg-slate-900">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">verified_user</span>
            </div>
            <h4 className="mb-2 font-semibold text-slate-900 dark:text-white">Aman & Terpercaya</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Data Anda dilindungi dengan enkripsi tingkat enterprise
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 text-center shadow-lg dark:bg-slate-900">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <span className="material-symbols-outlined text-purple-600 dark:text-purple-400">cloud_done</span>
            </div>
            <h4 className="mb-2 font-semibold text-slate-900 dark:text-white">Auto-Save</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Jawaban tersimpan otomatis, lanjutkan kapan saja
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 text-center shadow-lg dark:bg-slate-900">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
              <span className="material-symbols-outlined text-green-600 dark:text-green-400">devices</span>
            </div>
            <h4 className="mb-2 font-semibold text-slate-900 dark:text-white">Multi-Device</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Akses dari desktop, tablet, atau smartphone
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 text-center shadow-lg dark:bg-slate-900">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
              <span className="material-symbols-outlined text-orange-600 dark:text-orange-400">support_agent</span>
            </div>
            <h4 className="mb-2 font-semibold text-slate-900 dark:text-white">Support 24/7</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Tim support siap membantu Anda kapan saja
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80 mt-16">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-slate-600 dark:text-slate-400">
            <p>MMPI-2 Assessment System@2025.Mukhsin Hadi. Hak Cipta DIlindungi oleh Undang-Undang.</p>
            <p className="mt-2">
              Sistem ini menggunakan standar keamanan dan privasi data yang ketat sesuai dengan regulasi yang berlaku.
            </p>
          </div>
        </div>
      </footer>

      {/* FAQ Modal */}
      {showFAQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-3xl rounded-lg bg-white shadow-xl dark:bg-slate-900">
            <div className="sticky top-0 border-b border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Pertanyaan Umum (FAQ)</h3>
                <button
                  onClick={() => setShowFAQ(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <span className="material-symbols-outlined text-2xl">close</span>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              {faqs.map((faq, index) => (
                <details key={index} className="group rounded-lg border border-slate-200 dark:border-slate-700">
                  <summary className="flex cursor-pointer items-center justify-between p-4 font-medium text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">
                    <span>{faq.question}</span>
                    <span className="material-symbols-outlined text-slate-400 transition-transform group-open:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <div className="border-t border-slate-200 p-4 text-slate-600 dark:border-slate-700 dark:text-slate-400">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>

            <div className="border-t border-slate-200 p-6 dark:border-slate-800">
              <button
                onClick={() => setShowFAQ(false)}
                className="w-full rounded-lg bg-primary px-4 py-2 font-medium text-white hover:bg-primary/90"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
