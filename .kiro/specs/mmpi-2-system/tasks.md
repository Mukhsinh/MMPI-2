# Implementation Plan: Sistem MMPI-2

## Overview

Implementasi sistem MMPI-2 akan dilakukan secara bertahap, dimulai dari setup infrastruktur, kemudian autentikasi, diikuti dengan fitur-fitur inti, dan diakhiri dengan fitur-fitur lanjutan. Setiap task dirancang untuk membangun di atas task sebelumnya, dengan checkpoint di titik-titik kritis untuk memastikan kualitas kode.

**Status Implementasi Saat Ini:**
- ✅ Setup proyek dan infrastruktur dasar sudah selesai
- ✅ Database schema dan migrations sudah dibuat
- ✅ Autentikasi dan otorisasi sudah diimplementasikan dengan UI dan tests
- ✅ User management (Admin) sudah selesai dengan UI dan property tests
- ✅ Batch management sudah selesai dengan services, UI, dan property tests
- ✅ Routing dan navigation sudah di-setup
- ✅ UI mockups untuk beberapa pages sudah ada (BatchDashboard, OnlineTest, PatientList, PatientProfile, ClinicalReport, OMRProcessor, LJKGenerator, NormSettings)
- 🔄 Perlu implementasi participant management
- 🔄 Perlu implementasi test administration backend (online test)
- 🔄 Perlu implementasi scoring engine
- 🔄 Perlu implementasi patient management backend
- 🔄 Perlu implementasi report generation
- 🔄 Perlu wire up UI mockups dengan backend services

## Tasks

- [x] 1. Setup Proyek dan Infrastruktur
  - Setup Supabase project dan konfigurasi
  - Install dependencies tambahan (fast-check, vitest, react-testing-library, chart.js)
  - Konfigurasi environment variables
  - Setup Supabase client dan types
  - _Requirements: 18.2, 18.4_

- [x] 1.1 Setup testing framework
  - Konfigurasi Vitest untuk unit dan property tests
  - Setup React Testing Library
  - Install dan konfigurasi fast-check
  - Buat helper functions untuk testing
  - _Requirements: Testing Strategy_

- [x] 2. Implementasi Database Schema
  - [x] 2.1 Buat migration untuk core tables
    - Buat tables: user_profiles, batches, participants, patients
    - Tambahkan indexes dan constraints
    - _Requirements: 18.2_
  
  - [x] 2.2 Buat migration untuk test dan scoring tables
    - Buat tables: test_sessions, questions, raw_scores, t_scores, norm_tables
    - Tambahkan indexes dan foreign keys
    - _Requirements: 7.1, 7.7, 10.2_
  
  - [x] 2.3 Buat migration untuk reporting dan audit tables
    - Buat tables: clinical_notes, clinical_reports, omr_scans, audit_logs
    - Tambahkan indexes
    - _Requirements: 6.3, 9.1, 12.1_
  
  - [x] 2.4 Implementasi Row Level Security policies
    - Enable RLS pada semua tables
    - Buat policies untuk setiap role (admin, psikiater, operator, peserta)
    - _Requirements: 1.3, 15.2_

  - [x] 2.5 Write property test untuk RLS policies
    - **Property 3: Role-based access control enforcement**
    - **Validates: Requirements 1.3, 15.2**

- [x] 3. Implementasi Autentikasi dan Otorisasi
  - [x] 3.1 Setup Supabase Auth
    - Konfigurasi auth providers
    - Buat AuthContext untuk manage auth state
    - Implementasi useAuth hook
    - _Requirements: 1.1, 1.2_
  
  - [x] 3.2 Buat komponen login dan logout
    - Buat LoginForm component
    - Implementasi login logic dengan Supabase Auth
    - Implementasi logout logic
    - _Requirements: 1.1, 1.4_
  
  - [x] 3.3 Implementasi ProtectedRoute dan RoleGuard
    - Buat ProtectedRoute component untuk route protection
    - Buat RoleGuard component untuk role-based access
    - _Requirements: 1.3_
  
  - [x] 3.4 Write property tests untuk autentikasi
    - **Property 1: Valid credentials create sessions**
    - **Property 2: Invalid credentials are rejected**
    - **Property 4: Logout terminates sessions**
    - **Validates: Requirements 1.1, 1.2, 1.4**
  
  - [x] 3.5 Write unit tests untuk auth components
    - Test LoginForm rendering dan interactions
    - Test ProtectedRoute redirect logic
    - Test RoleGuard access control
    - _Requirements: 1.1, 1.3, 1.4_

