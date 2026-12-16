export const APPLICATION_STATUSES = Object.freeze({
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview',
  SELECTED: 'Selected',
  OFFERED: 'Offered',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
});

export const PIPELINE_STAGES = Object.freeze([
  'Applied',
  'Shortlisted',
  'Scheduled for Interview',
  'Interviewed',
  'Second Round',
  'Exercise / Task',
  'Offer Letter',
  'Acceptance',
  'Onboarding',
]);

export const ADDITIONAL_PIPELINE_STATUSES = Object.freeze([
  'Rejected',
  'Withdrawn',
  'On Hold',
  'No Show',
]);

export const ALL_PIPELINE_STATUSES = Object.freeze([
  ...PIPELINE_STAGES,
  ...ADDITIONAL_PIPELINE_STATUSES,
]);

/**
 * Application entity links a Candidate to a specific Job within a Workspace.
 * Kept separate from Candidate so one Candidate can hold multiple Applications.
 *
 * @typedef {Object} ApplicationTimelineItem
 * @property {string} label
 * @property {string} status
 * @property {string} date
 * @property {string} note
 *
 * @typedef {Object} InterviewDetails
 * @property {string} date
 * @property {string} time
 * @property {string} panel
 * @property {string} notes
 *
 * @typedef {Object} Application
 * @property {string} id
 * @property {string} applicationCode
 * @property {string} workspaceId
 * @property {string} candidateId
 * @property {string} jobId
 * @property {string} brandId
 * @property {string} sourceWebsiteBrandId
 * @property {string} sourceWebsiteName
 * @property {string} stage
 * @property {string} status
 * @property {string} appliedAt
 * @property {string} updatedAt
 * @property {string} assignedRecruiterId
 * @property {number | null} screeningScore
 * @property {string | null} interviewDate
 * @property {InterviewDetails | null} [interviewDetails]
 * @property {string} notes
 * @property {Record<string, string>} [customFormAnswers]
 * @property {ApplicationTimelineItem[]} [timeline]
 */
