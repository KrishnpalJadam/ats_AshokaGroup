export const ROUTES = Object.freeze({
  ROOT: '/',

  // Authentication
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  ACCEPT_INVITATION: '/accept-invitation',

  // ATS Modules
  ATS_BASE: '/ats',
  ATS_DASHBOARD: '/ats/dashboard',
  ATS_MANPOWER_REQUISITIONS: '/ats/manpower-requisitions',
  ATS_JOBS: '/ats/jobs',
  ATS_CANDIDATES: '/ats/candidates',
  ATS_CANDIDATE_PROFILE: '/ats/candidates/:candidateId',
  ATS_RESUME_LIBRARY: '/ats/resume-library',
  ATS_HR_SCREENING: '/ats/hr-screening',
  ATS_HIRING_PIPELINE: '/ats/hiring-pipeline',
  ATS_FORMS_ASSESSMENTS: '/ats/forms-assessments',
  ATS_INTERVIEWS: '/ats/interviews',
  ATS_SELECTION_APPROVALS: '/ats/selection-approvals',
  ATS_OFFERS: '/ats/offers',
  ATS_ONBOARDING: '/ats/onboarding',
  ATS_NOTIFICATIONS: '/ats/notifications',
  ATS_REPORTS: '/ats/reports',
  ATS_USERS_PERMISSIONS: '/ats/users-permissions',
  ATS_SETTINGS: '/ats/settings',
  ATS_MY_SOFTWARE: '/ats/my-software',

  // Master App
  MASTER_APP: '/master',
  MASTER_DASHBOARD: '/master/dashboard',
  MASTER_PROJECTS: '/master/projects',
  MASTER_SOFTWARE: '/master/software',
  MASTER_USERS: '/master/users',
  MASTER_MODULES: '/master/modules',
  MASTER_ACTIVITIES: '/master/activities',
  MASTER_SETTINGS: '/master/settings',
});
