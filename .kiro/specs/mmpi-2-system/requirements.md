# Requirements Document - Sistem MMPI-2

## Introduction

Sistem MMPI-2 adalah aplikasi web lengkap untuk administrasi, pemrosesan, dan pelaporan tes psikodiagnostik Minnesota Multiphasic Personality Inventory-2. Sistem ini mendukung berbagai metode pengumpulan data (online test, OMR scanning), manajemen pasien, scoring otomatis, visualisasi psychogram, dan pembuatan laporan klinis profesional.

## Glossary

- **System**: Aplikasi web MMPI-2 secara keseluruhan
- **User**: Pengguna sistem dengan berbagai role (Admin, Psikiater, Operator, Peserta)
- **Batch**: Kelompok/proyek pengujian yang berisi multiple peserta
- **Participant**: Peserta tes MMPI-2
- **Patient**: Pasien yang memiliki rekam medis dan riwayat klinis
- **Test_Session**: Sesi pengerjaan tes MMPI-2 oleh seorang peserta
- **OMR**: Optical Mark Recognition - teknologi scanning lembar jawaban
- **LJK**: Lembar Jawaban Komputer - answer sheet fisik untuk tes
- **Raw_Score**: Skor mentah dari jawaban tes
- **T_Score**: Skor terstandarisasi (normalized score)
- **Psychogram**: Visualisasi grafis profil kepribadian dari hasil tes
- **Clinical_Scale**: Skala klinis MMPI-2 (Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si)
- **Validity_Scale**: Skala validitas MMPI-2 (VRIN, TRIN, F, Fb, Fp, L, K, S)
- **Norm_Table**: Tabel norma untuk konversi raw score ke T-score
- **Authentication_Module**: Modul autentikasi dan otorisasi pengguna
- **Database**: Sistem penyimpanan data (Supabase PostgreSQL)
- **Frontend**: Aplikasi React TypeScript dengan Tailwind CSS
- **Backend**: API server untuk business logic dan data processing

## Requirements

### Requirement 1: Autentikasi dan Otorisasi Pengguna

**User Story:** Sebagai administrator sistem, saya ingin mengelola akses pengguna dengan role-based access control, sehingga setiap pengguna hanya dapat mengakses fitur sesuai perannya.

#### Acceptance Criteria

1. WHEN a user attempts to log in with valid credentials THEN THE System SHALL authenticate the user and create a session
2. WHEN a user attempts to log in with invalid credentials THEN THE System SHALL reject the login and display an error message
3. WHEN an authenticated user accesses a protected route THEN THE System SHALL verify the user's role and grant or deny access accordingly
4. WHEN a user logs out THEN THE System SHALL terminate the session and redirect to the login page
5. THE System SHALL support four user roles: Admin, Psikiater, Operator, and Peserta
6. WHEN an Admin creates a new user account THEN THE System SHALL assign the appropriate role and send credentials to the user
7. WHEN a user session expires THEN THE System SHALL automatically log out the user and require re-authentication

### Requirement 2: Manajemen Batch dan Proyek

**User Story:** Sebagai operator, saya ingin membuat dan mengelola batch pengujian, sehingga saya dapat mengorganisir peserta tes dalam kelompok-kelompok proyek.

#### Acceptance Criteria

1. WHEN an operator creates a new batch THEN THE System SHALL store batch information including name, description, start date, end date, and test type
2. WHEN an operator adds participants to a batch THEN THE System SHALL create participant records and generate unique test tokens
3. WHEN an operator views batch details THEN THE System SHALL display all participants, their test status, and completion statistics
4. WHEN an operator deletes a batch THEN THE System SHALL archive the batch and all associated data without permanent deletion
5. THE System SHALL allow operators to export batch participant lists to CSV or Excel format
6. WHEN a batch end date is reached THEN THE System SHALL automatically close the batch and prevent new test submissions
7. THE System SHALL display batch statistics including total participants, completed tests, pending tests, and average scores

### Requirement 3: Administrasi Tes Online

**User Story:** Sebagai peserta, saya ingin mengerjakan tes MMPI-2 secara online, sehingga saya dapat menyelesaikan tes dengan nyaman tanpa perlu datang ke lokasi fisik.

#### Acceptance Criteria