- [x] 4. Checkpoint - Autentikasi Berfungsi
  - Pastikan semua tests pass
  - Verifikasi login/logout works
  - Verifikasi role-based access works
  - Tanyakan user jika ada pertanyaan

- [x] 4.5 Setup Routing dan Navigation
  - [x] 4.5.1 Buat routing configuration
    - Setup React Router dengan semua routes
    - Implement ProtectedRoute untuk semua protected pages
    - Implement RoleGuard untuk role-specific pages
    - _Requirements: 1.3, 15.2_
  
  - [x] 4.5.2 Wire up Sidebar navigation
    - Connect Sidebar component dengan routing
    - Implement role-based menu visibility
    - Highlight active route
    - _Requirements: 1.3_

- [x] 5. Implementasi User Management (Admin)
  - [x] 5.1 Buat service untuk user management
    - Implementasi createUser, updateUser, deleteUser functions
    - Implementasi getUsersByRole function
    - _Requirements: 1.6, 15.1_
  
  - [x] 5.2 Buat UI untuk user management
    - Buat UserManagement page
    - Buat UserForm component
    - Buat UserList component dengan filtering
    - _Requirements: 1.6, 15.1_
  
  - [x] 5.3 Write property test untuk user creation
    - **Property 5: User creation assigns roles correctly**
    - **Validates: Requirements 1.6, 15.1**

- [x] 6. Implementasi Batch Management
  - [x] 6.1 Buat batch service
    - Implementasi createBatch, updateBatch, deleteBatch functions
    - Implementasi getBatches, getBatchById functions
    - Implementasi soft delete logic
    - _Requirements: 2.1, 2.4_
  
  - [x] 6.2 Implementasi batch statistics calculation
    - Calculate total participants, completed tests, pending tests
    - Calculate average scores
    - Integrate dengan BatchDashboard page yang sudah ada
    - _Requirements: 2.7_
  
  - [x] 6.3 Implementasi batch actions dan forms
    - Buat BatchForm component untuk create/edit batch
    - Implementasi validation untuk dates dan required fields
    - Wire up actions di BatchDashboard (Generate Tokens, Print LJKs, Upload Scans)
    - _Requirements: 2.1, 2.3_
  
  - [x] 6.4 Write property tests untuk batch management
    - **Property 7: Batch creation persists all data**
    - **Property 9: Batch statistics are accurate**
    - **Property 10: Batch deletion is soft delete**
    - **Validates: Requirements 2.1, 2.3, 2.4, 2.7**

- [-] 7. Implementasi Participant Management
  - [x] 7.1 Buat participant service
    - Implementasi addParticipant function dengan token generation
    - Implementasi getParticipantsByBatch function
    - Implementasi updateParticipantStatus function
    - _Requirements: 2.2_
  
  - [x] 7.2 Buat ParticipantList component
    - Display participants dalam batch
    - Show test status untuk setiap participant
    - Implementasi bulk actions
    - _Requirements: 2.3_
  
  - [x] 7.3 Implementasi export functionality
    - Export participant list ke CSV
    - Export participant list ke Excel
    - _Requirements: 2.5_
  
  - [x] 7.4 Write property tests untuk participants
    - **Property 8: Participant tokens are unique**
    - **Property 11: Export data matches source data**
    - **Validates: Requirements 2.2, 2.5**

- [ ] 8. Checkpoint - Batch Management Berfungsi
  - Pastikan semua tests pass
  - Verifikasi batch CRUD operations
  - Verifikasi participant management
  - Tanyakan user jika ada pertanyaan

- [-] 9. Implementasi Test Administration (Online Test)
  - [x] 9.1 Seed questions data
    - Buat migration untuk insert 567 MMPI-2 questions
    - Include question text, keyed_direction, dan scales
    - _Requirements: 3.1_
  
  - [x] 9.2 Buat test service
    - Implementasi getTestByToken function
    - Implementasi saveAnswer function (auto-save)
    - Implementasi submitTest function
    - _Requirements: 3.1, 3.2, 3.5_
  
  - [x] 9.3 Wire up OnlineTest page dengan backend
    - Implementasi token validation
    - Connect 567 questions dengan database
    - Implementasi progress tracking
    - Implementasi auto-save answers on change
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [x] 9.4 Implementasi test submission logic
    - Validate all 567 questions answered
    - Mark test as completed
    - Prevent re-access after submission
    - _Requirements: 3.5, 3.7_
  
  - [ ] 9.5 Write property tests untuk test administration
    - **Property 12: Valid tokens grant test access**
    - **Property 13: Answers are persisted immediately**
    - **Property 14: Navigation preserves answers**
    - **Property 15: Progress calculation is accurate**
    - **Property 16: Complete tests can be submitted**
    - **Property 17: Invalid tokens are rejected**
    - **Property 18: Submitted tests cannot be retaken**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7**

