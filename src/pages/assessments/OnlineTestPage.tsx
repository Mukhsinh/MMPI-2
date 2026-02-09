import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { getParticipantsByBatch } from '../../services/participant.service';
import { getBatches } from '../../services/batch.service';

interface Question {
  number: number;
  text: string;
  keyed_direction: boolean;
  scales: string[];
  answered: boolean;
  flagged: boolean;
  answer?: boolean;
}

interface Batch {
  id: string;
  name: string;
}

interface Participant {
  id: string;
  name: string;
  test_token: string;
}

function OnlineTestPage() {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [progress, setProgress] = useState({ answered: 0, total: 567 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [selectedParticipant, setSelectedParticipant] = useState<string>('');
  const [participantName, setParticipantName] = useState<string>('');
  const [batchName, setBatchName] = useState<string>('');
  const [testSession, setTestSession] = useState<any>(null);
  const [showSetup, setShowSetup] = useState(true);

  useEffect(() => {
    loadBatches();
  }, []);

  useEffect(() => {
    if (selectedBatch) {
      loadParticipants(selectedBatch);
    } else {
      setParticipants([]);
      setSelectedParticipant('');
    }
  }, [selectedBatch]);

  const loadBatches = async () => {
    try {
      const batchesData = await getBatches(false);
      setBatches(batchesData.filter(b => b.status === 'active'));
    } catch (err) {
      console.error('Error loading batches:', err);
      setError('Gagal memuat data batch');
    }
  };

  const loadParticipants = async (batchId: string) => {
    try {
      const participantsData = await getParticipantsByBatch(batchId);
      setParticipants(participantsData.filter(p => 
        p.test_status === 'pending' || p.test_status === 'in_progress'
      ));
    } catch (err) {
      console.error('Error loading participants:', err);
      setError('Gagal memuat data peserta');
    }
  };

  const startTest = async () => {
    if (!selectedParticipant) {
      setError('Pilih peserta terlebih dahulu');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const participant = participants.find(p => p.id === selectedParticipant);
      const batch = batches.find(b => b.id === selectedBatch);
      setParticipantName(participant?.name || '');
      setBatchName(batch?.name || '');

      const { data: existingSession } = await supabase
        .from('test_sessions')
        .select('*')
        .eq('participant_id', selectedParticipant)
        .eq('status', 'in_progress')
        .single();

      let session = existingSession;

      if (!session) {
        const { data: newSession, error: sessionError } = await supabase
          .from('test_sessions')
          .insert({
            participant_id: selectedParticipant,
            test_type: 'MMPI-2',
            answers: [],
            status: 'in_progress',
            started_at: new Date().toISOString()
          })
          .select()
          .single();

        if (sessionError) throw sessionError;
        session = newSession;

        await supabase
          .from('participants')
          .update({
            test_status: 'in_progress',
            test_started_at: new Date().toISOString()
          })
          .eq('id', selectedParticipant);
      }

      setTestSession(session);
      await loadQuestions(session);
      setShowSetup(false);
    } catch (err: any) {
      console.error('Error starting test:', err);
      setError(err.message || 'Gagal memulai tes');
    } finally {
      setLoading(false);
    }
  };

  const loadQuestions = async (session: any) => {
    try {
      const { data: questionsData, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .order('number', { ascending: true });

      if (questionsError) throw questionsError;

      if (!questionsData || questionsData.length !== 567) {
        throw new Error(`Database harus memiliki 567 soal MMPI-2`);
      }

      const existingAnswers = Array.isArray(session.answers) ? session.answers : [];
      const answersMap = new Map(existingAnswers.map((a: any) => [a.question_number, a.answer]));

      const mappedQuestions: Question[] = questionsData.map(q => ({
        number: q.number,
        text: q.text,
        keyed_direction: q.keyed_direction,
        scales: q.scales || [],
        answered: answersMap.has(q.number),
        flagged: false,
        answer: answersMap.get(q.number) as boolean | undefined
      }));

      setQuestions(mappedQuestions);
      setProgress({
        answered: existingAnswers.length,
        total: 567
      });

      const firstUnanswered = mappedQuestions.find(q => !q.answered);
      setCurrentQuestion(firstUnanswered?.number || 1);
    } catch (err: any) {
      console.error('Error loading questions:', err);
      setError('Gagal memuat pertanyaan');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (answer: boolean) => {
    if (!testSession) return;

    try {
      setSaving(true);
      
      const updatedQuestions = [...questions];
      const questionIndex = updatedQuestions.findIndex(q => q.number === currentQuestion);
      
      if (questionIndex === -1) return;

      const wasAnswered = updatedQuestions[questionIndex].answered;
      updatedQuestions[questionIndex] = {
        ...updatedQuestions[questionIndex],
        answered: true,
        answer,
      };
      setQuestions(updatedQuestions);

      if (!wasAnswered) {
        setProgress({ ...progress, answered: progress.answered + 1 });
      }

      const existingAnswers = Array.isArray(testSession.answers) ? testSession.answers : [];
      const answerIndex = existingAnswers.findIndex((a: any) => a.question_number === currentQuestion);
      
      const newAnswer = {
        question_number: currentQuestion,
        answer: answer,
        answered_at: new Date().toISOString()
      };

      let updatedAnswers;
      if (answerIndex >= 0) {
        updatedAnswers = [...existingAnswers];
        updatedAnswers[answerIndex] = newAnswer;
      } else {
        updatedAnswers = [...existingAnswers, newAnswer];
      }

      await supabase
        .from('test_sessions')
        .update({ answers: updatedAnswers })
        .eq('id', testSession.id);

      setTestSession({ ...testSession, answers: updatedAnswers });

      const nextUnanswered = updatedQuestions.find((q, idx) => idx > questionIndex && !q.answered);
      if (nextUnanswered) {
        setCurrentQuestion(nextUnanswered.number);
      } else if (currentQuestion < 567) {
        setCurrentQuestion(currentQuestion + 1);
      }
    } catch (err) {
      console.error('Error saving answer:', err);
      setError('Gagal menyimpan jawaban');
    } finally {
      setSaving(false);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 1) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < 567) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handleFinish = async () => {
    if (!testSession) return;

    const unanswered = questions.filter(q => !q.answered).length;
    if (unanswered > 0) {
      if (!confirm(`Masih ada ${unanswered} soal yang belum dijawab. Yakin ingin menyelesaikan tes?`)) {
        return;
      }
    }

    try {
      setLoading(true);
      
      await supabase
        .from('test_sessions')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', testSession.id);

      await supabase
        .from('participants')
        .update({
          test_status: 'completed',
          test_completed_at: new Date().toISOString()
        })
        .eq('id', testSession.participant_id);

      alert('Tes berhasil diselesaikan!');
      navigate('/assessments');
    } catch (err) {
      console.error('Error finishing test:', err);
      setError('Gagal menyelesaikan tes');
    } finally {
      setLoading(false);
    }
  };

  const currentQ = questions.find(q => q.number === currentQuestion);

  if (showSetup) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-2xl font-bold mb-6">Mulai Tes MMPI-2</h1>
            
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilih Batch
                </label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value="">-- Pilih Batch --</option>
                  {batches.map(batch => (
                    <option key={batch.id} value={batch.id}>
                      {batch.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilih Peserta
                </label>
                <select
                  value={selectedParticipant}
                  onChange={(e) => setSelectedParticipant(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={loading || !selectedBatch}
                >
                  <option value="">-- Pilih Peserta --</option>
                  {participants.map(participant => (
                    <option key={participant.id} value={participant.id}>
                      {participant.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={startTest}
                disabled={loading || !selectedParticipant}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {loading ? 'Memuat...' : 'Mulai Tes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat tes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-6 max-w-md">
          <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => navigate('/assessments')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-2">
            <div>
              <h1 className="text-xl font-bold">Tes MMPI-2</h1>
              <p className="text-sm text-gray-600">{participantName} - {batchName}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Soal {currentQuestion} dari {progress.total}</p>
              <p className="text-sm font-medium text-blue-600">
                {progress.answered} dijawab ({Math.round((progress.answered / progress.total) * 100)}%)
              </p>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(progress.answered / progress.total) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                Soal {currentQuestion}
              </h2>
              {currentQ?.answered && (
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                  Sudah dijawab
                </span>
              )}
            </div>
            <p className="text-xl text-gray-800 leading-relaxed">
              {currentQ?.text}
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => handleAnswer(true)}
              disabled={saving}
              className={`flex-1 px-6 py-4 rounded-lg font-medium transition-colors ${
                currentQ?.answer === true
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              } disabled:opacity-50`}
            >
              Benar
            </button>
            <button
              onClick={() => handleAnswer(false)}
              disabled={saving}
              className={`flex-1 px-6 py-4 rounded-lg font-medium transition-colors ${
                currentQ?.answer === false
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              } disabled:opacity-50`}
            >
              Salah
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 1}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Sebelumnya
          </button>

          {currentQuestion === 567 && progress.answered === 567 ? (
            <button
              onClick={handleFinish}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Selesai
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={currentQuestion === 567}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Selanjutnya →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default OnlineTestPage;

export default OnlineTestPage;