1. WHEN a participant accesses the test URL with a valid token THEN THE System SHALL display the test interface with 567 questions
2. WHEN a participant answers a question THEN THE System SHALL save the answer immediately to prevent data loss
3. WHEN a participant navigates between questions THEN THE System SHALL preserve all previously answered questions
4. THE System SHALL display progress indicator showing completed questions out of total questions
5. WHEN a participant completes all 567 questions THEN THE System SHALL allow submission and mark the test as completed
6. WHEN a participant attempts to access a test with an invalid or expired token THEN THE System SHALL display an error message
7. THE System SHALL prevent participants from accessing the same test multiple times after submission
8. WHEN a participant closes the browser during the test THEN THE System SHALL preserve the current progress and allow resumption

### Requirement 4: Pemrosesan OMR dan Scanning LJK

**User Story:** Sebagai operator, saya ingin memproses lembar jawaban fisik (LJK) menggunakan OMR scanner, sehingga saya dapat mendigitalisasi hasil tes yang dikerjakan secara manual.

#### Acceptance Criteria

1. WHEN an operator uploads an OMR scan image THEN THE System SHALL process the image and extract marked answers
2. WHEN the OMR processing detects ambiguous marks THEN THE System SHALL flag those questions for manual review
3. WHEN an operator reviews flagged questions THEN THE System SHALL allow manual correction of detected answers
4. THE System SHALL validate that all 567 questions have been answered before allowing submission
5. WHEN OMR processing is complete THEN THE System SHALL save the answers and calculate scores automatically
6. THE System SHALL support batch processing of multiple OMR scans simultaneously
7. WHEN an OMR scan quality is poor THEN THE System SHALL reject the scan and provide feedback on image quality requirements

### Requirement 5: Generator dan Printer LJK

**User Story:** Sebagai operator, saya ingin menghasilkan dan mencetak lembar jawaban komputer (LJK), sehingga peserta dapat mengerjakan tes secara offline.

#### Acceptance Criteria

1. WHEN an operator generates LJK for a batch THEN THE System SHALL create printable PDF files with unique identifiers for each participant
2. THE System SHALL include participant information (name, ID, batch) on each LJK
3. THE System SHALL generate 567 answer bubbles arranged in a scannable format
4. WHEN an operator requests bulk LJK generation THEN THE System SHALL create a single PDF containing all LJKs for the batch
5. THE System SHALL include alignment marks and calibration patterns for accurate OMR scanning
6. THE System SHALL allow customization of LJK layout (number of columns, bubble size)
7. WHEN printing LJK THEN THE System SHALL ensure the output is compatible with standard A4 paper size

### Requirement 6: Manajemen Data Pasien

**User Story:** Sebagai psikiater, saya ingin mengelola data pasien dan riwayat klinis, sehingga saya dapat melacak perkembangan pasien dari waktu ke waktu.

#### Acceptance Criteria

1. WHEN a psikiater creates a new patient record THEN THE System SHALL store demographic information, medical history, and contact details
2. WHEN a psikiater views patient profile THEN THE System SHALL display all test results, clinical notes, and historical data
3. WHEN a psikiater adds clinical notes THEN THE System SHALL timestamp the notes and associate them with the current user
4. THE System SHALL allow psikiater to link multiple test sessions to a single patient record
5. WHEN a psikiater searches for patients THEN THE System SHALL support search by name, ID, or demographic criteria
6. THE System SHALL maintain complete audit trail of all changes to patient records
7. WHEN a patient record is accessed THEN THE System SHALL log the access for security and compliance purposes

### Requirement 7: Scoring dan Konversi T-Score

**User Story:** Sebagai sistem, saya ingin menghitung skor mentah dan mengkonversinya ke T-score, sehingga hasil tes dapat diinterpretasikan secara klinis.

#### Acceptance Criteria

1. WHEN a test is submitted THEN THE System SHALL calculate raw scores for all clinical scales and validity scales
2. WHEN raw scores are calculated THEN THE System SHALL apply the appropriate norm table based on participant demographics (gender, age)
3. WHEN converting to T-scores THEN THE System SHALL use the correct norm table and interpolation method
4. THE System SHALL calculate scores for 10 clinical scales: Hs, D, Hy, Pd, Mf, Pa, Pt, Sc, Ma, Si
5. THE System SHALL calculate scores for validity scales: VRIN, TRIN, F, Fb, Fp, L, K, S
6. WHEN K-correction is applicable THEN THE System SHALL apply K-correction to the appropriate clinical scales
7. THE System SHALL store both raw scores and T-scores in the database for future reference

### Requirement 8: Visualisasi Psychogram

