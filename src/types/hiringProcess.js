export const FORM_QUESTION_TYPES = Object.freeze({
  SHORT_ANSWER: 'short_answer',
  PARAGRAPH: 'paragraph',
  MULTIPLE_CHOICE: 'multiple_choice',
  CHECKBOX: 'checkbox',
  DROPDOWN: 'dropdown',
});

export const ASSESSMENT_KINDS = Object.freeze({
  FORM: 'form',
  QUIZ: 'quiz',
});

export const INTERVIEW_ROUNDS = Object.freeze({
  FIRST: 'First Round',
  SECOND: 'Second Round',
  FINAL: 'Final Round',
});

export const INTERVIEW_RECOMMENDATIONS = Object.freeze({
  STRONGLY_RECOMMENDED: 'Strongly Recommended',
  RECOMMENDED: 'Recommended',
  ON_HOLD: 'On Hold',
  REJECTED: 'Rejected',
});

export const SELECTION_DECISIONS = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  MOVED_TO_OFFER: 'Moved to Offer',
});

export const OFFER_STATUSES = Object.freeze({
  DRAFT: 'Draft',
  GENERATED: 'Generated',
  SENT: 'Sent',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
});

export const ONBOARDING_DOC_STATUSES = Object.freeze({
  PENDING: 'Pending',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
});

export const DEFAULT_ONBOARDING_ITEMS = Object.freeze([
  'Aadhaar Card',
  'PAN Card',
  'Educational Documents',
  'Previous Employment Documents',
  'Bank Details',
  'Photograph',
]);
