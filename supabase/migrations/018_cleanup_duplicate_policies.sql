-- Migration: Cleanup Duplicate RLS Policies
-- Created: 2026-01-28
-- Purpose: Remove duplicate and conflicting policies, keep only necessary ones

-- ============================================
-- PARTICIPANTS TABLE - Remove all policies and recreate clean ones
-- ============================================

DROP POLICY IF EXISTS "Allow all participant reads" ON participants;
DROP POLICY IF EXISTS "Allow participant updates" ON participants;
DROP POLICY IF EXISTS "Allow read access to participants" ON participants;
DROP POLICY IF EXISTS "Allow update access to participants" ON participants;
DROP POLICY IF EXISTS "Anonymous can read own participant data by token" ON participants;
DROP POLICY IF EXISTS "Anonymous can update own participant status" ON participants;
DROP POLICY IF EXISTS "Anonymous can update own test progress" ON participants;
DROP POLICY IF EXISTS "Anonymous can view own participant" ON participants;
DROP POLICY IF EXISTS "Anyone can update participants" ON participants;
DROP POLICY IF EXISTS "Anyone can view participants" ON participants;
DROP POLICY IF EXISTS "Staff can access participants" ON participants;
DROP POLICY IF EXISTS "Staff can delete participants" ON participants;
DROP POLICY IF EXISTS "Staff can insert participants" ON participants;
DROP POLICY IF EXISTS "Staff can manage all participants" ON participants;

-- Create clean policies for participants
-- 1. Anyone can read (for token-based access)
CREATE POLICY "public_read_participants" ON participants
  FOR SELECT 
  TO public
  USING (true);

-- 2. Anyone can update (for test progress updates)
CREATE POLICY "public_update_participants" ON participants
  FOR UPDATE 
  TO public
  USING (true)
  WITH CHECK (true);

-- 3. Staff can do everything (INSERT, DELETE, etc.)
CREATE POLICY "staff_all_participants" ON participants
  FOR ALL 
  TO authenticated
  USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- ============================================
-- TEST SESSIONS TABLE - Remove all policies and recreate clean ones
-- ============================================

DROP POLICY IF EXISTS "Allow all test session operations" ON test_sessions;
DROP POLICY IF EXISTS "Allow insert access to test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Allow read access to test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Allow update access to test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Anonymous can create test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Anonymous can update own test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Anonymous can view own test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Anyone can create test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Anyone can update test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Anyone can view test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Staff can access all test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Staff can delete test sessions" ON test_sessions;
DROP POLICY IF EXISTS "Staff can manage all test sessions" ON test_sessions;

-- Create clean policies for test_sessions
-- 1. Anyone can read (for token-based access)
CREATE POLICY "public_read_test_sessions" ON test_sessions
  FOR SELECT 
  TO public
  USING (true);

-- 2. Anyone can insert (for creating new test sessions)
CREATE POLICY "public_insert_test_sessions" ON test_sessions
  FOR INSERT 
  TO public
  WITH CHECK (true);

-- 3. Anyone can update (for saving answers)
CREATE POLICY "public_update_test_sessions" ON test_sessions
  FOR UPDATE 
  TO public
  USING (true)
  WITH CHECK (true);

-- 4. Staff can do everything (including DELETE)
CREATE POLICY "staff_all_test_sessions" ON test_sessions
  FOR ALL 
  TO authenticated
  USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON POLICY "public_read_participants" ON participants IS 
  'Allow public read access for token-based participant lookup';

COMMENT ON POLICY "public_update_participants" ON participants IS 
  'Allow public update access for test status updates via token';

COMMENT ON POLICY "staff_all_participants" ON participants IS 
  'Allow authenticated staff full access to participants';

COMMENT ON POLICY "public_read_test_sessions" ON test_sessions IS 
  'Allow public read access for token-based test session lookup';

COMMENT ON POLICY "public_insert_test_sessions" ON test_sessions IS 
  'Allow public insert access for creating test sessions via token';

COMMENT ON POLICY "public_update_test_sessions" ON test_sessions IS 
  'Allow public update access for saving test answers via token';

COMMENT ON POLICY "staff_all_test_sessions" ON test_sessions IS 
  'Allow authenticated staff full access to test sessions';
