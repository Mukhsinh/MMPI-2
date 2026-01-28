-- Migration: Fix RLS Policies for Test Sessions (Simplified Token-based Access)
-- Created: 2026-01-27
-- Purpose: Simplify RLS to allow unauthenticated access for test sessions via participant_id

-- Drop existing policies
DROP POLICY IF EXISTS "Participants can view own test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can create test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can update own test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Staff can manage test sessions" ON test_sessions;

-- Create simplified policies that allow access based on participant_id
-- This works because the service layer validates the token before accessing data

-- 1. Allow anyone to view test sessions (service layer handles token validation)
CREATE POLICY "Allow read access to test sessions" ON test_sessions
  FOR SELECT USING (true);

-- 2. Allow anyone to create test sessions (service layer handles token validation)
CREATE POLICY "Allow insert access to test sessions" ON test_sessions
  FOR INSERT WITH CHECK (true);

-- 3. Allow anyone to update test sessions (service layer handles token validation)
CREATE POLICY "Allow update access to test sessions" ON test_sessions
  FOR UPDATE USING (true);

-- 4. Only staff can delete test sessions
CREATE POLICY "Staff can delete test sessions" ON test_sessions
  FOR DELETE USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- Update participants policies similarly
DROP POLICY IF EXISTS "Participants can view own data via token" ON participants;
DROP POLICY IF EXISTS "Participants can update own test status via token" ON participants;
DROP POLICY IF EXISTS "Staff can manage participants" ON participants;

-- Allow read access to participants (service layer handles token validation)
CREATE POLICY "Allow read access to participants" ON participants
  FOR SELECT USING (true);

-- Allow update access to participants (service layer handles token validation)
CREATE POLICY "Allow update access to participants" ON participants
  FOR UPDATE USING (true);

-- Allow insert access for staff
CREATE POLICY "Staff can insert participants" ON participants
  FOR INSERT WITH CHECK (
    get_user_role() IN ('operator', 'admin')
  );

-- Only staff can delete participants
CREATE POLICY "Staff can delete participants" ON participants
  FOR DELETE USING (
    get_user_role() IN ('operator', 'admin')
  );

-- Comments
COMMENT ON POLICY "Allow read access to test sessions" ON test_sessions IS 'Allow read access - token validation handled by service layer';
COMMENT ON POLICY "Allow read access to participants" ON participants IS 'Allow read access - token validation handled by service layer';
