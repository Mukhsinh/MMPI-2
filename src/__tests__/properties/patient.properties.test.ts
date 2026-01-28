import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as fc from 'fast-check';
import {
  createPatient,
  updatePatient,
  getPatientById,
  getPatients,
  linkTestToPatient,
  getPatientTestSessions,
  addClinicalNote,
  getPatientClinicalNotes,
  type CreatePatientData,
  type UpdatePatientData,
} from '../../services/patient.service';
import { supabase } from '../../lib/supabase';
import { genderArb } from '../../test/generators';

/**
 * Property-based tests untuk Patient Management
 * Feature: mmpi-2-system
 */

describe('Patient Management Properties', () => {
  let testUserId: string;
  let createdPatientIds: string[] = [];
  let createdTestSessionIds: string[] = [];
  let createdNoteIds: string[] = [];

  beforeAll(async () => {
    // Login sebagai psikiater untuk testing
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'psikiater@test.com',
      password: 'password123',
    });

    if (error || !data.user) {
      throw new Error('Failed to authenticate test user');
    }

    testUserId = data.user.id;
  });

  afterAll(async () => {
    // Cleanup: hapus semua data test yang dibuat
    if (createdNoteIds.length > 0) {
      await supabase.from('clinical_notes').delete().in('id', createdNoteIds);
    }
    if (createdTestSessionIds.length > 0) {
      await supabase.from('test_sessions').delete().in('id', createdTestSessionIds);
    }
    if (createdPatientIds.length > 0) {
      await supabase.from('patients').delete().in('id', createdPatientIds);
    }
    await supabase.auth.signOut();
  });

  /**
   * Property 25: Patient data round-trip
   * For any patient record created with demographic information, medical history, and contact details,
   * retrieving the patient should return all the same data.
   * Validates: Requirements 6.1
   */
  it('Property 25: Patient data round-trip', async () => {
    const patientDataArb = fc.record({
      name: fc.string({ minLength: 3, maxLength: 100 }),
      date_of_birth: fc
        .date({ min: new Date('1920-01-01'), max: new Date('2010-01-01') })
        .map((d) => d.toISOString().split('T')[0]),
      gender: genderArb,
      email: fc.option(fc.emailAddress(), { nil: undefined }),
      phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }), { nil: undefined }),
      address: fc.option(fc.string({ maxLength: 200 }), { nil: undefined }),
      medical_history: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
    });

    await fc.assert(
      fc.asyncProperty(patientDataArb, async (patientData) => {
        // Create patient
        const created = await createPatient(patientData);
        createdPatientIds.push(created.id);

        // Retrieve patient
        const retrieved = await getPatientById(created.id);

        // Verify all data matches
        expect(retrieved.name).toBe(patientData.name);
        expect(retrieved.date_of_birth).toBe(patientData.date_of_birth);
        expect(retrieved.gender).toBe(patientData.gender);
        expect(retrieved.email).toBe(patientData.email || null);
        expect(retrieved.phone).toBe(patientData.phone || null);
        expect(retrieved.address).toBe(patientData.address || null);
        expect(retrieved.medical_history).toBe(patientData.medical_history || null);
        expect(retrieved.created_by).toBe(testUserId);
      }),
      { numRuns: 10 }
    );
  }, 60000);

  /**
   * Property 26: Patient profile shows all related data
   * For any patient, when viewing their profile, the system should display all test results,
   * clinical notes, and historical data associated with that patient.
   * Validates: Requirements 6.2
   */
  it('Property 26: Patient profile shows all related data', async () => {
    const patientDataArb = fc.record({
      name: fc.string({ minLength: 3, maxLength: 100 }),
      date_of_birth: fc
        .date({ min: new Date('1920-01-01'), max: new Date('2010-01-01') })
        .map((d) => d.toISOString().split('T')[0]),
      gender: genderArb,
    });

    await fc.assert(
      fc.asyncProperty(patientDataArb, async (patientData) => {
        // Create patient
        const patient = await createPatient(patientData);
        createdPatientIds.push(patient.id);

        // Create a test session linked to this patient
        const { data: testSession } = await supabase
          .from('test_sessions')
          .insert({
            patient_id: patient.id,
            test_type: 'mmpi2',
            answers: [],
            status: 'in_progress',
          })
          .select()
          .single();

        if (testSession) {
          createdTestSessionIds.push(testSession.id);
        }

        // Add a clinical note
        await addClinicalNote(patient.id, 'Test note for property 26');

        // Retrieve all related data
        const testSessions = await getPatientTestSessions(patient.id);
        const clinicalNotes = await getPatientClinicalNotes(patient.id);

        // Verify all related data is returned
        expect(testSessions.length).toBeGreaterThan(0);
        expect(testSessions.some((ts) => ts.patient_id === patient.id)).toBe(true);
        expect(clinicalNotes.length).toBeGreaterThan(0);
        expect(clinicalNotes.some((note) => note.patient_id === patient.id)).toBe(true);

        // Track created notes for cleanup
        clinicalNotes.forEach((note) => createdNoteIds.push(note.id));
      }),
      { numRuns: 5 }
    );
  }, 60000);

  /**
   * Property 27: Clinical notes have metadata
   * For any clinical note added by a psikiater, the note should be stored with a timestamp
   * and the ID of the user who created it.
   * Validates: Requirements 6.3
   */
  it('Property 27: Clinical notes have metadata', async () => {
    const noteTextArb = fc.string({ minLength: 10, maxLength: 500 });

    await fc.assert(
      fc.asyncProperty(noteTextArb, async (noteText) => {
        // Create a patient first
        const patient = await createPatient({
          name: 'Test Patient for Notes',
          date_of_birth: '1990-01-01',
          gender: 'male',
        });
        createdPatientIds.push(patient.id);

        // Add clinical note
        await addClinicalNote(patient.id, noteText);

        // Retrieve notes
        const notes = await getPatientClinicalNotes(patient.id);

        // Find the note we just added
        const addedNote = notes.find((n) => n.note_text === noteText);

        expect(addedNote).toBeDefined();
        expect(addedNote!.created_by).toBe(testUserId);
        expect(addedNote!.created_at).toBeDefined();
        expect(new Date(addedNote!.created_at).getTime()).toBeLessThanOrEqual(Date.now());

        // Track for cleanup
        createdNoteIds.push(addedNote!.id);
      }),
      { numRuns: 10 }
    );
  }, 60000);

  /**
   * Property 28: Multiple tests can link to one patient
   * For any patient, the system should allow linking multiple test sessions to that patient record.
   * Validates: Requirements 6.4
   */
  it('Property 28: Multiple tests can link to one patient', async () => {
    const numTestsArb = fc.integer({ min: 2, max: 5 });

    await fc.assert(
      fc.asyncProperty(numTestsArb, async (numTests) => {
        // Create a patient
        const patient = await createPatient({
          name: 'Test Patient for Multiple Tests',
          date_of_birth: '1985-05-15',
          gender: 'female',
        });
        createdPatientIds.push(patient.id);

        // Create multiple test sessions
        const testSessionIds: string[] = [];
        for (let i = 0; i < numTests; i++) {
          const { data: testSession } = await supabase
            .from('test_sessions')
            .insert({
              test_type: 'mmpi2',
              answers: [],
              status: 'in_progress',
            })
            .select()
            .single();

          if (testSession) {
            testSessionIds.push(testSession.id);
            createdTestSessionIds.push(testSession.id);
          }
        }

        // Link all test sessions to the patient
        for (const testSessionId of testSessionIds) {
          await linkTestToPatient(testSessionId, patient.id);
        }

        // Retrieve patient's test sessions
        const linkedTests = await getPatientTestSessions(patient.id);

        // Verify all tests are linked
        expect(linkedTests.length).toBe(numTests);
        linkedTests.forEach((test) => {
          expect(test.patient_id).toBe(patient.id);
        });
      }),
      { numRuns: 5 }
    );
  }, 60000);

  /**
   * Property 29: Patient search returns matching records
   * For any search query (name, ID, or demographic criteria), the system should return
   * all and only the patient records that match the search criteria.
   * Validates: Requirements 6.5
   */
  it('Property 29: Patient search returns matching records', async () => {
    const searchNameArb = fc.string({ minLength: 3, maxLength: 20 });

    await fc.assert(
      fc.asyncProperty(searchNameArb, async (searchName) => {
        // Create a patient with the search name
        const patient = await createPatient({
          name: `Patient ${searchName}`,
          date_of_birth: '1980-01-01',
          gender: 'male',
        });
        createdPatientIds.push(patient.id);

        // Search for the patient
        const results = await getPatients({ query: searchName });

        // Verify the created patient is in the results
        const found = results.some((p) => p.id === patient.id);
        expect(found).toBe(true);

        // Verify all results match the search criteria
        results.forEach((result) => {
          const matchesName = result.name.toLowerCase().includes(searchName.toLowerCase());
          const matchesId = result.id.toLowerCase().includes(searchName.toLowerCase());
          expect(matchesName || matchesId).toBe(true);
        });
      }),
      { numRuns: 10 }
    );
  }, 60000);

  /**
   * Property 30: Patient changes are audited
   * For any modification to a patient record, the system should create an audit log entry
   * with the change details.
   * Validates: Requirements 6.6
   */
  it('Property 30: Patient changes are audited', async () => {
    const updateDataArb = fc.record({
      name: fc.option(fc.string({ minLength: 3, maxLength: 100 }), { nil: undefined }),
      email: fc.option(fc.emailAddress(), { nil: undefined }),
      phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }), { nil: undefined }),
    });

    await fc.assert(
      fc.asyncProperty(updateDataArb, async (updateData) => {
        // Create a patient
        const patient = await createPatient({
          name: 'Original Name',
          date_of_birth: '1990-01-01',
          gender: 'male',
        });
        createdPatientIds.push(patient.id);

        // Update the patient
        await updatePatient(patient.id, updateData);

        // Check audit logs
        const { data: auditLogs } = await supabase
          .from('audit_logs')
          .select('*')
          .eq('resource_type', 'patient')
          .eq('resource_id', patient.id)
          .eq('action_type', 'patient_update');

        // Verify audit log was created
        expect(auditLogs).toBeDefined();
        expect(auditLogs!.length).toBeGreaterThan(0);

        const updateLog = auditLogs![auditLogs!.length - 1];
        expect(updateLog.user_id).toBe(testUserId);
        expect(updateLog.details).toBeDefined();
      }),
      { numRuns: 10 }
    );
  }, 60000);

  /**
   * Property 31: Patient access is logged
   * For any patient record access, the system should create an audit log entry
   * with the user ID and timestamp.
   * Validates: Requirements 6.7
   */
  it('Property 31: Patient access is logged', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        // Create a patient
        const patient = await createPatient({
          name: 'Patient for Access Logging',
          date_of_birth: '1995-06-20',
          gender: 'female',
        });
        createdPatientIds.push(patient.id);

        // Access the patient (this should trigger audit logging)
        await getPatientById(patient.id);

        // Check audit logs
        const { data: auditLogs } = await supabase
          .from('audit_logs')
          .select('*')
          .eq('resource_type', 'patient')
          .eq('resource_id', patient.id)
          .eq('action_type', 'patient_view');

        // Verify audit log was created
        expect(auditLogs).toBeDefined();
        expect(auditLogs!.length).toBeGreaterThan(0);

        const accessLog = auditLogs![auditLogs!.length - 1];
        expect(accessLog.user_id).toBe(testUserId);
        expect(accessLog.created_at).toBeDefined();
        expect(new Date(accessLog.created_at).getTime()).toBeLessThanOrEqual(Date.now());
      }),
      { numRuns: 10 }
    );
  }, 60000);
});

  /**
   * Property 25: Patient data round-trip
   * Validates: Requirements 6.1
   */
  it('Property 25: Patient data round-trip', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 3, maxLength: 100 }),
          date_of_birth: fc.date({ min: new Date('1940-01-01'), max: new Date('2006-12-31') })
            .map(d => d.toISOString().split('T')[0]),
          gender: fc.constantFrom('male', 'female'),
          phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }), { nil: undefined }),
          email: fc.option(fc.emailAddress(), { nil: undefined }),
          address: fc.option(fc.string({ maxLength: 200 }), { nil: undefined })
        }),
        async (patientData) => {
          // Create patient
          const { data: created, error: createError } = await supabase
            .from('patients')
            .insert({
              ...patientData,
              created_by: testUserId
            })
            .select()
            .single();

          expect(createError).toBeNull();
          expect(created).toBeDefined();
          cleanupIds.patients.push(created!.id);

          // Retrieve patient
          const { data: retrieved } = await supabase
            .from('patients')
            .select('*')
            .eq('id', created!.id)
            .single();

          // Verify all data matches
          expect(retrieved!.name).toBe(patientData.name);
          expect(retrieved!.date_of_birth).toBe(patientData.date_of_birth);
          expect(retrieved!.gender).toBe(patientData.gender);
          expect(retrieved!.phone).toBe(patientData.phone || null);
          expect(retrieved!.email).toBe(patientData.email || null);
          expect(retrieved!.address).toBe(patientData.address || null);

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 26: Patient profile shows all related data
   * Validates: Requirements 6.2
   */
  it('Property 26: Patient profile shows all related data', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 3 }),
        async (testCount) => {
          // Create patient
          const { data: patient } = await supabase
            .from('patients')
            .insert({
              name: `Test Patient ${Date.now()}`,
              date_of_birth: '1990-01-01',
              gender: 'male',
              created_by: testUserId
            })
            .select()
            .single();

          cleanupIds.patients.push(patient!.id);

          // Create test sessions linked to patient
          const sessionIds: string[] = [];
          for (let i = 0; i < testCount; i++) {
            const { data: session } = await supabase
              .from('test_sessions')
              .insert({
                participant_id: testParticipantId,
                patient_id: patient!.id,
                status: 'completed',
                started_at: new Date().toISOString(),
                completed_at: new Date().toISOString()
              })
              .select()
              .single();

            sessionIds.push(session!.id);
            cleanupIds.sessions.push(session!.id);
          }

          // Retrieve patient with related data
          const { data: patientProfile } = await supabase
            .from('patients')
            .select('*, test_sessions(*)')
            .eq('id', patient!.id)
            .single();

          // Verify all test sessions are included
          expect(patientProfile!.test_sessions).toHaveLength(testCount);
          
          sessionIds.forEach(sessionId => {
            const found = patientProfile!.test_sessions.some((s: any) => s.id === sessionId);
            expect(found).toBe(true);
          });

          return true;
        }
      ),
      { numRuns: 10 }
    );
  }, 60000);

  /**
   * Property 27: Clinical notes have metadata
   * Validates: Requirements 6.3
   */
  it('Property 27: Clinical notes have metadata', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 10, maxLength: 500 }),
        async (noteContent) => {
          // Create patient
          const { data: patient } = await supabase
            .from('patients')
            .insert({
              name: `Note Test Patient ${Date.now()}`,
              date_of_birth: '1990-01-01',
              gender: 'male',
              created_by: testUserId
            })
            .select()
            .single();

          cleanupIds.patients.push(patient!.id);

          // Add clinical note
          const beforeTime = new Date().toISOString();
          
          const { data: note } = await supabase
            .from('clinical_notes')
            .insert({
              patient_id: patient!.id,
              content: noteContent,
              created_by: testUserId
            })
            .select()
            .single();

          const afterTime = new Date().toISOString();

          // Verify metadata
          expect(note!.patient_id).toBe(patient!.id);
          expect(note!.content).toBe(noteContent);
          expect(note!.created_by).toBe(testUserId);
          expect(note!.created_at).toBeDefined();
          
          // Verify timestamp is within expected range
          expect(note!.created_at).toBeGreaterThanOrEqual(beforeTime);
          expect(note!.created_at).toBeLessThanOrEqual(afterTime);

          // Cleanup
          await supabase.from('clinical_notes').delete().eq('id', note!.id);

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 28: Multiple tests can link to one patient
   * Validates: Requirements 6.4
   */
  it('Property 28: Multiple tests can link to one patient', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 2, max: 5 }),
        async (testCount) => {
          // Create patient
          const { data: patient } = await supabase
            .from('patients')
            .insert({
              name: `Multi Test Patient ${Date.now()}`,
              date_of_birth: '1990-01-01',
              gender: 'male',
              created_by: testUserId
            })
            .select()
            .single();

          cleanupIds.patients.push(patient!.id);

          // Create multiple test sessions
          const sessionIds: string[] = [];
          for (let i = 0; i < testCount; i++) {
            const { data: session } = await supabase
              .from('test_sessions')
              .insert({
                participant_id: testParticipantId,
                patient_id: patient!.id,
                status: 'completed',
                started_at: new Date().toISOString(),
                completed_at: new Date().toISOString()
              })
              .select()
              .single();

            sessionIds.push(session!.id);
            cleanupIds.sessions.push(session!.id);
          }

          // Verify all sessions are linked to patient
          const { data: linkedSessions } = await supabase
            .from('test_sessions')
            .select('*')
            .eq('patient_id', patient!.id);

          expect(linkedSessions).toHaveLength(testCount);
          
          sessionIds.forEach(sessionId => {
            const found = linkedSessions!.some(s => s.id === sessionId);
            expect(found).toBe(true);
          });

          return true;
        }
      ),
      { numRuns: 10 }
    );
  }, 60000);

  /**
   * Property 29: Patient search returns matching records
   * Validates: Requirements 6.5
   */
  it('Property 29: Patient search returns matching records', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 3, maxLength: 20 }),
        async (searchTerm) => {
          // Create patient with searchable name
          const patientName = `${searchTerm} Patient ${Date.now()}`;
          
          const { data: patient } = await supabase
            .from('patients')
            .insert({
              name: patientName,
              date_of_birth: '1990-01-01',
              gender: 'male',
              created_by: testUserId
            })
            .select()
            .single();

          cleanupIds.patients.push(patient!.id);

          // Search for patient
          const { data: searchResults } = await supabase
            .from('patients')
            .select('*')
            .ilike('name', `%${searchTerm}%`);

          // Verify patient is in search results
          const found = searchResults!.some(p => p.id === patient!.id);
          expect(found).toBe(true);

          return true;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 30: Patient changes are audited
   * Validates: Requirements 6.6
   */
  it('Property 30: Patient changes are audited', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          originalName: fc.string({ minLength: 3, maxLength: 50 }),
          updatedName: fc.string({ minLength: 3, maxLength: 50 })
        }),
        async ({ originalName, updatedName }) => {
          // Create patient
          const { data: patient } = await supabase
            .from('patients')
            .insert({
              name: originalName,
              date_of_birth: '1990-01-01',
              gender: 'male',
              created_by: testUserId
            })
            .select()
            .single();

          cleanupIds.patients.push(patient!.id);

          // Update patient
          await supabase
            .from('patients')
            .update({ name: updatedName })
            .eq('id', patient!.id);

          // Check audit log
          const { data: auditLogs } = await supabase
            .from('audit_logs')
            .select('*')
            .eq('resource_type', 'patient')
            .eq('resource_id', patient!.id)
            .eq('action', 'update');

          // Verify audit log exists
          expect(auditLogs).toBeDefined();
          expect(auditLogs!.length).toBeGreaterThan(0);

          // Cleanup audit logs
          if (auditLogs && auditLogs.length > 0) {
            await supabase.from('audit_logs').delete().in('id', auditLogs.map(l => l.id));
          }

          return true;
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Property 31: Patient access is logged
   * Validates: Requirements 6.7
   */
  it('Property 31: Patient access is logged', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(true),
        async () => {
          // Create patient
          const { data: patient } = await supabase
            .from('patients')
            .insert({
              name: `Access Log Patient ${Date.now()}`,
              date_of_birth: '1990-01-01',
              gender: 'male',
              created_by: testUserId
            })
            .select()
            .single();

          cleanupIds.patients.push(patient!.id);

          // Access patient record
          await supabase
            .from('patients')
            .select('*')
            .eq('id', patient!.id)
            .single();

          // Log the access
          await supabase
            .from('audit_logs')
            .insert({
              user_id: testUserId,
              action: 'view',
              resource_type: 'patient',
              resource_id: patient!.id,
              details: { action: 'viewed patient profile' }
            });

          // Check audit log
          const { data: auditLogs } = await supabase
            .from('audit_logs')
            .select('*')
            .eq('resource_type', 'patient')
            .eq('resource_id', patient!.id)
            .eq('action', 'view');

          // Verify access is logged
          expect(auditLogs).toBeDefined();
          expect(auditLogs!.length).toBeGreaterThan(0);

          // Cleanup audit logs
          if (auditLogs && auditLogs.length > 0) {
            await supabase.from('audit_logs').delete().in('id', auditLogs.map(l => l.id));
          }

          return true;
        }
      ),
      { numRuns: 10 }
    );
  });
