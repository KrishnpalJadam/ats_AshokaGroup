import {
  CalendarClock,
  CheckCircle2,
  ClipboardEdit,
  Edit3,
  Eye,
  Mail,
  Plus,
  Search,
  Star,
  Trash2,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar,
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
import { useToast } from '../../../hooks/useToast';
import { useWorkspace } from '../../../hooks/useWorkspace';
import {
  INTERVIEW_RECOMMENDATIONS,
  INTERVIEW_ROUNDS,
} from '../../../types';
import { formatDate } from '../../../utils';

const RECOMMENDATION_TONES = {
  [INTERVIEW_RECOMMENDATIONS.STRONGLY_RECOMMENDED]: 'mint',
  [INTERVIEW_RECOMMENDATIONS.RECOMMENDED]: 'info',
  [INTERVIEW_RECOMMENDATIONS.ON_HOLD]: 'warning',
  [INTERVIEW_RECOMMENDATIONS.REJECTED]: 'danger',
};

function RatingSelector({ label, value, onChange }) {
  return (
    <div className="field">
      <span className="field__label">{label} (1–5)</span>
      <div className="rating-group">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            className={`rating-pill ${Number(value) === num ? 'rating-pill--active' : ''}`}
            onClick={() => onChange(num)}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
}

export function InterviewsPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const {
    interviews,
    interviewers,
    getEnrichedApplications,
    scheduleInterview,
    submitInterviewFeedback,
    createInterviewer,
    updateInterviewer,
    deleteInterviewer,
  } = useAtsData();

  const [search, setSearch] = useState('');
  const [roundFilter, setRoundFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notice, setNotice] = useState('');
  const toast = useToast();
  const [submittingSchedule, setSubmittingSchedule] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [deletingInterviewerId, setDeletingInterviewerId] = useState('');

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    applicationId: '',
    round: INTERVIEW_ROUNDS.FIRST,
    interviewerId: '',
    date: '2026-01-12',
    time: '11:00 AM',
    meetingLinkOrLocation: 'https://meet.google.com/ashoka-interview',
  });

  const [manageInterviewersOpen, setManageInterviewersOpen] = useState(false);
  const [editingInterviewerId, setEditingInterviewerId] = useState(null);
  const [interviewerForm, setInterviewerForm] = useState({
    name: '',
    email: '',
    designation: '',
    department: '',
    phone: '',
  });
  const [interviewerError, setInterviewerError] = useState('');
  const [savingInterviewer, setSavingInterviewer] = useState(false);

  const activeInterviewers = interviewers.filter((i) => i.isActive !== false);
  const selectedInterviewer = activeInterviewers.find(
    (i) => i.id === scheduleForm.interviewerId,
  );

  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    technicalRating: 4,
    communicationRating: 4,
    experienceRating: 4,
    strengths: '',
    weaknesses: '',
    notes: '',
    recommendation: INTERVIEW_RECOMMENDATIONS.RECOMMENDED,
  });

  const wsApplications = getEnrichedApplications(activeWorkspaceId);
  const wsInterviews = interviews
    .filter((item) => item.workspaceId === activeWorkspaceId)
    .map((item) => {
      const app = wsApplications.find((a) => a.id === item.applicationId);
      return {
        ...item,
        application: app,
        candidate: app?.candidate || null,
        job: app?.job || null,
        brand: app?.brand || null,
      };
    });

  const filteredInterviews = wsInterviews
    .filter((item) => roundFilter === 'ALL' || item.round === roundFilter)
    .filter((item) => statusFilter === 'ALL' || item.status === statusFilter)
    .filter((item) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (item.candidate?.fullName || '').toLowerCase().includes(q) ||
        (item.job?.title || '').toLowerCase().includes(q) ||
        item.interviewer.toLowerCase().includes(q)
      );
    });

  const scheduledCount = wsInterviews.filter((i) => i.status === 'Scheduled').length;
  const completedCount = wsInterviews.filter((i) => i.status === 'Completed').length;
  const strongRecCount = wsInterviews.filter(
    (i) => i.feedback?.recommendation === INTERVIEW_RECOMMENDATIONS.STRONGLY_RECOMMENDED,
  ).length;

  const openScheduleModal = () => {
    setScheduleForm({
      applicationId: wsApplications[0]?.id || '',
      round: INTERVIEW_ROUNDS.FIRST,
      interviewerId: activeInterviewers[0]?.id || '',
      date: '2026-01-12',
      time: '11:00 AM',
      meetingLinkOrLocation: 'https://meet.google.com/ashoka-interview',
    });
    setScheduleOpen(true);
  };

  const handleScheduleSubmit = (event) => {
    event.preventDefault();
    if (!scheduleForm.applicationId || !scheduleForm.interviewerId || submittingSchedule) return;
    setSubmittingSchedule(true);
    const chosen = activeInterviewers.find((i) => i.id === scheduleForm.interviewerId);
    scheduleInterview({
      ...scheduleForm,
      interviewer: chosen?.name || '',
      interviewerEmail: chosen?.email || '',
    });
    setScheduleOpen(false);
    setSubmittingSchedule(false);
    const msg = chosen?.email
      ? `Scheduled ${scheduleForm.round} interview on ${scheduleForm.date}. Invite email with meeting link sent to ${chosen.name} (${chosen.email}) & candidate.`
      : `Scheduled ${scheduleForm.round} interview on ${scheduleForm.date}.`;
    setNotice(msg);
    toast.success(msg);
  };

  const resetInterviewerForm = () => {
    setEditingInterviewerId(null);
    setInterviewerForm({
      name: '',
      email: '',
      designation: '',
      department: '',
      phone: '',
    });
    setInterviewerError('');
  };

  const openManageInterviewers = () => {
    resetInterviewerForm();
    setManageInterviewersOpen(true);
  };

  const handleEditInterviewer = (item) => {
    setEditingInterviewerId(item.id);
    setInterviewerForm({
      name: item.name || '',
      email: item.email || '',
      designation: item.designation || '',
      department: item.department || '',
      phone: item.phone || '',
    });
    setInterviewerError('');
  };

  const handleSaveInterviewer = async (event) => {
    event.preventDefault();
    setInterviewerError('');
    if (!interviewerForm.name.trim() || !interviewerForm.email.trim()) {
      setInterviewerError('Name and email are required.');
      return;
    }
    setSavingInterviewer(true);
    try {
      if (editingInterviewerId) {
        await updateInterviewer(editingInterviewerId, interviewerForm);
        const msg = `Updated interviewer ${interviewerForm.name.trim()}.`;
        setNotice(msg);
        toast.success(msg);
      } else {
        const created = await createInterviewer(interviewerForm);
        if (created && scheduleOpen) {
          setScheduleForm((prev) => ({ ...prev, interviewerId: created.id }));
        }
        const msg = `Added interviewer ${interviewerForm.name.trim()} to the dynamic list.`;
        setNotice(msg);
        toast.success(msg);
      }
      resetInterviewerForm();
    } catch (err) {
      const msg = err?.message || 'Failed to save interviewer.';
      setInterviewerError(msg);
      toast.error(msg);
    } finally {
      setSavingInterviewer(false);
    }
  };

  const handleDeleteInterviewer = async (item) => {
    setDeletingInterviewerId(item.id);
    try {
      await deleteInterviewer(item.id);
      if (editingInterviewerId === item.id) {
        resetInterviewerForm();
      }
      if (scheduleForm.interviewerId === item.id) {
        const remaining = activeInterviewers.filter((i) => i.id !== item.id);
        setScheduleForm((prev) => ({ ...prev, interviewerId: remaining[0]?.id || '' }));
      }
      const msg = `Removed interviewer ${item.name}.`;
      setNotice(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err?.message || 'Failed to delete interviewer.';
      setInterviewerError(msg);
      toast.error(msg);
    } finally {
      setDeletingInterviewerId('');
    }
  };

  const openFeedbackModal = (interviewRow) => {
    setFeedbackTarget(interviewRow);
    if (interviewRow.feedback) {
      setFeedbackForm(interviewRow.feedback);
    } else {
      setFeedbackForm({
        technicalRating: 4,
        communicationRating: 4,
        experienceRating: 4,
        strengths: '',
        weaknesses: '',
        notes: '',
        recommendation: INTERVIEW_RECOMMENDATIONS.RECOMMENDED,
      });
    }
  };

  const handleFeedbackSubmit = (event) => {
    event.preventDefault();
    if (!feedbackTarget || submittingFeedback) return;
    setSubmittingFeedback(true);
    submitInterviewFeedback(feedbackTarget.id, feedbackForm);
    const msg = `Saved ${feedbackTarget.round} feedback for ${feedbackTarget.candidate?.fullName} (${feedbackForm.recommendation}).`;
    setNotice(msg);
    toast.success(msg);
    setSubmittingFeedback(false);
    setFeedbackTarget(null);
  };

  const columns = [
    {
      key: 'candidate',
      label: 'Candidate & Job',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar initials={row.candidate?.initials || 'CN'} size="sm" bgColor="#172B40" />
          <div>
            <Link
              to={`/ats/candidates/${row.candidateId}`}
              style={{ fontWeight: 700, color: 'var(--color-navy)' }}
            >
              {row.candidate?.fullName || 'Candidate'}
            </Link>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {row.job?.title} &middot; {row.brand?.name}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'round',
      label: 'Round & Interviewer',
      render: (row) => (
        <div>
          <Badge tone="navy">{row.round}</Badge>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
            {row.interviewer}
          </div>
          {row.interviewerEmail && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {row.interviewerEmail}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'schedule',
      label: 'Date, Time & Location',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>
            {formatDate(row.date)} &middot; {row.time}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.meetingLinkOrLocation}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status / Recommendation',
      render: (row) =>
        row.feedback ? (
          <Badge tone={RECOMMENDATION_TONES[row.feedback.recommendation] || 'mint'}>
            {row.feedback.recommendation}
          </Badge>
        ) : (
          <Badge tone="warning">Scheduled</Badge>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Button
          variant={row.feedback ? 'secondary' : 'primary'}
          size="sm"
          leftIcon={row.feedback ? <Eye size={14} /> : <ClipboardEdit size={14} />}
          onClick={() => openFeedbackModal(row)}
        >
          {row.feedback ? 'View / Edit Feedback' : 'Submit Feedback'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Interviews"
        subtitle={`Schedule interview rounds and capture structured scorecards for ${activeWorkspace?.name}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        actions={
          <div style={{ display: 'flex', gap: 10 }}>
            <Button
              variant="secondary"
              leftIcon={<Users size={16} />}
              onClick={openManageInterviewers}
            >
              Manage Interviewers ({activeInterviewers.length})
            </Button>
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openScheduleModal}>
              Schedule Interview
            </Button>
          </div>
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
          label="Total Interviews"
          value={String(wsInterviews.length)}
          icon={<CalendarClock size={20} />}
          tone="info"
        />
        <StatCard
          label="Scheduled"
          value={String(scheduledCount)}
          icon={<Video size={20} />}
          tone="warning"
        />
        <StatCard
          label="Completed"
          value={String(completedCount)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Strongly Recommended"
          value={String(strongRecCount)}
          icon={<Star size={20} />}
          tone="purple"
        />
      </div>

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search candidate, job, or interviewer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select
            aria-label="Filter by interview round"
            value={roundFilter}
            onChange={(e) => setRoundFilter(e.target.value)}
            style={{ height: 36, minWidth: 160 }}
            options={[
              { value: 'ALL', label: 'All Rounds' },
              ...Object.values(INTERVIEW_ROUNDS).map((r) => ({ value: r, label: r })),
            ]}
          />

          <div className="filter-pills">
            {['ALL', 'Scheduled', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-pill ${statusFilter === st ? 'filter-pill--active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'All Statuses' : st}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card title="Interview Schedule & Scorecards" icon={<CalendarClock size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredInterviews}
          rowKey="id"
          emptyMessage="No interviews found in this workspace."
        />
      </Card>

      {/* Schedule Interview Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule Interview"
        subtitle={`Workspace: ${activeWorkspace?.name}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setScheduleOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="schedule-interview-form"
              variant="primary"
              loading={submittingSchedule}
              disabled={!scheduleForm.applicationId || !scheduleForm.interviewerId}
            >
              Schedule Interview
            </Button>
          </>
        }
      >
        <form id="schedule-interview-form" onSubmit={handleScheduleSubmit} className="auth-form">
          <Select
            label="Candidate & Applied Job"
            required
            value={scheduleForm.applicationId}
            onChange={(e) =>
              setScheduleForm((prev) => ({ ...prev, applicationId: e.target.value }))
            }
            options={wsApplications.map((app) => ({
              value: app.id,
              label: `${app.candidate?.fullName} — ${app.job?.title} (${app.applicationCode})`,
            }))}
          />

          <div className="form-grid-2">
            <Select
              label="Interview Round"
              required
              value={scheduleForm.round}
              onChange={(e) => setScheduleForm((prev) => ({ ...prev, round: e.target.value }))}
              options={Object.values(INTERVIEW_ROUNDS).map((r) => ({ value: r, label: r }))}
            />
            <div>
              <Select
                label="Interviewer"
                required
                value={scheduleForm.interviewerId}
                onChange={(e) =>
                  setScheduleForm((prev) => ({ ...prev, interviewerId: e.target.value }))
                }
                options={
                  activeInterviewers.length > 0
                    ? activeInterviewers.map((intv) => ({
                        value: intv.id,
                        label: intv.designation
                          ? `${intv.name} — ${intv.designation}`
                          : `${intv.name} (${intv.email})`,
                      }))
                    : [{ value: '', label: 'No interviewers added yet' }]
                }
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 6,
                  gap: 8,
                }}
              >
                {selectedInterviewer?.email ? (
                  <span
                    style={{
                      fontSize: 11.5,
                      color: 'var(--color-green)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Mail size={12} />
                    Invite with link will go to {selectedInterviewer.email}
                  </span>
                ) : (
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    Select or add an interviewer
                  </span>
                )}
                <button
                  type="button"
                  onClick={openManageInterviewers}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-navy)',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  + Add / Manage
                </button>
              </div>
            </div>
          </div>

          <div className="form-grid-2">
            <Input
              label="Date"
              type="date"
              required
              value={scheduleForm.date}
              onChange={(e) => setScheduleForm((prev) => ({ ...prev, date: e.target.value }))}
            />
            <Input
              label="Time"
              required
              value={scheduleForm.time}
              onChange={(e) => setScheduleForm((prev) => ({ ...prev, time: e.target.value }))}
              placeholder="e.g., 11:00 AM"
            />
          </div>

          <Input
            label="Meeting Link or Location"
            required
            value={scheduleForm.meetingLinkOrLocation}
            onChange={(e) =>
              setScheduleForm((prev) => ({
                ...prev,
                meetingLinkOrLocation: e.target.value,
              }))
            }
          />
        </form>
      </Modal>

      {/* Interview Feedback Modal */}
      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title={
          feedbackTarget
            ? `Interview Feedback — ${feedbackTarget.candidate?.fullName}`
            : 'Interview Feedback'
        }
        subtitle={
          feedbackTarget
            ? `${feedbackTarget.job?.title} • ${feedbackTarget.round} • Panel: ${feedbackTarget.interviewer}`
            : ''
        }
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setFeedbackTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="interview-feedback-form"
              variant="primary"
              loading={submittingFeedback}
            >
              Save Feedback
            </Button>
          </>
        }
      >
        <form id="interview-feedback-form" onSubmit={handleFeedbackSubmit} className="auth-form">
          <div className="form-grid-2">
            <RatingSelector
              label="Technical Skills Rating"
              value={feedbackForm.technicalRating}
              onChange={(val) =>
                setFeedbackForm((prev) => ({ ...prev, technicalRating: val }))
              }
            />
            <RatingSelector
              label="Communication Rating"
              value={feedbackForm.communicationRating}
              onChange={(val) =>
                setFeedbackForm((prev) => ({ ...prev, communicationRating: val }))
              }
            />
          </div>

          <div className="form-grid-2">
            <RatingSelector
              label="Experience Rating"
              value={feedbackForm.experienceRating}
              onChange={(val) =>
                setFeedbackForm((prev) => ({ ...prev, experienceRating: val }))
              }
            />
            <Select
              label="Final Recommendation"
              required
              value={feedbackForm.recommendation}
              onChange={(e) =>
                setFeedbackForm((prev) => ({ ...prev, recommendation: e.target.value }))
              }
              options={Object.values(INTERVIEW_RECOMMENDATIONS).map((rec) => ({
                value: rec,
                label: rec,
              }))}
            />
          </div>

          <Input
            label="Strengths"
            value={feedbackForm.strengths}
            onChange={(e) => setFeedbackForm((prev) => ({ ...prev, strengths: e.target.value }))}
            placeholder="Key candidate strengths observed..."
          />

          <Input
            label="Weaknesses / Watchouts"
            value={feedbackForm.weaknesses}
            onChange={(e) => setFeedbackForm((prev) => ({ ...prev, weaknesses: e.target.value }))}
            placeholder="Areas needing coaching or verification..."
          />

          <div className="field">
            <label htmlFor="feedback-notes" className="field__label">
              Feedback Notes
            </label>
            <textarea
              id="feedback-notes"
              className="field__textarea"
              value={feedbackForm.notes}
              onChange={(e) => setFeedbackForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="Detailed evaluation notes for HR Selection & Approvals..."
            />
          </div>
        </form>
      </Modal>

      {/* Manage Interviewers Modal */}
      <Modal
        open={manageInterviewersOpen}
        onClose={() => setManageInterviewersOpen(false)}
        title="Manage Interviewers"
        subtitle="Add, edit, or remove interviewers once and reuse them whenever scheduling interviews."
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setManageInterviewersOpen(false)}>
            Close
          </Button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <form
            onSubmit={handleSaveInterviewer}
            className="auth-form"
            style={{
              padding: 14,
              borderRadius: 10,
              background: 'var(--bg-subtle, #F8FAFC)',
              border: '1px solid var(--border-subtle, #E2E8F0)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 4,
              }}
            >
              <strong style={{ fontSize: 13.5, color: 'var(--color-navy)' }}>
                {editingInterviewerId ? 'Edit Interviewer' : 'Add New Interviewer'}
              </strong>
              {editingInterviewerId && (
                <button
                  type="button"
                  onClick={resetInterviewerForm}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            {interviewerError && (
              <div
                style={{
                  fontSize: 12.5,
                  color: '#B91C1C',
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: 8,
                  padding: '8px 10px',
                }}
              >
                {interviewerError}
              </div>
            )}

            <div className="form-grid-2">
              <Input
                label="Full Name"
                required
                placeholder="e.g., Krishna Rajput"
                value={interviewerForm.name}
                onChange={(e) =>
                  setInterviewerForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="e.g., krishna.rajput@ashokagroup.com"
                value={interviewerForm.email}
                onChange={(e) =>
                  setInterviewerForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>

            <div className="form-grid-2">
              <Input
                label="Designation"
                placeholder="e.g., Senior Operations Lead"
                value={interviewerForm.designation}
                onChange={(e) =>
                  setInterviewerForm((prev) => ({ ...prev, designation: e.target.value }))
                }
              />
              <Input
                label="Department"
                placeholder="e.g., Store Operations"
                value={interviewerForm.department}
                onChange={(e) =>
                  setInterviewerForm((prev) => ({ ...prev, department: e.target.value }))
                }
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<UserPlus size={14} />}
                loading={savingInterviewer}
              >
                {editingInterviewerId ? 'Update Interviewer' : 'Add Interviewer'}
              </Button>
            </div>
          </form>

          <div>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: 8,
              }}
            >
              Saved Interviewers ({interviewers.length})
            </div>

            {interviewers.length === 0 ? (
              <div
                style={{
                  padding: 16,
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: 13,
                  border: '1px dashed var(--border-subtle, #CBD5E1)',
                  borderRadius: 10,
                }}
              >
                No interviewers saved yet. Add your first interviewer above.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
                {interviewers.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-subtle, #E2E8F0)',
                      background: '#fff',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--color-navy)' }}>
                        {item.name}
                        {item.designation && (
                          <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>
                            {' '}
                            &middot; {item.designation}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {item.email}
                        {item.department ? ` • ${item.department}` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Edit interviewer"
                        onClick={() => handleEditInterviewer(item)}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Delete interviewer"
                        disabled={deletingInterviewerId === item.id}
                        onClick={() => handleDeleteInterviewer(item)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