- [x] 10. Implementasi Scoring Engine
  - [x] 10.1 Buat scoring service - raw scores
    - Implementasi calculateRawScores function
    - Calculate scores untuk 10 clinical scales
    - Calculate scores untuk validity scales
    - _Requirements: 7.1, 7.4, 7.5_
  
  - [x] 10.2 Buat scoring service - T-scores
    - Implementasi selectNormTable function berdasarkan demographics
    - Implementasi convertToTScore function dengan interpolation
    - Implementasi applyKCorrection function
    - _Requirements: 7.2, 7.3, 7.6_
  
  - [x] 10.3 Implementasi automatic scoring trigger
    - Trigger scoring saat test submitted
    - Store raw scores dan T-scores ke database
    - Auto-scoring di ClinicalResultsPage ketika skor tidak ditemukan
    - _Requirements: 7.7_
  
  - [ ] 10.4 Write property tests untuk scoring
    - **Property 32: All scales are calculated**
    - **Property 33: Norm table selection matches demographics**
    - **Property 34: T-score conversion is accurate**
    - **Property 35: K-correction is applied correctly**
    - **Property 36: Both score types are stored**
    - **Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7**
  
  - [ ] 10.5 Write unit tests untuk scoring edge cases
    - Test dengan all true answers
    - Test dengan all false answers
    - Test dengan missing norm table
    - _Requirements: 7.1, 7.2, 7.3_

- [ ] 11. Checkpoint - Test dan Scoring Berfungsi
  - Pastikan semua tests pass
  - Verifikasi test dapat diambil dan diselesaikan
  - Verifikasi scoring calculation correct
  - Tanyakan user jika ada pertanyaan

- [-] 12. Implementasi Psychogram Visualization
  - [x] 12.1 Install dan setup charting library
    - Install Chart.js atau Recharts
    - Buat wrapper components untuk charts
    - _Requirements: 8.1_
  
  - [x] 12.2 Buat PsychogramChart component
    - Display line chart dengan T-scores
    - Separate sections untuk validity dan clinical scales
    - Highlight elevated scales (T ≥ 65)
    - _Requirements: 8.1, 8.3, 8.4_
  
  - [x] 12.3 Implementasi psychogram export
    - Export psychogram sebagai PNG/JPEG
    - High resolution untuk printing
    - _Requirements: 8.6_
  
  - [x] 12.4 Implementasi multi-session comparison
    - Display multiple test sessions pada satu chart
    - Different colors untuk setiap session
    - _Requirements: 8.7_
  
  - [ ] 12.5 Write property tests untuk psychogram
    - **Property 37: Psychogram shows all scales**
    - **Property 38: Elevated scales are highlighted**
    - **Property 39: Multi-session comparison displays all sessions**
    - **Validates: Requirements 8.1, 8.3, 8.7**

- [-] 13. Implementasi Patient Management
  - [x] 13.1 Buat patient service
    - Implementasi createPatient, updatePatient functions
    - Implementasi getPatients dengan search
    - Implementasi linkTestToPatient function
    - _Requirements: 6.1, 6.4, 6.5_
  
  - [x] 13.2 Wire up PatientList page dengan backend
    - Connect dengan patient service
    - Implementasi search by name, ID, demographics
    - _Requirements: 6.5_
  
  - [x] 13.3 Buat PatientProfile page dengan data real
    - Display patient demographics dari database
    - Display all linked test results
    - Display clinical notes
    - Display test history
    - _Requirements: 6.2_
  
  - [x] 13.4 Implementasi clinical notes
    - Buat ClinicalNotes component
    - Add note dengan timestamp dan user ID
    - Display notes chronologically
    - _Requirements: 6.3_
  
  - [x] 13.5 Implementasi audit logging untuk patient access
    - Log semua patient record access
    - Log semua patient record modifications
    - _Requirements: 6.6, 6.7_
  
  - [ ] 13.6 Write property tests untuk patient management
    - **Property 25: Patient data round-trip**
    - **Property 26: Patient profile shows all related data**
    - **Property 27: Clinical notes have metadata**
    - **Property 28: Multiple tests can link to one patient**
    - **Property 29: Patient search returns matching records**
    - **Property 30: Patient changes are audited**
    - **Property 31: Patient access is logged**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7**

