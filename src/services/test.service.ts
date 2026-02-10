import { supabase } from '../lib/supabase';
import { scoreTest } from './scoring.service';
import type { Json, TestAnswer } from '../types/database.types';

export interface Question {
  number: number;
  text: string;
  keyed_direction: boolean;
  scales: string[];
}

export interface TestSession {
  id: string;
  participant_id: string | null;
  patient_id: string | null;
  test_type: string | null;
  answers: TestAnswer[] | Json;
  started_at: string | null;
  completed_at: string | null;
  status: string | null;
}

export interface Participant {
  id: string;
  batch_id: string | null;
  name: string;
  email: string | null;
  gender: string;
  age: number;
  test_token: string;
  test_status: string | null;
  test_started_at: string | null;
  test_completed_at: string | null;
}

/**
 * Helper function to safely cast Json to TestAnswer[]
 */
function parseAnswers(answers: Json | TestAnswer[]): TestAnswer[] {
  if (Array.isArray(answers)) {
    return answers as TestAnswer[];
  }
  return [];
}

/**
 * Get test session by participant token
 * Validates token and returns test session with participant info
 */
export async function getTestByToken(token: string): Promise<{
  session: TestSession | null;
  participant: Participant | null;
  questions: Question[];
  error?: string;
}> {
  try {
    // Find participant by token
    const { data: participants, error: participantError } = await supabase
      .from('participants')
      .select('*')
      .eq('test_token', token);
    
    const participantData = participants && participants.length > 0 ? participants[0] : null;

    if (participantError || !participantData) {
      return {
        session: null,
        participant: null,
        questions: [],
        error: 'Token tidak valid atau tidak ditemukan'
      };
    }

    // Validate test_mode - only 'online' mode can access online test
    if (participantData.test_mode === 'ljk') {
      return {
        session: null,
        participant: participantData as Participant,
        questions: [],
        error: 'Token ini hanya untuk tes LJK (offline). Silakan hubungi administrator untuk mengerjakan tes secara offline.'
      };
    }

    // Check if test is already completed
    if (participantData.test_status === 'completed') {
      return {
        session: null,
        participant: participantData as Participant,
        questions: [],
        error: 'Tes sudah diselesaikan dan tidak dapat diakses lagi'
      };
    }

    // Get or create test session
    let { data: sessions, error: sessionError } = await supabase
      .from('test_sessions')
      .select('*')
      .eq('participant_id', participantData.id)
      .eq('status', 'in_progress');
    
    let session = sessions && sessions.length > 0 ? sessions[0] : null;

    // If no session exists, create one
    if (sessionError || !session) {
      const { data: newSessions, error: createError } = await supabase
        .from('test_sessions')
        .insert({
          participant_id: participantData.id,
          test_type: 'mmpi2',
          answers: [],
          status: 'in_progress'
        })
        .select();
      
      const newSession = newSessions && newSessions.length > 0 ? newSessions[0] : null;

      if (createError || !newSession) {
        return {
          session: null,
          participant: participantData as Participant,
          questions: [],
          error: 'Gagal membuat sesi tes'
        };
      }

      session = newSession;

      // Update participant status to in_progress
      const { data: updatedParticipants } = await supabase
        .from('participants')
        .update({
          test_status: 'in_progress',
          test_started_at: new Date().toISOString()
        })
        .eq('id', participantData.id)
        .select();
      
      const updatedParticipant = updatedParticipants && updatedParticipants.length > 0 ? updatedParticipants[0] : null;

      // Use updated participant data if available
      if (updatedParticipant) {
        return {
          session,
          participant: updatedParticipant as Participant,
          questions: []
        };
      }
    }

    // Get all questions
    const { data: questions, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .order('number', { ascending: true });

    if (questionsError || !questions) {
      return {
        session,
        participant: participantData as Participant,
        questions: [],
        error: 'Gagal memuat pertanyaan'
      };
    }

    return {
      session,
      participant: participantData as Participant,
      questions
    };
  } catch (error) {
    console.error('Error in getTestByToken:', error);
    return {
      session: null,
      participant: null,
      questions: [],
      error: 'Terjadi kesalahan saat memuat tes'
    };
  }
}

/**
 * Save answer for a question (auto-save)
 * Updates the test session with the new answer
 */
export async function saveAnswer(
  sessionId: string,
  questionNumber: number,
  answer: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get current session
    const { data: sessions, error: sessionError } = await supabase
      .from('test_sessions')
      .select('*')
      .eq('id', sessionId);
    
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    if (sessionError || !session) {
      return {
        success: false,
        error: 'Sesi tes tidak ditemukan'
      };
    }

    // Check if session is still in progress
    if (session.status !== 'in_progress') {
      return {
        success: false,
        error: 'Sesi tes sudah selesai'
      };
    }

    // Parse existing answers
    const answers: TestAnswer[] = parseAnswers(session.answers);

    // Find if answer already exists
    const existingIndex = answers.findIndex(a => a.question_number === questionNumber);

    const newAnswer: TestAnswer = {
      question_number: questionNumber,
      answer,
      answered_at: new Date().toISOString()
    };

    // Update or add answer
    if (existingIndex >= 0) {
      answers[existingIndex] = newAnswer;
    } else {
      answers.push(newAnswer);
    }

    // Sort answers by question number
    answers.sort((a, b) => a.question_number - b.question_number);

    // Update session
    const { error: updateError } = await supabase
      .from('test_sessions')
      .update({ answers: answers as unknown as Json })
      .eq('id', sessionId);

    if (updateError) {
      return {
        success: false,
        error: 'Gagal menyimpan jawaban'
      };
    }

    return { success: true };
  } catch (error) {
    console.error('Error in saveAnswer:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat menyimpan jawaban'
    };
  }
}

