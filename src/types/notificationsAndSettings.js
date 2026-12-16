export const NOTIFICATION_EVENTS = Object.freeze({
  APPLICATION_RECEIVED: 'Application Received',
  CANDIDATE_SHORTLISTED: 'Candidate Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview Scheduled',
  INTERVIEW_RESCHEDULED: 'Interview Rescheduled',
  ASSESSMENT_ASSIGNED: 'Assessment Assigned',
  OFFER_RELEASED: 'Offer Released',
  OFFER_ACCEPTED: 'Offer Accepted',
  ONBOARDING_STARTED: 'Onboarding Started',
});

export const NOTIFICATION_CHANNELS = Object.freeze({
  EMAIL: 'Email',
  WHATSAPP: 'WhatsApp',
});

export const NOTIFICATION_DELIVERY_STATUSES = Object.freeze({
  SENT: 'Sent',
  PENDING: 'Pending',
  FAILED: 'Failed',
});
