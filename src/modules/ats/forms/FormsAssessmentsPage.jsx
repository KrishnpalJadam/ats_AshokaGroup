import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  Eye,
  FileCheck2,
  HelpCircle,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
  PageHeader,
  Select,
  StatCard,
} from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { ASSESSMENT_KINDS, FORM_QUESTION_TYPES } from '../../../types';
import { formatDateTime } from '../../../utils';

const QUESTION_TYPE_LABELS = {
  [FORM_QUESTION_TYPES.SHORT_ANSWER]: 'Short Answer',
  [FORM_QUESTION_TYPES.PARAGRAPH]: 'Paragraph',
  [FORM_QUESTION_TYPES.MULTIPLE_CHOICE]: 'Multiple Choice',
  [FORM_QUESTION_TYPES.CHECKBOX]: 'Checkbox',
  [FORM_QUESTION_TYPES.DROPDOWN]: 'Dropdown',
};

const OPTION_QUESTION_TYPES = [
  FORM_QUESTION_TYPES.MULTIPLE_CHOICE,
  FORM_QUESTION_TYPES.CHECKBOX,
  FORM_QUESTION_TYPES.DROPDOWN,
];

function createEmptyFormQuestion() {
  return {
    id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: '',
    type: FORM_QUESTION_TYPES.SHORT_ANSWER,
    required: true,
    options: ['Option 1', 'Option 2'],
  };
}

