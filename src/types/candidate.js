export const CANDIDATE_SOURCES = Object.freeze({
  CAREER_PORTAL: 'Career Portal',
  REFERRAL: 'Employee Referral',
  JOB_BOARD: 'Job Board',
  DIRECT_UPLOAD: 'Direct HR Upload',
});

/**
 * Candidate entity is strictly separated from Application.
 * A single Candidate may apply to one or more Jobs via separate Application records.
 *
 * @typedef {Object} Candidate
 * @property {string} id
 * @property {string} workspaceId
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} fullName
 * @property {string} initials
 * @property {string} email
 * @property {string} phone
 * @property {string} currentLocation
 * @property {number} totalExperienceYears
 * @property {string} currentTitle
 * @property {string} currentCompany
 * @property {string[]} skills
 * @property {string} education
 * @property {string} source
 * @property {string} resumeFileName
 * @property {string} resumeUpdatedAt
 * @property {string} [resumeSummary]
 * @property {Array<{ id: string, author: string, text: string, createdAt: string }>} [hrNotes]
 * @property {string[]} tags
 * @property {string} createdAt
 */
