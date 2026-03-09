# Design Document - Sistem MMPI-2

## Overview

Sistem MMPI-2 adalah aplikasi web full-stack yang dibangun dengan arsitektur modern menggunakan React TypeScript untuk frontend dan Supabase (PostgreSQL + Auth + Storage) untuk backend. Sistem ini dirancang untuk menangani seluruh siklus hidup tes psikodiagnostik MMPI-2, dari administrasi tes hingga pembuatan laporan klinis profesional.

### Technology Stack

**Frontend:**
- React 19.2 dengan TypeScript
- Vite sebagai build tool
- React Router DOM untuk routing
- Tailwind CSS untuk styling
- Lucide React untuk icons
- Chart.js atau Recharts untuk visualisasi psychogram

**Backend:**
- Supabase (PostgreSQL database)
- Supabase Auth untuk autentikasi
- Supabase Storage untuk file uploads (OMR scans, reports)
- Supabase Edge Functions untuk business logic kompleks
- Row Level Security (RLS) untuk authorization

**Additional Services:**
- PDF generation: jsPDF atau react-pdf
- OMR Processing: Custom image processing atau Tesseract.js
- Chart rendering: Chart.js atau Recharts

### Design Principles

1. **Security First**: Semua data sensitif dilindungi dengan RLS dan encryption
2. **Performance**: Lazy loading, code splitting, dan caching untuk performa optimal
3. **Scalability**: Arsitektur yang dapat menangani ribuan concurrent users
4. **Maintainability**: Kode modular dengan separation of concerns
5. **User Experience**: Interface intuitif dengan feedback yang jelas

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
    end
    
    subgraph "Frontend Layer"
        React[React App]
        Router[React Router]
        State[State Management]
        UI[UI Components]
    end
    
    subgraph "Backend Layer - Supabase"
        Auth[Supabase Auth]
        DB[(PostgreSQL Database)]
        Storage[Supabase Storage]
        EdgeFn[Edge Functions]
        RLS[Row Level Security]
    end
    
    subgraph "External Services"
        PDF[PDF Generator]
        OMR[OMR Processor]
    end
    
    Browser --> React
    React --> Router
    React --> State
    React --> UI
    
    React --> Auth
    React --> DB
    React --> Storage
    React --> EdgeFn
    
    EdgeFn --> DB
    EdgeFn --> Storage
    EdgeFn --> PDF
    EdgeFn --> OMR
    
    DB --> RLS
```

### Application Flow

1. **Authentication Flow**: User login → Supabase Auth → JWT token → RLS policies applied
2. **Test Administration Flow**: Create batch → Generate tokens → Participants take test → Answers saved → Scoring triggered
3. **OMR Processing Flow**: Upload scan → Image processing → Answer extraction → Manual review → Save answers → Scoring
4. **Reporting Flow**: Select test → Generate psychogram → Add interpretation → Generate PDF → Store in database

## Components and Interfaces

### Frontend Component Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Table.tsx
│   │   ├── Card.tsx
│   │   └── LoadingSpinner.tsx
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── RoleGuard.tsx
│   ├── batch/
│   │   ├── BatchCard.tsx
│   │   ├── BatchForm.tsx
│   │   ├── ParticipantList.tsx
│   │   └── BatchStats.tsx
│   ├── test/
│   │   ├── QuestionCard.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── TestNavigation.tsx
│   │   └── TestSubmission.tsx
│   ├── omr/
│   │   ├── ImageUploader.tsx
│   │   ├── AnswerGrid.tsx
│   │   ├── ManualReview.tsx
│   │   └── ScanPreview.tsx
│   ├── patient/
│   │   ├── PatientCard.tsx
│   │   ├── PatientForm.tsx
│   │   ├── ClinicalNotes.tsx
│   │   └── TestHistory.tsx
│   ├── psychogram/
│   │   ├── PsychogramChart.tsx
│   │   ├── ScaleTooltip.tsx
│   │   └── ChartLegend.tsx
│   ├── report/
│   │   ├── ReportTemplate.tsx
│   │   ├── InterpretationEditor.tsx
│   │   └── ReportPreview.tsx
│   └── dashboard/
│       ├── StatCard.tsx
│       ├── ActivityChart.tsx
│       └── QuickActions.tsx
├── pages/
│   ├── auth/
│   │   ├── Login.tsx
│   │   └── ForgotPassword.tsx
│   ├── Dashboard.tsx
│   ├── batches/
│   │   ├── BatchDashboard.tsx
│   │   ├── BatchDetail.tsx
│   │   └── OMRProcessor.tsx
│   ├── patients/
│   │   ├── PatientList.tsx
│   │   └── PatientProfile.tsx
│   ├── test/
│   │   └── OnlineTest.tsx
│   ├── reports/
│   │   ├── ClinicalReport.tsx
│   │   └── LegalReport.tsx
│   ├── tools/
│   │   └── LJKGenerator.tsx
│   ├── settings/
│   │   ├── NormSettings.tsx
│   │   ├── UserManagement.tsx
│   │   └── SystemSettings.tsx
│   ├── help/
│   │   └── HelpCenter.tsx
│   └── portal/
│       └── ParticipantPortal.tsx
├── contexts/
│   ├── AuthContext.tsx
│   ├── BatchContext.tsx
│   └── ThemeContext.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useSupabase.ts
│   ├── useBatch.ts
│   ├── usePatient.ts
│   └── useScoring.ts
├── services/
│   ├── supabase.ts
│   ├── auth.service.ts
│   ├── batch.service.ts
│   ├── test.service.ts
│   ├── scoring.service.ts
│   ├── omr.service.ts
│   ├── report.service.ts
│   └── patient.service.ts
├── utils/
│   ├── scoring.ts
│   ├── validation.ts
│   ├── formatting.ts
│   └── constants.ts
└── types/
    ├── auth.types.ts
    ├── batch.types.ts
    ├── test.types.ts
    ├── patient.types.ts
    ├── scoring.types.ts
    └── database.types.ts
```

