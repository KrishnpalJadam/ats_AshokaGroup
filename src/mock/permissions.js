import { PERMISSIONS, USER_ROLES } from '../types';

export const MOCK_PERMISSIONS = [
  {
    key: PERMISSIONS.DASHBOARD_VIEW,
    label: 'View Dashboard',
    module: 'Dashboard',
    description: 'Access recruitment KPIs and overview summaries.',
  },
  {
    key: PERMISSIONS.REQUISITIONS_VIEW,
    label: 'Manpower Requisitions',
    module: 'Manpower Requisitions',
    description: 'View and manage headcount requisition requests.',
  },
  {
    key: PERMISSIONS.JOBS_VIEW,
    label: 'Jobs & Requisitions',
    module: 'Jobs & Requisitions',
    description: 'Create and manage job postings across brands.',
  },
  {
    key: PERMISSIONS.CANDIDATES_VIEW,
    label: 'Candidates',
    module: 'Candidates',
    description: 'Access candidate directory and profiles.',
  },
  {
    key: PERMISSIONS.RESUME_LIBRARY_VIEW,
    label: 'Resume Library',
    module: 'Resume Library',
    description: 'Browse and search central resume repository.',
  },
  {
    key: PERMISSIONS.HR_SCREENING_VIEW,
    label: 'HR Screening',
    module: 'HR Screening',
    description: 'Conduct initial HR screening evaluations.',
  },
  {
    key: PERMISSIONS.HIRING_PIPELINE_VIEW,
    label: 'Hiring Pipeline',
    module: 'Hiring Pipeline',
    description: 'Move applications across recruitment stages.',
  },
  {
    key: PERMISSIONS.FORMS_VIEW,
    label: 'Forms & Assessments',
    module: 'Forms & Assessments',
    description: 'Manage role assessments and screening forms.',
  },
  {
    key: PERMISSIONS.INTERVIEWS_VIEW,
    label: 'Interviews & Feedback',
    module: 'Interviews & Feedback',
    description: 'Schedule interviews and collect panel feedback.',
  },
  {
    key: PERMISSIONS.SELECTION_VIEW,
    label: 'Selection & Approvals',
    module: 'Selection & Approvals',
    description: 'Manage final candidate selection approvals.',
  },
  {
    key: PERMISSIONS.OFFERS_VIEW,
    label: 'Offers',
    module: 'Offers',
    description: 'Generate and track candidate offer letters.',
  },
  {
    key: PERMISSIONS.ONBOARDING_VIEW,
    label: 'Onboarding',
    module: 'Onboarding',
    description: 'Track pre-joining and onboarding checklists.',
  },
  {
    key: PERMISSIONS.NOTIFICATIONS_VIEW,
    label: 'Notifications & Follow-ups',
    module: 'Notifications & Follow-ups',
    description: 'Track follow-up reminders and recruitment alerts.',
  },
  {
    key: PERMISSIONS.REPORTS_VIEW,
    label: 'Reports',
    module: 'Reports',
    description: 'View hiring analytics and recruitment reports.',
  },
  {
    key: PERMISSIONS.USERS_MANAGE,
    label: 'Users & Permissions',
    module: 'Users & Permissions',
    description: 'Invite HR team members and configure access.',
  },
  {
    key: PERMISSIONS.SETTINGS_MANAGE,
    label: 'Settings',
    module: 'Settings',
    description: 'Configure workspace and ATS preferences.',
  },
  {
    key: PERMISSIONS.WORKSPACES_SWITCH,
    label: 'Switch Workspaces',
    module: 'Workspace Architecture',
    description: 'Switch between Ashoka Internal and External Franchise workspaces.',
  },
  {
    key: PERMISSIONS.MASTER_APP_VIEW,
    label: 'Master App Access',
    module: 'Master App',
    description: 'Access Ashoka Group Master App administration.',
  },
];

const ALL_PERMISSION_KEYS = MOCK_PERMISSIONS.map((item) => item.key);

const RECRUITER_BASE_PERMISSIONS = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.REQUISITIONS_VIEW,
  PERMISSIONS.JOBS_VIEW,
  PERMISSIONS.CANDIDATES_VIEW,
  PERMISSIONS.RESUME_LIBRARY_VIEW,
  PERMISSIONS.HR_SCREENING_VIEW,
  PERMISSIONS.HIRING_PIPELINE_VIEW,
  PERMISSIONS.FORMS_VIEW,
  PERMISSIONS.INTERVIEWS_VIEW,
  PERMISSIONS.SELECTION_VIEW,
  PERMISSIONS.OFFERS_VIEW,
  PERMISSIONS.ONBOARDING_VIEW,
  PERMISSIONS.NOTIFICATIONS_VIEW,
  PERMISSIONS.REPORTS_VIEW,
  PERMISSIONS.MASTER_APP_VIEW,
];

const HIRING_MANAGER_PERMISSIONS = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.REQUISITIONS_VIEW,
  PERMISSIONS.JOBS_VIEW,
  PERMISSIONS.CANDIDATES_VIEW,
  PERMISSIONS.RESUME_LIBRARY_VIEW,
  PERMISSIONS.HR_SCREENING_VIEW,
  PERMISSIONS.HIRING_PIPELINE_VIEW,
  PERMISSIONS.FORMS_VIEW,
  PERMISSIONS.INTERVIEWS_VIEW,
  PERMISSIONS.SELECTION_VIEW,
  PERMISSIONS.OFFERS_VIEW,
  PERMISSIONS.NOTIFICATIONS_VIEW,
  PERMISSIONS.REPORTS_VIEW,
];

const INTERVIEWER_PERMISSIONS = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.JOBS_VIEW,
  PERMISSIONS.CANDIDATES_VIEW,
  PERMISSIONS.HIRING_PIPELINE_VIEW,
  PERMISSIONS.FORMS_VIEW,
  PERMISSIONS.INTERVIEWS_VIEW,
  PERMISSIONS.NOTIFICATIONS_VIEW,
];

export const ROLE_PERMISSIONS = {
  [USER_ROLES.SUPER_ADMIN]: ALL_PERMISSION_KEYS,
  [USER_ROLES.HR_MANAGER]: ALL_PERMISSION_KEYS,
  [USER_ROLES.HR_HEAD]: ALL_PERMISSION_KEYS,
  [USER_ROLES.HR_EXECUTIVE]: RECRUITER_BASE_PERMISSIONS,
  [USER_ROLES.INTERNAL_RECRUITER]: RECRUITER_BASE_PERMISSIONS,
  [USER_ROLES.HIRING_MANAGER]: HIRING_MANAGER_PERMISSIONS,
  [USER_ROLES.INTERVIEWER]: INTERVIEWER_PERMISSIONS,
  [USER_ROLES.FRANCHISE_ADMIN]: RECRUITER_BASE_PERMISSIONS,
  [USER_ROLES.FRANCHISE_MANAGER]: RECRUITER_BASE_PERMISSIONS,
  [USER_ROLES.FRANCHISE_RECRUITER]: RECRUITER_BASE_PERMISSIONS,
  [USER_ROLES.OPERATIONS_EMPLOYEE]: [PERMISSIONS.MASTER_APP_VIEW],
  [USER_ROLES.MASTER_ADMIN]: ALL_PERMISSION_KEYS,
};
