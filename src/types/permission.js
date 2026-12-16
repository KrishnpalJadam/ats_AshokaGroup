export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: 'dashboard.view',
  REQUISITIONS_VIEW: 'requisitions.view',
  JOBS_VIEW: 'jobs.view',
  CANDIDATES_VIEW: 'candidates.view',
  RESUME_LIBRARY_VIEW: 'resume_library.view',
  HR_SCREENING_VIEW: 'hr_screening.view',
  HIRING_PIPELINE_VIEW: 'hiring_pipeline.view',
  FORMS_VIEW: 'forms.view',
  INTERVIEWS_VIEW: 'interviews.view',
  SELECTION_VIEW: 'selection.view',
  OFFERS_VIEW: 'offers.view',
  ONBOARDING_VIEW: 'onboarding.view',
  NOTIFICATIONS_VIEW: 'notifications.view',
  REPORTS_VIEW: 'reports.view',
  USERS_MANAGE: 'users.manage',
  SETTINGS_MANAGE: 'settings.manage',
  WORKSPACES_SWITCH: 'workspaces.switch',
  MASTER_APP_VIEW: 'master_app.view',
});

export const USER_ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  HR_MANAGER: 'HR_MANAGER',
  HR_EXECUTIVE: 'HR_EXECUTIVE',
  HIRING_MANAGER: 'HIRING_MANAGER',
  INTERVIEWER: 'INTERVIEWER',
  FRANCHISE_ADMIN: 'FRANCHISE_ADMIN',
  FRANCHISE_MANAGER: 'FRANCHISE_MANAGER',
  // Legacy role keys preserved for backwards compatibility
  HR_HEAD: 'HR_HEAD',
  INTERNAL_RECRUITER: 'INTERNAL_RECRUITER',
  FRANCHISE_RECRUITER: 'FRANCHISE_RECRUITER',
  OPERATIONS_EMPLOYEE: 'OPERATIONS_EMPLOYEE',
  MASTER_ADMIN: 'MASTER_ADMIN',
});

/**
 * @typedef {Object} Permission
 * @property {string} key
 * @property {string} label
 * @property {string} module
 * @property {string} description
 */

/**
 * @typedef {Record<string, string[]>} RolePermissionMap
 */