- [-] 14. Implementasi Clinical Report Generation
  - [x] 14.1 Install PDF generation library
    - Install jsPDF atau react-pdf
    - Setup PDF templates
    - _Requirements: 9.1_
  
  - [x] 14.2 Buat report service
    - Implementasi generateReport function
    - Implementasi automated interpretation logic
    - Implementasi PDF generation
    - _Requirements: 9.1, 9.3_
  
  - [x] 14.3 Wire up ClinicalReport page dengan backend
    - Connect dengan report service
    - Implementasi psychogram data visualization dari database
    - Display patient demographics dan test data
    - _Requirements: 9.2, 9.6_
  
  - [x] 14.4 Implementasi custom interpretation
    - Buat InterpretationEditor component
    - Allow psikiater to add custom text
    - Include custom text dalam report
    - _Requirements: 9.4_
  
  - [x] 14.5 Implementasi validity assessment
    - Generate validity assessment text based on validity scales
    - Include dalam report
    - _Requirements: 9.5_
  
  - [x] 14.6 Implementasi report logging dan storage
    - Log report generation event
    - Store PDF copy dalam patient record
    - _Requirements: 9.7_
  
  - [ ] 14.7 Write property tests untuk report generation
    - **Property 40: Reports are generated as PDFs**
    - **Property 41: Reports contain required elements**
    - **Property 42: Automated interpretation matches patterns**
    - **Property 43: Custom interpretations are included**
    - **Property 44: Validity assessment is included**
    - **Property 45: Different templates produce different outputs**
    - **Property 46: Report generation is logged and stored**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7**

- [ ] 15. Checkpoint - Core Features Complete
  - Pastikan semua tests pass
  - Verifikasi end-to-end flow: batch → test → scoring → psychogram → report
  - Tanyakan user jika ada pertanyaan

- [x] 16. Implementasi Norm Table Management
  - [x] 16.1 Seed default norm tables
    - Buat migration untuk insert default norm tables
    - Include norm tables untuk male dan female
    - Perbaikan tabel norma female (migration 020) untuk mencakup seluruh rentang raw score
    - _Requirements: 10.2_
  
  - [x] 16.2 Buat norm table service
    - Implementasi uploadNormTable dengan validation
    - Implementasi updateScoringRules
    - Implementasi configureKCorrection
    - _Requirements: 10.1, 10.3, 10.4_
  
  - [x] 16.3 Wire up NormSettings page dengan backend
    - Connect dengan norm table service
    - Display list of norm tables
    - Upload new norm table dengan validation
    - Edit K-correction factors
    - Preview norm table application
    - _Requirements: 10.1, 10.4, 10.6_
  
  - [x] 16.4 Implementasi norm table versioning
    - Track version history
    - Prevent modification of historical data
    - _Requirements: 10.3, 10.7_
  
  - [ ] 16.5 Write property tests untuk norm management
    - **Property 47: Norm table validation**
    - **Property 48: Multiple norm tables coexist**
    - **Property 49: Scoring rule changes don't affect historical data**
    - **Property 50: K-correction configuration is applied**
    - **Property 51: Automatic norm selection is correct**
    - **Property 52: Preview matches actual application**
    - **Property 53: Norm table versions are tracked**
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7**

- [-] 17. Implementasi OMR Processing
  - [x] 17.1 Buat OMR service
    - Implementasi uploadOMRScan function
    - Implementasi processOMRImage function (basic image processing)
    - Implementasi flagAmbiguousMarks function
    - _Requirements: 4.1, 4.2_
  
  - [x] 17.2 Wire up OMRProcessor page dengan backend
    - Connect upload functionality dengan OMR service
    - Display extracted answers dalam grid
    - Highlight flagged questions
    - _Requirements: 4.1, 4.2_
  
  - [x] 17.3 Implementasi manual review
    - Buat ManualReview component
    - Allow operator to correct flagged answers
    - Save corrected answers
    - _Requirements: 4.3_
  
  - [x] 17.4 Implementasi validation dan submission
    - Validate all 567 questions answered
    - Trigger scoring after OMR processing complete
    - _Requirements: 4.4, 4.5_
  
  - [ ] 17.5 Write property tests untuk OMR
    - **Property 19: Manual corrections are saved**
    - **Property 20: Incomplete answers are rejected**
    - **Validates: Requirements 4.3, 4.4**

