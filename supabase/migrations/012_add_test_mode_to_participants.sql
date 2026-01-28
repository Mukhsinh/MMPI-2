-- Add test_mode column to participants table
-- This allows tracking whether participant uses online test or LJK (paper-based)

-- Add phone and address columns if not exists
ALTER TABLE participants 
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS address TEXT;

-- Add test_mode column
ALTER TABLE participants 
ADD COLUMN test_mode VARCHAR(10) DEFAULT 'online' CHECK (test_mode IN ('online', 'ljk'));

-- Add comments
COMMENT ON COLUMN participants.phone IS 'Nomor telepon peserta (opsional)';
COMMENT ON COLUMN participants.address IS 'Alamat lengkap peserta (opsional)';
COMMENT ON COLUMN participants.test_mode IS 'Mode test: online atau LJK (Lembar Jawaban Komputer)';

-- Update existing records to have default value
UPDATE participants SET test_mode = 'online' WHERE test_mode IS NULL;

-- Make column NOT NULL after setting defaults
ALTER TABLE participants ALTER COLUMN test_mode SET NOT NULL;
