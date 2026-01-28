-- Migration: Fix RLS Policies for Test Sessions (Token-based Access)
-- Created: 2026-01-27
-- Purpose: Allow participants to access test sessions using token without authentication

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Staff can view test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Staff can manage test sessions" ON test_sessions;

-- Create new policies that allow token-based access

-- 1. Allow participants to view their own test session via token
CREATE POLICY "Participants can view own test session via token" ON test_sessions
  FOR SELECT USING (
    participant_id IN (
      SELECT id FROM participants WHERE test_token = current_setting('request.headers', true)::json->>'x-test-token'
    )
    OR get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- 2. Allow participants to create test session via token
CREATE POLICY "Participants can create test session via token" ON test_sessions
  FOR INSERT WITH CHECK (
    participant_id IN (
      SELECT id FROM participants WHERE test_token = current_setting('request.headers', true)::json->>'x-test-token'
    )
    OR get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- 3. Allow participants to update their own test session via token
CREATE POLICY "Participants can update own test session via token" ON test_sessions
  FOR UPDATE USING (
    participant_id IN (
      SELECT id FROM participants WHERE test_token = current_setting('request.headers', true)::json->>'x-test-token'
    )
    OR get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- 4. Staff can manage all test sessions
CREATE POLICY "Staff can manage test sessions" ON test_sessions
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- Update participants policies to allow token-based access
DROP POLICY IF EXISTS "Staff can view participants" ON participants;
DROP POLICY IF EXISTS "Operators and admins can manage participants" ON participants;

-- Allow participants to view their own data via token
CREATE POLICY "Participants can view own data via token" ON participants
  FOR SELECT USING (
    test_token = current_setting('request.headers', true)::json->>'x-test-token'
    OR get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- Allow participants to update their own test status via token
CREATE POLICY "Participants can update own test status via token" ON participants
  FOR UPDATE USING (
    test_token = current_setting('request.headers', true)::json->>'x-test-token'
  )
  WITH CHECK (
    test_token = current_setting('request.headers', true)::json->>'x-test-token'
  );

-- Staff can manage all participants
CREATE POLICY "Staff can manage participants" ON participants
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- Comments
COMMENT ON POLICY "Participants can view own test session via token" ON test_sessions IS 'Allow participants to access their test session using token';
COMMENT ON POLICY "Participants can view own data via token" ON participants IS 'Allow participants to view their data using token';
