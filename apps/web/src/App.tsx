import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore } from './auth/auth.store';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { roleHome } from './auth/roleHome';
import { Layout } from './components/layout/Layout';
import { ScrollToHash } from './components/layout/ScrollToHash';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CheckEmailPage } from './pages/CheckEmailPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DeleteUnverifiedAccountPage } from './pages/DeleteUnverifiedAccountPage';
import { HospitalDashboard } from './pages/HospitalDashboard';
import { HospitalProfilePage } from './pages/HospitalProfilePage';
import { HospitalAgencyDirectoryPage } from './pages/HospitalAgencyDirectoryPage';
import { HospitalInquiriesPage } from './pages/HospitalInquiriesPage';
import { HospitalCooperationsPage } from './pages/HospitalCooperationsPage';
import { HospitalMatchesPage } from './pages/HospitalMatchesPage';
import { OperatorDashboard } from './pages/OperatorDashboard';
import { AgencyDashboard } from './pages/AgencyDashboard';
import { AgencyProfilePage } from './pages/AgencyProfilePage';
import { AgencyCandidatesPage } from './pages/AgencyCandidatesPage';
import { AgencyCasesPage } from './pages/AgencyCasesPage';
import { AgencyInvoicesPage } from './pages/AgencyInvoicesPage';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { ImpressumPage } from './pages/ImpressumPage';
import { DatenschutzPage } from './pages/DatenschutzPage';
import { ServicePage } from './pages/ServicePage';
import { PricingPage } from './pages/PricingPage';
import { AgencyChecklistPage } from './pages/AgencyChecklistPage';
import { AgencyInquiriesPage } from './pages/AgencyInquiriesPage';
import { AgencyCandidateDetailPage } from './pages/AgencyCandidateDetailPage';
import { HospitalChecklistPage } from './pages/HospitalChecklistPage';

function RootRoute() {
  const user = useAuthStore((state) => state.user);
  if (user) return <Navigate to={roleHome(user.role)} replace />;
  return <LandingPage />;
}

function App() {
  const bootstrap = useAuthStore((state) => state.bootstrap);
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  if (status !== 'ready') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ScrollToHash />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<RootRoute />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/check-email" element={<CheckEmailPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/delete-unverified-account" element={<DeleteUnverifiedAccountPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="/datenschutz" element={<DatenschutzPage />} />
          <Route path="/service" element={<ServicePage />} />
          <Route path="/pricing" element={<PricingPage />} />

          <Route element={<ProtectedRoute allowedRoles={['HOSPITAL_ADMIN']} />}>
            <Route path="/hospital" element={<Navigate to="/hospital/dashboard" replace />} />
            <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
            <Route path="/hospital/profile" element={<HospitalProfilePage />} />
            <Route path="/hospital/agencies" element={<HospitalAgencyDirectoryPage />} />
            <Route path="/hospital/inquiries" element={<HospitalInquiriesPage />} />
            <Route path="/hospital/cooperations" element={<HospitalCooperationsPage />} />
            <Route path="/hospital/matches" element={<HospitalMatchesPage />} />
            <Route path="/hospital/checklist" element={<HospitalChecklistPage />} />
            <Route path="/hospital/settings" element={<AccountSettingsPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['OPERATOR']} />}>
            <Route path="/operator" element={<Navigate to="/operator/dashboard" replace />} />
            <Route path="/operator/dashboard" element={<OperatorDashboard />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['AGENCY_ADMIN']} />}>
            <Route path="/agency" element={<Navigate to="/agency/dashboard" replace />} />
            <Route path="/agency/dashboard" element={<AgencyDashboard />} />
            <Route path="/agency/profile" element={<AgencyProfilePage />} />
            <Route path="/agency/candidates" element={<AgencyCandidatesPage />} />
            <Route path="/agency/candidates/:id" element={<AgencyCandidateDetailPage />} />
            <Route path="/agency/cases" element={<AgencyCasesPage />} />
            <Route path="/agency/inquiries" element={<AgencyInquiriesPage />} />
            <Route path="/agency/checklist" element={<AgencyChecklistPage />} />
            <Route path="/agency/invoices" element={<AgencyInvoicesPage />} />
            <Route path="/agency/settings" element={<AccountSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
