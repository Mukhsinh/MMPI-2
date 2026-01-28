-- Add columns for legal report functionality
ALTER TABLE clinical_reports
ADD COLUMN IF NOT EXISTS digital_signature TEXT,
ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS revoked BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS revoked_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS revocation_reason TEXT;

-- Create index for verification code lookups
CREATE INDEX IF NOT EXISTS idx_clinical_reports_verification_code 
ON clinical_reports(verification_code) 
WHERE verification_code IS NOT NULL;

-- Create index for published legal reports
CREATE INDEX IF NOT EXISTS idx_clinical_reports_published 
ON clinical_reports(published, report_type, published_at DESC) 
WHERE published = TRUE;

-- Add constraint to prevent modification of published reports
CREATE OR REPLACE FUNCTION prevent_published_report_modification()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.published = TRUE AND NEW.published = TRUE THEN
    -- Allow only revocation fields to be updated
    IF (OLD.automated_interpretation IS DISTINCT FROM NEW.automated_interpretation OR
        OLD.custom_interpretation IS DISTINCT FROM NEW.custom_interpretation OR
        OLD.pdf_url IS DISTINCT FROM NEW.pdf_url OR
        OLD.verification_code IS DISTINCT FROM NEW.verification_code OR
        OLD.digital_signature IS DISTINCT FROM NEW.digital_signature) THEN
      RAISE EXCEPTION 'Laporan yang telah dipublikasikan tidak dapat dimodifikasi';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_published_report_modification_trigger
BEFORE UPDATE ON clinical_reports
FOR EACH ROW
EXECUTE FUNCTION prevent_published_report_modification();

-- Add comment
COMMENT ON COLUMN clinical_reports.digital_signature IS 'Digital signature for legal reports';
COMMENT ON COLUMN clinical_reports.published_at IS 'Timestamp when report was published';
COMMENT ON COLUMN clinical_reports.revoked IS 'Whether the legal report has been revoked';
COMMENT ON COLUMN clinical_reports.revoked_at IS 'Timestamp when report was revoked';
COMMENT ON COLUMN clinical_reports.revoked_by IS 'User who revoked the report';
COMMENT ON COLUMN clinical_reports.revocation_reason IS 'Reason for revoking the report';