**User Story:** Sebagai psikiater, saya ingin melihat visualisasi grafis hasil tes (psychogram), sehingga saya dapat dengan cepat memahami profil kepribadian pasien.

#### Acceptance Criteria

1. WHEN a psikiater views test results THEN THE System SHALL display a psychogram showing all scale scores
2. THE System SHALL use a line chart with T-scores on the Y-axis (0-120) and scales on the X-axis
3. THE System SHALL highlight clinically significant elevations (T-score ≥ 65) with different colors
4. THE System SHALL display both validity scales and clinical scales on separate sections of the psychogram
5. WHEN hovering over data points THEN THE System SHALL show detailed information including scale name, raw score, and T-score
6. THE System SHALL allow printing or exporting the psychogram as a high-resolution image
7. THE System SHALL support comparison of multiple test sessions on a single psychogram for longitudinal analysis

### Requirement 9: Pembuatan Laporan Klinis

**User Story:** Sebagai psikiater, saya ingin menghasilkan laporan klinis profesional, sehingga saya dapat memberikan interpretasi hasil tes kepada pasien atau pihak ketiga.

#### Acceptance Criteria

1. WHEN a psikiater generates a report THEN THE System SHALL create a PDF document with standard clinical report format
2. THE System SHALL include patient demographics, test date, and psychogram in the report
3. THE System SHALL provide automated interpretation text based on scale elevations and patterns
4. WHEN a psikiater adds custom interpretations THEN THE System SHALL include them in the final report
5. THE System SHALL include validity assessment and test-taking attitude interpretation
6. THE System SHALL support multiple report templates (clinical, forensic, employment screening)
7. WHEN a report is generated THEN THE System SHALL log the generation event and store a copy in the patient record

### Requirement 10: Konfigurasi Norma dan Scoring

**User Story:** Sebagai administrator, saya ingin mengkonfigurasi tabel norma dan aturan scoring, sehingga sistem dapat menggunakan norma yang sesuai dengan populasi target.

#### Acceptance Criteria

1. WHEN an admin uploads a norm table THEN THE System SHALL validate the format and store it in the database
2. THE System SHALL support multiple norm tables for different demographic groups (gender, age, population type)
3. WHEN an admin edits scoring rules THEN THE System SHALL apply the changes to future test scoring without affecting historical data
4. THE System SHALL allow admin to configure K-correction factors for each clinical scale
5. WHEN selecting a norm table for scoring THEN THE System SHALL automatically choose based on participant demographics
6. THE System SHALL provide a preview function to test norm table application before saving
7. THE System SHALL maintain version history of all norm table changes for audit purposes

### Requirement 11: Dashboard dan Statistik Global

**User Story:** Sebagai administrator, saya ingin melihat statistik global sistem, sehingga saya dapat memantau penggunaan dan kinerja sistem.

#### Acceptance Criteria

1. WHEN an admin views the dashboard THEN THE System SHALL display total number of users, batches, patients, and completed tests
2. THE System SHALL show test completion trends over time using charts and graphs
3. THE System SHALL display system health metrics including database size, API response times, and error rates
4. WHEN filtering by date range THEN THE System SHALL update all statistics to reflect the selected period
5. THE System SHALL show top users by activity and most active batches
6. THE System SHALL display average test completion time and score distributions
7. THE System SHALL provide export functionality for all statistical data to CSV or Excel

### Requirement 12: Audit Log dan Pelacakan Aktivitas

**User Story:** Sebagai administrator, saya ingin melacak semua aktivitas pengguna, sehingga saya dapat memastikan keamanan dan kepatuhan sistem.

#### Acceptance Criteria

1. WHEN any user performs an action THEN THE System SHALL log the action with timestamp, user ID, action type, and affected resources
2. THE System SHALL log all authentication events including successful logins, failed attempts, and logouts
3. WHEN sensitive data is accessed or modified THEN THE System SHALL create detailed audit entries
4. WHEN an admin views audit logs THEN THE System SHALL provide filtering by user, action type, date range, and resource
5. THE System SHALL retain audit logs for a minimum of 2 years
6. THE System SHALL prevent modification or deletion of audit log entries
7. WHEN suspicious activity is detected THEN THE System SHALL flag the entries and optionally send alerts to administrators

### Requirement 13: Antrian dan Dashboard Psikiater

**User Story:** Sebagai psikiater, saya ingin melihat antrian pasien dan tes yang perlu direview, sehingga saya dapat memprioritaskan pekerjaan saya.

#### Acceptance Criteria

