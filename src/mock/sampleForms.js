/**
 * Phase 5 Integration Point: Sample custom assessment / screening forms
 * attached to Jobs. When a job specifies customFormId, the Public Career
 * Portal renders these extra questions after the standard candidate fields.
 */
export const MOCK_SAMPLE_FORMS = [
  {
    id: 'form-cafe-ops',
    name: 'Cafe & Store Operations Questionnaire',
    questions: [
      {
        id: 'q-shift',
        label: 'Are you comfortable working rotational cafe shifts including weekends?',
        type: 'select',
        required: true,
        options: ['Yes, flexible with all shifts', 'Weekdays only', 'Need advance notice'],
      },
      {
        id: 'q-pos',
        label: 'Describe your hands-on experience with POS billing or inventory tracking.',
        type: 'text',
        required: true,
      },
    ],
  },
  {
    id: 'form-educator',
    name: 'Preschool Educator & Academic Screening',
    questions: [
      {
        id: 'q-cert',
        label: 'Do you hold an ECCEd, Montessori, or NTT teaching certification?',
        type: 'select',
        required: true,
        options: ['Yes — Certified', 'Currently pursuing certification', 'No, general degree'],
      },
      {
        id: 'q-demo',
        label: 'Briefly explain how you engage first-time preschool learners.',
        type: 'text',
        required: true,
      },
    ],
  },
  {
    id: 'form-leadership',
    name: 'Management & Multi-Unit Leadership Form',
    questions: [
      {
        id: 'q-team-size',
        label: 'What is the largest outlet or operations team size you have managed?',
        type: 'select',
        required: true,
        options: ['1-5 members', '6-15 members', '16+ members'],
      },
      {
        id: 'q-relocate',
        label: 'Are you open to multi-city travel or relocation if required?',
        type: 'select',
        required: true,
        options: ['Yes, open to travel & relocation', 'Travel only', 'Current city only'],
      },
    ],
  },
];

export function getSampleFormById(formId) {
  return MOCK_SAMPLE_FORMS.find((form) => form.id === formId) || null;
}
