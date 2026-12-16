import { ACTIVITY_CATEGORIES } from '../types';

export const MOCK_MASTER_ACTIVITIES = [
  {
    id: 'mact-001',
    action: 'ATS employee invited',
    category: ACTIVITY_CATEGORIES.EMPLOYEE,
    description:
      'Invited Kavya Patel (kavya.patel@ashokagroup.com) to ATS as HR Executive / Recruiter.',
    actorName: 'Vikram Joshi',
    actorRole: 'Super Admin',
    targetName: 'Kavya Patel',
    timestamp: '2025-12-10T09:15:00Z',
  },
  {
    id: 'mact-002',
    action: 'ATS permissions updated',
    category: ACTIVITY_CATEGORIES.PERMISSION,
    description:
      'Configured ATS permissions across Jobs & Hiring, Candidates, Interviews, and Offers for Ananya Mehta.',
    actorName: 'Vikram Joshi',
    actorRole: 'Super Admin',
    targetName: 'Ananya Mehta',
    timestamp: '2025-12-09T17:30:00Z',
  },
  {
    id: 'mact-003',
    action: 'Project link verified',
    category: ACTIVITY_CATEGORIES.PROJECT,
    description:
      'Confirmed active directory URL for Alphabetz International Preschool in My Projects.',
    actorName: 'Vikram Joshi',
    actorRole: 'Super Admin',
    targetName: 'Alphabetz International Preschool',
    timestamp: '2025-12-09T14:10:00Z',
  },
  {
    id: 'mact-004',
    action: 'Employee activated',
    category: ACTIVITY_CATEGORIES.EMPLOYEE,
    description:
      'Activated Krishna Rajput as HR Manager with access to Ashoka Internal and External Franchise workspaces.',
    actorName: 'Vikram Joshi',
    actorRole: 'Super Admin',
    targetName: 'Krishna Rajput',
    timestamp: '2025-12-08T11:45:00Z',
  },
  {
    id: 'mact-005',
    action: 'Role permission changed',
    category: ACTIVITY_CATEGORIES.PERMISSION,
    description:
      'Updated ATS Franchise Manager permissions for Rohan Deshmukh.',
    actorName: 'Vikram Joshi',
    actorRole: 'Super Admin',
    targetName: 'Rohan Deshmukh',
    timestamp: '2025-12-07T16:20:00Z',
  },
  {
    id: 'mact-006',
    action: 'Project updated',
    category: ACTIVITY_CATEGORIES.PROJECT,
    description:
      'Updated portal description and Active status for TeaMax Cafe.',
    actorName: 'Vikram Joshi',
    actorRole: 'Super Admin',
    targetName: 'TeaMax Cafe',
    timestamp: '2025-12-06T10:05:00Z',
  },
];