- [-] 18. Implementasi LJK Generator
  - [x] 18.1 Buat LJK service
    - Implementasi generateLJK function
    - Generate PDF dengan 567 answer bubbles
    - Include participant info dan unique identifier
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [x] 18.2 Wire up LJKGenerator page dengan backend
    - Connect dengan LJK service
    - Select batch untuk generate LJKs
    - Customize layout (columns, bubble size)
    - Generate individual atau bulk LJKs
    - _Requirements: 5.4, 5.6_
  
  - [x] 18.3 Implementasi LJK layout
    - Include alignment marks
    - Ensure A4 compatibility
    - _Requirements: 5.5, 5.7_
  
  - [ ] 18.4 Write property tests untuk LJK generation
    - **Property 21: LJK identifiers are unique**
    - **Property 22: LJK contains participant information**
    - **Property 23: Bulk LJK includes all participants**
    - **Property 24: LJK customization produces different outputs**
    - **Validates: Requirements 5.1, 5.2, 5.4, 5.6**

- [-] 19. Implementasi Dashboard dan Statistics
  - [x] 19.1 Buat dashboard service
    - Implementasi getGlobalStatistics function
    - Implementasi getTestCompletionTrends function
    - Implementasi getTopUsers function
    - _Requirements: 11.1, 11.5_
  
  - [x] 19.2 Wire up Dashboard page dengan backend
    - Connect dengan dashboard service
    - Display global statistics (users, batches, patients, tests)
    - Display charts untuk trends
    - Display top users dan active batches
    - _Requirements: 11.1, 11.2, 11.5_
  
  - [x] 19.3 Implementasi filtering dan export
    - Filter by date range
    - Export statistics ke CSV/Excel
    - _Requirements: 11.4, 11.7_
  
  - [x] 19.4 Implementasi statistical calculations
    - Calculate average test completion time
    - Calculate score distributions
    - _Requirements: 11.6_
  
  - [ ] 19.5 Write property tests untuk dashboard
    - **Property 54: Dashboard counts are accurate**
    - **Property 55: Date filtering is accurate**
    - **Property 56: Rankings are correct**
    - **Property 57: Statistical calculations are correct**
    - **Validates: Requirements 11.1, 11.4, 11.5, 11.6**

- [-] 20. Implementasi Audit Logging
  - [x] 20.1 Buat audit service
    - Implementasi logAction function
    - Implementasi logAuthEvent function
    - Implementasi logSensitiveDataAccess function
    - _Requirements: 12.1, 12.2, 12.3_
  
  - [x] 20.2 Integrate audit logging ke semua actions
    - Add logging ke auth actions
    - Add logging ke data modifications
    - Add logging ke sensitive data access
    - _Requirements: 12.1, 12.2, 12.3_
  
  - [x] 20.3 Buat AuditLogs page (admin only)
    - Display audit logs dengan filtering
    - Filter by user, action type, date range, resource
    - _Requirements: 12.4_
  
  - [x] 20.4 Implementasi audit log immutability
    - Prevent modification/deletion of audit logs
    - Use database constraints
    - _Requirements: 12.6_
  
  - [ ] 20.5 Write property tests untuk audit logging
    - **Property 58: All actions are logged**
    - **Property 59: Audit log filtering works correctly**
    - **Property 60: Audit logs are immutable**
    - **Validates: Requirements 12.1, 12.2, 12.3, 12.4, 12.6**

- [-] 21. Implementasi Psychiatrist Dashboard dan Queue
  - [x] 21.1 Buat queue service
    - Implementasi getPendingTests function
    - Implementasi claimTest function
    - Implementasi completeReview function
    - _Requirements: 13.1, 13.3, 13.5_
  
  - [x] 21.2 Buat PsychiatristDashboard page
    - Display pending test queue
    - Show summary statistics untuk each test
    - Implementasi sorting (priority, date, appointment)
    - _Requirements: 13.1, 13.2, 13.4_
  
  - [x] 21.3 Implementasi queue filtering
    - Filter by batch, test date, demographics
    - _Requirements: 13.7_
  
  - [x] 21.4 Implementasi notes dan flags
    - Add notes to tests dalam queue
    - Add flags untuk priority
    - _Requirements: 13.6_
  
  - [ ] 21.5 Write property tests untuk queue
    - **Property 61: Queue shows only assigned tests**
    - **Property 62: Queue sorting is correct**
    - **Property 63: Test claiming updates assignment**
    - **Property 64: Test summaries are accurate**
    - **Property 65: Review completion updates status**
    - **Property 66: Queue notes are saved**
    - **Property 67: Queue filtering works correctly**
    - **Validates: Requirements 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7**

