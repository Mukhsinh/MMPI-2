import * as fc from 'fast-check';

/**
 * Generator utilities untuk property-based testing
 */

// User generators
export const userRoleArb = fc.constantFrom('admin', 'psikiater', 'operator', 'peserta');

export const userArb = fc.record({
  id: fc.uuid(),
  email: fc.emailAddress(),
  full_name: fc.string({ minLength: 3, maxLength: 50 }),
  role: userRoleArb,
  created_at: fc.date().map(d => d.toISOString()),
  updated_at: fc.date().map(d => d.toISOString()),
});

// Batch generators
export const batchStatusArb = fc.constantFrom('active', 'closed', 'archived');

export const batchArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 100 }),
  description: fc.option(fc.string({ maxLength: 500 }), { nil: null }),
  start_date: fc.date().map(d => d.toISOString().split('T')[0]),
  end_date: fc.date().map(d => d.toISOString().split('T')[0]),
  test_type: fc.constant('mmpi2'),
  status: batchStatusArb,
  created_by: fc.uuid(),
  created_at: fc.date().map(d => d.toISOString()),
  updated_at: fc.date().map(d => d.toISOString()),
});

// Participant generators
export const genderArb = fc.constantFrom('male', 'female');
export const testStatusArb = fc.constantFrom('pending', 'in_progress', 'completed');

export const participantArb = fc.record({
  id: fc.uuid(),
  batch_id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 100 }),
  email: fc.option(fc.emailAddress(), { nil: null }),
  gender: genderArb,
  age: fc.integer({ min: 18, max: 100 }),
  test_token: fc.string({ minLength: 32, maxLength: 32 }),
  test_status: testStatusArb,
  test_started_at: fc.option(fc.date().map(d => d.toISOString()), { nil: null }),
  test_completed_at: fc.option(fc.date().map(d => d.toISOString()), { nil: null }),
  created_at: fc.date().map(d => d.toISOString()),
});

// Generator for creating participants (without ID and token)
export const arbitraryParticipant = () => fc.record({
  name: fc.string({ minLength: 3, maxLength: 100 }),
  email: fc.option(fc.emailAddress(), { nil: undefined }),
  gender: genderArb,
  age: fc.integer({ min: 18, max: 100 }),
});

// Generator for batch creation
export const arbitraryBatch = () => fc.record({
  name: fc.string({ minLength: 3, maxLength: 100 }),
  description: fc.option(fc.string({ maxLength: 500 }), { nil: undefined }),
  start_date: fc.date({ min: new Date('2026-01-01'), max: new Date('2026-12-31') })
    .map(d => d.toISOString().split('T')[0]),
  end_date: fc.date({ min: new Date('2026-01-01'), max: new Date('2026-12-31') })
    .map(d => d.toISOString().split('T')[0]),
});

// Test answer generators
export const testAnswerArb = fc.record({
  question_number: fc.integer({ min: 1, max: 567 }),
  answer: fc.boolean(),
  answered_at: fc.date().map(d => d.toISOString()),
});

export const completeTestAnswersArb = fc.array(testAnswerArb, { minLength: 567, maxLength: 567 });

// Patient generators
export const patientArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 100 }),
  date_of_birth: fc.date({ min: new Date('1920-01-01'), max: new Date('2010-01-01') })
    .map(d => d.toISOString().split('T')[0]),
  gender: genderArb,
  email: fc.option(fc.emailAddress(), { nil: null }),
  phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }), { nil: null }),
  address: fc.option(fc.string({ maxLength: 200 }), { nil: null }),
  medical_history: fc.option(fc.string({ maxLength: 1000 }), { nil: null }),
  created_by: fc.uuid(),
  created_at: fc.date().map(d => d.toISOString()),
  updated_at: fc.date().map(d => d.toISOString()),
});

// Scoring generators
export const clinicalScaleArb = fc.constantFrom('Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si');
export const validityScaleArb = fc.constantFrom('VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S');

export const rawScoreArb = fc.record({
  test_session_id: fc.uuid(),
  scale_name: fc.oneof(clinicalScaleArb, validityScaleArb),
  raw_score: fc.integer({ min: 0, max: 100 }),
  calculated_at: fc.date().map(d => d.toISOString()),
});

export const tScoreArb = fc.record({
  test_session_id: fc.uuid(),
  scale_name: fc.oneof(clinicalScaleArb, validityScaleArb),
  raw_score: fc.integer({ min: 0, max: 100 }),
  t_score: fc.float({ min: 20, max: 120 }),
  norm_table_id: fc.uuid(),
  calculated_at: fc.date().map(d => d.toISOString()),
});

// Database helper functions for testing
import { supabase } from '../lib/supabase';

/**
 * Generate a batch in the database for testing
 */
