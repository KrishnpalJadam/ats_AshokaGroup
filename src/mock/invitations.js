import { USER_ROLES, WORKSPACE_IDS } from '../types';

export const MOCK_INVITATION = {
  token: 'invite-ashoka-2026',
  email: 'kavya.patel@ashokagroup.com',
  fullName: 'Kavya Patel',
  invitedBy: 'Krishna Rajput (Group HR Head)',
  role: USER_ROLES.INTERNAL_RECRUITER,
  roleLabel: 'Internal Recruiter',
  workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
  expiresAt: '2026-12-20',
};
