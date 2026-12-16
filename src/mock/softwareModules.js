import { ROUTES } from '../config/routes';
import { MODULE_STATUSES, SOFTWARE_MODULE_KEYS } from '../types';

export const MOCK_SOFTWARE_MODULES = [
  {
    id: 'mod-ats',
    key: SOFTWARE_MODULE_KEYS.ATS,
    name: 'ATS',
    description:
      'Applicant Tracking System for Ashoka Group internal and franchise recruitment workflows.',
    url: ROUTES.ATS_DASHBOARD,
    isInternalRoute: true,
    icon: 'Briefcase',
    status: MODULE_STATUSES.ACTIVE,
    category: 'Human Resources',
    updatedAt: '2025-12-01T10:00:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'mod-pos',
    key: SOFTWARE_MODULE_KEYS.POS,
    name: 'POS',
    description:
      'Point-of-Sale terminal management, billing, and outlet inventory operations across brands.',
    url: 'https://pos.ashokagroup.com',
    isInternalRoute: false,
    icon: 'ShoppingBag',
    status: MODULE_STATUSES.ACTIVE,
    category: 'Retail & Outlets',
    updatedAt: '2025-12-03T11:20:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'mod-payment',
    key: SOFTWARE_MODULE_KEYS.PAYMENT,
    name: 'Payment',
    description:
      'Centralized payment settlements, vendor payouts, and franchise billing reconciliation.',
    url: 'https://payments.ashokagroup.com',
    isInternalRoute: false,
    icon: 'CreditCard',
    status: MODULE_STATUSES.ACTIVE,
    category: 'Finance',
    updatedAt: '2025-12-04T09:15:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'mod-whatsapp',
    key: SOFTWARE_MODULE_KEYS.WHATSAPP,
    name: 'WhatsApp',
    description:
      'Automated candidate notifications, interview alerts, and brand communication console.',
    url: '',
    isInternalRoute: false,
    icon: 'MessageSquare',
    status: MODULE_STATUSES.ACTIVE,
    category: 'Communications',
    updatedAt: '2025-12-06T14:00:00Z',
    updatedBy: 'Vikram Joshi',
  },
  {
    id: 'mod-skillify',
    key: SOFTWARE_MODULE_KEYS.SKILLIFY,
    name: 'Skillify',
    description:
      'Employee training, brand SOP certifications, and role-based learning programs.',
    url: 'https://skillify.ashokagroup.com',
    isInternalRoute: false,
    icon: 'GraduationCap',
    status: MODULE_STATUSES.ACTIVE,
    category: 'Learning & Development',
    updatedAt: '2025-12-07T16:40:00Z',
    updatedBy: 'Vikram Joshi',
  },
];
