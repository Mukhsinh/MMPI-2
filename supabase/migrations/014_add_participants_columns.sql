-- Migration: Add missing columns to participants table
-- Created: 2026-01-27

-- Add phone column
ALTER TABLE participants 
ADD COLUMN IF NOT EXISTS phone TEXT;

-- Add address column
ALTER TABLE participants 
ADD COLUMN IF NOT EXISTS address TEXT;

-- Add test_mode column
ALTER TABLE participants 
ADD COLUMN IF NOT EXISTS test_mode TEXT CHECK (test_mode IN ('online', 'ljk'));

-- Add index for test_mode
CREATE INDEX IF NOT EXISTS idx_participants_test_mode ON participants(test_mode);

-- Comments
COMMENT ON COLUMN participants.phone IS 'Participant phone number';
COMMENT ON COLUMN participants.address IS 'Participant address';
COMMENT ON COLUMN participants.test_mode IS 'Test mode: online or ljk (offline)';
