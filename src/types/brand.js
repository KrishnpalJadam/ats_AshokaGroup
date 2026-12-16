/**
 * @typedef {Object} Brand
 * @property {string} id
 * @property {string} name
 * @property {string} code
 * @property {string} category
 * @property {string[]} workspaceIds
 * @property {string} badgeBg
 * @property {string} badgeText
 * @property {string} accentColor
 * @property {string} headquarters
 * @property {boolean} isActive
 */

export const BRAND_CATEGORIES = Object.freeze({
  FOOD_BEVERAGE: 'Food & Beverage',
  EDUCATION: 'Early Education',
  SALON_WELLNESS: 'Salon & Wellness',
  CORPORATE: 'Corporate & Shared Services',
});