- [-] 22. Implementasi Participant Portal dan Landing Page
  - [x] 22.1 Buat ParticipantPortal page
    - Display test status dan completion percentage
    - Show next steps
    - Contact support form
    - _Requirements: 14.3, 14.6_
  
  - [x] 22.2 Buat LandingPage
    - Display MMPI-2 information
    - Display testing process instructions
    - Display FAQ
    - Token input untuk access test
    - _Requirements: 14.1, 14.2, 14.4_
  
  - [x] 22.3 Implementasi token validation dan routing
    - Validate token on landing page
    - Redirect ke appropriate page
    - _Requirements: 14.2_
  
  - [ ] 22.4 Write property tests untuk portal
    - **Property 68: Token validation and routing**
    - **Property 69: Portal status display is accurate**
    - **Property 70: Contact requests are submitted**
    - **Validates: Requirements 14.2, 14.3, 14.6**

- [x] 23. Implementasi Legal Report Publishing
  - [x] 23.1 Buat legal report service
    - Implementasi publishLegalReport function
    - Generate digital signature dan timestamp
    - Generate unique verification code
    - _Requirements: 17.1, 17.4_
  
  - [x] 23.2 Implementasi legal report template
    - Include legal disclaimers dan certifications
    - Different format dari clinical report
    - _Requirements: 17.2_
  
  - [x] 23.3 Implementasi immutability
    - Prevent modification of published reports
    - Use database constraints
    - _Requirements: 17.3_
  
  - [x] 23.4 Implementasi verification system
    - Verify verification code
    - Display report authenticity
    - _Requirements: 17.5_
  
  - [x] 23.5 Implementasi report registry
    - Maintain registry of all legal reports
    - Log all access to legal reports
    - _Requirements: 17.6_
  
  - [x] 23.6 Implementasi revocation
    - Revoke published reports dengan reason
    - Mark as revoked dalam registry
    - _Requirements: 17.7_
  
  - [x] 23.7 Write property tests untuk legal reports
    - **Property 75: Legal reports have signatures and timestamps**
    - **Property 76: Legal reports contain required disclaimers**
    - **Property 77: Legal reports are immutable**
    - **Property 78: Verification codes are unique**
    - **Property 79: Verification code validation works**
    - **Property 80: Legal reports are registered**
    - **Property 81: Report revocation works**
    - **Validates: Requirements 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7**

- [-] 24. Implementasi Help Center
  - [x] 24.1 Buat help content tables
    - Buat migration untuk help_articles table
    - Seed initial help content
    - _Requirements: 16.1_
  
  - [x] 24.2 Buat HelpCenter page
    - Display categorized help articles
    - Implementasi search functionality
    - Display article dengan step-by-step instructions
    - _Requirements: 16.1, 16.2, 16.3_
  
  - [x] 24.3 Implementasi help content management
    - Buat admin interface untuk create/edit articles
    - Track article views
    - _Requirements: 16.6, 16.7_
  
  - [x] 24.4 Implementasi contact form
    - Contact form untuk submit questions
    - Store submissions dalam database
    - _Requirements: 16.5_
  
  - [ ] 24.5 Write property tests untuk help center
    - **Property 72: Help search returns relevant results**
    - **Property 73: Help article views are tracked**
    - **Property 74: Help content CRUD operations work**
    - **Validates: Requirements 16.2, 16.6, 16.7**

- [-] 25. Implementasi Data Serialization dan Validation
  - [x] 25.1 Buat validation utilities
    - Implementasi validateTestData function
    - Implementasi descriptive error messages
    - _Requirements: 19.1, 19.5_
  
  - [x] 25.2 Buat serialization utilities
    - Implementasi serializeTestData function
    - Implementasi deserializeTestData function
    - Implementasi prettyPrintTestData function
    - _Requirements: 19.2, 19.3, 19.7_
  
  - [ ] 25.3 Write property tests untuk serialization
    - **Property 82: Test data validation**
    - **Property 83: Test data round-trip**
    - **Property 84: Pretty printer produces valid output**
    - **Validates: Requirements 19.1, 19.2, 19.3, 19.4, 19.5, 19.7**