### Key Interfaces and Types

```typescript
// User and Authentication
interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'psikiater' | 'operator' | 'peserta';
  created_at: string;
  updated_at: string;
}

interface AuthSession {
  user: User;
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

// Batch Management
interface Batch {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  test_type: 'mmpi2';
  status: 'active' | 'closed' | 'archived';
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface Participant {
  id: string;
  batch_id: string;
  name: string;
  email: string;
  gender: 'male' | 'female';
  age: number;
  test_token: string;
  test_status: 'pending' | 'in_progress' | 'completed';
  test_started_at?: string;
  test_completed_at?: string;
  created_at: string;
}

// Test and Answers
interface TestSession {
  id: string;
  participant_id: string;
  patient_id?: string;
  test_type: 'mmpi2';
  answers: TestAnswer[];
  started_at: string;
  completed_at?: string;
  status: 'in_progress' | 'completed' | 'scored';
}

interface TestAnswer {
  question_number: number;
  answer: boolean; // true = Benar, false = Salah
  answered_at: string;
}

interface Question {
  number: number;
  text: string;
  keyed_direction: boolean; // true if answer "Benar" contributes to scale
  scales: string[]; // which scales this question contributes to
}

// Scoring
interface RawScore {
  test_session_id: string;
  scale_name: string;
  raw_score: number;
  calculated_at: string;
}

interface TScore {
  test_session_id: string;
  scale_name: string;
  raw_score: number;
  t_score: number;
  norm_table_id: string;
  calculated_at: string;
}

interface NormTable {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'all';
  age_min: number;
  age_max: number;
  population_type: string;
  scale_name: string;
  conversion_data: NormConversion[];
  created_at: string;
  version: number;
}

interface NormConversion {
  raw_score: number;
  t_score: number;
}

// Patient Management
interface Patient {
  id: string;
  name: string;
  date_of_birth: string;
  gender: 'male' | 'female';
  email?: string;
  phone?: string;
  address?: string;
  medical_history?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface ClinicalNote {
  id: string;
  patient_id: string;
  test_session_id?: string;
  note_text: string;
  created_by: string;
  created_at: string;
}

// Reports
interface ClinicalReport {
  id: string;
  test_session_id: string;
  patient_id: string;
  report_type: 'clinical' | 'forensic' | 'employment';
  automated_interpretation: string;
  custom_interpretation?: string;
  psychogram_image_url: string;
  pdf_url?: string;
  generated_by: string;
  generated_at: string;
  published: boolean;
  verification_code?: string;
}

// OMR Processing
interface OMRScan {
  id: string;
  participant_id: string;
  image_url: string;
  processing_status: 'pending' | 'processing' | 'review_needed' | 'completed' | 'failed';
  extracted_answers?: TestAnswer[];
  flagged_questions?: number[];
  processed_at?: string;
  reviewed_by?: string;
  reviewed_at?: string;
}

// Audit Log
interface AuditLog {
  id: string;
  user_id: string;
  action_type: string;
  resource_type: string;
  resource_id: string;
  details: Record<string, any>;
  ip_address: string;
  user_agent: string;
  created_at: string;
}
```

## Data Models

### Database Schema

