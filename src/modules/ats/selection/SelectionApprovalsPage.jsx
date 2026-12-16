import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Search,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  DataTable,
  Modal,
  PageHeader,
  StatCard,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { SELECTION_DECISIONS } from '../../../types';
import { evaluateCandidateScreening } from '../../../utils';

const DECISION_TONES = {
  [SELECTION_DECISIONS.PENDING]: 'warning',
  [SELECTION_DECISIONS.APPROVED]: 'mint',
  [SELECTION_DECISIONS.REJECTED]: 'danger',
  [SELECTION_DECISIONS.MOVED_TO_OFFER]: 'purple',
};

export function SelectionApprovalsPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const navigate = useNavigate();
  const {
    jobs,
    assessmentSubmissions,
    interviews,
    selections,
    getEnrichedApplications,
    saveSelectionDecision,
  } = useAtsData();

  const [search, setSearch] = useState('');
  const [decisionFilter, setDecisionFilter] = useState('ALL');
  const [reviewAppId, setReviewAppId] = useState(null);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [notice, setNotice] = useState('');

  const wsJobs = jobs.filter((j) => j.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId).map((app) => {
    const screening = evaluateCandidateScreening(app.candidate, app.job, wsJobs);
    const appSubmissions = assessmentSubmissions.filter((s) => s.applicationId === app.id);
    const appInterviews = interviews.filter((i) => i.applicationId === app.id);
    const sel = selections.find((s) => s.applicationId === app.id);

    const latestFeedback = appInterviews.find((i) => i.feedback)?.feedback || null;
    const finalDecision =
      sel?.decision ||
      (app.stage === 'Rejected' ? SELECTION_DECISIONS.REJECTED : SELECTION_DECISIONS.PENDING);

    return {
      ...app,
      screening,
      appSubmissions,
      appInterviews,
      latestFeedback,
      selectionRecord: sel || null,
      finalDecision,
    };
  });

  const filteredRows = wsApplications
    .filter((row) => decisionFilter === 'ALL' || row.finalDecision === decisionFilter)
    .filter((row) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (row.candidate?.fullName || '').toLowerCase().includes(q) ||
        (row.job?.title || '').toLowerCase().includes(q) ||
        row.applicationCode.toLowerCase().includes(q)
      );
    });

  const approvedCount = wsApplications.filter(
    (r) =>
      r.finalDecision === SELECTION_DECISIONS.APPROVED ||
      r.finalDecision === SELECTION_DECISIONS.MOVED_TO_OFFER,
  ).length;
  const pendingCount = wsApplications.filter(
    (r) => r.finalDecision === SELECTION_DECISIONS.PENDING,
  ).length;
  const movedToOfferCount = wsApplications.filter(
    (r) => r.finalDecision === SELECTION_DECISIONS.MOVED_TO_OFFER,
  ).length;

  const activeReviewRow = wsApplications.find((r) => r.id === reviewAppId) || null;

  const openReviewModal = (row) => {
    setReviewAppId(row.id);
    setDecisionNotes(row.selectionRecord?.decisionNotes || '');
  };

  const handleDecision = (decision) => {
    if (!activeReviewRow) return;
    saveSelectionDecision(activeReviewRow.id, {
      decision,
      decisionNotes,
    });
    setNotice(
      `Recorded selection decision "${decision}" for ${activeReviewRow.candidate?.fullName} (${activeReviewRow.job?.title}).`,
    );
    if (decision === SELECTION_DECISIONS.MOVED_TO_OFFER) {
      const appId = activeReviewRow.id;
      setReviewAppId(null);
      navigate(`${ROUTES.ATS_OFFERS}?tab=offers&app=${appId}`);
      return;
    }
    setReviewAppId(null);
  };

  const columns = [
    {
      key: 'candidate',
      label: 'Candidate & Applied Job',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar initials={row.candidate?.initials || 'CN'} size="sm" bgColor="#172B40" />
          <div>
            <Link
              to={`/ats/candidates/${row.candidateId}`}
              style={{ fontWeight: 700, color: 'var(--color-navy)' }}
            >
              {row.candidate?.fullName}
            </Link>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {row.job?.title} &middot; {row.applicationCode}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'screening',
      label: 'Resume Screening',
      render: (row) => (
        <Badge tone={row.screening.isRoleMismatch ? 'danger' : 'info'}>
          {row.screening.matchScore}% Match
        </Badge>
      ),
    },
    {
      key: 'assessment',
      label: 'Assessment Result',
      render: (row) =>
        row.appSubmissions.length === 0 ? (
          <Badge tone="neutral">Not Submitted</Badge>
        ) : (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {row.appSubmissions.map((s) => (
              <Badge key={s.id} tone="purple">
                {s.scoreDisplay}
              </Badge>
            ))}
          </div>
        ),
    },
    {
      key: 'interview',
      label: 'Interview Recommendation',
      render: (row) =>
        row.latestFeedback ? (
          <Badge tone={row.latestFeedback.recommendation === 'Rejected' ? 'danger' : 'mint'}>
            {row.latestFeedback.recommendation}
          </Badge>
        ) : (
          <Badge tone="neutral">Awaiting Feedback</Badge>
        ),
    },
    {
      key: 'decision',
      label: 'Final Decision',
      render: (row) => (
        <Badge tone={DECISION_TONES[row.finalDecision] || 'neutral'}>
          {row.finalDecision}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Eye size={14} />}
          onClick={() => openReviewModal(row)}
        >
          Review &amp; Decide
        </Button>
      ),
    },
  ];

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Selection & Approvals"
          subtitle={`Consolidated hiring review and final candidate approvals for ${activeWorkspace?.name}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        />
      )}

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
          label="Applications in Review"
          value={String(wsApplications.length)}
          icon={<ClipboardCheck size={20} />}
          tone="info"
        />
        <StatCard
          label="Pending Decision"
          value={String(pendingCount)}
          icon={<Award size={20} />}
          tone="warning"
        />
        <StatCard
          label="Approved Candidates"
          value={String(approvedCount)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Moved to Offer"
          value={String(movedToOfferCount)}
          icon={<ArrowRight size={20} />}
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
              placeholder="Search candidate, job, or application code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', ...Object.values(SELECTION_DECISIONS)].map((dec) => (
              <button
                key={dec}
                type="button"
                className={`filter-pill ${decisionFilter === dec ? 'filter-pill--active' : ''}`}
                onClick={() => setDecisionFilter(dec)}
              >
                {dec === 'ALL' ? 'All Decisions' : dec}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card title="Selection & Approval Queue" icon={<Award size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredRows}
          rowKey="id"
          emptyMessage="No applications found in this workspace."
        />
      </Card>

      {/* Selection Review & Decision Modal */}
      <Modal
        open={Boolean(activeReviewRow)}
        onClose={() => setReviewAppId(null)}
        title={
          activeReviewRow
            ? `Selection Review — ${activeReviewRow.candidate?.fullName}`
            : 'Selection Review'
        }
        subtitle={
          activeReviewRow
            ? `${activeReviewRow.job?.title} (${activeReviewRow.applicationCode})`
            : ''
        }
        size="lg"
        footer={
          activeReviewRow && (
            <>
              <Button
                variant="danger"
                leftIcon={<XCircle size={14} />}
                onClick={() => handleDecision(SELECTION_DECISIONS.REJECTED)}
              >
                Reject Candidate
              </Button>
              <Button
                variant="secondary"
                leftIcon={<CheckCircle2 size={14} />}
                onClick={() => handleDecision(SELECTION_DECISIONS.APPROVED)}
              >
                Approve Candidate
              </Button>
              <Button
                variant="primary"
                rightIcon={<ArrowRight size={14} />}
                onClick={() => handleDecision(SELECTION_DECISIONS.MOVED_TO_OFFER)}
              >
                Move to Offer
              </Button>
            </>
          )
        }
      >
        {activeReviewRow && (
          <>
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Candidate Details</div>
                <div className="detail-item__value">
                  {activeReviewRow.candidate?.fullName} ({activeReviewRow.candidate?.totalExperienceYears}{' '}
                  yrs)
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {activeReviewRow.candidate?.email} &middot; {activeReviewRow.candidate?.phone}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Applied Job &amp; Brand</div>
                <div className="detail-item__value">
                  {activeReviewRow.job?.title} ({activeReviewRow.brand?.name})
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {activeReviewRow.job?.jobLocation} &middot; {activeReviewRow.job?.salaryRange}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Resume Screening Result</div>
                <div className="detail-item__value">
                  {activeReviewRow.screening.matchScore}% —{' '}
                  {activeReviewRow.screening.recommendationLabel}
                </div>
              </div>
              <div>
                <div className="detail-item__label">HR Recommendation</div>
                <div className="detail-item__value">
                  {activeReviewRow.latestFeedback?.recommendation ||
                    'Pending Interview Scorecard'}
                </div>
              </div>
            </div>

            {/* Assessment Results */}
            <div>
              <div className="detail-item__label" style={{ marginBottom: 6 }}>
                Assessment Results
              </div>
              {activeReviewRow.appSubmissions.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  No assessment submissions recorded for this application.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeReviewRow.appSubmissions.map((sub) => (
                    <div key={sub.id} className="note-card">
                      <div className="note-card__meta">
                        <span className="note-card__author">{sub.assessmentTitle}</span>
                        <Badge tone="mint">{sub.scoreDisplay}</Badge>
                      </div>
                      {sub.manualNotes && <p className="note-card__text">{sub.manualNotes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Interview Feedback */}
            <div>
              <div className="detail-item__label" style={{ marginBottom: 6 }}>
                Interview Feedback
              </div>
              {activeReviewRow.appInterviews.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  No interviews recorded yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {activeReviewRow.appInterviews.map((item) => (
                    <div key={item.id} className="note-card">
                      <div className="note-card__meta">
                        <span className="note-card__author">
                          {item.round} — {item.interviewer}
                        </span>
                        <Badge tone="info">
                          {item.feedback ? item.feedback.recommendation : item.status}
                        </Badge>
                      </div>
                      {item.feedback && (
                        <p className="note-card__text">
                          Tech {item.feedback.technicalRating}/5 &middot; Comm{' '}
                          {item.feedback.communicationRating}/5 &middot; Exp{' '}
                          {item.feedback.experienceRating}/5. {item.feedback.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="field">
              <label htmlFor="decision-notes" className="field__label">
                Decision Notes
              </label>
              <textarea
                id="decision-notes"
                className="field__textarea"
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
                placeholder="Add leadership approval comments, salary alignment notes, or rejection rationale..."
              />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
