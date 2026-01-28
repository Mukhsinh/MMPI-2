-- Migration: Queue Management for Psychiatrist Dashboard
-- Created: 2026-01-25

-- Add queue management fields to test_sessions
ALTER TABLE test_sessions
ADD COLUMN assigned_to UUID REFERENCES auth.users(id),
ADD COLUMN review_status TEXT DEFAULT 'pending' CHECK (review_status IN ('pending', 'claimed', 'in_review', 'completed')),
ADD COLUMN claimed_at TIMESTAMPTZ,
ADD COLUMN reviewed_at TIMESTAMPTZ,
ADD COLUMN priority INTEGER DEFAULT 0,
ADD COLUMN queue_notes TEXT;

-- Create queue_notes table for detailed notes
CREATE TABLE queue_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  note_text TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for queue queries
CREATE INDEX idx_test_sessions_assigned_to ON test_sessions(assigned_to);
CREATE INDEX idx_test_sessions_review_status ON test_sessions(review_status);
CREATE INDEX idx_test_sessions_priority ON test_sessions(priority DESC);
CREATE INDEX idx_queue_notes_session ON queue_notes(test_session_id);

-- Comments
COMMENT ON COLUMN test_sessions.assigned_to IS 'Psikiater assigned to review this test';
COMMENT ON COLUMN test_sessions.review_status IS 'Current review status in psychiatrist queue';
COMMENT ON COLUMN test_sessions.claimed_at IS 'When the test was claimed by a psikiater';
COMMENT ON COLUMN test_sessions.reviewed_at IS 'When the review was completed';
COMMENT ON COLUMN test_sessions.priority IS 'Priority level for queue sorting (higher = more urgent)';
COMMENT ON COLUMN test_sessions.queue_notes IS 'Quick notes or flags for the test';
COMMENT ON TABLE queue_notes IS 'Detailed notes added to tests in the psychiatrist queue';
