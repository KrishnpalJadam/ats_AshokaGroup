import { BRAND_CATEGORIES, WORKSPACE_IDS } from '../types';

/**
 * Confirmed Ashoka Group career brands for Phase 3+.
 * Do not add unconfirmed brands.
 */
export const MOCK_BRANDS = [
  {
    id: 'brd-teamax',
    name: 'TeaMax Cafe',
    code: 'TeaMax',
    category: BRAND_CATEGORIES.FOOD_BEVERAGE,
    workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
    badgeBg: '#E2F3EA',
    badgeText: '#236B57',
    accentColor: '#236B57',
    headquarters: 'Pune, India',
    websiteDomain: 'careers.teamaxcafe.com',
    tagline: 'Serving handcrafted tea experiences across India.',
    isActive: true,
  },
  {
    id: 'brd-london-kids',
    name: 'London Kids',
    code: 'London Kids',
    category: BRAND_CATEGORIES.EDUCATION,
    workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
    badgeBg: '#EBF3FE',
    badgeText: '#1D5CC6',
    accentColor: '#2B6CB0',
    headquarters: 'Hyderabad, India',
    websiteDomain: 'careers.londonkids.co.in',
    tagline: 'Building joyful early childhood learning centers nationwide.',
    isActive: true,
  },
  {
    id: 'brd-alphabetz',
    name: 'Alphabetz',
    code: 'Alphabetz',
    category: BRAND_CATEGORIES.EDUCATION,
    workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
    badgeBg: '#FEF5E6',
    badgeText: '#B4690E',
    accentColor: '#E08B23',
    headquarters: 'Bengaluru, India',
    websiteDomain: 'careers.alphabetzpreschool.com',
    tagline: 'Nurturing curious young minds with modern preschool pedagogy.',
    isActive: true,
  },
  {
    id: 'brd-ashoka-group',
    name: 'Ashoka Group',
    code: 'Ashoka Group',
    category: BRAND_CATEGORIES.CORPORATE,
    workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
    badgeBg: '#EBF3FE',
    badgeText: '#172B40',
    accentColor: '#7C5CFA',
    headquarters: 'Mumbai, India',
    websiteDomain: 'careers.ashokagroup.com',
    tagline: 'Corporate leadership, shared services, and multi-brand growth opportunities.',
    isActive: true,
  },
];