```sql
-- Users and Authentication (managed by Supabase Auth)
-- Extended user profile
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'psikiater', 'operator', 'peserta')),
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Batches
CREATE TABLE batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  test_type TEXT DEFAULT 'mmpi2',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed', 'archived')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Participants
CREATE TABLE participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID REFERENCES batches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  age INTEGER NOT NULL,
  test_token TEXT UNIQUE NOT NULL,
  test_status TEXT DEFAULT 'pending' CHECK (test_status IN ('pending', 'in_progress', 'completed')),
  test_started_at TIMESTAMPTZ,
  test_completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Patients
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  email TEXT,
  phone TEXT,
  address TEXT,
  medical_history TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Test Sessions
CREATE TABLE test_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID REFERENCES participants(id),
  patient_id UUID REFERENCES patients(id),
  test_type TEXT DEFAULT 'mmpi2',
  answers JSONB NOT NULL DEFAULT '[]',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'scored'))
);

-- Questions (static data)
CREATE TABLE questions (
  number INTEGER PRIMARY KEY,
  text TEXT NOT NULL,
  keyed_direction BOOLEAN NOT NULL,
  scales TEXT[] NOT NULL
);

-- Raw Scores
CREATE TABLE raw_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  scale_name TEXT NOT NULL,
  raw_score INTEGER NOT NULL,
  calculated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(test_session_id, scale_name)
);

-- T-Scores
CREATE TABLE t_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_session_id UUID REFERENCES test_sessions(id) ON DELETE CASCADE,
  scale_name TEXT NOT NULL,
  raw_score INTEGER NOT NULL,
  t_score NUMERIC(5,2) NOT NULL,
  norm_table_id UUID REFERENCES norm_tables(id),
  calculated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(test_session_id, scale_name)
);

-- Norm Tables
CREATE TABLE norm_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Clinical Notes
CREATE TABLE clinical_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  test_session_id UUID REFERENCES test_sessions(id),
  note_text TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clinical Reports
CREATE TABLE clinical_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- OMR Scans
CREATE TABLE omr_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- Audit Logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  action_type TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  details JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_participants_batch ON participants(batch_id);
CREATE INDEX idx_participants_token ON participants(test_token);
CREATE INDEX idx_test_sessions_participant ON test_sessions(participant_id);
CREATE INDEX idx_test_sessions_patient ON test_sessions(patient_id);
CREATE INDEX idx_raw_scores_session ON raw_scores(test_session_id);
CREATE INDEX idx_t_scores_session ON t_scores(test_session_id);
CREATE INDEX idx_clinical_notes_patient ON clinical_notes(patient_id);
CREATE INDEX idx_clinical_reports_session ON clinical_reports(test_session_id);
CREATE INDEX idx_omr_scans_participant ON omr_scans(participant_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE raw_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE t_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE norm_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE omr_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- User Profiles: Users can read their own profile, admins can read all
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON user_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Batches: Operators and admins can manage, psikiater can view
CREATE POLICY "Operators can manage batches" ON batches
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role IN ('operator', 'admin')
    )
  );

CREATE POLICY "Psikiater can view batches" ON batches
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'psikiater'
    )
  );

-- Participants: Accessible by operators, admins, and psikiater
CREATE POLICY "Staff can access participants" ON participants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role IN ('operator', 'admin', 'psikiater')
    )
  );

-- Test Sessions: Participants can access their own, staff can access all
CREATE POLICY "Participants can access own test" ON test_sessions
  FOR ALL USING (
    participant_id IN (
      SELECT id FROM participants WHERE test_token = current_setting('request.jwt.claims', true)::json->>'test_token'
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role IN ('operator', 'admin', 'psikiater')
    )
  );

-- Patients: Only psikiater and admin can access
CREATE POLICY "Psikiater can manage patients" ON patients
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role IN ('psikiater', 'admin')
    )
  );

-- Clinical Reports: Only psikiater and admin can access
CREATE POLICY "Psikiater can manage reports" ON clinical_reports
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role IN ('psikiater', 'admin')
    )
  );

-- Audit Logs: Only admin can view
CREATE POLICY "Admin can view audit logs" ON audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several areas of redundancy:

1. **Serialization Properties (19.2, 19.4, 19.7)**: Properties 19.2 and 19.7 are subsumed by the round-trip property 19.4. The round-trip property comprehensively validates both serialization and deserialization.

2. **Data Persistence Properties**: Multiple properties test that data is "saved" or "stored". These can be consolidated into properties that verify data round-trips through the database.

3. **Logging Properties (12.1, 12.2, 12.3)**: These can be combined into a single comprehensive property about audit logging completeness.

4. **Score Calculation Properties (7.4, 7.5, 7.7)**: These can be combined into a single property about scoring completeness.

The following properties represent the unique, non-redundant set of correctness properties for the system:

### Authentication and Authorization Properties

**Property 1: Valid credentials create sessions**
*For any* valid username and password combination, when a user attempts to log in, the system should create an authenticated session with a valid token.
**Validates: Requirements 1.1**

**Property 2: Invalid credentials are rejected**
*For any* invalid username or password, when a user attempts to log in, the system should reject the login and return an error message.
**Validates: Requirements 1.2**

**Property 3: Role-based access control enforcement**
*For any* authenticated user and protected route, the system should grant access if and only if the user's role has permission for that route.
**Validates: Requirements 1.3, 15.2**

**Property 4: Logout terminates sessions**
*For any* authenticated user, when they log out, the system should invalidate their session token and subsequent requests with that token should be rejected.
**Validates: Requirements 1.4**

**Property 5: User creation assigns roles correctly**
*For any* new user account created by an admin with a specified role, the system should store the user with that exact role.
**Validates: Requirements 1.6, 15.1**

**Property 6: Unauthorized actions are denied and logged**
*For any* user attempting an action they don't have permission for, the system should deny the action and create an audit log entry.
**Validates: Requirements 15.3**

### Batch and Participant Management Properties

**Property 7: Batch creation persists all data**
*For any* batch with name, description, start date, end date, and test type, when an operator creates the batch, retrieving the batch should return all the same data.
**Validates: Requirements 2.1**

**Property 8: Participant tokens are unique**
*For any* set of participants added to batches, all generated test tokens should be unique across the entire system.
**Validates: Requirements 2.2**

**Property 9: Batch statistics are accurate**
*For any* batch, the displayed statistics (total participants, completed tests, pending tests) should match the actual count of participants and their statuses.
**Validates: Requirements 2.3, 2.7**

**Property 10: Batch deletion is soft delete**
*For any* batch that is deleted, the batch and all associated data should still be retrievable from the database (archived, not permanently deleted).
**Validates: Requirements 2.4**

**Property 11: Export data matches source data**
*For any* batch participant list, the exported CSV/Excel data should contain exactly the same participant information as stored in the database.
**Validates: Requirements 2.5, 11.7**

### Test Administration Properties

**Property 12: Valid tokens grant test access**
*For any* valid test token, when a participant accesses the test URL with that token, the system should display the test interface with all 567 questions.
**Validates: Requirements 3.1**

**Property 13: Answers are persisted immediately**
*For any* question answer submitted by a participant, the answer should be immediately retrievable from the database.
**Validates: Requirements 3.2**

**Property 14: Navigation preserves answers**
*For any* test session, when a participant navigates between questions, all previously answered questions should retain their answers.
**Validates: Requirements 3.3**

**Property 15: Progress calculation is accurate**
*For any* test session, the progress indicator should show (number of answered questions / 567) * 100.
**Validates: Requirements 3.4**

**Property 16: Complete tests can be submitted**
*For any* test session with all 567 questions answered, the system should allow submission and mark the test status as completed.
**Validates: Requirements 3.5**

**Property 17: Invalid tokens are rejected**
*For any* invalid or expired test token, when a participant attempts to access a test, the system should deny access and return an error message.
**Validates: Requirements 3.6**

**Property 18: Submitted tests cannot be retaken**
*For any* test that has been submitted, subsequent attempts to access the test with the same token should be denied.
**Validates: Requirements 3.7**

### OMR Processing Properties

**Property 19: Manual corrections are saved**
*For any* OMR scan with flagged questions, when an operator manually corrects answers, the corrected answers should be stored and used for scoring.
**Validates: Requirements 4.3**

**Property 20: Incomplete answers are rejected**
*For any* test answer set with fewer than 567 answers, the system should reject submission and return a validation error.
**Validates: Requirements 4.4, 19.6**

### LJK Generation Properties

**Property 21: LJK identifiers are unique**
*For any* batch of LJKs generated, each LJK should have a unique identifier that can be traced back to a specific participant.
**Validates: Requirements 5.1**

**Property 22: LJK contains participant information**
*For any* generated LJK, the PDF should contain the participant's name, ID, and batch information.
**Validates: Requirements 5.2**

**Property 23: Bulk LJK includes all participants**
*For any* batch, when generating bulk LJKs, the resulting PDF should contain exactly one LJK for each participant in the batch.
**Validates: Requirements 5.4**

**Property 24: LJK customization produces different outputs**
*For any* two different LJK layout configurations (different columns or bubble sizes), the generated PDFs should have different layouts.
**Validates: Requirements 5.6**

### Patient Management Properties

**Property 25: Patient data round-trip**
*For any* patient record created with demographic information, medical history, and contact details, retrieving the patient should return all the same data.
**Validates: Requirements 6.1**

**Property 26: Patient profile shows all related data**
*For any* patient, when viewing their profile, the system should display all test results, clinical notes, and historical data associated with that patient.
**Validates: Requirements 6.2**

**Property 27: Clinical notes have metadata**
*For any* clinical note added by a psikiater, the note should be stored with a timestamp and the ID of the user who created it.
**Validates: Requirements 6.3**

**Property 28: Multiple tests can link to one patient**
*For any* patient, the system should allow linking multiple test sessions to that patient record.
**Validates: Requirements 6.4**

**Property 29: Patient search returns matching records**
*For any* search query (name, ID, or demographic criteria), the system should return all and only the patient records that match the search criteria.
**Validates: Requirements 6.5**

**Property 30: Patient changes are audited**
*For any* modification to a patient record, the system should create an audit log entry with the change details.
**Validates: Requirements 6.6**

**Property 31: Patient access is logged**
*For any* patient record access, the system should create an audit log entry with the user ID and timestamp.
**Validates: Requirements 6.7**

### Scoring Properties

**Property 32: All scales are calculated**
*For any* completed test, the system should calculate raw scores for all 10 clinical scales (Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si) and all validity scales (VRIN, TRIN, F, Fb, Fp, L, K, S).
**Validates: Requirements 7.1, 7.4, 7.5**

**Property 33: Norm table selection matches demographics**
*For any* participant with specific gender and age, the system should select a norm table that matches those demographics for T-score conversion.
**Validates: Requirements 7.2**

**Property 34: T-score conversion is accurate**
*For any* raw score and applicable norm table, the T-score conversion should match the value specified in the norm table (with interpolation if needed).
**Validates: Requirements 7.3**

**Property 35: K-correction is applied correctly**
*For any* test requiring K-correction, the system should apply the K-correction factor to the appropriate clinical scales.
**Validates: Requirements 7.6**

**Property 36: Both score types are stored**
*For any* scored test, the database should contain both raw scores and T-scores for all scales.
**Validates: Requirements 7.7**

### Psychogram Properties

**Property 37: Psychogram shows all scales**
*For any* test result, the psychogram should display data points for all clinical scales and validity scales.
**Validates: Requirements 8.1**

**Property 38: Elevated scales are highlighted**
*For any* scale with T-score ≥ 65, the psychogram should visually highlight that scale differently from non-elevated scales.
**Validates: Requirements 8.3**

**Property 39: Multi-session comparison displays all sessions**
*For any* set of test sessions for the same patient, the comparison psychogram should display data for all selected sessions.
**Validates: Requirements 8.7**

### Clinical Report Properties

**Property 40: Reports are generated as PDFs**
*For any* test result, when a psikiater generates a report, the system should create a PDF document.
**Validates: Requirements 9.1**

**Property 41: Reports contain required elements**
*For any* generated report, the PDF should include patient demographics, test date, and psychogram image.
**Validates: Requirements 9.2**

**Property 42: Automated interpretation matches patterns**
*For any* test result with specific scale elevations, the automated interpretation should include text relevant to those elevated scales.
**Validates: Requirements 9.3**

**Property 43: Custom interpretations are included**
*For any* report with custom interpretation text added by a psikiater, the final PDF should contain that custom text.
**Validates: Requirements 9.4**

**Property 44: Validity assessment is included**
*For any* report, the PDF should include a validity assessment section based on the validity scale scores.
**Validates: Requirements 9.5**

**Property 45: Different templates produce different outputs**
*For any* two different report templates (clinical vs forensic vs employment), the generated PDFs should have different formats and content organization.
**Validates: Requirements 9.6**

**Property 46: Report generation is logged and stored**
*For any* generated report, the system should create an audit log entry and store a copy of the PDF in the patient record.
**Validates: Requirements 9.7**

### Norm Configuration Properties

**Property 47: Norm table validation**
*For any* norm table upload, if the format is invalid, the system should reject the upload and return a descriptive error message.
**Validates: Requirements 10.1**

**Property 48: Multiple norm tables coexist**
*For any* set of norm tables for different demographic groups, the system should store all tables and select the appropriate one based on participant demographics.
**Validates: Requirements 10.2**

**Property 49: Scoring rule changes don't affect historical data**
*For any* change to scoring rules, all previously calculated scores should remain unchanged in the database.
**Validates: Requirements 10.3**

**Property 50: K-correction configuration is applied**
*For any* configured K-correction factor for a clinical scale, the system should use that factor when calculating K-corrected scores.
**Validates: Requirements 10.4**

**Property 51: Automatic norm selection is correct**
*For any* participant with specific demographics, the system should automatically select the norm table that matches those demographics.
**Validates: Requirements 10.5**

**Property 52: Preview matches actual application**
*For any* norm table preview, the T-scores shown in the preview should match the T-scores that would be calculated if the norm table were applied.
**Validates: Requirements 10.6**

**Property 53: Norm table versions are tracked**
*For any* modification to a norm table, the system should create a new version and maintain the version history.
**Validates: Requirements 10.7**

### Dashboard and Statistics Properties

**Property 54: Dashboard counts are accurate**
*For any* dashboard view, the displayed counts (users, batches, patients, completed tests) should match the actual counts in the database.
**Validates: Requirements 11.1**

**Property 55: Date filtering is accurate**
*For any* date range filter applied to statistics, all displayed data should fall within the selected date range.
**Validates: Requirements 11.4**

**Property 56: Rankings are correct**
*For any* ranking display (top users, most active batches), the items should be sorted in descending order by the ranking metric.
**Validates: Requirements 11.5**

**Property 57: Statistical calculations are correct**
*For any* displayed average or distribution, the calculation should match the mathematical definition applied to the underlying data.
**Validates: Requirements 11.6**

### Audit Log Properties

**Property 58: All actions are logged**
*For any* user action in the system, an audit log entry should be created with timestamp, user ID, action type, and affected resources.
**Validates: Requirements 12.1, 12.2, 12.3**

**Property 59: Audit log filtering works correctly**
*For any* filter applied to audit logs (user, action type, date range, resource), the returned logs should match all filter criteria.
**Validates: Requirements 12.4**

**Property 60: Audit logs are immutable**
*For any* audit log entry, attempts to modify or delete the entry should be rejected by the system.
**Validates: Requirements 12.6**

### Psychiatrist Queue Properties

**Property 61: Queue shows only assigned tests**
*For any* psikiater viewing their dashboard, the displayed pending tests should be only those assigned to that psikiater.
**Validates: Requirements 13.1**

**Property 62: Queue sorting is correct**
*For any* sort order applied to the queue (priority, test date, appointment time), the tests should be ordered according to that criterion.
**Validates: Requirements 13.2**

**Property 63: Test claiming updates assignment**
*For any* test claimed by a psikiater, the test should be assigned to that psikiater and removed from the general queue.
**Validates: Requirements 13.3**

**Property 64: Test summaries are accurate**
*For any* test in the queue, the displayed summary statistics should match the actual test data.
**Validates: Requirements 13.4**

**Property 65: Review completion updates status**
*For any* test review completed by a psikiater, the test status should be updated to "completed".
**Validates: Requirements 13.5**

**Property 66: Queue notes are saved**
*For any* note or flag added to a test in the queue, the note should be stored and retrievable.
**Validates: Requirements 13.6**

**Property 67: Queue filtering works correctly**
*For any* filter applied to the queue (batch, test date, demographics), the displayed tests should match all filter criteria.
**Validates: Requirements 13.7**

### Participant Portal Properties

**Property 68: Token validation and routing**
*For any* test token entered by a participant, if the token is valid, the system should redirect to the test page; if invalid, the system should display an error.
**Validates: Requirements 14.2**

**Property 69: Portal status display is accurate**
*For any* participant viewing their portal, the displayed test status and completion percentage should match the actual test data.
**Validates: Requirements 14.3**

**Property 70: Contact requests are submitted**
*For any* contact or assistance request submitted through the portal, the request should be stored in the database.
**Validates: Requirements 14.6**

### RBAC Properties

**Property 71: Custom permissions work**
*For any* user with custom permissions assigned, the system should enforce those custom permissions in addition to or instead of default role permissions.
**Validates: Requirements 15.4**

### Help Center Properties

**Property 72: Help search returns relevant results**
*For any* search query in the help center, the returned articles should contain the search terms in their title or content.
**Validates: Requirements 16.2**

**Property 73: Help article views are tracked**
*For any* help article viewed by a user, the system should increment the view count for that article.
**Validates: Requirements 16.6**

**Property 74: Help content CRUD operations work**
*For any* help article created, updated, or deleted by an admin, the changes should be reflected in the help center.
**Validates: Requirements 16.7**

### Legal Report Properties

**Property 75: Legal reports have signatures and timestamps**
*For any* published legal report, the PDF should contain a digital signature and timestamp.
**Validates: Requirements 17.1**

**Property 76: Legal reports contain required disclaimers**
*For any* legal report, the PDF should include all required legal disclaimers and certifications.
**Validates: Requirements 17.2**

**Property 77: Legal reports are immutable**
*For any* published legal report, attempts to modify the report should be rejected by the system.
**Validates: Requirements 17.3**

**Property 78: Verification codes are unique**
*For any* set of published legal reports, all verification codes should be unique.
**Validates: Requirements 17.4**

**Property 79: Verification code validation works**
*For any* verification code, the system should return the correct report if the code is valid, or an error if the code is invalid.
**Validates: Requirements 17.5**

**Property 80: Legal reports are registered**
*For any* published legal report, the report should appear in the legal report registry.
**Validates: Requirements 17.6**

**Property 81: Report revocation works**
*For any* legal report that is revoked, the report should be marked as revoked and the reason should be stored.
**Validates: Requirements 17.7**

### Data Serialization Properties

**Property 82: Test data validation**
*For any* test answer data submitted, if the format is invalid, the system should reject the data and return a descriptive error message.
**Validates: Requirements 19.1, 19.5**

**Property 83: Test data round-trip**
*For any* valid test data object, serializing to JSON then deserializing should produce an equivalent object.
**Validates: Requirements 19.2, 19.4, 19.7**

**Property 84: Pretty printer produces valid output**
*For any* test data object, the pretty-printed output should be valid JSON that can be parsed back into an equivalent object.
**Validates: Requirements 19.3**

### User Experience Properties

**Property 85: Error messages are in Indonesian**
*For any* error that occurs in the system, the error message displayed to the user should be in Indonesian language.
**Validates: Requirements 20.5**

### Question Mapping Properties

**Property 86: All questions have actual text**
*For any* question number from 1 to 567, the question text should not contain the word "placeholder".
**Validates: Requirements 21.1**

**Property 87: Question mapping is complete**
*For any* question number from 1 to 567, the question should be mapped to at least one scale.
**Validates: Requirements 21.2**

**Property 88: Scale F has correct question count**
*For any* scoring calculation, the scale F (Infrequency) should use exactly 60 questions.
**Validates: Requirements 21.3**

**Property 89: Scale Fb has correct question count**
*For any* scoring calculation, the scale Fb (Back F) should use exactly 40 questions from the latter part of the test.
**Validates: Requirements 21.4**

**Property 90: Scale Fp has correct question count**
*For any* scoring calculation, the scale Fp (Infrequency Psychopathology) should use exactly 27 questions.
**Validates: Requirements 21.5**

**Property 91: Scale S has correct question count**
*For any* scoring calculation, the scale S (Superlative Self-Presentation) should use exactly 50 questions.
**Validates: Requirements 21.6**

**Property 92: Clinical scales have correct question counts**
*For any* clinical scale, the number of questions mapped to that scale should match the MMPI-2 standard (Hs: 32, D: 57, Hy: 60, Pd: 50, Mf: 56, Pa: 40, Pt: 48, Sc: 78, Ma: 46, Si: 69).
**Validates: Requirements 21.7**

### Response Consistency Properties

**Property 93: VRIN has correct pair count**
*For any* VRIN calculation, the system should evaluate exactly 67 question pairs.
**Validates: Requirements 22.1**

**Property 94: TRIN has correct pair count**
*For any* TRIN calculation, the system should evaluate exactly 23 question pairs.
**Validates: Requirements 22.2**

**Property 95: VRIN detects inconsistent responses**
*For any* pair of questions that should be answered similarly, if they are answered differently, the VRIN score should increase.
**Validates: Requirements 22.3**

**Property 96: TRIN detects acquiescence**
*For any* test with all or mostly true responses, the TRIN score should indicate true response inconsistency.
**Validates: Requirements 22.4**

**Property 97: VRIN and TRIN pairs are stored**
*For any* VRIN or TRIN pair, the pair should be retrievable from the database with its expected relationship.
**Validates: Requirements 22.5**

**Property 98: High VRIN/TRIN flags invalid profiles**
*For any* test with VRIN T-score ≥ 80 or TRIN T-score ≥ 80, the system should flag the profile as potentially invalid.
**Validates: Requirements 22.6**

**Property 99: VRIN and TRIN appear in reports**
*For any* clinical report, the validity assessment section should include VRIN and TRIN scores.
**Validates: Requirements 22.7**

**Property 100: VRIN and TRIN appear in psychogram**
*For any* psychogram display, VRIN and TRIN scores should be shown alongside other validity scales.
**Validates: Requirements 22.8**


## Error Handling

### Error Categories

1. **Authentication Errors**
   - Invalid credentials
   - Expired sessions
   - Insufficient permissions
   - Invalid tokens

2. **Validation Errors**
   - Missing required fields
   - Invalid data formats
   - Out-of-range values
   - Constraint violations

3. **Business Logic Errors**
   - Duplicate entries
   - Invalid state transitions
   - Resource not found
   - Operation not allowed

4. **System Errors**
   - Database connection failures
   - External service unavailable
   - File upload failures
   - Timeout errors

### Error Response Format

All API errors should follow a consistent format:

```typescript
interface ErrorResponse {
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable message in Indonesian
    details?: any;          // Additional error details
    timestamp: string;      // ISO 8601 timestamp
    request_id: string;     // Unique request identifier for tracking
  }
}
```

### Error Handling Strategy

1. **Frontend Error Handling**
   - Display user-friendly error messages in Indonesian
   - Provide actionable guidance for error resolution
   - Log errors to console for debugging
   - Show toast notifications for non-critical errors
   - Show modal dialogs for critical errors requiring user action

2. **Backend Error Handling**
   - Catch all exceptions and convert to ErrorResponse format
   - Log all errors with full stack traces
   - Return appropriate HTTP status codes
   - Never expose sensitive information in error messages
   - Implement retry logic for transient failures

3. **Database Error Handling**
   - Handle constraint violations gracefully
   - Implement transaction rollback on errors
   - Log all database errors
   - Provide meaningful error messages for common issues

4. **File Upload Error Handling**
   - Validate file types and sizes before upload
   - Handle network interruptions gracefully
   - Provide progress feedback during uploads
   - Clean up failed uploads automatically

### Error Codes

```typescript
enum ErrorCode {
  // Authentication (1xxx)
  INVALID_CREDENTIALS = 'AUTH_1001',
  SESSION_EXPIRED = 'AUTH_1002',
  INSUFFICIENT_PERMISSIONS = 'AUTH_1003',
  INVALID_TOKEN = 'AUTH_1004',
  