1. WHEN a psikiater views their dashboard THEN THE System SHALL display all pending test reviews assigned to them
2. THE System SHALL show patient queue sorted by priority, test date, or appointment time
3. WHEN a psikiater claims a test for review THEN THE System SHALL assign it to them and remove it from the general queue
4. THE System SHALL display summary statistics for each pending test (validity indicators, elevated scales)
5. WHEN a psikiater completes a review THEN THE System SHALL move the test to completed status and notify relevant parties
6. THE System SHALL allow psikiater to add notes or flags to tests in the queue
7. THE System SHALL support filtering queue by batch, test date, or patient demographics

### Requirement 14: Portal Peserta dan Landing Page

**User Story:** Sebagai peserta, saya ingin mengakses portal khusus untuk melihat informasi tes saya, sehingga saya dapat memahami proses dan status tes saya.

#### Acceptance Criteria

1. WHEN a participant accesses the landing page THEN THE System SHALL display information about MMPI-2 and the testing process
2. WHEN a participant enters their test token THEN THE System SHALL validate the token and redirect to the appropriate page
3. WHEN a participant views their portal THEN THE System SHALL show test status, completion percentage, and next steps
4. THE System SHALL provide instructions and FAQ about the test on the landing page
5. WHEN a test is completed THEN THE System SHALL display a confirmation message and estimated time for results
6. THE System SHALL allow participants to contact support or request assistance through the portal
7. THE System SHALL display privacy policy and informed consent information before test access

### Requirement 15: Manajemen Akses dan RBAC

**User Story:** Sebagai administrator, saya ingin mengelola hak akses pengguna secara granular, sehingga saya dapat mengontrol siapa yang dapat melakukan apa dalam sistem.

#### Acceptance Criteria

1. WHEN an admin creates a user THEN THE System SHALL assign one or more roles with specific permissions
2. THE System SHALL enforce role-based access control on all API endpoints and UI components
3. WHEN a user attempts an unauthorized action THEN THE System SHALL deny access and log the attempt
4. THE System SHALL support custom permission sets beyond the default roles
5. WHEN an admin modifies user permissions THEN THE System SHALL apply changes immediately without requiring re-login
6. THE System SHALL provide a permission matrix showing which roles can perform which actions
7. THE System SHALL allow temporary permission grants with automatic expiration

### Requirement 16: Help Center dan Panduan Pengguna

**User Story:** Sebagai pengguna, saya ingin mengakses bantuan dan panduan, sehingga saya dapat belajar menggunakan sistem secara mandiri.

#### Acceptance Criteria

1. WHEN a user accesses the help center THEN THE System SHALL display categorized help articles and tutorials
2. THE System SHALL provide search functionality to find relevant help content
3. WHEN a user views a help article THEN THE System SHALL display step-by-step instructions with screenshots
4. THE System SHALL include video tutorials for complex workflows
5. WHEN a user cannot find an answer THEN THE System SHALL provide a contact form to submit questions
6. THE System SHALL track help article views to identify common issues
7. THE System SHALL allow admins to create and edit help content through a simple interface

### Requirement 17: Publikasi Laporan Legal

**User Story:** Sebagai psikiater, saya ingin mempublikasikan laporan untuk keperluan legal atau forensik, sehingga laporan dapat digunakan dalam proses hukum.

#### Acceptance Criteria

1. WHEN a psikiater publishes a legal report THEN THE System SHALL generate a digitally signed PDF with timestamp
2. THE System SHALL include all required legal disclaimers and certifications in the report
3. WHEN a legal report is published THEN THE System SHALL create an immutable record that cannot be modified
4. THE System SHALL assign a unique verification code to each legal report
5. WHEN a third party verifies a report THEN THE System SHALL validate the verification code and confirm authenticity
6. THE System SHALL maintain a registry of all published legal reports with access logs
7. THE System SHALL support revocation of published reports with documented reasons

### Requirement 18: Integrasi Database dan Backend

**User Story:** Sebagai sistem, saya ingin menyimpan dan mengambil data secara efisien, sehingga aplikasi dapat beroperasi dengan performa optimal.

#### Acceptance Criteria

1. WHEN the frontend makes an API request THEN THE Backend SHALL process the request and return data within 500ms for 95% of requests
2. THE Database SHALL store all entities with proper relationships and foreign key constraints
3. WHEN concurrent users access the system THEN THE Backend SHALL handle requests without data corruption or race conditions
4. THE System SHALL implement connection pooling for efficient database access
5. WHEN database queries are executed THEN THE System SHALL use prepared statements to prevent SQL injection
6. THE System SHALL implement caching for frequently accessed data (norm tables, user sessions)
7. WHEN the database is unavailable THEN THE Backend SHALL return appropriate error messages and retry failed operations

