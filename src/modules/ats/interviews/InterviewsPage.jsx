import {
  CalendarClock,
  CheckCircle2,
  ClipboardEdit,
  Eye,
  Plus,
  Search,
  Star,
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
    getEnrichedApplications,
    scheduleInterview,
    submitInterviewFeedback,
  } = useAtsData();

  const [search, setSearch] = useState('');
  const [roundFilter, setRoundFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notice, setNotice] = useState('');

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    applicationId: '',
    round: INTERVIEW_ROUNDS.FIRST,
    interviewer: 'Krishna Rajput',
    date: '2026-01-12',
    time: '11:00 AM',
    meetingLinkOrLocation: 'https://meet.google.com/ashoka-interview',
  });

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
      interviewer: 'Krishna Rajput',
      date: '2026-01-12',
      time: '11:00 AM',
      meetingLinkOrLocation: 'https://meet.google.com/ashoka-interview',
    });
    setScheduleOpen(true);
  };

  const handleScheduleSubmit = (event) => {
    event.preventDefault();
    if (!scheduleForm.applicationId || !scheduleForm.interviewer.trim()) return;
    scheduleInterview(scheduleForm);
    setScheduleOpen(false);
    setNotice(`Scheduled ${scheduleForm.round} interview on ${scheduleForm.date}.`);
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
    if (!feedbackTarget) return;
    submitInterviewFeedback(feedbackTarget.id, feedbackForm);
    setNotice(
      `Saved ${feedbackTarget.round} feedback for ${feedbackTarget.candidate?.fullName} (${feedbackForm.recommendation}).`,
    );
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
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openScheduleModal}>
            Schedule Interview
          </Button>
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
            <Button type="submit" form="schedule-interview-form" variant="primary">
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
            <Input
              label="Interviewer"
              required
              value={scheduleForm.interviewer}
              onChange={(e) =>
                setScheduleForm((prev) => ({ ...prev, interviewer: e.target.value }))
              }
            />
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
            <Button type="submit" form="interview-feedback-form" variant="primary">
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
    </div>
  );
}
