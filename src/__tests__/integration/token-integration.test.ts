import { describe, it, expect, beforeEach } from 'vitest';
import { supabase } from '../../lib/supabase';
import { validateTokenAndGetRedirect } from '../../services/portal.service';
import { getTestByToken, saveAnswer, submitTest } from '../../services/test.service';
import { addParticipant } from '../../services/participant.service';

describe('Token Integration Tests', () => {
  let testBatchId: string;
  let onlineToken: string;
  let ljkToken: string;

  beforeEach(async () => {
    // Create test batch
    const { data: batch } = await supabase
      .from('batches')
      .insert({
        name: 'Test Batch Token Integration',
        description: 'Batch untuk test integrasi token',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'active'
      })
      .select()
      .single();

    testBatchId = batch!.id;

    // Create online participant
    const onlineParticipant = await addParticipant({
      batch_id: testBatchId,
      name: 'Test Online Participant',
      email: 'online@test.com',
      gender: 'male',
      age: 25,
      test_mode: 'online'
    });
    onlineToken = onlineParticipant.test_token;

    // Create LJK participant
    const ljkParticipant = await addParticipant({
      batch_id: testBatchId,
      name: 'Test LJK Participant',
      email: 'ljk@test.com',
      gender: 'female',
      age: 30,
      test_mode: 'ljk'
    });
    ljkToken = ljkParticipant.test_token;
  });

  describe('Token Validation', () => {
    it('harus berhasil validasi token online', async () => {
      const result = await validateTokenAndGetRedirect(onlineToken);
      
      expect(result.valid).toBe(true);
      expect(result.participant).toBeDefined();
      expect(result.redirectTo).toContain('/portal');
      expect(result.redirectTo).toContain(onlineToken);
    });

    it('harus menolak token LJK untuk akses online', async () => {
      const result = await validateTokenAndGetRedirect(ljkToken);
      
      expect(result.valid).toBe(false);
      expect(result.error).toContain('LJK');
      expect(result.error).toContain('offline');
    });

    it('harus menolak token yang tidak valid', async () => {
      const result = await validateTokenAndGetRedirect('INVALID-TOKEN');
      
      expect(result.valid).toBe(false);
      expect(result.error).toContain('tidak valid');
    });

    it('harus menolak token kosong', async () => {
      const result = await validateTokenAndGetRedirect('');
      
      expect(result.valid).toBe(false);
      expect(result.error).toContain('kosong');
    });
  });

  describe('Test Session Access', () => {
    it('harus bisa akses tes dengan token online', async () => {
      const result = await getTestByToken(onlineToken);
      
      expect(result.error).toBeUndefined();
      expect(result.session).toBeDefined();
      expect(result.participant).toBeDefined();
      expect(result.questions.length).toBe(567);
    });

    it('harus menolak akses tes dengan token LJK', async () => {
      const result = await getTestByToken(ljkToken);
      
      expect(result.error).toBeDefined();
      expect(result.error).toContain('LJK');
      expect(result.session).toBeNull();
    });

    it('harus membuat session baru untuk peserta baru', async () => {
      const result = await getTestByToken(onlineToken);
      
      expect(result.session).toBeDefined();
      expect(result.session?.status).toBe('in_progress');
      expect(result.session?.participant_id).toBeDefined();
    });
  });

  describe('Answer Auto-Save', () => {
    it('harus bisa menyimpan jawaban', async () => {
      const testResult = await getTestByToken(onlineToken);
      const sessionId = testResult.session!.id;

      const saveResult = await saveAnswer(sessionId, 1, true);
      
      expect(saveResult.success).toBe(true);
      expect(saveResult.error).toBeUndefined();

      // Verify answer saved
      const { data: session } = await supabase
        .from('test_sessions')
        .select('answers')
        .eq('id', sessionId)
        .single();

      const answers = Array.isArray(session?.answers) ? session.answers : [];
      expect(answers.length).toBe(1);
      expect(answers[0].question_number).toBe(1);
      expect(answers[0].answer).toBe(true);
    });

    it('harus bisa update jawaban yang sudah ada', async () => {
      const testResult = await getTestByToken(onlineToken);
      const sessionId = testResult.session!.id;

      // Save first answer
      await saveAnswer(sessionId, 1, true);
      
      // Update same question
      const updateResult = await saveAnswer(sessionId, 1, false);
      
      expect(updateResult.success).toBe(true);

      // Verify updated
      const { data: session } = await supabase
        .from('test_sessions')
        .select('answers')
        .eq('id', sessionId)
        .single();

      const answers = Array.isArray(session?.answers) ? session.answers : [];
      expect(answers.length).toBe(1);
      expect(answers[0].answer).toBe(false);
    });
  });

  describe('Test Completion', () => {
    it('harus menolak submit jika belum semua dijawab', async () => {
      const testResult = await getTestByToken(onlineToken);
      const sessionId = testResult.session!.id;

      // Only answer 10 questions
      for (let i = 1; i <= 10; i++) {
        await saveAnswer(sessionId, i, true);
      }

      const submitResult = await submitTest(sessionId);
      
      expect(submitResult.success).toBe(false);
      expect(submitResult.error).toContain('567');
    });

    it('harus berhasil submit jika semua dijawab', async () => {
      const testResult = await getTestByToken(onlineToken);
      const sessionId = testResult.session!.id;

      // Answer all 567 questions
      for (let i = 1; i <= 567; i++) {
        await saveAnswer(sessionId, i, i % 2 === 0);
      }

      const submitResult = await submitTest(sessionId);
      
      expect(submitResult.success).toBe(true);
      expect(submitResult.error).toBeUndefined();

      // Verify session completed
      const { data: session } = await supabase
        .from('test_sessions')
        .select('status, completed_at')
        .eq('id', sessionId)
        .single();

      expect(session?.status).toBe('completed');
      expect(session?.completed_at).toBeDefined();
    });

    it('harus menolak akses tes yang sudah completed', async () => {
      const testResult = await getTestByToken(onlineToken);
      const sessionId = testResult.session!.id;

      // Complete test
      for (let i = 1; i <= 567; i++) {
        await saveAnswer(sessionId, i, true);
      }
      await submitTest(sessionId);

      // Try to access again
      const secondAccess = await getTestByToken(onlineToken);
      
      expect(secondAccess.error).toBeDefined();
      expect(secondAccess.error).toContain('selesai');
      expect(secondAccess.session).toBeNull();
    });
  });
});