- [-] 26. Implementasi Error Handling dan UX
  - [x] 26.1 Buat error handling utilities
    - Implementasi ErrorResponse format
    - Implementasi error codes
    - Implementasi error logging
    - _Requirements: Error Handling_
  
  - [x] 26.2 Implementasi error display components
    - Buat Toast component untuk notifications
    - Buat ErrorModal component
    - Ensure all error messages dalam bahasa Indonesia
    - _Requirements: 20.5_
  
  - [x] 26.3 Implementasi loading states
    - Buat LoadingSpinner component
    - Buat SkeletonScreen components
    - Add loading indicators ke semua async operations
    - _Requirements: 20.4, 20.7_
  
  - [ ] 26.4 Write property test untuk error messages
    - **Property 85: Error messages are in Indonesian**
    - **Validates: Requirements 20.5**

- [x] 27. Implementasi Responsive Design
  - [x] 27.1 Review dan adjust semua components untuk mobile
    - Ensure responsive layout untuk all pages
    - Test pada berbagai screen sizes
    - _Requirements: 20.1_
  
  - [x] 27.2 Implementasi form validation feedback
    - Immediate validation feedback
    - Clear error messages
    - _Requirements: 20.3_

- [-] 28. Final Checkpoint dan Integration Testing
  - [x] 28.1 Run all property tests dengan extended iterations
    - Run semua property tests dengan 1000 iterations
    - Fix any failures
  
  - [ ] 28.2 Write integration tests untuk complete workflows
    - Test complete batch workflow
    - Test complete test administration workflow
    - Test complete reporting workflow
    - _Requirements: All_
  
  - [ ] 28.3 Manual testing
    - Test semua user flows manually
    - Test pada berbagai browsers
    - Test responsive design
  
  - [ ] 28.4 Performance optimization
    - Optimize slow queries
    - Implement caching where needed
    - Optimize bundle size
  
  - [ ] 28.5 Security review
    - Review RLS policies
    - Review authentication flows
    - Review sensitive data handling

- [ ] 29. Final Review dan Deployment Preparation
  - Pastikan semua tests pass
  - Pastikan code coverage meets goals
  - Review semua features dengan user
  - Prepare deployment documentation

- [ ] 30. Perbaikan Mapping Soal MMPI-2 (Pertanyaan 370-567)
  - [x] 30.1 Ekstrak mapping dari materi MMPI-2
    - Baca file Excel `MMPI-2-Software Skoring.xlsx`
    - Ekstrak pertanyaan 370-567 dengan teks asli
    - Ekstrak mapping skala untuk setiap pertanyaan
    - Ekstrak keyed_direction (true/false) untuk setiap pertanyaan
    - _Requirements: 21.1, 21.2_
  
  - [ ] 30.2 Buat migration untuk perbaikan mapping
    - Buat file `022_fix_question_mapping_370_567.sql`
    - Update teks pertanyaan 370-567 dengan pertanyaan asli
    - Update mapping skala untuk 202 pertanyaan
    - Pastikan keyed_direction sudah benar
    - _Requirements: 21.1, 21.2_
  
  - [ ] 30.3 Verifikasi jumlah pertanyaan per skala
    - Verifikasi skala F memiliki tepat 60 pertanyaan
    - Verifikasi skala Fb memiliki tepat 40 pertanyaan
    - Verifikasi skala Fp memiliki tepat 27 pertanyaan
    - Verifikasi skala S memiliki tepat 50 pertanyaan
    - Verifikasi skala clinical sesuai standar MMPI-2
    - _Requirements: 21.3, 21.4, 21.5, 21.6, 21.7_
  
  - [ ] 30.4 Write property tests untuk question mapping
    - **Property 86: All questions have actual text**
    - **Property 87: Question mapping is complete**
    - **Property 88: Scale F has correct question count**
    - **Property 89: Scale Fb has correct question count**
    - **Property 90: Scale Fp has correct question count**
    - **Property 91: Scale S has correct question count**
    - **Property 92: Clinical scales have correct question counts**
    - **Validates: Requirements 21.1, 21.2, 21.3, 21.4, 21.5, 21.6, 21.7**
  
  - [ ] 30.5 Rescore existing test sessions
    - Buat script untuk rescore semua test sessions yang sudah ada
    - Jalankan rescoring dengan mapping yang sudah diperbaiki
    - Verifikasi hasil scoring baru
    - _Requirements: 21.8_

