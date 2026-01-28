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
 