  // Validation (2xxx)
  MISSING_REQUIRED_FIELD = 'VAL_2001',
  INVALID_FORMAT = 'VAL_2002',
  OUT_OF_RANGE = 'VAL_2003',
  CONSTRAINT_VIOLATION = 'VAL_2004',
  
  // Business Logic (3xxx)
  DUPLICATE_ENTRY = 'BIZ_3001',
  INVALID_STATE = 'BIZ_3002',
  RESOURCE_NOT_FOUND = 'BIZ_3003',
  OPERATION_NOT_ALLOWED = 'BIZ_3004',
  
  // System (4xxx)
  DATABASE_ERROR = 'SYS_4001',
  EXTERNAL_SERVICE_ERROR = 'SYS_4002',
  FILE_UPLOAD_ERROR = 'SYS_4003',
  TIMEOUT_ERROR = 'SYS_4004',
}
```

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific examples and edge cases with property-based tests for universal correctness properties. This comprehensive approach ensures both concrete functionality and general correctness across all inputs.

### Testing Framework Selection

**Unit Testing:**
- **Vitest**: Modern, fast test runner compatible with Vite
- **React Testing Library**: For component testing
- **MSW (Mock Service Worker)**: For API mocking

**Property-Based Testing:**
- **fast-check**: TypeScript-native property-based testing library
- Minimum 100 iterations per property test
- Each property test must reference its design document property

### Test Organization

```
src/
├── __tests__/
│   ├── unit/
│   │   ├── auth.test.ts
│   │   ├── scoring.test.ts
│   │   ├── validation.test.ts
│   │   └── ...
│   ├── properties/
│   │   ├── auth.properties.test.ts
│   │   ├── scoring.properties.test.ts
│   │   ├── serialization.properties.test.ts
│   │   └── ...
│   ├── integration/
│   │   ├── test-flow.test.ts
│   │   ├── batch-workflow.test.ts
│   │   └── ...
│   └── components/
│       ├── Header.test.tsx
│       ├── Psychogram.test.tsx
│       └── ...
```

### Unit Testing Guidelines

**What to Test:**
- Specific examples demonstrating correct behavior
- Edge cases (empty inputs, boundary values, null/undefined)
- Error conditions and error messages
- Component rendering and user interactions
- Integration points between modules

**Example Unit Tests:**
```typescript
describe('Authentication', () => {
  it('should create session for valid credentials', async () => {
    const result = await login('user@example.com', 'password123');
    expect(result.session).toBeDefined();
    expect(result.session.access_token).toBeTruthy();
  });

  it('should reject empty password', async () => {
    await expect(login('user@example.com', '')).rejects.toThrow();
  });

  it('should handle network timeout', async () => {
    // Test timeout scenario
  });
});
```

### Property-Based Testing Guidelines

**What to Test:**
- Universal properties that hold for all valid inputs
- Round-trip properties (serialize/deserialize, encode/decode)
- Invariants (properties that never change)
- Metamorphic properties (relationships between inputs/outputs)
- Idempotence (doing operation twice = doing it once)

**Property Test Configuration:**
- Minimum 100 iterations per test
- Tag format: `// Feature: mmpi-2-system, Property {number}: {property_text}`
- Each property test must reference its design document property

