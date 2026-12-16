export const JOB_STATUSES = Object.freeze({
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  CLOSED: 'Closed',
});

export const EMPLOYMENT_TYPES = Object.freeze({
  FULL_TIME: 'Full-Time',
  PART_TIME: 'Part-Time',
  CONTRACT: 'Contract',
});

/**
 * @typedef {Object} Job
 * @property {string} id
 * @property {string} requisitionCode
 * @property {string} workspaceId
 * @property {string} brandId
 * @property {string} clientName
 * @property {string} title
 * @property {string} department
 * @property {string} location
 * @property {string} jobLocation
 * @property {string} reportingLocation
 * @property {string} employmentType
 * @property {number} openings
 * @property {number} vacancies
 * @property {number} filledCount
 * @property {string} experienceRange
 * @property {string} salaryRange
 * @property {string} description
 * @property {string[]} responsibilities
 * @property {string[]} requiredSkills
 * @property {string} status
 * @property {string[]} publishedWebsites
 * @property {boolean} isAllIndia
 * @property {boolean} relocationAvailable
 * @property {string | null} customFormId
 * @property {string} hiringManagerId
 * @property {string} recruiterId
 * @property {string} postedAt
 * @property {string} closingDate
 * @property {string} applicationDeadline
 */