function createEmptyQuizQuestion() {
  return {
    id: `qz-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: '',
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctOptionIndex: 0,
    marks: 2,
  };
}

export function FormsAssessmentsPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const {
    jobs,
    assessments,
    assessmentSubmissions,
    getEnrichedApplications,
    saveAssessment,
    deleteAssessment,
    assignAssessmentToApplication,
    evaluateManualAnswer,
  } = useAtsData();

  const [activeTab, setActiveTab] = useState('forms'); // 'forms' | 'quizzes' | 'submissions'
  const [notice, setNotice] = useState('');

  // Form / Quiz Builder Modal State
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderKind, setBuilderKind] = useState(ASSESSMENT_KINDS.FORM);
  const [builderState, setBuilderState] = useState({
    id: null,
    title: '',
    description: '',
    attachedJobIds: [],
    timeLimitMinutes: '15',
    negativeMarkingEnabled: false,
    negativeMarksPerWrong: '0.5',
    questions: [],
  });
  const [builderError, setBuilderError] = useState('');

  // Preview Modal
  const [previewItem, setPreviewItem] = useState(null);

  // Assign Assessment Modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignAppId, setAssignAppId] = useState('');
  const [assignAssessmentId, setAssignAssessmentId] = useState('');

  // Manual Evaluation Modal
  const [evalSubmission, setEvalSubmission] = useState(null);
  const [evalForm, setEvalForm] = useState({ score: '8', maxScore: '10', manualNotes: '' });

  const wsJobs = jobs.filter((j) => j.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId);
  const wsForms = assessments.filter((a) => a.kind === ASSESSMENT_KINDS.FORM);
  const wsQuizzes = assessments.filter((a) => a.kind === ASSESSMENT_KINDS.QUIZ);
  const wsSubmissions = assessmentSubmissions.filter(
    (s) => s.workspaceId === activeWorkspaceId,
  );

  const openNewFormBuilder = () => {
    setBuilderKind(ASSESSMENT_KINDS.FORM);
    setBuilderError('');
    setBuilderState({
      id: null,
      title: '',
      description: '',
      attachedJobIds: [],
      timeLimitMinutes: '0',
      negativeMarkingEnabled: false,
      negativeMarksPerWrong: '0',
      questions: [createEmptyFormQuestion()],
    });
    setBuilderOpen(true);
  };

  const openNewQuizBuilder = () => {
    setBuilderKind(ASSESSMENT_KINDS.QUIZ);
    setBuilderError('');
    setBuilderState({
      id: null,
      title: '',
      description: '',
      attachedJobIds: [],
      timeLimitMinutes: '15',
      negativeMarkingEnabled: false,
      negativeMarksPerWrong: '0.5',
      questions: [createEmptyQuizQuestion()],
    });
    setBuilderOpen(true);
  };

  const openEditAssessment = (item) => {
    setBuilderKind(item.kind);
    setBuilderError('');
    setBuilderState({
      id: item.id,
      title: item.title,
      description: item.description || '',
      attachedJobIds: item.attachedJobIds || [],
      timeLimitMinutes: String(item.timeLimitMinutes || 0),
      negativeMarkingEnabled: Boolean(item.negativeMarkingEnabled),
      negativeMarksPerWrong: String(item.negativeMarksPerWrong ?? 0.5),
      questions: JSON.parse(JSON.stringify(item.questions || [])),
    });
    setBuilderOpen(true);
  };

  const moveQuestion = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= builderState.questions.length) return;
    setBuilderState((prev) => {
      const copy = [...prev.questions];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, questions: copy };
    });
  };

  const updateQuestion = (index, patch) => {
    setBuilderState((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) => (idx === index ? { ...q, ...patch } : q)),
    }));
  };

  const removeQuestion = (index) => {
    setBuilderState((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveBuilder = (event) => {
    event.preventDefault();
    setBuilderError('');

    if (!builderState.title.trim()) {
      setBuilderError('Title is required.');
      return;
    }
    if (builderState.questions.length === 0) {
      setBuilderError('Add at least one question before saving.');
      return;
    }

    for (let i = 0; i < builderState.questions.length; i += 1) {
      const q = builderState.questions[i];
      if (!q.title.trim()) {
        setBuilderError(`Question ${i + 1} title cannot be empty.`);
        return;
      }
      if (
        (builderKind === ASSESSMENT_KINDS.QUIZ || OPTION_QUESTION_TYPES.includes(q.type)) &&
        (!Array.isArray(q.options) || q.options.filter((o) => o.trim()).length < 2)
      ) {
        setBuilderError(`Question ${i + 1} needs at least 2 options.`);
        return;
      }
    }

    const saved = saveAssessment({
      id: builderState.id,
      kind: builderKind,
      title: builderState.title,
      description: builderState.description,
      workspaceId: activeWorkspaceId,
      attachedJobIds: builderState.attachedJobIds,
      timeLimitMinutes:
        builderKind === ASSESSMENT_KINDS.QUIZ ? Number(builderState.timeLimitMinutes) || 0 : 0,
      negativeMarkingEnabled:
        builderKind === ASSESSMENT_KINDS.QUIZ ? builderState.negativeMarkingEnabled : false,
      negativeMarksPerWrong:
        builderKind === ASSESSMENT_KINDS.QUIZ ? Number(builderState.negativeMarksPerWrong) || 0 : 0,
      questions: builderState.questions.map((q) => ({
        ...q,
        title: q.title.trim(),
        options: Array.isArray(q.options) ? q.options.map((o) => o.trim()).filter(Boolean) : [],
      })),
    });

    setBuilderOpen(false);
    setNotice(
      `Saved ${saved.kind === ASSESSMENT_KINDS.QUIZ ? 'Quiz' : 'Form'} "${saved.title}" (${saved.questions.length} questions).`,
    );
  };

  const handleAssignSubmit = (event) => {
    event.preventDefault();
    if (!assignAppId || !assignAssessmentId) return;
    const updatedApp = assignAssessmentToApplication(assignAppId, assignAssessmentId);
    setAssignModalOpen(false);
    if (updatedApp) {
      setNotice(`Assigned assessment to ${updatedApp.applicationCode}.`);
    }
  };

  const openEvalModal = (sub) => {
    setEvalSubmission(sub);
    setEvalForm({
      score: sub.autoScore !== null && sub.autoScore !== undefined ? String(sub.autoScore) : '8',
      maxScore: String(sub.maxScore || 10),
      manualNotes: sub.manualNotes || '',
    });
  };

  const handleSaveManualEval = (event) => {
    event.preventDefault();
    if (!evalSubmission) return;
    evaluateManualAnswer(evalSubmission.id, {
      score: evalForm.score,
      maxScore: evalForm.maxScore,
      manualNotes: evalForm.manualNotes,
      status: 'Evaluated',
    });
    setNotice(`Saved manual evaluation for ${evalSubmission.assessmentTitle}.`);
    setEvalSubmission(null);
  };

  const pendingManualCount = wsSubmissions.filter(
    (s) => s.manualEvaluationStatus === 'Pending Review',
  ).length;

  return (
    <div>
      <PageHeader
        title="Assessments"
        subtitle={`Build custom screening forms, timed MCQ quizzes, and evaluate candidate responses for ${activeWorkspace?.name}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Send size={14} />}
              onClick={() => {
                setAssignAppId(wsApplications[0]?.id || '');
                setAssignAssessmentId(assessments[0]?.id || '');
                setAssignModalOpen(true);
              }}
            >
              Assign to Candidate
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={openNewQuizBuilder}
            >
              Create Quiz
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={openNewFormBuilder}
            >
              Create Form
            </Button>
          </>
        }
      />

      {notice && (
        <div className="workspace-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="workspace-notice__close"
            onClick={() => setNotice('')}
            aria-label="Dismiss notice"
          >
            &times;
          </button>
        </div>
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Custom Forms"
          value={String(wsForms.length)}
          icon={<ClipboardCheck size={20} />}
          tone="info"
        />
        <StatCard
          label="MCQ Quizzes"
          value={String(wsQuizzes.length)}
          icon={<HelpCircle size={20} />}
          tone="purple"
        />
        <StatCard
          label="Workspace Submissions"
          value={String(wsSubmissions.length)}
          icon={<FileCheck2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Pending HR Evaluation"
          value={String(pendingManualCount)}
          icon={<Clock size={20} />}
          tone="warning"
        />
      </div>

      {/* Tabs */}
      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'forms'}
          className={`tab-btn ${activeTab === 'forms' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('forms')}
        >
          Forms Builder ({wsForms.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'quizzes'}
          className={`tab-btn ${activeTab === 'quizzes' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('quizzes')}
        >
          Quiz Builder ({wsQuizzes.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'submissions'}
          className={`tab-btn ${activeTab === 'submissions' ? 'tab-btn--active' : ''}`}
          onClick={() => setActiveTab('submissions')}
        >
          Candidate Submissions ({wsSubmissions.length})
        </button>
      </div>

      {/* Forms Tab */}
      {activeTab === 'forms' && (
        <Card title="HR Forms Library" icon={<ClipboardCheck size={17} />} noPadding>
          <DataTable
            rowKey="id"
            data={wsForms}
            emptyMessage="No custom forms created yet."
            columns={[
              {
                key: 'title',
                label: 'Form Title',
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{row.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {row.description}
                    </div>
                  </div>
                ),
              },
              {
                key: 'questions',
                label: 'Questions',
                render: (row) => <Badge tone="info">{row.questions.length} questions</Badge>,
              },
              {
                key: 'jobs',
                label: 'Attached Jobs',
                render: (row) => {
                  const attached = jobs.filter(
                    (j) => j.customFormId === row.id || (row.attachedJobIds || []).includes(j.id),
                  );
                  return attached.length === 0 ? (
                    <Badge tone="neutral">Unattached</Badge>
                  ) : (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {attached.map((j) => (
                        <Badge key={j.id} tone="mint">
                          {j.title}
                        </Badge>
                      ))}
                    </div>
                  );
                },
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Preview form"
                      onClick={() => setPreviewItem(row)}
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Edit form"
                      onClick={() => openEditAssessment(row)}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn icon-action-btn--danger"
                      title="Delete form"
                      onClick={() => deleteAssessment(row.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* Quizzes Tab */}
      {activeTab === 'quizzes' && (
        <Card title="MCQ Quizzes Library" icon={<HelpCircle size={17} />} noPadding>
          <DataTable
            rowKey="id"
            data={wsQuizzes}
            emptyMessage="No MCQ quizzes created yet."
            columns={[
              {
                key: 'title',
                label: 'Quiz Title',
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 700 }}>{row.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {row.description}
                    </div>
                  </div>
                ),
              },
              {
                key: 'settings',
                label: 'Scoring & Timer',
                render: (row) => {
                  const totalMarks = (row.questions || []).reduce(
                    (sum, q) => sum + (Number(q.marks) || 1),
                    0,
                  );
                  return (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Badge tone="mint">{totalMarks} total marks</Badge>
                      {row.timeLimitMinutes > 0 && (
                        <Badge tone="info">{row.timeLimitMinutes} mins</Badge>
                      )}
                      {row.negativeMarkingEnabled && (
                        <Badge tone="warning">-{row.negativeMarksPerWrong} wrong</Badge>
                      )}
                    </div>
                  );
                },
              },
              {
                key: 'jobs',
                label: 'Attached Jobs',
                render: (row) => {
                  const attached = jobs.filter(
                    (j) => j.customQuizId === row.id || (row.attachedJobIds || []).includes(j.id),
                  );
                  return attached.length === 0 ? (
                    <Badge tone="neutral">Unattached</Badge>
                  ) : (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {attached.map((j) => (
                        <Badge key={j.id} tone="purple">
                          {j.title}
                        </Badge>
                      ))}
                    </div>
                  );
                },
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Preview quiz"
                      onClick={() => setPreviewItem(row)}
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Edit quiz"
                      onClick={() => openEditAssessment(row)}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn icon-action-btn--danger"
                      title="Delete quiz"
                      onClick={() => deleteAssessment(row.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* Submissions & HR Evaluation Tab */}
      {activeTab === 'submissions' && (
        <Card
          title="Candidate Assessment Submissions & HR Evaluation"
          icon={<FileCheck2 size={17} />}
          noPadding
        >
          <DataTable
            rowKey="id"
            data={wsSubmissions}
            emptyMessage="No candidate assessment submissions in this workspace yet."
            columns={[
              {
                key: 'candidate',
                label: 'Candidate & Job',
                render: (row) => {
                  const app = wsApplications.find((a) => a.id === row.applicationId);
                  return (
                    <div>
                      <div style={{ fontWeight: 700 }}>{app?.candidate?.fullName || 'Candidate'}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {app?.job?.title || 'Role'} &middot; {app?.applicationCode || ''}
                      </div>
                    </div>
                  );
                },
              },
              {
                key: 'assessment',
                label: 'Assessment',
                render: (row) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{row.assessmentTitle}</div>
                    <Badge tone={row.kind === ASSESSMENT_KINDS.QUIZ ? 'purple' : 'info'}>
                      {row.kind === ASSESSMENT_KINDS.QUIZ ? 'MCQ Quiz' : 'Custom Form'}
                    </Badge>
                  </div>
                ),
              },
              {
                key: 'score',
                label: 'Result',
                render: (row) => (
                  <Badge
                    tone={
                      row.manualEvaluationStatus === 'Pending Review' ? 'warning' : 'mint'
                    }
                  >
                    {row.scoreDisplay}
                  </Badge>
                ),
              },
              {
                key: 'submitted',
                label: 'Submitted On',
                render: (row) => formatDateTime(row.submittedAt),
              },
              {
                key: 'actions',
                label: 'HR Action',
                render: (row) => (
                  <Button
                    variant={
                      row.manualEvaluationStatus === 'Pending Review' ? 'primary' : 'secondary'
                    }
                    size="sm"
                    onClick={() => openEvalModal(row)}
                  >
                    {row.kind === ASSESSMENT_KINDS.FORM ? 'Review & Score' : 'View Answers'}
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* Form / Quiz Builder Modal */}
      <Modal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        title={
          builderState.id
            ? `Edit ${builderKind === ASSESSMENT_KINDS.QUIZ ? 'Quiz' : 'Form'}`
            : `Create ${builderKind === ASSESSMENT_KINDS.QUIZ ? 'MCQ Quiz' : 'Custom Form'}`
        }
        subtitle="Configure questions, scoring, and attach directly to Ashoka Group jobs."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setBuilderOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="assessment-builder-form" variant="primary">
              Save {builderKind === ASSESSMENT_KINDS.QUIZ ? 'Quiz' : 'Form'}
            </Button>
          </>
        }
      >
        <form id="assessment-builder-form" onSubmit={handleSaveBuilder} className="auth-form">
          {builderError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <span>{builderError}</span>
            </div>
          )}

          <Input
            label={builderKind === ASSESSMENT_KINDS.QUIZ ? 'Quiz Title' : 'Form Title'}
            required
            value={builderState.title}
            onChange={(e) => setBuilderState((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="e.g., Outlet Supervisor Screening"
          />

          <Input
            label="Description"
            value={builderState.description}
            onChange={(e) =>
              setBuilderState((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Brief instructions shown to candidates..."
          />

          {builderKind === ASSESSMENT_KINDS.QUIZ && (
            <div className="form-grid-2" style={{ alignItems: 'center' }}>
              <Input
                label="Optional Time Limit (Minutes, 0 = untimed)"
                type="number"
                min="0"
                value={builderState.timeLimitMinutes}
                onChange={(e) =>
                  setBuilderState((prev) => ({ ...prev, timeLimitMinutes: e.target.value }))
                }
              />
              <div>
                <label className="ats-toggle-label" style={{ marginBottom: 6 }}>
                  <input
                    type="checkbox"
                    checked={builderState.negativeMarkingEnabled}
                    onChange={(e) =>
                      setBuilderState((prev) => ({
                        ...prev,
                        negativeMarkingEnabled: e.target.checked,
                      }))
                    }
                  />
                  <span>Enable Negative Marking</span>
                </label>
                {builderState.negativeMarkingEnabled && (
                  <Input
                    label="Marks deducted per wrong answer"
                    type="number"
                    step="0.25"
                    min="0"
                    value={builderState.negativeMarksPerWrong}
                    onChange={(e) =>
                      setBuilderState((prev) => ({
                        ...prev,
                        negativeMarksPerWrong: e.target.value,
                      }))
                    }
                  />
                )}
              </div>
            </div>
          )}

          {/* Attach to Jobs */}
          <div className="field">
            <span className="field__label">
              Attach to Jobs ({activeWorkspace?.name})
            </span>
            <div className="website-checkbox-grid">
              {wsJobs.map((job) => {
                const checked = builderState.attachedJobIds.includes(job.id);
                return (
                  <label
                    key={job.id}
                    className={`website-checkbox-card ${checked ? 'website-checkbox-card--active' : ''
                      }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setBuilderState((prev) => ({
                          ...prev,
                          attachedJobIds: checked
                            ? prev.attachedJobIds.filter((id) => id !== job.id)
                            : [...prev.attachedJobIds, job.id],
                        }))
                      }
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{job.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {job.jobLocation} &middot; {job.requisitionCode}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Questions List */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <strong style={{ fontSize: 14 }}>
              Questions ({builderState.questions.length})
            </strong>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Plus size={14} />}
              onClick={() =>
                setBuilderState((prev) => ({
                  ...prev,
                  questions: [
                    ...prev.questions,
                    builderKind === ASSESSMENT_KINDS.QUIZ
                      ? createEmptyQuizQuestion()
                      : createEmptyFormQuestion(),
                  ],
                }))
              }
            >
              Add Question
            </Button>
          </div>

          {builderState.questions.map((question, idx) => (
            <div key={question.id} className="builder-question-card">
              <div className="builder-question-card__header">
                <Badge tone="navy">Question {idx + 1}</Badge>
                <div className="table-actions">
                  <button
                    type="button"
                    className="icon-action-btn"
                    disabled={idx === 0}
                    title="Move up"
                    onClick={() => moveQuestion(idx, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn"
                    disabled={idx === builderState.questions.length - 1}
                    title="Move down"
                    onClick={() => moveQuestion(idx, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn icon-action-btn--danger"
                    title="Delete question"
                    onClick={() => removeQuestion(idx)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <Input
                label="Question Title"
                required
                value={question.title}
                onChange={(e) => updateQuestion(idx, { title: e.target.value })}
                placeholder="Enter question prompt..."
              />

              {builderKind === ASSESSMENT_KINDS.FORM ? (
                <div className="form-grid-2" style={{ alignItems: 'center' }}>
                  <Select
                    label="Question Type"
                    value={question.type}
                    onChange={(e) => updateQuestion(idx, { type: e.target.value })}
                    options={Object.entries(QUESTION_TYPE_LABELS).map(([val, lbl]) => ({
                      value: val,
                      label: lbl,
                    }))}
                  />
                  <label className="ats-toggle-label" style={{ marginTop: 18 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(question.required)}
                      onChange={(e) => updateQuestion(idx, { required: e.target.checked })}
                    />
                    <span>Required Field</span>
                  </label>
                </div>
              ) : (
                <div className="form-grid-2">
                  <Input
                    label="Marks per Question"
                    type="number"
                    min="1"
                    value={String(question.marks ?? 2)}
                    onChange={(e) => updateQuestion(idx, { marks: Number(e.target.value) || 1 })}
                  />
                  <Select
                    label="Correct Answer"
                    value={String(question.correctOptionIndex ?? 0)}
                    onChange={(e) =>
                      updateQuestion(idx, { correctOptionIndex: Number(e.target.value) })
                    }
                    options={(question.options || []).map((opt, optIdx) => ({
                      value: String(optIdx),
                      label: `Option ${optIdx + 1}: ${opt || '(empty)'}`,
                    }))}
                  />
                </div>
              )}

              {(builderKind === ASSESSMENT_KINDS.QUIZ ||
                OPTION_QUESTION_TYPES.includes(question.type)) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span className="field__label">Options</span>
                    {(question.options || []).map((opt, optIdx) => (
                      <div key={`${question.id}-opt-${optIdx}`} className="option-row">
                        <input
                          type="text"
                          className="field__input"
                          style={{ height: 34 }}
                          value={opt}
                          onChange={(e) => {
                            const nextOpts = [...(question.options || [])];
                            nextOpts[optIdx] = e.target.value;
                            updateQuestion(idx, { options: nextOpts });
                          }}
                        />
                        <button
                          type="button"
                          className="icon-action-btn icon-action-btn--danger"
                          disabled={(question.options || []).length <= 2}
                          onClick={() => {
                            const nextOpts = (question.options || []).filter((_, i) => i !== optIdx);
                            updateQuestion(idx, { options: nextOpts });
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      leftIcon={<Plus size={13} />}
                      onClick={() =>
                        updateQuestion(idx, {
                          options: [
                            ...(question.options || []),
                            `Option ${(question.options || []).length + 1}`,
                          ],
                        })
                      }
                    >
                      Add Option
                    </Button>
                  </div>
                )}
            </div>
          ))}
        </form>
      </Modal>

      {/* Preview Form / Quiz Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem ? `Preview: ${previewItem.title}` : ''}
        subtitle={previewItem?.description || ''}
        size="md"
        footer={
          <Button variant="primary" onClick={() => setPreviewItem(null)}>
            Close Preview
          </Button>
        }
      >
        {previewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {previewItem.kind === ASSESSMENT_KINDS.QUIZ && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Badge tone="purple">MCQ Quiz</Badge>
                {previewItem.timeLimitMinutes > 0 && (
                  <Badge tone="info">Time Limit: {previewItem.timeLimitMinutes} mins</Badge>
                )}
                {previewItem.negativeMarkingEnabled && (
                  <Badge tone="warning">
                    Negative Marking: -{previewItem.negativeMarksPerWrong}
                  </Badge>
                )}
              </div>
            )}

            {previewItem.questions.map((q, idx) => (
              <div key={q.id} className="builder-question-card">
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {idx + 1}. {q.title}{' '}
                  {q.required && <span style={{ color: 'var(--color-danger-text)' }}>*</span>}
                </div>
                {previewItem.kind === ASSESSMENT_KINDS.QUIZ ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {(q.options || []).map((opt, optIdx) => (
                      <div key={optIdx} style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {optIdx === q.correctOptionIndex ? (
                          <strong style={{ color: 'var(--color-green)' }}>✓ {opt} (Correct)</strong>
                        ) : (
                          <span>○ {opt}</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Type: {QUESTION_TYPE_LABELS[q.type] || q.type}
                    {(q.options || []).length > 0 ? ` • Options: ${q.options.join(', ')}` : ''}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Assign Assessment to Candidate Application Modal */}
      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Assign Assessment to Candidate"
        subtitle="Links a form or quiz to a candidate application for candidate evaluation."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="assign-assessment-form" variant="primary">
              Assign Assessment
            </Button>
          </>
        }
      >
        <form id="assign-assessment-form" onSubmit={handleAssignSubmit} className="auth-form">
          <Select
            label="Candidate Application"
            required
            value={assignAppId}
            onChange={(e) => setAssignAppId(e.target.value)}
            options={wsApplications.map((a) => ({
              value: a.id,
              label: `${a.candidate?.fullName} — ${a.job?.title} (${a.applicationCode})`,
            }))}
          />
          <Select
            label="Form or Quiz"
            required
            value={assignAssessmentId}
            onChange={(e) => setAssignAssessmentId(e.target.value)}
            options={assessments.map((item) => ({
              value: item.id,
              label: `[${item.kind === ASSESSMENT_KINDS.QUIZ ? 'Quiz' : 'Form'}] ${item.title}`,
            }))}
          />
        </form>
      </Modal>

      {/* Review & Manual Evaluation Modal */}
      <Modal
        open={Boolean(evalSubmission)}
        onClose={() => setEvalSubmission(null)}
        title={evalSubmission ? `Submission — ${evalSubmission.assessmentTitle}` : ''}
        subtitle={
          evalSubmission
            ? `Result: ${evalSubmission.scoreDisplay} • ${evalSubmission.manualEvaluationStatus}`
            : ''
        }
        size="md"
        footer={
          evalSubmission?.kind === ASSESSMENT_KINDS.FORM ? (
            <>
              <Button variant="secondary" onClick={() => setEvalSubmission(null)}>
                Cancel
              </Button>
              <Button type="submit" form="manual-eval-form" variant="primary" leftIcon={<CheckCircle2 size={14} />}>
                Save HR Evaluation
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={() => setEvalSubmission(null)}>
              Close
            </Button>
          )
        }
      >
        {evalSubmission && (
          <>
            {(() => {
              const template = assessments.find((a) => a.id === evalSubmission.assessmentId);
              const questions = template?.questions || [];

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {questions.map((q, idx) => {
                    const ans = evalSubmission.answers?.[q.id];
                    let displayAns = Array.isArray(ans) ? ans.join(', ') : String(ans ?? '—');
                    if (evalSubmission.kind === ASSESSMENT_KINDS.QUIZ && q.options) {
                      const chosen = q.options[Number(ans)];
                      const isCorrect = Number(ans) === Number(q.correctOptionIndex);
                      displayAns = chosen
                        ? `${chosen} (${isCorrect ? 'Correct' : 'Incorrect'})`
                        : 'Unanswered';
                    }

                    return (
                      <div key={q.id} className="note-card">
                        <div style={{ fontWeight: 600, fontSize: 13 }}>
                          {idx + 1}. {q.title}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                          <strong>Answer:</strong> {displayAns}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {evalSubmission.kind === ASSESSMENT_KINDS.FORM && (
              <form id="manual-eval-form" onSubmit={handleSaveManualEval} className="auth-form">
                <div className="form-grid-2">
                  <Input
                    label="Manual Score"
                    type="number"
                    min="0"
                    max={evalForm.maxScore}
                    value={evalForm.score}
                    onChange={(e) => setEvalForm((prev) => ({ ...prev, score: e.target.value }))}
                  />
                  <Input
                    label="Max Score"
                    type="number"
                    min="1"
                    value={evalForm.maxScore}
                    onChange={(e) => setEvalForm((prev) => ({ ...prev, maxScore: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="manual-eval-notes" className="field__label">
                    HR Evaluation Remarks
                  </label>
                  <textarea
                    id="manual-eval-notes"
                    className="field__textarea"
                    value={evalForm.manualNotes}
                    onChange={(e) =>
                      setEvalForm((prev) => ({ ...prev, manualNotes: e.target.value }))
                    }
                    placeholder="Evaluate paragraph and short-answer responses..."
                  />
                </div>
              </form>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
