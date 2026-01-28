import { supabase } from '../lib/supabase';
import type { TestAnswer } from '../types/database.types';

export interface OMRScan {
  id: string;
  participant_id: string;
  image_url: string;
  processing_status: 'pending' | 'processing' | 'review_needed' | 'completed' | 'failed';
  extracted_answers?: TestAnswer[];
  flagged_questions?: number[];
  processed_at?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface ProcessingResult {
  success: boolean;
  extracted_answers: TestAnswer[];
  flagged_questions: number[];
  confidence: number;
  error?: string;
}

/**
 * Upload OMR scan image dan buat record di database
 */
export async function uploadOMRScan(
  participantId: string,
  imageFile: File
): Promise<{ data: OMRScan | null; error: Error | null }> {
  try {
    // Upload image ke Supabase Storage
    const fileName = `omr_${participantId}_${Date.now()}.${imageFile.name.split('.').pop()}`;
    const { error: uploadError } = await supabase.storage
      .from('omr-scans')
      .upload(fileName, imageFile);

    if (uploadError) {
      throw uploadError;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('omr-scans')
      .getPublicUrl(fileName);

    // Create OMR scan record
    const { data, error } = await supabase
      .from('omr_scans')
      .insert({
        participant_id: participantId,
        image_url: publicUrl,
        processing_status: 'pending'
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return { 
      data: {
        ...data,
        extracted_answers: data.extracted_answers as unknown as TestAnswer[] | undefined,
        flagged_questions: data.flagged_questions as number[] | undefined
      } as OMRScan, 
      error: null 
    };
  } catch (error) {
    return { data: null, error: error as Error };
  }
}

/**
 * Process OMR image dan extract answers
 * Ini adalah implementasi basic - dalam production akan menggunakan
 * library image processing yang lebih sophisticated
 */
export async function processOMRImage(
  scanId: string
): Promise<{ data: ProcessingResult | null; error: Error | null }> {
  try {
    // Update status ke processing
    await supabase
      .from('omr_scans')
      .update({ processing_status: 'processing' })
      .eq('id', scanId);

    // Simulate image processing
    // Dalam implementasi real, ini akan:
    // 1. Load image dari URL
    // 2. Detect alignment marks
    // 3. Correct perspective/rotation
    // 4. Detect bubbles
    // 5. Determine which bubbles are filled
    // 6. Extract answers
    
    const result = await simulateOMRProcessing();

    // Update scan dengan hasil processing
    const updateData: any = {
      extracted_answers: result.extracted_answers,
      flagged_questions: result.flagged_questions,
      processed_at: new Date().toISOString()
    };

    // Tentukan status berdasarkan hasil
    if (result.flagged_questions.length > 0) {
      updateData.processing_status = 'review_needed';
    } else {
      updateData.processing_status = 'completed';
    }

    const { error: updateError } = await supabase
      .from('omr_scans')
      .update(updateData)
      .eq('id', scanId);

    if (updateError) {
      throw updateError;
    }

    return { data: result, error: null };
  } catch (error) {
    // Update status ke failed
    await supabase
      .from('omr_scans')
      .update({ processing_status: 'failed' })
      .eq('id', scanId);

    return { data: null, error: error as Error };
  }
}

/**
 * Simulasi OMR processing untuk development
 * Dalam production, ini akan diganti dengan actual image processing
 */
async function simulateOMRProcessing(): Promise<ProcessingResult> {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  const extracted_answers: TestAnswer[] = [];
  const flagged_questions: number[] = [];

  // Generate random answers untuk 567 questions
  for (let i = 1; i <= 567; i++) {
    // Randomly flag some questions (5% chance)
    if (Math.random() < 0.05) {
      flagged_questions.push(i);
    }

    // Generate random answer
    extracted_answers.push({
      question_number: i,
      answer: Math.random() > 0.5,
      answered_at: new Date().toISOString()
    });
  }

  return {
    success: true,
    extracted_answers,
    flagged_questions,
    confidence: 0.85 + Math.random() * 0.1 // 85-95% confidence
  };
}

/**
 * Flag ambiguous marks untuk manual review
 */
export async function flagAmbiguousMarks(
  scanId: string,
  questionNumbers: number[]
): Promise<{ error: Error | null }> {
  try {
    // Get current scan
    const { data: scan, error: scanError } = await supabase
      .from('omr_scans')
      .select('flagged_questions')
      .eq('id', scanId)
      .single();

    if (scanError) {
      throw scanError;
    }

    // Merge dengan flagged questions yang sudah ada
    const currentFlags = (scan.flagged_questions as number[]) || [];
    const newFlags = [...new Set([...currentFlags, ...questionNumbers])];

    // Update scan
    const { error: updateError } = await supabase
      .from('omr_scans')
      .update({
        flagged_questions: newFlags,
        processing_status: 'review_needed'
      })
      .eq('id', scanId);

    if (updateError) {
      throw updateError;
    }

    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Get OMR scan by ID
 */
export async function getOMRScan(
  scanId: string
): Promise<{ data: OMRScan | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('omr_scans')
      .select('*')
      .eq('id', scanId)
      .single();

    if (error) {
      throw error;
    }

    return { 
      data: {
        ...data,
        extracted_answers: data.extracted_answers as unknown as TestAnswer[] | undefined,
        flagged_questions: data.flagged_questions as number[] | undefined
      } as OMRScan, 
      error: null 
    };
  } catch (error) {
    return { data: null, error: error as Error };
  }
}

/**
 * Get all OMR scans untuk participant
 */
export async function getOMRScansByParticipant(
  participantId: string
): Promise<{ data: OMRScan[] | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('omr_scans')
      .select('*')
      .eq('participant_id', participantId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return { 
      data: data.map(item => ({
        ...item,
        extracted_answers: item.extracted_answers as unknown as TestAnswer[] | undefined,
        flagged_questions: item.flagged_questions as number[] | undefined
      })) as OMRScan[], 
      error: null 
    };
  } catch (error) {
    return { data: null, error: error as Error };
  }
}

/**
 * Update manual corrections untuk flagged questions
 */
export async function updateManualCorrections(
  scanId: string,
  corrections: { question_number: number; answer: boolean }[],
  userId: string
): Promise<{ error: Error | null }> {
  try {
    // Get current scan
    const { data: scan, error: scanError } = await supabase
      .from('omr_scans')
      .select('extracted_answers, flagged_questions')
      .eq('id', scanId)
      .single();

    if (scanError) {
      throw scanError;
    }

    // Update answers dengan corrections
    let answers = (scan.extracted_answers as unknown as TestAnswer[]) || [];
    corrections.forEach(correction => {
      const index = answers.findIndex(a => a.question_number === correction.question_number);
      if (index !== -1) {
        answers[index] = {
          ...answers[index],
          answer: correction.answer
        };
      }
    });

    // Remove corrected questions dari flagged list
    const correctedQuestions = corrections.map(c => c.question_number);
    const flaggedQuestions = ((scan.flagged_questions as unknown as number[]) || [])
      .filter(q => !correctedQuestions.includes(q));

    // Update scan
    const updateData: any = {
      extracted_answers: answers as any,
      flagged_questions: flaggedQuestions,
      reviewed_by: userId,
      reviewed_at: new Date().toISOString()
    };

    // Jika tidak ada lagi flagged questions, mark as completed
    if (flaggedQuestions.length === 0) {
      updateData.processing_status = 'completed';
    }

    const { error: updateError } = await supabase
      .from('omr_scans')
      .update(updateData)
      .eq('id', scanId);

    if (updateError) {
      throw updateError;
    }

    return { error: null };
  } catch (error) {
    return { error: error as Error };
  }
}

/**
 * Validate bahwa semua 567 questions sudah dijawab
 */
export function validateAllQuestionsAnswered(answers: TestAnswer[]): {
  valid: boolean;
  missingQuestions: number[];
} {
  const answeredQuestions = new Set(answers.map(a => a.question_number));
  const missingQuestions: number[] = [];

  for (let i = 1; i <= 567; i++) {
    if (!answeredQuestions.has(i)) {
      missingQuestions.push(i);
    }
  }

  return {
    valid: missingQuestions.length === 0,
    missingQuestions
  };
}

/**
 * Submit OMR answers ke test session dan trigger scoring
 */
export async function submitOMRAnswers(
  scanId: string,
  participantId: string
): Promise<{ data: { test_session_id: string } | null; error: Error | null }> {
  try {
    // Get scan data
    const { data: scan, error: scanError } = await supabase
      .from('omr_scans')
      .select('extracted_answers, flagged_questions')
      .eq('id', scanId)
      .single();

    if (scanError) {
      throw scanError;
    }

    const answers = (scan.extracted_answers as unknown as TestAnswer[]) || [];

    // Validate all questions answered
    const validation = validateAllQuestionsAnswered(answers);
    if (!validation.valid) {
      throw new Error(`Tidak semua pertanyaan dijawab. Pertanyaan yang hilang: ${validation.missingQuestions.join(', ')}`);
    }

    // Check jika masih ada flagged questions
    const flaggedQuestions = (scan.flagged_questions as unknown as number[]) || [];
    if (flaggedQuestions.length > 0) {
      throw new Error(`Masih ada ${flaggedQuestions.length} pertanyaan yang perlu direview`);
    }

    // Create atau update test session
    const { data: existingSessions } = await supabase
      .from('test_sessions')
      .select('id')
      .eq('participant_id', participantId);
    
    const existingSession = existingSessions && existingSessions.length > 0 ? existingSessions[0] : null;

    let testSessionId: string;

    if (existingSession) {
      // Update existing session
      const { error: updateError } = await supabase
        .from('test_sessions')
        .update({
          answers: answers as any,
          completed_at: new Date().toISOString(),
          status: 'completed'
        })
        .eq('id', existingSession.id);

      if (updateError) {
        throw updateError;
      }

      testSessionId = existingSession.id;
    } else {
      // Create new session
      const { data: newSessions, error: insertError } = await supabase
        .from('test_sessions')
        .insert({
          participant_id: participantId,
          test_type: 'mmpi2',
          answers: answers as any,
          started_at: new Date().toISOString(),
          completed_at: new Date().toISOString(),
          status: 'completed'
        })
        .select('id');
      
      const newSession = newSessions && newSessions.length > 0 ? newSessions[0] : null;

      if (insertError || !newSession) {
        throw insertError || new Error('Gagal membuat sesi tes');
      }

      testSessionId = newSession.id;
    }

    // Update participant status
    await supabase
      .from('participants')
      .update({
        test_status: 'completed',
        test_completed_at: new Date().toISOString()
      })
      .eq('id', participantId);

    // TODO: Trigger scoring (akan diimplementasikan di task scoring)
    // await triggerScoring(testSessionId);

    return { data: { test_session_id: testSessionId }, error: null };
  } catch (error) {
    return { data: null, error: error as Error };
  }
}
