import { WORKSPACE_IDS, WORKSPACE_TYPES } from '../types';

/**
 * Both workspaces belong exclusively to Ashoka Group HR.
 * External franchise owners do not get separate logins; Ashoka Group HR staff
 * manage recruitment for both Internal and External Franchise / Client operations.
 */
export const MOCK_WORKSPACES = [
  {
    id: WORKSPACE_IDS.ASHOKA_INTERNAL,
    name: 'Ashoka Internal',
    displayLabel: 'Ashoka Group (Internal)',
    shortName: 'Internal',
    type: WORKSPACE_TYPES.INTERNAL,
    description:
      'Corporate, shared services, and company-owned store recruitment managed directly by Ashoka Group HR.',
    ownerOrganization: 'Ashoka Group HR',
    externalLoginEnabled: false,
    accentColor: '#236B57',
  },
  {
    id: WORKSPACE_IDS.EXTERNAL_FRANCHISE,
    name: 'External Franchise / Client',
    displayLabel: 'External Franchise / Client',
    shortName: 'Franchise / Client',
    type: WORKSPACE_TYPES.FRANCHISE_CLIENT,
    description:
      'Franchise partner and client outlet hiring managed centrally by Ashoka Group HR (no separate franchise owner logins).',
    ownerOrganization: 'Ashoka Group HR',
    externalLoginEnabled: false,
    accentColor: '#1D5CC6',
  },
];
