-- Migration: Row Level Security Policies
-- Created: 2026-01-25

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE t_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE norm_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE omr_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- User Profiles Policies
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON user_profiles
  FOR SELECT USING (get_user_role() = 'admin');

CREATE POLICY "Admins can insert profiles" ON user_profiles
  FOR INSERT WITH CHECK (get_user_role() = 'admin');

CREATE POLICY "Admins can update profiles" ON user_profiles
  FOR UPDATE USING (get_user_role() = 'admin');

-- Batches Policies
CREATE POLICY "Staff can view batches" ON batches
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "Operators and admins can manage batches" ON batches
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin')
  );

-- Participants Policies
CREATE POLICY "Staff can view participants" ON participants
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "Operators and admins can manage participants" ON participants
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin')
  );

-- Patients Policies
CREATE POLICY "Psikiater and admin can view patients" ON patients
  FOR SELECT USING (
    get_user_role() IN ('psikiater', 'admin')
  );

CREATE POLICY "Psikiater and admin can manage patients" ON patients
  FOR ALL USING (
    get_user_role() IN ('psikiater', 'admin')
  );

-- Test Sessions Policies
CREATE POLICY "Staff can view test sessions" ON test_sessions
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "Staff can manage test sessions" ON test_sessions
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

-- Questions Policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view questions" ON questions
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage questions" ON questions
  FOR ALL USING (get_user_role() = 'admin');

-- Raw Scores Policies
CREATE POLICY "Staff can view raw scores" ON raw_scores
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "System can insert raw scores" ON raw_scores
  FOR INSERT WITH CHECK (true);

-- T-Scores Policies
CREATE POLICY "Staff can view t-scores" ON t_scores
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "System can insert t-scores" ON t_scores
  FOR INSERT WITH CHECK (true);

-- Norm Tables Policies
CREATE POLICY "Staff can view norm tables" ON norm_tables
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "Admins can manage norm tables" ON norm_tables
  FOR ALL USING (get_user_role() = 'admin');

-- Clinical Notes Policies
CREATE POLICY "Psikiater and admin can view clinical notes" ON clinical_notes
  FOR SELECT USING (
    get_user_role() IN ('psikiater', 'admin')
  );

CREATE POLICY "Psikiater and admin can manage clinical notes" ON clinical_notes
  FOR ALL USING (
    get_user_role() IN ('psikiater', 'admin')
  );

-- Clinical Reports Policies
CREATE POLICY "Psikiater and admin can view reports" ON clinical_reports
  FOR SELECT USING (
    get_user_role() IN ('psikiater', 'admin')
  );

CREATE POLICY "Psikiater and admin can manage reports" ON clinical_reports
  FOR ALL USING (
    get_user_role() IN ('psikiater', 'admin')
  );

-- OMR Scans Policies
CREATE POLICY "Staff can view omr scans" ON omr_scans
  FOR SELECT USING (
    get_user_role() IN ('operator', 'admin', 'psikiater')
  );

CREATE POLICY "Operators and admins can manage omr scans" ON omr_scans
  FOR ALL USING (
    get_user_role() IN ('operator', 'admin')
  );

-- Audit Logs Policies
CREATE POLICY "Admins can view audit logs" ON audit_logs
  FOR SELECT USING (get_user_role() = 'admin');

CREATE POLICY "System can insert audit logs" ON audit_logs
  FOR INSERT WITH CHECK (true);

-- Comments
COMMENT ON FUNCTION get_user_role() IS 'Helper function to get current user role';
