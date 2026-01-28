-- Migration: Fix Anonymous Test Access
-- Created: 2026-01-28
-- Purpose: Allow anonymous participants to access test sessions using token validation in application layer

-- Drop restrictive questions policy
DROP POLICY IF EXISTS "Authenticated users can view questions" ON questions;

-- Allow anonymous read access to questions (needed for test)
CREATE POLICY "Public can view questions" ON questions
  FOR SELECT TO public USING (true);

