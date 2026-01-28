-- Migration: Simplify RLS for Test Sessions (Allow Anonymous Access)
-- Created: 2026-01-27
-- Purpose: Allow participants to access test sessions without authentication

-- Drop all existing policies
DROP POLICY IF EXISTS "Participants can view own test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can create test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can update own test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Staff can manage test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Participants can view own data via token" ON participants;
DROP POLICY IF EXISTS "Participants can update own test status via token" ON participants;
DROP POLICY IF EXISTS "Staff can manage participants" ON participants;

-- Test Sessions: Allow all operations (will be controlled by application logic)
CREATE POLICY "Allow all test session operations" ON test_sessions
  FOR ALL USING (true) WITH CHECK (true);

-- Participants: Allow all read operations
CREATE POLICY "Allow all participant reads" ON participants
  FOR SELECT USING (true);

-- Participants: Allow updates (for test status)
CREATE POLICY "Allow participant updates" ON participants
  FOR UPDATE USING (true) WITH CHECK (true);

-- Staff can manage all participants
CREATE POLICY "Staff can manage participants" ON participants
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- Questions: Allow all reads (needed for test)
DROP POLICY IF EXISTS "Authenticated users can view questions" ON questions;
CREATE POLICY "Allow all question reads" ON questions
  FOR SELECT USING (true);

-- Comments
COMMENT ON POLICY "Allow all test session operations" ON test_sessions IS 'Allow all operations on test sessions - security handled by application';
COMMENT ON POLICY "Allow all participant reads" ON participants IS 'Allow reading participant data - security handled by application';
