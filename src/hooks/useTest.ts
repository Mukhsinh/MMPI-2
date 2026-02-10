import { useState, useEffect, useCallback } from 'react';
import {
  getTestByToken,
  saveAnswer,
  submitTest,
  getTestProgress,
  isQuestionAnswered,
  getQuestionAnswer,
  type TestSession,
  type Participant,
  type Question
} from '../services/test.service';

export function useTest(token: string | null) {
  const [session, setSession] = useState<TestSession | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load test data
  useEffect(() => {
    if (!token) {
      setError('Token tidak ditemukan');
      setLoading(false);
      return;
    }

    loadTest();
  }, [token]);

  const loadTest = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    const result = await getTestByToken(token);

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setSession(result.session);
    setParticipant(result.participant);
    setQuestions(result.questions);
    setLoading(false);

    // Find first unanswered question
    if (result.session && result.questions.length > 0) {
      const firstUnanswered = result.questions.findIndex(
        q => !isQuestionAnswered(result.session!, q.number)
      );
      if (firstUnanswered >= 0) {
        setCurrentQuestionIndex(firstUnanswered);
      }
    }
  };

  // Save answer with auto-save
  const handleSaveAnswer = useCallback(async (questionNumber: number, answer: boolean) => {
    if (!session) {
      console.error('No session available for saving answer');
      return;
    }

    setSaving(true);
    
    try {
      const result = await saveAnswer(session.id, questionNumber, answer);

      if (result.success) {
        // Update local session state
        setSession(prev => {
          if (!prev) return prev;

          try {
            const answers = Array.isArray(prev.answers) ? [...prev.answers] : [];
            const existingIndex = answers.findIndex((a: any) => a && a.question_number === questionNumber);

            const newAnswer = {
              question_number: questionNumber,
              answer,
              answered_at: new Date().toISOString()
            };

            if (existingIndex >= 0) {
              answers[existingIndex] = newAnswer;
            } else {
              answers.push(newAnswer);
            }

            return { ...prev, answers: answers as any };
          } catch (error) {
            console.error('Error updating session state:', error);
            return prev;
          }
        });
        
        // Clear any previous errors
        setError(null);
      } else {
        console.error('Failed to save answer:', result.error);
        setError(result.error || 'Gagal menyimpan jawaban');
        
        // Show user-friendly error notification
        alert('Gagal menyimpan jawaban. Silakan coba lagi.');
      }
    } catch (err) {
      console.error('Exception while saving answer:', err);
      setError('Terjadi kesalahan saat menyimpan jawaban');
      alert('Terjadi kesalahan saat menyimpan jawaban. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  }, [session]);

  // Submit test
  const handleSubmitTest = useCallback(async () => {
    if (!session) {
      console.error('No session available for submission');
      return { success: false, error: 'Sesi tidak ditemukan' };
    }

    setSubmitting(true);
    
    try {
      const result = await submitTest(session.id);

      if (result.success) {
        // Update session status
        setSession(prev => prev ? { 
          ...prev, 
          status: 'completed', 
          completed_at: new Date().toISOString() 
        } as TestSession : prev);
        
        console.log('Test submitted successfully');
      } else {
        console.error('Failed to submit test:', result.error);
      }

      return result;
    } catch (err) {
      console.error('Exception while submitting test:', err);
      return { 
        success: false, 
        error: 'Terjadi kesalahan saat mengirim tes: ' + (err instanceof Error ? err.message : String(err))
      };
    } finally {
      setSubmitting(false);
    }
  }, [session]);

  // Navigation
  const goToQuestion = useCallback((index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  }, [questions.length]);

  const goToNextQuestion = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  }, [currentQuestionIndex, questions.length]);

  const goToPreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  }, [currentQuestionIndex]);

  // Get current question
  const currentQuestion = questions[currentQuestionIndex] || null;

  // Get progress
  const progress = session ? getTestProgress(session) : { answered: 0, total: 567, percentage: 0 };

  // Check if current question is answered
  const isCurrentQuestionAnswered = session && currentQuestion
    ? isQuestionAnswered(session, currentQuestion.number)
    : false;

  // Get current question answer
  const currentQuestionAnswer = session && currentQuestion
    ? getQuestionAnswer(session, currentQuestion.number)
    : null;

  return {
    session,
    participant,
    questions,
    currentQuestion,
    currentQuestionIndex,
    currentQuestionAnswer,
    isCurrentQuestionAnswered,
    progress,
    loading,
    error,
    saving,
    submitting,
    saveAnswer: handleSaveAnswer,
    submitTest: handleSubmitTest,
    goToQuestion,
    goToNextQuestion,
    goToPreviousQuestion,
    reload: loadTest
  };
}