- [ ] 31. Implementasi Skala VRIN dan TRIN
  - [ ] 31.1 Buat tabel untuk VRIN dan TRIN pairs
    - Buat migration `023_add_vrin_trin_pairs.sql`
    - Buat tabel `vrin_pairs` dengan 67 pasangan
    - Buat tabel `trin_pairs` dengan 23 pasangan
    - _Requirements: 22.1, 22.2, 22.5_
  
  - [ ] 31.2 Ekstrak VRIN dan TRIN pairs dari manual MMPI-2
    - Identifikasi 67 pasangan pertanyaan untuk VRIN
    - Identifikasi 23 pasangan pertanyaan untuk TRIN
    - Tentukan expected relationship untuk setiap pair
    - _Requirements: 22.1, 22.2_
  
  - [ ] 31.3 Seed VRIN dan TRIN pairs ke database
    - Insert 67 pasangan VRIN dengan expected relationship
    - Insert 23 pasangan TRIN dengan expected answer
    - Verifikasi data sudah benar
    - _Requirements: 22.1, 22.2, 22.5_
  
  - [ ] 31.4 Update scoring service untuk VRIN dan TRIN
    - Implementasi calculateVRIN function
    - Implementasi calculateTRIN function
    - Integrate dengan calculateScores function
    - _Requirements: 22.3, 22.4_
  
  - [ ] 31.5 Implementasi flagging untuk invalid profiles
    - Tambahkan logic untuk flag profiles dengan VRIN ≥ 80
    - Tambahkan logic untuk flag profiles dengan TRIN ≥ 80
    - Store flag status di test_sessions table
    - _Requirements: 22.6_
  
  - [ ] 31.6 Update report generation untuk VRIN dan TRIN
    - Include VRIN dan TRIN scores dalam validity assessment
    - Update report template untuk menampilkan VRIN dan TRIN
    - _Requirements: 22.7_
  
  - [ ] 31.7 Update psychogram untuk VRIN dan TRIN
    - Tambahkan VRIN dan TRIN ke validity scales section
    - Update chart untuk menampilkan semua 8 validity scales
    - _Requirements: 22.8_
  
  - [ ] 31.8 Write property tests untuk VRIN dan TRIN
    - **Property 93: VRIN has correct pair count**
    - **Property 94: TRIN has correct pair count**
    - **Property 95: VRIN detects inconsistent responses**
    - **Property 96: TRIN detects acquiescence**
    - **Property 97: VRIN and TRIN pairs are stored**
    - **Property 98: High VRIN/TRIN flags invalid profiles**
    - **Property 99: VRIN and TRIN appear in reports**
    - **Property 100: VRIN and TRIN appear in psychogram**
    - **Validates: Requirements 22.1, 22.2, 22.3, 22.4, 22.5, 22.6, 22.7, 22.8**
  
  - [ ] 31.9 Write unit tests untuk VRIN dan TRIN edge cases
    - Test dengan all true responses
    - Test dengan all false responses
    - Test dengan random inconsistent responses
    - Test dengan perfectly consistent responses
    - _Requirements: 22.3, 22.4_

- [ ] 32. Checkpoint - Perbaikan Mapping dan VRIN/TRIN Complete
  - Pastikan semua tests pass
  - Verifikasi mapping soal sudah benar
  - Verifikasi VRIN dan TRIN calculation
  - Rescore existing test sessions
  - Tanyakan user jika ada pertanyaan

- [ ] 33. Final Review dan Deployment Preparation (Updated)
  - Pastikan semua tests pass
  - Pastikan code coverage meets goals
  - Review semua features dengan user
  - Verifikasi dengan psikolog klinis
  - Prepare deployment documentation

## Notes

- Setiap task reference specific requirements untuk traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples dan edge cases
- Implementasi menggunakan TypeScript, React, Tailwind CSS, dan Supabase
- Semua UI text harus dalam bahasa Indonesia
- Semua testing tasks adalah required dan harus dikerjakan bersamaan dengan implementasi

**Catatan Implementasi:**
- Beberapa UI pages sudah dibuat sebagai mockup/prototype (BatchDashboard, OnlineTest, PatientList, ClinicalReport, OMRProcessor, LJKGenerator, NormSettings)
- Pages tersebut perlu di-wire up dengan backend services yang akan dibuat
- Fokus implementasi selanjutnya adalah membuat services dan menghubungkannya dengan UI yang sudah ada
- Database schema sudah lengkap, tinggal implementasi business logic
- Testing framework (Vitest + fast-check) sudah di-setup dengan generators dan helpers
