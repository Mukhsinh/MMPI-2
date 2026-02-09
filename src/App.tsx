import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { RoleGuard } from './components/auth/RoleGuard';
import { Login } from './pages/auth/Login';
import { MainLayout } from './layouts/MainLayout';
// Pages
import { Dashboard } from './pages/Dashboard';
import { BatchList } from './pages/batches/BatchList';
import { BatchCreate } from './pages/batches/BatchCreate';
import { BatchDashboard } from './pages/batches/BatchDashboard';
import { OMRProcessor } from './pages/batches/OMRProcessor';
import { PatientList } from './pages/patients/PatientList';
import { PatientProfile } from './pages/patients/PatientProfile';
import { PatientCreate } from './pages/patients/PatientCreate';
import { OnlineTest } from './pages/test/OnlineTest';
import { OnlineTestPreview } from './pages/assessments/OnlineTestPreview';
import { ReportList } from './pages/reports/ReportList';
import { ClinicalReport } from './pages/reports/ClinicalReport';
import { LJKGenerator } from './pages/tools/LJKGenerator';
import { NormSettings } from './pages/settings/NormSettings';
import { UserManagement } from './pages/settings/UserManagement';
import { LandingPage } from './pages/portal/LandingPage';
import { ParticipantPortal } from './pages/portal/ParticipantPortal';
import { PsychiatristQueue } from './pages/psychiatrist/PsychiatristQueue';
import { PsychiatristDashboard } from './pages/psychiatrist/PsychiatristDashboard';
import { AuditLogs } from './pages/settings/AuditLogs';
import { AppSettings } from './pages/settings/AppSettings';
import { HelpCenter } from './pages/help/HelpCenter';
// Assessments
import { AssessmentList } from './pages/assessments/AssessmentList';
import { OMRProcessorPage } from './pages/assessments/OMRProcessorPage';
import { OMRScanProcessor } from './pages/assessments/OMRScanProcessor';
import { ClinicalResultsPage } from './pages/assessments/ClinicalResultsPage';
import { ClinicalResultsList } from './pages/assessments/ClinicalResultsList';
import { QuestionManagement } from './pages/admin/QuestionManagement';
import { BulkQuestionImport } from './pages/admin/BulkQuestionImport';
import { InterviewSchedule } from './pages/interview/InterviewSchedule';
import { InterviewRoom } from './pages/interview/InterviewRoom';
import { ParticipantInterviewPortal } from './pages/interview/ParticipantInterviewPortal';
import { LegalClinicalReport } from './pages/reports/LegalClinicalReport';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/portal" element={<ParticipantPortal />} />
          <Route path="/portal/interview" element={<ParticipantInterviewPortal />} />
          <Route path="/test" element={<OnlineTest />} />
          
          {/* Protected routes - Staff Dashboard */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Assessments - All authenticated users */}
            <Route path="/assessments" element={
              <RoleGuard allowedRoles={['operator', 'admin', 'psikiater']}>
                <AssessmentList />
              </RoleGuard>
            } />
            <Route path="/assessments/online-test" element={
              <RoleGuard allowedRoles={['operator', 'admin', 'psikiater']}>
                <OnlineTestPreview />
              </RoleGuard>
            } />
            <Route path="/assessments/omr-scan" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <OMRScanProcessor />
              </RoleGuard>
            } />
            <Route path="/assessments/omr-processor" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <OMRProcessorPage />
              </RoleGuard>
            } />
            <Route path="/assessments/clinical-results" element={
              <RoleGuard allowedRoles={['psikiater', 'admin', 'operator']}>
                <ClinicalResultsList />
              </RoleGuard>
            } />
            <Route path="/assessments/clinical-results/:testSessionId" element={
              <RoleGuard allowedRoles={['psikiater', 'admin', 'operator']}>
                <ClinicalResultsPage />
              </RoleGuard>
            } />
            
            {/* Batch Management - Operator, Admin */}
            <Route path="/batches" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <BatchList />
              </RoleGuard>
            } />
            <Route path="/batches/new" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <BatchCreate />
              </RoleGuard>
            } />
            <Route path="/batches/:batchId" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <BatchDashboard />
              </RoleGuard>
            } />
            <Route path="/batches/:batchId/omr-processor" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <OMRProcessor />
              </RoleGuard>
            } />
            <Route path="/batches/omr/:id" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <OMRProcessor />
              </RoleGuard>
            } />
            
            {/* Psychiatrist Queue - Psikiater only */}
            <Route path="/psychiatrist/queue" element={
              <RoleGuard allowedRoles={['psikiater']}>
                <PsychiatristQueue />
              </RoleGuard>
            } />
            <Route path="/psychiatrist/dashboard" element={
              <RoleGuard allowedRoles={['psikiater']}>
                <PsychiatristDashboard />
              </RoleGuard>
            } />
            
            {/* Interview Management - Psikiater only */}
            <Route path="/interview/schedule" element={
              <RoleGuard allowedRoles={['psikiater']}>
                <InterviewSchedule />
              </RoleGuard>
            } />
            <Route path="/interview/room/:sessionId" element={
              <RoleGuard allowedRoles={['psikiater']}>
                <InterviewRoom />
              </RoleGuard>
            } />
            
            {/* Patient Management - Psikiater, Admin */}
            <Route path="/patients" element={
              <RoleGuard allowedRoles={['psikiater', 'admin']}>
                <PatientList />
              </RoleGuard>
            } />
            <Route path="/patients/new" element={
              <RoleGuard allowedRoles={['psikiater', 'admin']}>
                <PatientCreate />
              </RoleGuard>
            } />
            <Route path="/patients/:id" element={
              <RoleGuard allowedRoles={['psikiater', 'admin']}>
                <PatientProfile />
              </RoleGuard>
            } />
            
            {/* Reports - Psikiater, Admin */}
            <Route path="/reports" element={
              <RoleGuard allowedRoles={['psikiater', 'admin']}>
                <ReportList />
              </RoleGuard>
            } />
            <Route path="/reports/:testSessionId" element={
              <RoleGuard allowedRoles={['psikiater', 'admin']}>
                <ClinicalReport />
              </RoleGuard>
            } />
            <Route path="/reports/legal/:testSessionId" element={
              <RoleGuard allowedRoles={['psikiater', 'admin']}>
                <LegalClinicalReport />
              </RoleGuard>
            } />
            
            {/* Tools - Operator, Admin */}
            <Route path="/tools/ljk-generator" element={
              <RoleGuard allowedRoles={['operator', 'admin']}>
                <LJKGenerator />
              </RoleGuard>
            } />
            
            {/* Settings - Admin only */}
            <Route path="/settings/norms" element={
              <RoleGuard allowedRoles={['admin']}>
                <NormSettings />
              </RoleGuard>
            } />
            <Route path="/settings/users" element={
              <RoleGuard allowedRoles={['admin']}>
                <UserManagement />
              </RoleGuard>
            } />
            <Route path="/settings/audit-logs" element={
              <RoleGuard allowedRoles={['admin']}>
                <AuditLogs />
              </RoleGuard>
            } />
            <Route path="/settings/app" element={
              <RoleGuard allowedRoles={['admin']}>
                <AppSettings />
              </RoleGuard>
            } />
            <Route path="/admin/questions" element={
              <RoleGuard allowedRoles={['admin']}>
                <QuestionManagement />
              </RoleGuard>
            } />
            <Route path="/admin/questions/bulk" element={
              <RoleGuard allowedRoles={['admin']}>
                <BulkQuestionImport />
              </RoleGuard>
            } />
            
            {/* Help Center - All authenticated users */}
            <Route path="/help" element={<HelpCenter />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
