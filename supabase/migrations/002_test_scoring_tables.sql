-- Migration: Test and Scoring Tables
-- Created: 2026-01-25

-- Test Sessions Table
CREATE TABLE test_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_id UUID REFERENCES participants(id),
  patient_id UUID REFERENCES patients(id),
  test_type TEXT DEFAULT 'mmpi2',
  answers JSONB NOT NULL DEFAULT '[]',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'scored'))
);

-- Questions Table (static data for MMPI-2)
CREATE TABLE questions (
  number INTEGER PRIMARY KEY CHECK (number >= 1 AND number <= 567),
  text TEXT NOT NULL,
  keyed_direction BOOLEAN NOT NULL,
  scales TEXT[] NOT NULL
);

-- Raw Scores Table
CREATE TABLE raw_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  scale_name TEXT NOT NULL,
  raw_score INTEGER NOT NULL,
  calculated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(test_session_id, scale_name)
);

-- Norm Tables (create first before t_scores references it)
CREATE TABLE norm_tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'all')),
  age_min INTEGER NOT NULL,
  age_max INTEGER NOT NULL,
  population_type TEXT NOT NULL,
  scale_name TEXT NOT NULL,
  conversion_data JSONB NOT NULL,
  version INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

-- T-Scores Table
CREATE TABLE t_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  scale_name TEXT NOT NULL,
  raw_score INTEGER NOT NULL,
  t_score NUMERIC(5,2) NOT NULL,
  norm_table_id UUID REFERENCES norm_tables(id),
  calculated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(test_session_id, scale_name)
);

-- Indexes
CREATE INDEX idx_test_sessions_participant ON test_sessions(participant_id);
CREATE INDEX idx_test_sessions_patient ON test_sessions(patient_id);
CREATE INDEX idx_test_sessions_status ON test_sessions(status);
CREATE INDEX idx_raw_scores_session ON raw_scores(test_session_id);
CREATE INDEX idx_raw_scores_scale ON raw_scores(scale_name);
CREATE INDEX idx_t_scores_session ON t_scores(test_session_id);
CREATE INDEX idx_t_scores_scale ON t_scores(scale_name);
CREATE INDEX idx_norm_tables_gender_age ON norm_tables(gender, age_min, age_max);
CREATE INDEX idx_norm_tables_scale ON norm_tables(scale_name);

-- Comments
COMMENT ON TABLE test_sessions IS 'Test sessions tracking participant test progress';
COMMENT ON TABLE questions IS 'MMPI-2 question bank (567 questions)';
COMMENT ON TABLE raw_scores IS 'Raw scores calculated from test answers';
COMMENT ON TABLE t_scores IS 'T-scores converted from raw scores using norm tables';
COMMENT ON TABLE norm_tables IS 'Norm tables for T-score conversion';
