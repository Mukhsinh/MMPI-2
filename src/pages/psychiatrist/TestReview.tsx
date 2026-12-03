import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Flag } from 'lucide-react';
import { useQueue } from '../../hooks/useQueue';
import { supabase } from '../../lib/supabase';
import QueueNotes from '../../components/queue/QueueNotes';
import { PsychogramChart } from '../../components/psychogram/PsychogramChart';
import { OtherValidityScalesPanel } from '../../components/reports/OtherValidityScalesPanel';
import { SupplementaryScalesPanel } from '../../components/reports/SupplementaryScalesPanel';
import { calculateExtendedMMPI2Scores, type ExtendedMMPI2Scores } from '../../services/scoring.service';
import type { TestAnswer } from '../../types/database.types';

export default function TestReview() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { completeReview, updateNotes, updatePriority } = useQueue();
  const [test, setTest] = useState<any>(null);
  const [scores, setScores] = useState<any>(null);
  const [extendedScores, setExtendedScores] = useState<ExtendedMMPI2Scores | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (testId) {
      loadTestData();
    }
  }, [testId]);

  const loadTestData = async () => {
    try {
      // Load test session with participant data
      const { data: testData, error: testError } = await supabase
        .from('test_sessions')
        .select(`
          *,
          participant:participants (
            name,
            email,
            gender,
            age,
            batch:batches (name)
          ),
          patient:patients (
            name,
            date_of_birth,
            gender
          )
        `)
        .eq('id', testId)
        .single();

      if (testError) throw testError;
      setTest(testData);

      const answers: TestAnswer[] = Array.isArray(testData.answers)
        ? (testData.answers as unknown as TestAnswer[])
        : [];
      if (answers.length > 0) {
        setExtendedScores(calculateExtendedMMPI2Scores(answers));
      }

      // Load scores
      const { data: tScores, error: scoresError } = await supabase
        .from('t_scores')
        .select('scale_name, t_score, raw_score')
        .eq('test_session_id', testId);

      if (scoresError) throw scoresError;

      // Organize scores by type
      const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
      const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'];

      const organized = {
        clinical: {} as any,
        validity: {} as any,
      };

      tScores?.forEach((score) => {
        if (clinicalScales.includes(score.scale_name)) {
          organized.clinical[score.scale_name] = score;
        } else if (validityScales.includes(score.scale_name)) {
          organized.validity[score.scale_name] = score;
        }
      });

      setScores(organized);
    } catch (err) {
      console.error('Error loading test data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReview = async () => {
    if (!testId) return;

    setCompleting(true);
    try {
      await completeReview(testId);
      navigate('/psychiatrist/dashboard');
    } catch (err) {
      console.error('Error completing review:', err);
    } finally {
      setCompleting(false);
    }
  };

  const handleUpdateNotes = async (notes: string) => {
    if (!testId) return;
    try {
      await updateNotes(testId, notes);
      setTest({ ...test, queue_notes: notes });
    } catch (err) {
      console.error('Error updating notes:', err);
    }
  };

  const handleUpdatePriority = async (priority: number) => {
    if (!testId) return;
    try {
      await updatePriority(testId, priority);
      setTest({ ...test, priority });
    } catch (err) {
      console.error('Error updating priority:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Tes tidak ditemukan</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/psychiatrist/dashboard')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Kembali ke Antrian
        </button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Review Tes: {test.participant?.name}
            </h1>
            <p className="text-gray-600 mt-1">
              Batch: {test.participant?.batch?.name} | Selesai:{' '}
              {test.completed_at
                ? new Date(test.completed_at).toLocaleDateString('id-ID')
                : '-'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-gray-500" />
              <select
                value={test.priority}
                onChange={(e) => handleUpdatePriority(parseInt(e.target.value))}
                className="border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="0">Normal</option>
                <option value="1">Sedang</option>
                <option value="2">Tinggi</option>
                <option value="3">Urgent</option>
              </select>
            </div>

            <button
              onClick={handleCompleteReview}
              disabled={completing}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle className="w-5 h-5" />
              {completing ? 'Menyelesaikan...' : 'Selesaikan Review'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Participant Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Informasi Peserta
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Nama</p>
                <p className="font-medium">{test.participant?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{test.participant?.email || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Jenis Kelamin</p>
                <p className="font-medium">
                  {test.participant?.gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Usia</p>
                <p className="font-medium">{test.participant?.age} tahun</p>
              </div>
            </div>
          </div>

          {/* Psychogram */}
          {scores && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Psychogram</h2>
              <PsychogramChart
                clinicalScores={scores.clinical}
                validityScores={scores.validity}
              />
            </div>
          )}

          {/* Scores Table */}
          {scores && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Skor Detail
              </h2>

              <div className="mb-6">
                <h3 className="text-md font-medium text-gray-700 mb-2">
                  Skala Validitas
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Skala
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Raw Score
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          T-Score
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {Object.entries(scores.validity).map(([scale, data]: [string, any]) => (
                        <tr key={scale}>
                          <td className="px-4 py-2 text-sm font-medium text-gray-900">
                            {scale}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-600">
                            {data.raw_score}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-600">
                            {data.t_score}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="text-md font-medium text-gray-700 mb-2">
                  Skala Klinis
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Skala
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Raw Score
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          T-Score
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {Object.entries(scores.clinical).map(([scale, data]: [string, any]) => (
                        <tr key={scale}>
                          <td className="px-4 py-2 text-sm font-medium text-gray-900">
                            {scale}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-600">
                            {data.raw_score}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-600">
                            {data.t_score}
                          </td>
                          <td className="px-4 py-2 text-sm">
                            {data.t_score >= 65 ? (
                              <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded text-xs font-medium">
                                Terangkat
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                                Normal
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {extendedScores && (
            <>
              <OtherValidityScalesPanel extendedScores={extendedScores} compact />
              <SupplementaryScalesPanel extendedScores={extendedScores} />
            </>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Notes */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Catatan & Flag
            </h2>
            <QueueNotes
              testSessionId={testId!}
              quickNotes={test.queue_notes}
              onUpdateQuickNotes={handleUpdateNotes}
            />
          </div>

          {/* Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Aksi</h2>
            <div className="space-y-2">
              <button
                onClick={() => navigate(`/reports/${testId}`)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Buat Laporan
              </button>
              <button
                onClick={() => navigate(`/patients/${test.patient_id}`)}
                disabled={!test.patient_id}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Lihat Profil Pasien
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
