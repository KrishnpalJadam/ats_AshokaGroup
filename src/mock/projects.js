import { PROJECT_STATUSES } from '../types';

export const MOCK_PROJECTS = [
  {
    id: 'proj-ashoka',
    name: 'Ashoka Group',
    description:
      'Corporate central hub, shared services portal, and group leadership directory for Ashoka Group.',
    url: 'https://ashokagroup.com',
    logoUrl: '',
    logoText: 'AG',
    logoBg: '#172B40',
    status: PROJECT_STATUSES.ACTIVE,
    updatedAt: '2025-12-08T10:00:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'proj-teamax',
    name: 'TeaMax Cafe',
    description:
      'TeaMax Cafe franchise portal, outlet operations dashboard, and store launch directory.',
    url: 'https://teamaxcafe.com',
    logoUrl: '',
    logoText: 'TM',
    logoBg: '#B45309',
    status: PROJECT_STATUSES.ACTIVE,
    updatedAt: '2025-12-09T11:30:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'proj-londonkids',
    name: 'London Kids Preschool',
    description:
      'London Kids Preschool partner network, curriculum resources, and center management portal.',
    url: 'https://londonkids.co.in',
    logoUrl: '',
    logoText: 'LK',
    logoBg: '#1D5CC6',
    status: PROJECT_STATUSES.ACTIVE,
    updatedAt: '2025-12-09T15:00:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'proj-alphabetz',
    name: 'Alphabetz International Preschool',
    description:
      'Alphabetz International Preschool partner management platform and academic admissions hub.',
    url: 'https://alphabetzpreschool.com',
    logoUrl: '',
    logoText: 'AZ',
    logoBg: '#6D4AFF',
    status: PROJECT_STATUSES.ACTIVE,
    updatedAt: '2025-12-10T09:00:00Z',
    updatedBy: 'Vikram Joshi',
  },
];
