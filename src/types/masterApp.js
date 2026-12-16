export const SOFTWARE_MODULE_KEYS = Object.freeze({
  ATS: 'ats',
  POS: 'pos',
  PAYMENT: 'payment',
  WHATSAPP: 'whatsapp',
  SKILLIFY: 'skillify',
});

export const MODULE_STATUSES = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
});

/**
 * Create / Edit / View can be assigned per employee per software module.
 * Delete remains strictly exclusive to Super Admin.
 */
export const MODULE_PERMISSION_ACTIONS = Object.freeze({
  VIEW: 'view',
  CREATE: 'create',
  EDIT: 'edit',
  DELETE: 'delete',
});

export const PROJECT_STATUSES = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
});

export const ASSIGNABLE_PROJECTS = Object.freeze([
  {
    key: SOFTWARE_MODULE_KEYS.ATS,
    label: 'ATS — Applicant Tracking System',
  },
]);

export const ATS_ROLE_OPTIONS = Object.freeze([
  {
    value: 'SUPER_ADMIN',
    label: 'Super Admin',
    description: 'Full access across ATS recruitment modules, user governance, and delete controls.',
    defaultWorkspaceIds: ['ashoka-internal', 'external-franchise'],
  },
  {
    value: 'HR_MANAGER',
    label: 'HR Manager',
    description: 'End-to-end recruitment management, offers, reports, and approvals across workspaces.',
    defaultWorkspaceIds: ['ashoka-internal', 'external-franchise'],
  },
  {
    value: 'HR_EXECUTIVE',
    label: 'HR Executive / Recruiter',
    description: 'Day-to-day sourcing, job publishing, screening, pipeline, and interview coordination.',
    defaultWorkspaceIds: ['ashoka-internal'],
  },
  {
    value: 'HIRING_MANAGER',
    label: 'Hiring Manager',
    description: 'Department manpower requests, candidate shortlisting review, and selection approvals.',
    defaultWorkspaceIds: ['ashoka-internal'],
  },
  {
    value: 'INTERVIEWER',
    label: 'Interviewer',
    description: 'View assigned candidates and submit interview round scorecards and feedback.',
    defaultWorkspaceIds: ['ashoka-internal'],
  },
  {
    value: 'FRANCHISE_ADMIN',
    label: 'Franchise Admin',
    description: 'Manage franchise recruitment requisitions, jobs, offers, and onboarding workflows.',
    defaultWorkspaceIds: ['external-franchise'],
  },
  {
    value: 'FRANCHISE_MANAGER',
    label: 'Franchise Manager',
    description: 'Coordinate outlet hiring, interviews, and candidate selection for franchise partners.',
    defaultWorkspaceIds: ['external-franchise'],
  },
]);

export const ATS_PERMISSION_MODULES = Object.freeze([
  { key: 'jobs', label: 'Jobs & Hiring', supportsCreate: true, supportsEdit: true },
  { key: 'candidates', label: 'Candidates', supportsCreate: true, supportsEdit: true },
  { key: 'pipeline', label: 'Hiring Pipeline', supportsCreate: true, supportsEdit: true },
  { key: 'assessments', label: 'Assessments', supportsCreate: true, supportsEdit: true },
  { key: 'interviews', label: 'Interviews', supportsCreate: true, supportsEdit: true },
  { key: 'offers', label: 'Offers & Onboarding', supportsCreate: true, supportsEdit: true },
  { key: 'notifications', label: 'Notifications', supportsCreate: true, supportsEdit: true },
  { key: 'reports', label: 'Reports', supportsCreate: false, supportsEdit: false },
  { key: 'settings', label: 'Settings', supportsCreate: false, supportsEdit: true },
]);

export const ACTIVITY_CATEGORIES = Object.freeze({
  EMPLOYEE: 'Employee',
  PERMISSION: 'Permission',
  MODULE: 'Module',
  PROJECT: 'Project',
  WORKSPACE: 'Workspace',
});

/**
 * @typedef {Object} ModulePermissionSet
 * @property {boolean} view
 * @property {boolean} create
 * @property {boolean} edit
 */

/**
 * @typedef {Object} SoftwareModule
 * @property {string} id
 * @property {string} key
 * @property {string} name
 * @property {string} description
 * @property {string} url
 * @property {boolean} isInternalRoute
 * @property {string} icon
 * @property {'ACTIVE' | 'INACTIVE'} status
 * @property {string} category
 * @property {string} updatedAt
 * @property {string} updatedBy
 */

/**
 * @typedef {Object} MasterActivity
 * @property {string} id
 * @property {string} action
 * @property {'Employee' | 'Permission' | 'Module' | 'Workspace'} category
 * @property {string} description
 * @property {string} actorName
 * @property {string} actorRole
 * @property {string} targetName
 * @property {string} timestamp
 */
