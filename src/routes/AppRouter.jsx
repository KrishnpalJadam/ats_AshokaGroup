import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { AtsDataProvider } from '../context/AtsDataProvider';
import { AuthProvider } from '../context/AuthProvider';
import { MasterAppProvider } from '../context/MasterAppProvider';
import { WorkspaceProvider } from '../context/WorkspaceProvider';
import { useAuth } from '../hooks/useAuth';
import {
  AtsLayout,
  AuthLayout,
  MasterAppLayout,
} from '../layouts';
import { CandidateProfilePage } from '../modules/ats/candidates/CandidateProfilePage';
import { CandidatesHubPage } from '../modules/ats/candidates/CandidatesHubPage';
import { DashboardPage } from '../modules/ats/dashboard/DashboardPage';
import { FormsAssessmentsPage } from '../modules/ats/forms/FormsAssessmentsPage';
import { InterviewsPage } from '../modules/ats/interviews/InterviewsPage';
import { JobsHiringHubPage } from '../modules/ats/jobs/JobsHiringHubPage';
import { NotificationsPage } from '../modules/ats/notifications/NotificationsPage';
import { OffersOnboardingHubPage } from '../modules/ats/offers/OffersOnboardingHubPage';
import { HiringPipelinePage } from '../modules/ats/pipeline/HiringPipelinePage';
import { ReportsPage } from '../modules/ats/reports/ReportsPage';
import { AtsSettingsPage } from '../modules/ats/settings/AtsSettingsPage';
import { AtsMySoftwarePage } from '../modules/ats/software/AtsMySoftwarePage';
import { AtsUsersPermissionsPage } from '../modules/ats/users/AtsUsersPermissionsPage';
import {
  AcceptInvitationPage,
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
} from '../modules/auth';
import {
  MasterDashboardPage,
  MasterSettingsPage,
  MyProjectsPage,
  UserManagementPage,
} from '../modules/master-app';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  return <Navigate to={user?.defaultRoute || ROUTES.ATS_DASHBOARD} replace />;
}

function RedirectToTab({ to, tab }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set('tab', tab);
  return <Navigate to={`${to}?${params.toString()}`} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MasterAppProvider>
          <WorkspaceProvider>
            <AtsDataProvider>
              <Routes>
                <Route path={ROUTES.ROOT} element={<RootRedirect />} />

                {/* Authentication Routes */}
                <Route element={<AuthLayout />}>
                  <Route element={<PublicOnlyRoute />}>
                    <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                  </Route>
                  <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
                  <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
                  <Route path={ROUTES.ACCEPT_INVITATION} element={<AcceptInvitationPage />} />
                </Route>

                {/* Protected ATS & Master App Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<AtsLayout />}>
                    <Route
                      path={ROUTES.ATS_BASE}
                      element={<Navigate to={ROUTES.ATS_DASHBOARD} replace />}
                    />
                    <Route path={ROUTES.ATS_DASHBOARD} element={<DashboardPage />} />
                    <Route
                      path={ROUTES.ATS_MANPOWER_REQUISITIONS}
                      element={<RedirectToTab to={ROUTES.ATS_JOBS} tab="requisitions" />}
                    />
                    <Route path={ROUTES.ATS_JOBS} element={<JobsHiringHubPage />} />
                    <Route path={ROUTES.ATS_CANDIDATES} element={<CandidatesHubPage />} />
                    <Route
                      path={ROUTES.ATS_CANDIDATE_PROFILE}
                      element={<CandidateProfilePage />}
                    />
                    <Route
                      path={ROUTES.ATS_RESUME_LIBRARY}
                      element={<RedirectToTab to={ROUTES.ATS_CANDIDATES} tab="resumes" />}
                    />
                    <Route
                      path={ROUTES.ATS_HR_SCREENING}
                      element={<RedirectToTab to={ROUTES.ATS_CANDIDATES} tab="screening" />}
                    />
                    <Route path={ROUTES.ATS_HIRING_PIPELINE} element={<HiringPipelinePage />} />
                    <Route
                      path={ROUTES.ATS_FORMS_ASSESSMENTS}
                      element={<FormsAssessmentsPage />}
                    />
                    <Route path={ROUTES.ATS_INTERVIEWS} element={<InterviewsPage />} />
                    <Route
                      path={ROUTES.ATS_SELECTION_APPROVALS}
                      element={<RedirectToTab to={ROUTES.ATS_HIRING_PIPELINE} tab="approvals" />}
                    />
                    <Route path={ROUTES.ATS_OFFERS} element={<OffersOnboardingHubPage />} />
                    <Route
                      path={ROUTES.ATS_ONBOARDING}
                      element={<RedirectToTab to={ROUTES.ATS_OFFERS} tab="onboarding" />}
                    />
                    <Route path={ROUTES.ATS_NOTIFICATIONS} element={<NotificationsPage />} />
                    <Route path={ROUTES.ATS_REPORTS} element={<ReportsPage />} />
                    <Route
                      path={ROUTES.ATS_USERS_PERMISSIONS}
                      element={<AtsUsersPermissionsPage />}
                    />
                    <Route path={ROUTES.ATS_SETTINGS} element={<AtsSettingsPage />} />
                    <Route path={ROUTES.ATS_MY_SOFTWARE} element={<AtsMySoftwarePage />} />
                  </Route>

                  <Route element={<MasterAppLayout />}>
                    <Route
                      path={ROUTES.MASTER_APP}
                      element={<Navigate to={ROUTES.MASTER_DASHBOARD} replace />}
                    />
                    <Route path={ROUTES.MASTER_DASHBOARD} element={<MasterDashboardPage />} />
                    <Route path={ROUTES.MASTER_USERS} element={<UserManagementPage />} />
                    <Route path={ROUTES.MASTER_PROJECTS} element={<MyProjectsPage />} />
                    <Route path={ROUTES.MASTER_SETTINGS} element={<MasterSettingsPage />} />
                    <Route
                      path={ROUTES.MASTER_SOFTWARE}
                      element={<Navigate to={ROUTES.MASTER_PROJECTS} replace />}
                    />
                    <Route
                      path={ROUTES.MASTER_MODULES}
                      element={<Navigate to={ROUTES.MASTER_PROJECTS} replace />}
                    />
                    <Route
                      path={ROUTES.MASTER_ACTIVITIES}
                      element={<Navigate to={ROUTES.MASTER_DASHBOARD} replace />}
                    />
                  </Route>
                </Route>

                <Route path="*" element={<RootRedirect />} />
              </Routes>
            </AtsDataProvider>
          </WorkspaceProvider>
        </MasterAppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