### Requirement 19: Parsing dan Serialisasi Data Tes

**User Story:** Sebagai sistem, saya ingin mem-parsing dan menyimpan data tes dalam format yang konsisten, sehingga data dapat diproses dan diambil dengan akurat.

#### Acceptance Criteria

1. WHEN test answers are submitted THEN THE System SHALL validate the format and parse the data into structured objects
2. WHEN storing test data THEN THE System SHALL serialize the data to JSON format
3. THE System SHALL include a pretty printer to format test data for debugging and logging
4. FOR ALL valid test data objects, parsing then serializing then parsing SHALL produce an equivalent object (round-trip property)
5. WHEN invalid test data is received THEN THE System SHALL return descriptive error messages indicating the validation failure
6. THE System SHALL validate that all 567 questions have responses before accepting submission
7. WHEN test data is retrieved from database THEN THE System SHALL deserialize JSON back to structured objects correctly

### Requirement 20: Responsivitas dan User Experience

**User Story:** Sebagai pengguna, saya ingin menggunakan sistem di berbagai perangkat, sehingga saya dapat mengakses sistem dari desktop, tablet, atau smartphone.

#### Acceptance Criteria

1. WHEN a user accesses the system on mobile devices THEN THE System SHALL display a responsive layout optimized for small screens
2. THE System SHALL maintain functionality across all major browsers (Chrome, Firefox, Safari, Edge)
3. WHEN a user interacts with forms THEN THE System SHALL provide immediate validation feedback
4. THE System SHALL use loading indicators for all asynchronous operations
5. WHEN errors occur THEN THE System SHALL display user-friendly error messages in Indonesian
6. THE System SHALL implement keyboard shortcuts for common actions to improve efficiency
7. WHEN the system is loading data THEN THE System SHALL display skeleton screens or progress indicators to improve perceived performance

### Requirement 21: Perbaikan Mapping Soal MMPI-2

**User Story:** Sebagai administrator sistem, saya ingin memastikan mapping soal MMPI-2 lengkap dan akurat, sehingga hasil scoring dapat dipercaya untuk keperluan klinis dan forensik.

#### Acceptance Criteria

1. WHEN the system loads questions 370-567 THEN THE System SHALL display actual MMPI-2 questions instead of placeholder text
2. THE System SHALL map all 567 questions to the correct scales based on official MMPI-2 scoring keys
3. WHEN calculating scale F (Infrequency) THEN THE System SHALL use exactly 60 questions as per MMPI-2 standard
4. THE System SHALL map questions to scale Fb (Back F) with exactly 40 questions from the latter part of the test (typically questions 281-567)
5. THE System SHALL map questions to scale Fp (Infrequency Psychopathology) with exactly 27 questions
6. THE System SHALL map questions to scale S (Superlative Self-Presentation) with exactly 50 questions
7. WHEN verifying question mapping THEN THE System SHALL ensure each clinical scale has the correct number of questions as per MMPI-2 standard
8. THE System SHALL store question text, keyed direction, and scale mappings in a format that can be verified against official MMPI-2 materials

### Requirement 22: Implementasi Skala Konsistensi Respons (VRIN dan TRIN)

**User Story:** Sebagai psikiater, saya ingin mendeteksi respons yang inkonsisten, sehingga saya dapat mengidentifikasi profil tes yang tidak valid atau tidak reliable.

#### Acceptance Criteria

1. THE System SHALL implement VRIN (Variable Response Inconsistency) scale with 67 question pairs
2. THE System SHALL implement TRIN (True Response Inconsistency) scale with 23 question pairs
3. WHEN calculating VRIN THEN THE System SHALL compare responses to paired questions that should be answered similarly or oppositely
4. WHEN calculating TRIN THEN THE System SHALL detect patterns of all-true or all-false responding
5. THE System SHALL store VRIN and TRIN question pairs in a dedicated database table with expected relationships
6. WHEN a test shows high VRIN or TRIN scores THEN THE System SHALL flag the profile as potentially invalid
7. THE System SHALL include VRIN and TRIN scores in the validity assessment section of clinical reports
8. WHEN displaying psychogram THEN THE System SHALL show VRIN and TRIN scores alongside other validity scales
