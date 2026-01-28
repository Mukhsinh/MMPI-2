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
    if (!session) return;

    setSaving(true);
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
    } else {
      setError(result.error || 'Gagal menyimpan jawaban');
    }

    setSaving(false);
  }, [session]);

  // Submit test
  const handleSubmitTest = useCallback(async () => {
    if (!session) return { success: false, error: 'Sesi tidak ditemukan' };

    setSubmitting(true);
    const result = await submitTest(session.id);
    setSubmitting(false);

    if (result.success) {
      // Update session status
      setSession(prev => prev ? { 
        ...prev, 
        status: 'completed', 
        completed_at: new Date().toISOString() 
      } as TestSession : prev);
    }

    return result;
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
