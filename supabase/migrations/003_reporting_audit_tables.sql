-- Migration: Reporting and Audit Tables
-- Created: 2026-01-25

-- Clinical Notes Table
CREATE TABLE clinical_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  test_session_id UUID REFERENCES test_sessions(id),
  note_text TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clinical Reports Table
CREATE TABLE clinical_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES patients(id),
  report_type TEXT NOT NULL CHECK (report_type IN ('clinical', 'forensic', 'employment')),
  automated_interpretation TEXT NOT NULL,
  custom_interpretation TEXT,
  psychogram_image_url TEXT,
  pdf_url TEXT,
  generated_by UUID REFERENCES auth.users(id),
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  published BOOLEAN DEFAULT FALSE,
  verification_code TEXT UNIQUE
);

-- OMR Scans Table
CREATE TABLE omr_scans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'review_needed', 'completed', 'failed')),
  extracted_answers JSONB,
  flagged_questions INTEGER[],
  processed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Logs Table
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  action_type TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  details JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_clinical_notes_patient ON clinical_notes(patient_id);
CREATE INDEX idx_clinical_notes_session ON clinical_notes(test_session_id);
CREATE INDEX idx_clinical_notes_created_by ON clinical_notes(created_by);
CREATE INDEX idx_clinical_reports_session ON clinical_reports(test_session_id);
CREATE INDEX idx_clinical_reports_patient ON clinical_reports(patient_id);
CREATE INDEX idx_clinical_reports_type ON clinical_reports(report_type);
CREATE INDEX idx_clinical_reports_published ON clinical_reports(published);
CREATE INDEX idx_clinical_reports_verification ON clinical_reports(verification_code);
CREATE INDEX idx_omr_scans_participant ON omr_scans(participant_id);
CREATE INDEX idx_omr_scans_status ON omr_scans(processing_status);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_action ON audit_logs(action_type);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- Comments
COMMENT ON TABLE clinical_notes IS 'Clinical notes added by psychiatrists';
COMMENT ON TABLE clinical_reports IS 'Generated clinical reports with interpretations';
COMMENT ON TABLE omr_scans IS 'OMR scan processing for physical answer sheets';
COMMENT ON TABLE audit_logs IS 'System audit trail for all user actions';
