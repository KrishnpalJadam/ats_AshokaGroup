/**
 * Workspace architecture for Ashoka Group ATS.
 * Both workspaces belong to Ashoka Group HR. External franchise owners do not get separate logins;
 * Ashoka Group HR users may have access to one or both workspaces.
 */

export const WORKSPACE_IDS = Object.freeze({
  ASHOKA_INTERNAL: 'ashoka-internal',
  EXTERNAL_FRANCHISE: 'external-franchise',
});

export const WORKSPACE_TYPES = Object.freeze({
  INTERNAL: 'INTERNAL',
  FRANCHISE_CLIENT: 'FRANCHISE_CLIENT',
});

/**
 * @typedef {Object} Workspace
 * @property {string} id
 * @property {string} name
 * @property {string} displayLabel
 * @property {string} shortName
 * @property {'INTERNAL' | 'FRANCHISE_CLIENT'} type
 * @property {string} description
 * @property {string} ownerOrganization
 * @property {boolean} externalLoginEnabled
 * @property {string} accentColor
 */
