import { BrowserRouter, Navigate, Routes, Route, useParams } from 'react-router-dom';
import { useEffect } from 'react';

import Home from './pages/Home';
import Register from './pages/Registration';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import Dashboard from './pages/Dashboard';
import DocumentAnalysis from './pages/DocumentAnalysis';
import DocumentProcessing from './pages/DocumentProcessing';
import AnalysisDetails from './pages/AnalysisDetails';
import OcrResults from './pages/OcrResultsDetailed';
import AnalysisHistory from '@/pages/AnalysisHistory';
import AccountDetails from '@/pages/AccountDetails';
import RuleProfiles from '@/pages/RuleProfiles';
import RuleProfileForm from '@/pages/RuleProfileForm';
import Contact from '@/pages/Contact';
import TermsOfService from '@/pages/legal/TermsOfService';
import PrivacyPolicy from '@/pages/legal/PrivacyPolicy';
import NotFound from '@/pages/NotFound';

import AdminOverview from '@/pages/admin/AdminOverview';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminUserAnalyses from '@/pages/admin/AdminUserAnalyses';
import AdminUserProfiles from '@/pages/admin/AdminUserProfiles';
import AdminSettings from '@/pages/admin/AdminSettings';

import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import AppLayout from './components/layout/AppLayout';
import AdminLayout from '@/features/admin/AdminLayout';
import { useAuthContext } from '@/context/auth-context';
import { PROCESSING_ROUTE } from '@/lib/analysisStatus';
import { EDIT_PROFILE_ROUTE, NEW_PROFILE_ROUTE, PROFILES_ROUTE } from '@/lib/profileRoutes';
import {
  ADMIN_LOGS_ROUTE,
  ADMIN_ROUTE,
  ADMIN_SETTINGS_ROUTE,
  ADMIN_USER_ANALYSES_ROUTE,
  ADMIN_USER_PROFILE_EDIT_ROUTE,
  ADMIN_USER_PROFILES_ROUTE,
  ADMIN_USER_ROUTE,
  ADMIN_USERS_ROUTE,
  adminUserAnalysesUrl,
} from '@/lib/adminRoutes';

/** /admin/users/:userId opens the user's analyses. */
function AdminUserRedirect() {
  const { userId = '' } = useParams();
  return <Navigate to={adminUserAnalysesUrl(userId)} replace />;
}

function App() {
  const authContext = useAuthContext();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/users/me`, {
          credentials: 'include',
        });

        authContext?.setIsAuthenticated(response.ok);
      } catch {
        authContext?.setIsAuthenticated(false);
      }
    };

    void checkAuth();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* Open to everyone, also when logged in */}
        <Route path="/contact" element={<Contact />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />

        {/* Test route */}
        <Route path="/test" element={<h1>TEST</h1>} />

        {/* Protected routes with layout */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/history" element={<AnalysisHistory />} />

          <Route path="/document-analysis" element={<DocumentAnalysis />} />

          <Route path={PROCESSING_ROUTE} element={<DocumentProcessing />} />

          <Route path={PROFILES_ROUTE} element={<RuleProfiles />} />
          <Route path={NEW_PROFILE_ROUTE} element={<RuleProfileForm />} />
          <Route path={EDIT_PROFILE_ROUTE} element={<RuleProfileForm />} />

          <Route path="/account-details" element={<AccountDetails />} />

          <Route path="/analysis/:analysisId" element={<AnalysisDetails />} />

          <Route path="/analysis/:analysisId/ocr" element={<OcrResults />} />

          {/* Admin panel */}
          <Route
            path={ADMIN_USER_PROFILE_EDIT_ROUTE}
            element={
              <AdminRoute>
                <RuleProfileForm />
              </AdminRoute>
            }
          />
          <Route
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route path={ADMIN_ROUTE} element={<AdminOverview />} />
            <Route path={ADMIN_USERS_ROUTE} element={<AdminUsers />} />
            <Route path={ADMIN_USER_ROUTE} element={<AdminUserRedirect />} />
            <Route path={ADMIN_USER_ANALYSES_ROUTE} element={<AdminUserAnalyses />} />
            <Route path={ADMIN_USER_PROFILES_ROUTE} element={<AdminUserProfiles />} />
            <Route path={ADMIN_SETTINGS_ROUTE} element={<AdminSettings />} />
            {/* The log viewer is now at the bottom of the overview */}
            <Route path={ADMIN_LOGS_ROUTE} element={<Navigate to={ADMIN_ROUTE} replace />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
