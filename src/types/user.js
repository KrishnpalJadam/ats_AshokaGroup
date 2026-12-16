export const USER_STATUSES = Object.freeze({
  ACTIVE: 'ACTIVE',
  INVITED: 'INVITED',
  INACTIVE: 'INACTIVE',
});

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} fullName
 * @property {string} initials
 * @property {string} email
 * @property {string} phone
 * @property {string} role
 * @property {string} roleLabel
 * @property {string} designation
 * @property {string} department
 * @property {string} [employeeType]
 * @property {string[]} workspaceIds
 * @property {string} defaultWorkspaceId
 * @property {string} defaultRoute
 * @property {Record<string, { view: boolean, create: boolean, edit: boolean }>} [modulePermissions]
 * @property {'ACTIVE' | 'INVITED' | 'INACTIVE'} status
 * @property {string} avatarBg
 * @property {string} createdAt
 * @property {string} lastLoginAt
 */