export async function generateBatch() {
  const { data: { user } } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('batches')
    .insert({
      name: `Test Batch ${Date.now()}`,
      description: 'Test batch for property testing',
      start_date: '2026-01-01',
      end_date: '2026-12-31',
      test_type: 'mmpi2',
      status: 'active',
      created_by: user?.id
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Generate a participant in the database for testing
 */
export async function generateParticipant(batchId: string) {
  const token = `TEST-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  
  const { data, error } = await supabase
    .from('participants')
    .insert({
      batch_id: batchId,
      name: `Test Participant ${Date.now()}`,
      email: `test${Date.now()}@example.com`,
      gender: 'male',
      age: 25,
      test_token: token,
      test_status: 'pending'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Generate a test session in the database for testing
 */
export async function generateTestSession(participantId: string) {
  // Generate 567 random answers
  const answers = Array.from({ length: 567 }, (_, i) => ({
    question_number: i + 1,
    answer: Math.random() > 0.5,
    answered_at: new Date().toISOString()
  }));

  const { data, error } = await supabase
    .from('test_sessions')
    .insert({
      participant_id: participantId,
      test_type: 'mmpi2',
      answers: answers,
      started_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      status: 'completed'
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Generate raw scores for a test session
 */
export async function generateRawScores(testSessionId: string) {
  const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
  const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'];
  
  const scores = [
    ...clinicalScales.map(scale => ({
      test_session_id: testSessionId,
      scale_name: scale,
      raw_score: Math.floor(Math.random() * 50) + 10
    })),
    ...validityScales.map(scale => ({
      test_session_id: testSessionId,
      scale_name: scale,
      raw_score: Math.floor(Math.random() * 30) + 5
    }))
  ];

  const { error } = await supabase
    .from('raw_scores')
    .insert(scores);

  if (error) throw error;
}

/**
 * Generate T-scores for a test session
 */
export async function generateTScores(testSessionId: string) {
  const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
  const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'];
  
  // Get a norm table ID
  const { data: normTables } = await supabase
    .from('norm_tables')
    .select('id');

  const normTableId = normTables && normTables.length > 0 
    ? normTables[0].id 
    : '00000000-0000-0000-0000-000000000000';

  const scores = [
    ...clinicalScales.map(scale => ({
      test_session_id: testSessionId,
      scale_name: scale,
      raw_score: Math.floor(Math.random() * 50) + 10,
      t_score: Math.random() * 40 + 40, // T-scores between 40-80
      norm_table_id: normTableId
    })),
    ...validityScales.map(scale => ({
      test_session_id: testSessionId,
      scale_name: scale,
      raw_score: Math.floor(Math.random() * 30) + 5,
      t_score: Math.random() * 40 + 40,
      norm_table_id: normTableId
    }))
  ];

  const { error } = await supabase
    .from('t_scores')
    .insert(scores);

  if (error) throw error;
}

/**
 * Cleanup test data from database
 */
export async function cleanupTestData(ids: string[]) {
  // Delete in reverse order of dependencies
  for (const id of ids) {
    // Try to delete from all possible tables
    await supabase.from('clinical_reports').delete().eq('id', id);
    await supabase.from('t_scores').delete().eq('test_session_id', id);
    await supabase.from('raw_scores').delete().eq('test_session_id', id);
    await supabase.from('test_sessions').delete().eq('id', id);
    await supabase.from('participants').delete().eq('id', id);
    await supabase.from('batches').delete().eq('id', id);
  }
}

// Help Center generators
export const helpCategoryArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 50 }),
  description: fc.option(fc.string({ maxLength: 200 }), { nil: null }),
  icon: fc.option(fc.constantFrom('BookOpen', 'Users', 'ClipboardList', 'Scan', 'UserCheck', 'FileText', 'Settings', 'AlertCircle'), { nil: null }),
  display_order: fc.integer({ min: 0, max: 100 }),
  created_at: fc.date().map(d => d.toISOString()),
  updated_at: fc.date().map(d => d.toISOString()),
});

export const helpArticleArb = fc.record({
  id: fc.uuid(),
  category_id: fc.uuid(),
  title: fc.string({ minLength: 5, maxLength: 200 }),
  slug: fc.string({ minLength: 5, maxLength: 200 }).map(s => s.toLowerCase().replace(/[^a-z0-9-]/g, '-')),
  content: fc.string({ minLength: 50, maxLength: 5000 }),
  summary: fc.option(fc.string({ maxLength: 300 }), { nil: null }),
  tags: fc.option(fc.array(fc.string({ minLength: 2, maxLength: 20 }), { minLength: 0, maxLength: 5 }), { nil: null }),
  view_count: fc.integer({ min: 0, max: 10000 }),
  is_published: fc.boolean(),
  display_order: fc.integer({ min: 0, max: 100 }),
  created_by: fc.option(fc.uuid(), { nil: null }),
  created_at: fc.date().map(d => d.toISOString()),
  updated_at: fc.date().map(d => d.toISOString()),
});

export const contactSubmissionArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 100 }),
  email: fc.emailAddress(),
  subject: fc.string({ minLength: 5, maxLength: 200 }),
  message: fc.string({ minLength: 10, maxLength: 2000 }),
  user_id: fc.option(fc.uuid(), { nil: null }),
  status: fc.constantFrom('pending', 'in_progress', 'resolved', 'closed'),
  response: fc.option(fc.string({ maxLength: 2000 }), { nil: null }),
  responded_by: fc.option(fc.uuid(), { nil: null }),
  responded_at: fc.option(fc.date().map(d => d.toISOString()), { nil: null }),
  created_at: fc.date().map(d => d.toISOString()),
});

/**
 * Generate a help article in the database for testing
 */
export async function generateHelpArticle(categoryId?: string) {
  const { data: { user } } = await supabase.auth.getUser();
  
  // Get or create a category
  let catId = categoryId;
  if (!catId) {
    const { data: categories } = await supabase
      .from('help_categories')
      .select('id')
      .limit(1);
    
    if (categories && categories.length > 0) {
      catId = categories[0].id;
    }
  }

  const slug = `test-article-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  
  const { data, error } = await supabase
    .from('help_articles')
    .insert({
      category_id: catId,
      title: `Test Article ${Date.now()}`,
      slug: slug,
      content: 'This is test content for property testing',
      summary: 'Test summary',
      tags: ['test', 'property'],
      is_published: true,
      display_order: 0,
      created_by: user?.id
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
