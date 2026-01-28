import { supabase } from '../lib/supabase';

export interface QueueTest {
  id: string;
  participant_id: string | null;
  patient_id: string | null;
  test_type: string | null;
  status: string | null;
  review_status: string | null;
  assigned_to: string | null;
  claimed_at: string | null;
  reviewed_at: string | null;
  priority: number | null;
  queue_notes: string | null;
  completed_at: string | null;
  started_at: string | null;
  answers: any;
  
  // Joined data
  participant?: {
    name: string;
    email: string | null;
    gender: string;
    age: number;
    batch_id: string | null;
  };
  patient?: {
    name: string;
    date_of_birth: string;
    gender: string;
  } | null;
  batch?: {
    name: string;
  };
  
  // Summary statistics
  summary?: {
    elevated_scales: string[];
    validity_issues: string[];
    completion_time_minutes?: number;
  };
}

export interface QueueFilters {
  batch_id?: string;
  test_date_from?: string;
  test_date_to?: string;
  gender?: 'male' | 'female';
  age_min?: number;
  age_max?: number;
}

export interface QueueNote {
  id: string;
  test_session_id: string;
  note_text: string;
  created_by: string;
  created_at: string;
  user?: {
    full_name: string;
  };
}

/**
 * Get pending tests for a specific psikiater
 * Requirements: 13.1
 */
export async function getPendingTests(
  psikiaterId: string,
  filters?: QueueFilters,
  sortBy: 'priority' | 'date' | 'appointment' = 'priority'
): Promise<QueueTest[]> {
  try {
    let query = supabase
      .from('test_sessions')
      .select(`
        *,
        participant:participants!inner (
          name,
          email,
          gender,
          age,
          batch_id,
          batch:batches (name)
        ),
        patient:patients (
          name,
          date_of_birth,
          gender
        )
      `)
      .eq('status', 'scored')
      .or(`review_status.eq.pending,and(review_status.eq.claimed,assigned_to.eq.${psikiaterId}),and(review_status.eq.in_review,assigned_to.eq.${psikiaterId})`);

    // Apply filters
    if (filters?.batch_id) {
      query = query.eq('participant.batch_id', filters.batch_id);
    }

    if (filters?.test_date_from) {
      query = query.gte('completed_at', filters.test_date_from);
    }

    if (filters?.test_date_to) {
      query = query.lte('completed_at', filters.test_date_to);
    }

    if (filters?.gender) {
      query = query.eq('participant.gender', filters.gender);
    }

    if (filters?.age_min) {
      query = query.gte('participant.age', filters.age_min);
    }

    if (filters?.age_max) {
      query = query.lte('participant.age', filters.age_max);
    }

    // Apply sorting
    switch (sortBy) {
      case 'priority':
        query = query.order('priority', { ascending: false });
        break;
      case 'date':
        query = query.order('completed_at', { ascending: true });
        break;
      case 'appointment':
        // For appointment sorting, we'd need an appointment_date field
        // For now, use completed_at as proxy
        query = query.order('completed_at', { ascending: true });
        break;
    }

    const { data, error } = await query;

    if (error) throw error;

    // Fetch summary statistics for each test
    const testsWithSummary = await Promise.all(
      (data || []).map(async (test) => {
        const summary = await getTestSummary(test.id);
        return {
          ...test,
          summary,
        } as QueueTest;
      })
    );

    return testsWithSummary;
  } catch (error) {
    console.error('Error getting pending tests:', error);
    throw error;
  }
}

/**
 * Get test summary statistics (elevated scales, validity issues)
 * Requirements: 13.4
 */
async function getTestSummary(testSessionId: string) {
  try {
    // Get T-scores
    const { data: tScores, error: tError } = await supabase
      .from('t_scores')
      .select('scale_name, t_score')
      .eq('test_session_id', testSessionId);

    if (tError) throw tError;

    // Identify elevated scales (T >= 65)
    const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
    const elevatedScales = (tScores || [])
      .filter((s) => clinicalScales.includes(s.scale_name) && s.t_score >= 65)
      .map((s) => s.scale_name);

    // Check validity scales for issues
    const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K'];
    const validityIssues: string[] = [];

    (tScores || []).forEach((s) => {
      if (validityScales.includes(s.scale_name)) {
        // VRIN, TRIN: T >= 80 indicates inconsistent responding
        if (['VRIN', 'TRIN'].includes(s.scale_name) && s.t_score >= 80) {
          validityIssues.push(`${s.scale_name} elevated (inconsistent responding)`);
        }
        // F, Fb, Fp: T >= 80 indicates over-reporting
        if (['F', 'Fb', 'Fp'].includes(s.scale_name) && s.t_score >= 80) {
          validityIssues.push(`${s.scale_name} elevated (possible over-reporting)`);
        }
        // L, K: T >= 65 indicates under-reporting
        if (['L', 'K'].includes(s.scale_name) && s.t_score >= 65) {
          validityIssues.push(`${s.scale_name} elevated (possible under-reporting)`);
        }
      }
    });

    // Calculate completion time
    const { data: sessions } = await supabase
      .from('test_sessions')
      .select('started_at, completed_at')
      .eq('id', testSessionId);
    
    const session = sessions && sessions.length > 0 ? sessions[0] : null;

    let completion_time_minutes: number | undefined;
    if (session?.started_at && session?.completed_at) {
      const start = new Date(session.started_at);
      const end = new Date(session.completed_at);
      completion_time_minutes = Math.round((end.getTime() - start.getTime()) / 60000);
    }

    return {
      elevated_scales: elevatedScales,
      validity_issues: validityIssues,
      completion_time_minutes,
    };
  } catch (error) {
    console.error('Error getting test summary:', error);
    return {
      elevated_scales: [],
      validity_issues: [],
    };
  }
}