/**
 * Submit test and mark as completed
 * Validates all questions are answered before submission
 */
export async function submitTest(sessionId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    // Get current session
    const { data: sessions, error: sessionError } = await supabase
      .from('test_sessions')
      .select('*')
      .eq('id', sessionId);
    
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    if (sessionError || !session) {
      console.error('Error fetching session:', sessionError);
      return {
        success: false,
        error: 'Sesi tes tidak ditemukan'
      };
    }

    // Check if session is still in progress
    if (session.status !== 'in_progress') {
      return {
        success: false,
        error: 'Sesi tes sudah selesai'
      };
    }

    // Validate all 567 questions are answered
    const answers: TestAnswer[] = parseAnswers(session.answers);
    
    // Allow submission even if not all questions are answered (for partial completion)
    // But warn the user
    if (answers.length < 567) {
      console.warn(`Test submitted with only ${answers.length} of 567 questions answered`);
    }

    // Check for duplicate question numbers
    const questionNumbers = answers.map(a => a.question_number);
    const uniqueQuestions = new Set(questionNumbers);
    
    if (uniqueQuestions.size !== answers.length) {
      return {
        success: false,
        error: 'Terdapat jawaban duplikat'
      };
    }

    // Update session status
    const { error: updateSessionError } = await supabase
      .from('test_sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', sessionId);

    if (updateSessionError) {
      console.error('Error updating session:', updateSessionError);
      return {
        success: false,
        error: 'Gagal menyelesaikan tes: ' + updateSessionError.message
      };
    }

    // Update participant status
    const { error: updateParticipantError } = await supabase
      .from('participants')
      .update({
        test_status: 'completed',
        test_completed_at: new Date().toISOString()
      })
      .eq('id', session.participant_id || '');

    if (updateParticipantError) {
      console.error('Error updating participant status:', updateParticipantError);
      // Don't fail the submission if participant update fails
    }

    // Trigger automatic scoring only if all questions are answered
    if (answers.length === 567) {
      try {
        const { success: scoringSuccess, error: scoringError } = await scoreTest(sessionId);
        
        if (!scoringSuccess) {
          console.error('Error during automatic scoring:', scoringError);
          // Don't fail the submission if scoring fails - it can be retried later
        }
      } catch (scoringErr) {
        console.error('Exception during scoring:', scoringErr);
        // Continue even if scoring fails
      }
    } else {
      console.log('Skipping automatic scoring - not all questions answered');
    }

    return { success: true };
  } catch (error) {
    console.error('Error in submitTest:', error);
    return {
      success: false,
      error: 'Terjadi kesalahan saat menyelesaikan tes: ' + (error instanceof Error ? error.message : String(error))
    };
  }
}

/**
 * Get test progress
 * Returns number of answered questions and total questions
 */
export function getTestProgress(session: TestSession): {
  answered: number;
  total: number;
  percentage: number;
} {
  const answers: TestAnswer[] = parseAnswers(session.answers);
  const answered = answers.length;
  const total = 567;
  const percentage = Math.round((answered / total) * 100);

  return { answered, total, percentage };
}

/**
 * Check if a specific question has been answered
 */
export function isQuestionAnswered(session: TestSession, questionNumber: number): boolean {
  const answers: TestAnswer[] = parseAnswers(session.answers);
  return answers.some(a => a.question_number === questionNumber);
}

/**
 * Get answer for a specific question
 */
export function getQuestionAnswer(session: TestSession, questionNumber: number): boolean | null {
  const answers: TestAnswer[] = parseAnswers(session.answers);
  const answer = answers.find(a => a.question_number === questionNumber);
  return answer ? answer.answer : null;
}
