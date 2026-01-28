-- Migration: Add queue management and legal report fields
-- Description: Adds fields for psychiatrist queue management and legal report features

-- Add queue-related fields to test_sessions table
ALTER TABLE test_sessions
ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES user_profiles(id),
ADD COLUMN IF NOT EXISTS review_status VARCHAR(50) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS priority INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS queue_notes TEXT;

-- Create index for queue queries
CREATE INDEX IF NOT EXISTS idx_test_sessions_review_status ON test_sessions(review_status);
CREATE INDEX IF NOT EXISTS idx_test_sessions_assigned_to ON test_sessions(assigned_to);
CREATE INDEX IF NOT EXISTS idx_test_sessions_priority ON test_sessions(priority DESC);

-- Create queue_notes table for detailed notes
CREATE TABLE IF NOT EXISTS queue_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_session_id UUID NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
  note_text TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES user_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key constraint explicitly
ALTER TABLE queue_notes 
  DROP CONSTRAINT IF EXISTS queue_notes_created_by_fkey;
  
ALTER TABLE queue_notes 
  ADD CONSTRAINT queue_notes_created_by_fkey 
  FOREIGN KEY (created_by) 
  REFERENCES user_profiles(id) 
  ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_queue_notes_test_session ON queue_notes(test_session_id);
CREATE INDEX IF NOT EXISTS idx_queue_notes_created_at ON queue_notes(created_at DESC);

-- Add legal report fields to clinical_reports table
ALTER TABLE clinical_reports
ADD COLUMN IF NOT EXISTS digital_signature TEXT,
ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS revoked BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS revoked_by UUID REFERENCES user_profiles(id),
ADD COLUMN IF NOT EXISTS revocation_reason TEXT;

-- Create index for verification code lookups
CREATE INDEX IF NOT EXISTS idx_clinical_reports_verification_code ON clinical_reports(verification_code);
CREATE INDEX IF NOT EXISTS idx_clinical_reports_published ON clinical_reports(published, report_type);

-- Add RLS policies for queue_notes
ALTER TABLE queue_notes ENABLE ROW LEVEL SECURITY;

-- Psikiater and admin can view all queue notes
CREATE POLICY "Psikiater and admin can view queue notes"
  ON queue_notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('psikiater', 'admin')
    )
  );

-- Psikiater and admin can create queue notes
CREATE POLICY "Psikiater and admin can create queue notes"
  ON queue_notes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('psikiater', 'admin')
    )
    AND created_by = auth.uid()
  );

-- Add comment for documentation
COMMENT ON TABLE queue_notes IS 'Detailed notes for tests in psychiatrist review queue';
COMMENT ON COLUMN test_sessions.review_status IS 'Status: pending, claimed, in_review, completed';
COMMENT ON COLUMN test_sessions.priority IS 'Higher number = higher priority';
COMMENT ON COLUMN clinical_reports.digital_signature IS 'Digital signature for legal reports';
COMMENT ON COLUMN clinical_reports.revoked IS 'Whether the legal report has been revoked';
