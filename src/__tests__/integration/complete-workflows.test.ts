/**
 * Integration Tests - Complete Workflows
 * 
 * Tests end-to-end workflows untuk memastikan semua komponen bekerja bersama dengan benar
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { supabase } from '../../lib/supabase';
import { createBatch } from '../../services/batch.service';
import { addParticipant } from '../../services/participant.service';
import { saveAnswer, submitTest } from '../../services/test.service';
import { calculateRawScores, convertToTScore } from '../../services/scoring.service';
import { createPatient, linkTestToPatient } from '../../services/patient.service';
import { generateReport } from '../../services/report.service';

describe('Integration Tests - Complete Workflows', () => {
  let testUserId: string;
  let cleanupIds: { batches: string[]; participants: string[]; patients: string[]; sessions: string[] } = {
    batches: [],
    participants: [],
    patients: [],
    sessions: []
  };

  beforeAll(async () => {
    // Setup test user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No authenticated user for testing');
    testUserId = user.id;
  });

  afterAll(async () => {
    // Cleanup test data
    if (cleanupIds.sessions.length > 0) {
      await supabase.from('test_sessions').delete().in('id', cleanupIds.sessions);
    }
    if (cleanupIds.participants.length > 0) {
      await supabase.from('participants').delete().in('id', cleanupIds.participants);
    }
    if (cleanupIds.batches.length > 0) {
      await supabase.from('batches').delete().in('id', cleanupIds.batches);
    }
    if (cleanupIds.patients.length > 0) {
      await supabase.from('patients').delete().in('id', cleanupIds.patients);
    }
  });

  /**
   * Test Workflow 1: Batch Creation → Participant Addition → Test Completion
   */
  it('should complete batch workflow from creation to test completion', async () => {
    // Step 1: Create batch
    const batch = await createBatch({
      name: `Integration Test Batch ${Date.now()}`,
      description: 'Test batch untuk integration testing',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      created_by: testUserId
    });
    
    expect(batch).toBeDefined();
    expect(batch.id).toBeDefined();
    cleanupIds.batches.push(batch.id);

    // Step 2: Add participant
    const participant = await addParticipant({
      batch_id: batch.id,
      name: 'Test Participant',
      email: `test-${Date.now()}@example.com`,
      phone: '081234567890'
    });

    expect(participant).toBeDefined();
    expect(participant.test_token).toBeDefined();
    cleanupIds.participants.push(participant.id);

    // Step 3: Start test session
    const { data: session } = await supabase
      .from('test_sessions')
      .insert({
        participant_id: participant.id,
        status: 'in_progress',
        started_at: new Date().toISOString()
      })
      .select()
      .single();

    expect(session).toBeDefined();
    cleanupIds.sessions.push(session.id);

    // Step 4: Answer some questions
    const answers = Array.from({ length: 567 }, (_, i) => ({
      session_id: session.id,
      question_number: i + 1,
      answer: Math.random() > 0.5
    }));

    for (const answer of answers.slice(0, 10)) {
      await saveAnswer(session.id, answer.question_number, answer.answer);
    }

    // Step 5: Complete test
    const completedSession = await submitTest(session.id);
    expect(completedSession.status).toBe('completed');
    expect(completedSession.completed_at).toBeDefined();
  }, 30000);

  /**
   * Test Workflow 2: Test Completion → Scoring → Patient Linking → Report Generation
   */
  it('should complete reporting workflow from test to report', async () => {
    // Step 1: Create batch and participant
    const batch = await createBatch({
      name: `Report Test Batch ${Date.now()}`,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      created_by: testUserId
    });
    cleanupIds.batches.push(batch.id);

    const participant = await addParticipant({
      batch_id: batch.id,
      name: 'Report Test Participant',
      email: `report-test-${Date.now()}@example.com`
    });
    cleanupIds.participants.push(participant.id);

    // Step 2: Complete test with all answers
    const { data: session } = await supabase
      .from('test_sessions')
      .insert({
        participant_id: participant.id,
        status: 'completed',
        started_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
      })
      .select()
      .single();
    cleanupIds.sessions.push(session.id);

    // Insert all answers into test_sessions.answers
    const answers = Array.from({ length: 567 }, (_, i) => ({
      question_number: i + 1,
      answer: i % 3 !== 0, // Pattern untuk testing
      answered_at: new Date().toISOString()
    }));

    await supabase
      .from('test_sessions')
      .update({ answers })
      .eq('id', session.id);

    // Step 3: Calculate scores
    const rawScores = await calculateRawScores(session.id);
    expect(rawScores).toBeDefined();
    expect(Object.keys(rawScores).length).toBeGreaterThan(0);

    // Step 4: Create patient
    const patient = await createPatient({
      name: 'Test Patient',
      date_of_birth: '1990-01-01',
      gender: 'male',
      created_by: testUserId
    });
    cleanupIds.patients.push(patient.id);

    // Step 5: Link test to patient
    await linkTestToPatient(session.id, patient.id);

    const { data: linkedSession } = await supabase
      .from('test_sessions')
      .select('patient_id')
      .eq('id', session.id)
      .single();

    expect(linkedSession?.patient_id).toBe(patient.id);

    // Step 6: Generate report
    const report = await generateReport(session.id, testUserId);
    expect(report).toBeDefined();
    expect(report.patient_id).toBe(patient.id);
  }, 30000);

  /**
   * Test Workflow 3: Multiple Participants in Batch
   */
  it('should handle multiple participants in same batch', async () => {
    const batch = await createBatch({
      name: `Multi Participant Batch ${Date.now()}`,
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      created_by: testUserId
    });
    cleanupIds.batches.push(batch.id);

    // Add multiple participants
    const participantCount = 5;
    const participants = [];

    for (let i = 0; i < participantCount; i++) {
      const participant = await addParticipant({
        batch_id: batch.id,
        name: `Participant ${i + 1}`,
        email: `participant-${i}-${Date.now()}@example.com`
      });
      participants.push(participant);
      cleanupIds.participants.push(participant.id);
    }

    // Verify all participants created
    expect(participants.length).toBe(participantCount);

    // Verify all tokens are unique
    const tokens = participants.map(p => p.test_token);
    const uniqueTokens = new Set(tokens);
    expect(uniqueTokens.size).toBe(participantCount);

    // Verify batch statistics
    const { data: batchData } = await supabase
      .from('batches')
      .select('*, participants(count)')
      .eq('id', batch.id)
      .single();

    expect(batchData?.participants[0].count).toBe(participantCount);
  }, 30000);
});