/**
 * Claim a test for review
 * Requirements: 13.3
 */
export async function claimTest(testSessionId: string, psikiaterId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('test_sessions')
      .update({
        assigned_to: psikiaterId,
        review_status: 'claimed',
        claimed_at: new Date().toISOString(),
      })
      .eq('id', testSessionId)
      .eq('review_status', 'pending'); // Only claim if still pending

    if (error) throw error;

    // Log the action
    await supabase.from('audit_logs').insert({
      user_id: psikiaterId,
      action_type: 'claim_test',
      resource_type: 'test_session',
      resource_id: testSessionId,
      details: { action: 'claimed test for review' },
    });
  } catch (error) {
    console.error('Error claiming test:', error);
    throw error;
  }
}

/**
 * Complete a test review
 * Requirements: 13.5
 */
export async function completeReview(testSessionId: string, psikiaterId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('test_sessions')
      .update({
        review_status: 'completed',
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', testSessionId)
      .eq('assigned_to', psikiaterId); // Only complete if assigned to this psikiater

    if (error) throw error;

    // Log the action
    await supabase.from('audit_logs').insert({
      user_id: psikiaterId,
      action_type: 'complete_review',
      resource_type: 'test_session',
      resource_id: testSessionId,
      details: { action: 'completed test review' },
    });
  } catch (error) {
    console.error('Error completing review:', error);
    throw error;
  }
}

/**
 * Add a note to a test in the queue
 * Requirements: 13.6
 */
export async function addQueueNote(
  testSessionId: string,
  noteText: string,
  userId: string
): Promise<QueueNote> {
  try {
    const { data, error } = await supabase
      .from('queue_notes')
      .insert({
        test_session_id: testSessionId,
        note_text: noteText,
        created_by: userId,
      })
      .select()
      .single();

    if (error) throw error;

    // Fetch user profile separately
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('full_name')
      .eq('id', userId)
      .single();

    return {
      ...data,
      user: userProfile ? { full_name: userProfile.full_name } : undefined
    } as QueueNote;
  } catch (error) {
    console.error('Error adding queue note:', error);
    throw error;
  }
}

/**
 * Get notes for a test
 * Requirements: 13.6
 */
export async function getQueueNotes(testSessionId: string): Promise<QueueNote[]> {
  try {
    const { data, error } = await supabase
      .from('queue_notes')
      .select('*')
      .eq('test_session_id', testSessionId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Fetch user profiles for all notes
    const userIds = [...new Set((data || []).map(note => note.created_by).filter((id): id is string => id !== null))];
    
    if (userIds.length === 0) {
      return (data || []).map(note => ({
        ...note,
        user: undefined
      })) as QueueNote[];
    }

    const { data: userProfiles } = await supabase
      .from('user_profiles')
      .select('id, full_name')
      .in('id', userIds);

    const userMap = new Map(
      (userProfiles || []).map(u => [u.id, u.full_name])
    );

    return (data || []).map(note => ({
      ...note,
      user: note.created_by && userMap.has(note.created_by) 
        ? { full_name: userMap.get(note.created_by)! }
        : undefined
    })) as QueueNote[];
  } catch (error) {
    console.error('Error getting queue notes:', error);
    throw error;
  }
}

/**
 * Update test priority
 * Requirements: 13.6
 */
export async function updateTestPriority(
  testSessionId: string,
  priority: number
): Promise<void> {
  try {
    const { error } = await supabase
      .from('test_sessions')
      .update({ priority })
      .eq('id', testSessionId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating test priority:', error);
    throw error;
  }
}

/**
 * Update quick notes on test
 * Requirements: 13.6
 */
export async function updateQueueNotes(
  testSessionId: string,
  notes: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('test_sessions')
      .update({ queue_notes: notes })
      .eq('id', testSessionId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating queue notes:', error);
    throw error;
  }
}
