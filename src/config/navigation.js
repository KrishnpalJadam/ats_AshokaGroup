import {
  BarChart3,
  BellRing,
  Briefcase,
  Building2,
  CalendarClock,
  ClipboardCheck,
  FileBadge2,
  FolderKanban,
  LayoutDashboard,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PERMISSIONS } from '../types';
import { ROUTES } from './routes';

/**
 * Simplified ATS sidebar navigation specification.
 * Related modules are consolidated into tabbed hubs while legacy routes remain
 * redirected so every workflow stays accessible without sidebar duplication.
 */
export const ATS_NAV_ITEMS = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    path: ROUTES.ATS_DASHBOARD,
    icon: LayoutDashboard,
    section: 'top',
    permission: PERMISSIONS.DASHBOARD_VIEW,
    implemented: true,
    description: 'Centralized overview of Ashoka Group hiring activity, interviews, and brand KPIs.',
  },
  {
    key: 'jobs',
    label: 'Jobs & Hiring',
    path: ROUTES.ATS_JOBS,
    icon: Briefcase,
    section: 'recruitment',
    permission: PERMISSIONS.JOBS_VIEW,
    implemented: true,
    description:
      'Manpower requisitions, job creation, and multi-brand publishing across Ashoka Internal and External Franchise workspaces.',
  },
  {
    key: 'candidates',
    label: 'Candidates',
    path: ROUTES.ATS_CANDIDATES,
    icon: Users,
    section: 'recruitment',
    permission: PERMISSIONS.CANDIDATES_VIEW,
    implemented: true,
    description:
      'Central candidate directory with integrated Resume Library and AI Screening recommendations.',
  },
  {
    key: 'hiring-pipeline',
    label: 'Hiring Pipeline',
    path: ROUTES.ATS_HIRING_PIPELINE,
    icon: FolderKanban,
    section: 'recruitment',
    permission: PERMISSIONS.HIRING_PIPELINE_VIEW,
    implemented: true,
    description:
      'Stage-by-stage kanban pipeline with integrated Selection & Approvals decisions.',
  },
  {
    key: 'forms-assessments',
    label: 'Assessments',
    path: ROUTES.ATS_FORMS_ASSESSMENTS,
    icon: ClipboardCheck,
    section: 'recruitment',
    permission: PERMISSIONS.FORMS_VIEW,
    implemented: true,
    description:
      'Role-specific forms, quizzes, MCQ auto-scoring, and subjective HR evaluations.',
  },
  {
    key: 'interviews',
    label: 'Interviews',
    path: ROUTES.ATS_INTERVIEWS,
    icon: CalendarClock,
    section: 'recruitment',
    permission: PERMISSIONS.INTERVIEWS_VIEW,
    implemented: true,
    description:
      'Interview scheduling, rounds, panel assignments, and structured scorecard feedback.',
  },
  {
    key: 'offers',
    label: 'Offers & Onboarding',
    path: ROUTES.ATS_OFFERS,
    icon: FileBadge2,
    section: 'recruitment',
    permission: PERMISSIONS.OFFERS_VIEW,
    implemented: true,
    description:
      'Offer letter uploads, manual email acceptance tracking, document verification, and onboarding checklists.',
  },
  {
    key: 'notifications',
    label: 'Notifications',
    path: ROUTES.ATS_NOTIFICATIONS,
    icon: BellRing,
    section: 'admin',
    permission: PERMISSIONS.NOTIFICATIONS_VIEW,
    implemented: true,
    description:
      'Email and WhatsApp notification templates, delivery logs, and candidate follow-ups.',
  },
  {
    key: 'reports',
    label: 'Reports',
    path: ROUTES.ATS_REPORTS,
    icon: BarChart3,
    section: 'admin',
    permission: PERMISSIONS.REPORTS_VIEW,
    implemented: true,
    description:
      'Brand-wise hiring analytics, time-to-fill metrics, funnel conversion, and workspace reports.',
  },
  {
    key: 'settings',
    label: 'Settings',
    path: ROUTES.ATS_SETTINGS,
    icon: Settings,
    section: 'admin',
    permission: PERMISSIONS.SETTINGS_MANAGE,
    implemented: true,
    description:
      'System configuration, notification preferences, brand defaults, and workspace administration.',
  },
  // {
  //   key: 'users-permissions',
  //   label: 'Users & Permissions',
  //   path: ROUTES.ATS_USERS_PERMISSIONS,
  //   icon: ShieldCheck,
  //   section: 'admin',
  //   permission: PERMISSIONS.USERS_MANAGE,
  //   implemented: true,
  //   description:
  //     'Manage Ashoka Group HR team members, role permissions, and Ashoka Internal / External Franchise workspace access.',
  // },
];

export const PORTAL_LINKS = [
  {
    key: 'my-software',
    label: 'My Projects',
    path: ROUTES.ATS_MY_SOFTWARE,
    icon: LayoutGrid,
  },
  // {
  //   key: 'master',
  //   label: 'Master App',
  //   path: ROUTES.MASTER_DASHBOARD,
  //   icon: Building2,
  // },
];

export const MASTER_NAV_ITEMS = [
  {
    key: 'master-dashboard',
    label: 'Dashboard',
    path: ROUTES.MASTER_DASHBOARD,
    icon: LayoutDashboard,
    section: 'top',
  },
  {
    key: 'user-management',
    label: 'Users & Permissions',
    path: ROUTES.MASTER_USERS,
    icon: Users,
    section: 'console',
    requiresUserManage: true,
  },
  {
    key: 'my-projects',
    label: 'My Projects',
    path: ROUTES.MASTER_PROJECTS,
    icon: FolderKanban,
    section: 'console',
  },
  {
    key: 'master-settings',
    label: 'Settings',
    path: ROUTES.MASTER_SETTINGS,
    icon: Settings,
    section: 'console',
  },
];

export function getAtsModuleByKey(moduleKey) {
  return ATS_NAV_ITEMS.find((item) => item.key === moduleKey) || null;
}