**Example Property Tests:**
```typescript
import fc from 'fast-check';

describe('Scoring Properties', () => {
  // Feature: mmpi-2-system, Property 32: All scales are calculated
  it('should calculate all scales for any completed test', () => {
    fc.assert(
      fc.property(
        fc.array(fc.boolean(), { minLength: 567, maxLength: 567 }),
        (answers) => {
          const scores = calculateScores(answers);
          
          // Verify all clinical scales are present
          const clinicalScales = ['Hs', 'D', 'Hy', 'Pd', 'Mf', 'Pa', 'Pt', 'Sc', 'Ma', 'Si'];
          clinicalScales.forEach(scale => {
            expect(scores.clinical[scale]).toBeDefined();
          });
          
          // Verify all validity scales are present
          const validityScales = ['VRIN', 'TRIN', 'F', 'Fb', 'Fp', 'L', 'K', 'S'];
          validityScales.forEach(scale => {
            expect(scores.validity[scale]).toBeDefined();
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: mmpi-2-system, Property 83: Test data round-trip
  it('should preserve test data through serialization round-trip', () => {
    fc.assert(
      fc.property(
        fc.record({
          participant_id: fc.uuid(),
          answers: fc.array(
            fc.record({
              question_number: fc.integer({ min: 1, max: 567 }),
              answer: fc.boolean(),
              answered_at: fc.date().map(d => d.toISOString())
            }),
            { minLength: 567, maxLength: 567 }
          )
        }),
        (testData) => {
          const serialized = JSON.stringify(testData);
          const deserialized = JSON.parse(serialized);
          expect(deserialized).toEqual(testData);
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: mmpi-2-system, Property 8: Participant tokens are unique
  it('should generate unique tokens for all participants', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            name: fc.string(),
            email: fc.emailAddress(),
            gender: fc.constantFrom('male', 'female'),
            age: fc.integer({ min: 18, max: 100 })
          }),
          { minLength: 1, maxLength: 100 }
        ),
        (participants) => {
          const tokens = participants.map(p => generateTestToken(p));
          const uniqueTokens = new Set(tokens);
          expect(uniqueTokens.size).toBe(tokens.length);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Testing

**What to Test:**
- Complete user workflows (create batch → add participants → take test → view results)
- API endpoint integration
- Database transactions
- File upload and processing
- Authentication flows

**Example Integration Test:**
```typescript
describe('Test Administration Workflow', () => {
  it('should complete full test workflow', async () => {
    // 1. Create batch
    const batch = await createBatch({
      name: 'Test Batch',
      start_date: '2026-01-01',
      end_date: '2026-12-31'
    });

    // 2. Add participant
    const participant = await addParticipant(batch.id, {
      name: 'Test Participant',
      email: 'test@example.com',
      gender: 'male',
      age: 25
    });

    // 3. Take test
    const answers = generateRandomAnswers(567);
    await submitTest(participant.test_token, answers);

    // 4. Verify scoring
    const scores = await getTestScores(participant.id);
    expect(scores.clinical).toBeDefined();
    expect(scores.validity).toBeDefined();

    // 5. Generate report
    const report = await generateReport(participant.id);
    expect(report.pdf_url).toBeTruthy();
  });
});
```

### Component Testing

**What to Test:**
- Component rendering with various props
- User interactions (clicks, form submissions)
- State management
- Conditional rendering
- Error states

**Example Component Test:**
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { QuestionCard } from './QuestionCard';

describe('QuestionCard', () => {
  it('should render question text', () => {
    render(
      <QuestionCard
        number={1}
        text="Saya suka membaca buku"
        onAnswer={() => {}}
      />
    );
    expect(screen.getByText('Saya suka membaca buku')).toBeInTheDocument();
  });

  it('should call onAnswer when button clicked', () => {
    const onAnswer = vi.fn();
    render(
      <QuestionCard
        number={1}
        text="Saya suka membaca buku"
        onAnswer={onAnswer}
      />
    );
    
    fireEvent.click(screen.getByText('Benar'));
    expect(onAnswer).toHaveBeenCalledWith(1, true);
  });
});
```

### Test Coverage Goals

- **Unit Tests**: 80% code coverage minimum
- **Property Tests**: All 85 correctness properties implemented
- **Integration Tests**: All major user workflows covered
- **Component Tests**: All interactive components tested

### Continuous Integration

- Run all tests on every commit
- Block merges if tests fail
- Generate coverage reports
- Run property tests with extended iterations (1000+) in CI

### Testing Best Practices

1. **Write tests first for critical functionality**
2. **Keep tests simple and focused**
3. **Use descriptive test names**
4. **Avoid test interdependencies**
5. **Mock external dependencies**
6. **Test error cases, not just happy paths**
7. **Use property tests to find edge cases**
8. **Keep property generators realistic**
9. **Document complex test scenarios**
10. **Regularly review and update tests**
