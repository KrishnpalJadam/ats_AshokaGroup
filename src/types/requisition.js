export const REQUISITION_STATUSES = Object.freeze({
  DRAFT: 'Draft',
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  PUBLISHED: 'Published',
});

export const REQUISITION_PRIORITIES = Object.freeze({
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
});

/**
 * @typedef {Object} ManpowerRequisition
 * @property {string} id
 * @property {string} requisitionCode
 * @property {string} workspaceId
 * @property {string} jobTitle
 * @property {string} brandId
 * @property {string} clientName
 * @property {string} department
 * @property {number} vacancies
 * @property {string} jobLocation
 * @property {string} reportingLocation
 * @property {string} employmentType
 * @property {string} salaryRange
 * @property {string} experience
 * @property {string} jobDescription
 * @property {string} hiringReason
 * @property {'Low' | 'Medium' | 'High' | 'Urgent'} priority
 * @property {'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Published'} status
 * @property {string} requestedBy
 * @property {string} createdAt
 * @property {string} updatedAt
 */
