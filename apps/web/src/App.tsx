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
import { DeleteUnverifiedAccountPage } from './pages/DeleteUnverifiedAccountPage';
import { NurseOnboardingWizard } from './pages/onboarding/NurseOnboardingWizard';
import { NurseDashboard } from './pages/NurseDashboard';
import { NurseDocuments } from './pages/NurseDocuments';
import { HospitalDashboard } from './pages/HospitalDashboard';
import { OperatorDashboard } from './pages/OperatorDashboard';
import { OperatorUsers } from './pages/OperatorUsers';
import { OperatorRequirements } from './pages/OperatorRequirements';
import { AgencyDashboard } from './pages/AgencyDashboard';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { ImpressumPage } from './pages/ImpressumPage';
import { DatenschutzPage } from './pages/DatenschutzPage';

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
          <Route path="/delete-unverified-account" element={<DeleteUnverifiedAccountPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="/datenschutz" element={<DatenschutzPage />} />

          <Route element={<ProtectedRoute allowedRoles={['NURSE']} />}>
            <Route path="/nurse" element={<Navigate to="/nurse/dashboard" replace />} />
            <Route path="/nurse/onboarding" element={<NurseOnboardingWizard />} />
            <Route path="/nurse/dashboard" element={<NurseDashboard />} />
            <Route path="/nurse/documents" element={<NurseDocuments />} />
            <Route path="/nurse/settings" element={<AccountSettingsPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['HOSPITAL_ADMIN']} />}>
            <Route path="/hospital" element={<Navigate to="/hospital/dashboard" replace />} />
            <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
            <Route path="/hospital/settings" element={<AccountSettingsPage />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['OPERATOR']} />}>
            <Route path="/operator" element={<Navigate to="/operator/dashboard" replace />} />
            <Route path="/operator/dashboard" element={<OperatorDashboard />} />
            <Route path="/operator/users" element={<OperatorUsers />} />
            <Route path="/operator/requirements" element={<OperatorRequirements />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={['AGENCY_ADMIN']} />}>
            <Route path="/agency" element={<Navigate to="/agency/dashboard" replace />} />
            <Route path="/agency/dashboard" element={<AgencyDashboard />} />
            <Route path="/agency/settings" element={<AccountSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
