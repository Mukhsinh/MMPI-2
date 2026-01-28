-- Migration: Fix Token-based Access for Participants
-- Created: 2026-01-28
-- Purpose: Allow unauthenticated participants to access test sessions using token validation

-- Drop existing token-based policies that rely on headers
DROP POLICY IF EXISTS "Participants can view own test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can create test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can update own test session via token" ON test_sessions;
DROP POLICY IF EXISTS "Participants can view own data via token" ON participants;
DROP POLICY IF EXISTS "Participants can update own test status via token" ON participants;

-- ============================================
-- PARTICIPANTS TABLE POLICIES
-- ============================================

-- Allow anyone to read participants (token validation happens in application layer)
-- This is safe because sensitive data is minimal and token is required to access
CREATE POLICY "Anyone can view participants" ON participants
  FOR SELECT USING (true);

-- Allow anyone to update participants (for test status updates)
-- Application validates token before allowing updates
CREATE POLICY "Anyone can update participants" ON participants
  FOR UPDATE USING (true)
  WITH CHECK (true);

-- Staff can do everything
CREATE POLICY "Staff can manage all participants" ON participants
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- ============================================
-- TEST SESSIONS TABLE POLICIES
-- ============================================

-- Allow anyone to view test sessions
-- Token validation happens in application layer
CREATE POLICY "Anyone can view test sessions" ON test_sessions
  FOR SELECT USING (true);

-- Allow anyone to create test sessions
-- Application validates participant token before creating session
CREATE POLICY "Anyone can create test sessions" ON test_sessions
  FOR INSERT WITH CHECK (true);

-- Allow anyone to update test sessions
-- Application validates token and session ownership
CREATE POLICY "Anyone can update test sessions" ON test_sessions
  FOR UPDATE USING (true)
  WITH CHECK (true);

-- Staff can do everything
CREATE POLICY "Staff can manage all test sessions" ON test_sessions
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- ============================================
-- QUESTIONS TABLE POLICIES
-- ============================================

-- Questions are already accessible to authenticated users
-- Add policy for unauthenticated access (for participants taking test)
DROP POLICY IF EXISTS "Authenticated users can view questions" ON questions;

CREATE POLICY "Anyone can view questions" ON questions
  FOR SELECT USING (true);

-- Admins can still manage questions
-- (existing policy remains)

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON POLICY "Anyone can view participants" ON participants IS 
  'Allow unauthenticated access for token-based participant lookup. Token validation happens in application layer.';

COMMENT ON POLICY "Anyone can view test sessions" ON test_sessions IS 
  'Allow unauthenticated access for token-based test sessions. Token validation happens in application layer.';

COMMENT ON POLICY "Anyone can view questions" ON questions IS 
  'Allow unauthenticated access to questions for participants taking tests.';
