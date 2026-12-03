import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { submitContactRequest } from '../../services/portal.service';
import { useParticipantSchedule } from '../../hooks/useInterview';

interface Participant {
  id: string;
  name: string;
  email: string | null;
  test_token: string;
  test_status: 'pending' | 'in_progress' | 'completed' | null;
  test_started_at: string | null;
  test_completed_at: string | null;
  test_mode: 'online' | 'ljk' | null;
}

interface TestSession {
  id: string;
  answers: any;
  status: string | null;
  completed_at: string | null;
}

interface ContactRequest {
  name: string;
  email: string;
  message: string;
}

export function ParticipantPortal() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [participant, setParticipant] = useState<Participant | null>(null);
  const [session, setSession] = useState<TestSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState<ContactRequest>({
    name: '',
    email: '',
    message: ''
  });
  const [submittingContact, setSubmittingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  // Interview schedule hook
  const { 
    session: interviewSession, 
    loading: interviewLoading, 
    canJoin 
  } = useParticipantSchedule(participant?.id || '');

  useEffect(() => {
    if (!token) {
      setError('Token tidak ditemukan');
      setLoading(false);
      return;
    }

    loadParticipantData();
  }, [token]);

  const loadParticipantData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: participantData, error: participantError } = await supabase
        .from('participants')
        .select('*')
        .eq('test_token', token || '')
        .maybeSingle();

      if (participantError || !participantData) {
        setError('Token tidak valid atau tidak ditemukan');
        setLoading(false);
        return;
      }

      setParticipant(participantData as Participant);

      setContactForm(prev => ({
        ...prev,
        name: participantData.name,
        email: participantData.email || ''
      }));

      const { data: sessionData } = await supabase
        .from('test_sessions')
        .select('*')
        .eq('participant_id', participantData.id)
        .maybeSingle();

      if (sessionData) {
        setSession(sessionData);
      }

      setLoading(false);
    } catch (err) {
      console.error('Error loading participant data:', err);
      setError('Terjadi kesalahan saat memuat data');
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      alert('Semua field harus diisi');
      return;
    }

    setSubmittingContact(true);

    try {
      const result = await submitContactRequest({
        ...contactForm,
        token: token || undefined
      });
      
      if (result.success) {
        setContactSuccess(true);
        setContactForm(prev => ({ ...prev, message: '' }));
        
        setTimeout(() => {
          setShowContactForm(false);
          setContactSuccess(false);
        }, 2000);
      } else {
        alert(result.error || 'Gagal mengirim pesan. Silakan coba lagi.');
      }
    } catch (err) {
      console.error('Error submitting contact form:', err);
      alert('Gagal mengirim pesan. Silakan coba lagi.');
    } finally {
      setSubmittingContact(false);
    }
  };

  const getCompletionPercentage = (): number => {
    if (!session || !session.answers) return 0;
    try {
      const answers = Array.isArray(session.answers) ? session.answers : [];
      return Math.round((answers.length / 567) * 100);
    } catch (error) {
      console.error('Error calculating completion percentage:', error);
      return 0;
    }
  };

  const getNextSteps = (): string[] => {
    if (!participant) return [];

    const status = participant.test_status || 'pending';

    switch (status) {
      case 'pending':
        return [
          'Klik tombol "Mulai Tes" untuk memulai pengerjaan tes MMPI-2',
          'Pastikan Anda memiliki waktu minimal 60-90 menit untuk menyelesaikan tes',
          'Siapkan koneksi internet yang stabil',
          'Cari tempat yang tenang dan bebas gangguan'
        ];
      case 'in_progress':
        return [
          'Lanjutkan pengerjaan tes yang sudah dimulai',
          'Jawaban Anda akan tersimpan otomatis',
          'Anda dapat melanjutkan tes kapan saja dengan token yang sama',
          'Pastikan menjawab semua 567 pertanyaan sebelum menyelesaikan tes'
        ];
      case 'completed':
        return [
          'Tes Anda sudah selesai dan sedang diproses',
          'Hasil tes akan direview oleh psikiater',
          'Anda akan dihubungi jika hasil sudah tersedia',
          'Jika ada pertanyaan, silakan hubungi support'
        ];
      default:
        return [];
    }
  };

  const handleStartTest = () => {
    navigate(`/test?token=${token}`);
  };

  const handleContinueTest = () => {
    navigate(`/test?token=${token}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-slate-600 dark:text-slate-400">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (error || !participant) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-light dark:bg-background-dark p-4">
        <div className="max-w-md rounded-lg bg-white p-8 shadow-lg dark:bg-slate-900">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mx-auto">
            <span className="material-symbols-outlined text-2xl text-red-600 dark:text-red-400">error</span>
          </div>
          <h2 className="mb-2 text-center text-xl font-bold text-slate-900 dark:text-white">Akses Ditolak</h2>
          <p className="text-center text-slate-600 dark:text-slate-400">{error || 'Terjadi kesalahan'}</p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 w-full rounded-lg bg-primary px-4 py-2 text-white hover:bg-primary/90"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const completionPercentage = getCompletionPercentage();
  const nextSteps = getNextSteps();

  return (
    <div className="min-h-screen bg-[#f4f7f8] dark:bg-slate-950 pb-12">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/25">
              <span className="material-symbols-outlined text-[22px]">psychology</span>
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">Portal Peserta</h1>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">MMPI-2 Online Assessment</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <span className="material-symbols-outlined text-[17px]">home</span>
            <span>Beranda</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-900 p-6 text-white shadow-lg">
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-teal-400/20 blur-2xl" />
              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-teal-200 backdrop-blur-sm">
                  <span className="material-symbols-outlined text-3xl">person</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">Peserta Terdaftar</span>
                  <h2 className="text-xl font-extrabold tracking-tight">
                    Halo, {participant.name}!
                  </h2>
                  <p className="mt-0.5 text-xs text-teal-100/80">
                    Token: <span className="font-mono font-bold text-white">{participant.test_token}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Status Tes</h3>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                  (participant.test_status || 'pending') === 'completed'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : (participant.test_status || 'pending') === 'in_progress'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                  {(participant.test_status || 'pending') === 'completed' ? 'Selesai' : 
                   (participant.test_status || 'pending') === 'in_progress' ? 'Sedang Berlangsung' : 'Belum Dimulai'}
                </span>
              </div>

              {(participant.test_status || 'pending') === 'in_progress' && (
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">Progress Pengerjaan</span>
                    <span className="text-slate-500 dark:text-slate-400">{completionPercentage}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div 
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${completionPercentage}%` }}
                    ></div>
                  </div>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {session?.answers ? (Array.isArray(session.answers) ? session.answers.length : 0) : 0} dari 567 pertanyaan terjawab
                  </p>
                </div>
              )}

              {(participant.test_status || 'pending') === 'pending' && (
                <button
                  onClick={handleStartTest}
                  className="w-full rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 hover:from-teal-700 hover:to-emerald-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">play_arrow</span>
                  Mulai Tes Online Sekarang
                </button>
              )}

              {(participant.test_status || 'pending') === 'in_progress' && (
                <button
                  onClick={handleContinueTest}
                  className="w-full rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 hover:from-teal-700 hover:to-emerald-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">resume</span>
                  Lanjutkan Tes ({completionPercentage}%)
                </button>
              )}

              {(participant.test_status || 'pending') === 'completed' && (
                <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-green-600 dark:text-green-400">check_circle</span>
                    <div>
                      <p className="font-medium text-green-900 dark:text-green-100">Tes Selesai</p>
                      <p className="mt-1 text-sm text-green-700 dark:text-green-300">
                        Anda telah menyelesaikan tes pada {new Date(participant.test_completed_at!).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {!interviewLoading && interviewSession && (
              <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Jadwal Wawancara Klinis</h3>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                    interviewSession.status === 'completed'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : interviewSession.status === 'ongoing'
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                      : interviewSession.status === 'cancelled'
                      ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  }`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                    {interviewSession.status === 'completed' ? 'Selesai' : 
                     interviewSession.status === 'ongoing' ? 'Sedang Berlangsung' :
                     interviewSession.status === 'cancelled' ? 'Dibatalkan' : 'Terjadwal'}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 p-4 dark:from-blue-900/20 dark:to-purple-900/20">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                        <span className="material-symbols-outlined text-xl">event</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Tanggal & Waktu</p>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">
                          {new Date(interviewSession.scheduled_date).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                        <p className="text-sm font-semibold text-primary">
                          Pukul {interviewSession.scheduled_time.substring(0, 5)} WIB
                        </p>
                      </div>
                    </div>
                  </div>

                  {interviewSession.status === 'scheduled' && (
                    <>
                      {canJoin ? (
                        <button
                          onClick={() => navigate(`/interview/participant?session=${interviewSession.id}`)}
                          className="w-full rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-3 font-medium text-white hover:from-green-700 hover:to-emerald-700 flex items-center justify-center gap-2 shadow-lg"
                        >
                          <span className="material-symbols-outlined">video_call</span>
                          Bergabung ke Ruang Wawancara
                        </button>
                      ) : (
                        <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                          <div className="flex items-start gap-3">
                            <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
                            <div>
                              <p className="font-medium text-blue-900 dark:text-blue-100">Belum Waktunya</p>
                              <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                                Anda dapat bergabung 5 menit sebelum jadwal dimulai
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {interviewSession.status === 'ongoing' && (
                    <button
                      onClick={() => navigate(`/interview/participant?session=${interviewSession.id}`)}
                      className="w-full rounded-lg bg-gradient-to-r from-orange-600 to-red-600 px-4 py-3 font-medium text-white hover:from-orange-700 hover:to-red-700 flex items-center justify-center gap-2 shadow-lg animate-pulse"
                    >
                      <span className="material-symbols-outlined">video_call</span>
                      Kembali ke Ruang Wawancara
                    </button>
                  )}

                  {interviewSession.status === 'completed' && (
                    <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                      <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-green-600 dark:text-green-400">check_circle</span>
                        <div>
                          <p className="font-medium text-green-900 dark:text-green-100">Wawancara Selesai</p>
                          <p className="mt-1 text-sm text-green-700 dark:text-green-300">
                            Terima kasih telah mengikuti sesi wawancara klinis
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {interviewSession.status === 'cancelled' && (
                    <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
                      <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-red-600 dark:text-red-400">cancel</span>
                        <div>
                          <p className="font-medium text-red-900 dark:text-red-100">Jadwal Dibatalkan</p>
                          <p className="mt-1 text-sm text-red-700 dark:text-red-300">
                            Silakan hubungi administrator untuk penjadwalan ulang
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-slate-900">
              <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Langkah Selanjutnya</h3>
              <ul className="space-y-3">
                {nextSteps.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                      {index + 1}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-slate-900">
              <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Informasi Peserta</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">Nama</dt>
                  <dd className="mt-1 text-sm text-slate-900 dark:text-white">{participant.name}</dd>
                </div>
                {participant.email && (
                  <div>
                    <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">Email</dt>
                    <dd className="mt-1 text-sm text-slate-900 dark:text-white">{participant.email}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">Token Tes</dt>
                  <dd className="mt-1 font-mono text-sm text-slate-900 dark:text-white">{participant.test_token}</dd>
                </div>
                {participant.test_started_at && (
                  <div>
                    <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">Dimulai</dt>
                    <dd className="mt-1 text-sm text-slate-900 dark:text-white">
                      {new Date(participant.test_started_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-slate-900">
              <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Butuh Bantuan?</h3>
              <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                Jika Anda memiliki pertanyaan atau mengalami masalah, silakan hubungi tim support kami.
              </p>
              <button
                onClick={() => setShowContactForm(true)}
                className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">support_agent</span>
                Hubungi Support
              </button>
            </div>

            <div className="rounded-lg bg-blue-50 p-6 dark:bg-blue-900/20">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-100">Catatan Penting</h4>
                  <ul className="mt-2 space-y-1 text-sm text-blue-700 dark:text-blue-300">
                    <li>• Simpan token tes Anda dengan aman</li>
                    <li>• Jawab semua pertanyaan dengan jujur</li>
                    <li>• Tidak ada jawaban benar atau salah</li>
                    <li>• Tes dapat diselesaikan dalam beberapa sesi</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showContactForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-md w-full rounded-lg bg-white p-6 shadow-xl dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Hubungi Support</h3>
              <button
                onClick={() => setShowContactForm(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {contactSuccess ? (
              <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-green-600 dark:text-green-400">check_circle</span>
                  <p className="font-medium text-green-900 dark:text-green-100">Pesan berhasil dikirim!</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Nama
                  </label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Pesan
                  </label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                    rows={4}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    placeholder="Jelaskan pertanyaan atau masalah Anda..."
                    required
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowContactForm(false)}
                    className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingContact}
                    className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-50"
                  >
                    {submittingContact ? 'Mengirim...' : 'Kirim Pesan'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
