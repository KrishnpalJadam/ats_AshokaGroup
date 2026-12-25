import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  Search,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Pagination,
  Select,
} from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useToast } from '../../../hooks/useToast';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { apiRequest } from '../../../services/api';
import { evaluateCandidateScreening } from '../../../utils';
import { ResumePreviewModal } from '../components/ResumePreviewModal';

const QUEUE_PAGE_SIZE = 5;

export function HrScreeningPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const [searchParams] = useSearchParams();
  const {
    jobs,
    getEnrichedApplications,
    updateApplicationStage,
    reassignApplicationJob,
    refreshAtsData,
  } = useAtsData();

  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [viewFilter, setViewFilter] = useState('ALL');
  const [selectedAppId, setSelectedAppId] = useState(searchParams.get('app') || '');
  const [actionNotice, setActionNotice] = useState('');
  const toast = useToast();
  const [previewRecord, setPreviewRecord] = useState(null);
  const [queuePage, setQueuePage] = useState(1);
  const [groqEvaluations, setGroqEvaluations] = useState({});
  const [analyzingId, setAnalyzingId] = useState('');

  const wsJobs = jobs.filter((j) => j.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId).map((app) => ({
    ...app,
    evaluation:
      groqEvaluations[app.id] ||
      (app.screeningAnalysis && typeof app.screeningAnalysis === 'object'
        ? app.screeningAnalysis
        : null) ||
      evaluateCandidateScreening(app.candidate, app.job, wsJobs),
  }));

  const filteredApps = wsApplications
    .filter((app) => jobFilter === 'ALL' || app.jobId === jobFilter)
    .filter((app) => {
      if (viewFilter === 'MISMATCH') return app.evaluation.isRoleMismatch;
      if (viewFilter === 'PENDING') return app.stage === 'Applied';
      if (viewFilter === 'SHORTLISTED') return app.stage === 'Shortlisted';
      if (viewFilter === 'REJECTED') return app.stage === 'Rejected';
      return true;
    })
    .filter((app) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (app.candidate?.fullName || '').toLowerCase().includes(q) ||
        (app.job?.title || '').toLowerCase().includes(q) ||
        app.applicationCode.toLowerCase().includes(q)
      );
    });

  const totalQueuePages = Math.max(1, Math.ceil(filteredApps.length / QUEUE_PAGE_SIZE));
  const safeQueuePage = Math.min(queuePage, totalQueuePages);
  const paginatedQueueApps = filteredApps.slice(
    (safeQueuePage - 1) * QUEUE_PAGE_SIZE,
    safeQueuePage * QUEUE_PAGE_SIZE,
  );

  const activeApp =
    filteredApps.find((app) => app.id === selectedAppId) ||
    wsApplications.find((app) => app.id === selectedAppId) ||
    filteredApps[0] ||
    null;

  const handleShortlist = (app) => {
    updateApplicationStage(app.id, 'Shortlisted', 'Shortlisted by HR after screening review.');
    const msg = `Shortlisted ${app.candidate?.fullName} for ${app.job?.title} (${app.applicationCode}).`;
    setActionNotice(msg);
    toast.success(msg);
  };

  const handleReject = (app) => {
    updateApplicationStage(app.id, 'Rejected', 'Rejected by HR during screening.');
    const msg = `Marked ${app.candidate?.fullName}'s application for ${app.job?.title} as Rejected.`;
    setActionNotice(msg);
    toast.info(msg);
  };

  const handleMoveToJob = (app, targetJob) => {
    reassignApplicationJob(
      app.id,
      targetJob.id,
      `Moved from ${app.job?.title} to ${targetJob.title} via AI Screening recommendation.`,
    );
    const msg = `Moved ${app.candidate?.fullName}'s application from ${app.job?.title} to ${targetJob.title} and shortlisted.`;
    setActionNotice(msg);
    toast.success(msg);
  };

  const handleRunGroqAnalysis = async (app) => {
    if (!app) return;
    setAnalyzingId(app.id);
    setActionNotice('');
    try {
      const res = await apiRequest(`/ats/ai/screen/${app.id}`, {
        method: 'POST',
      });
      if (res?.evaluation) {
        setGroqEvaluations((prev) => ({ ...prev, [app.id]: res.evaluation }));
        refreshAtsData();
        const msg = `Groq AI screening completed for ${app.candidate?.fullName} (${res.evaluation.matchScore}% match${res.evaluation.resumeParsed ? ' • PDF/DOCX parsed' : ''}).`;
        setActionNotice(msg);
        toast.success(msg);
      }
    } catch (err) {
      const msg =
        err?.message || 'Groq AI analysis failed. Please check backend connection.';
      setActionNotice(msg);
      toast.error(msg);
    } finally {
      setAnalyzingId('');
    }
  };

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="HR Screening & AI Recommendations"
          subtitle={`Review mock AI match scores, role mismatch alerts, and alternative roles in ${activeWorkspace?.name || 'Ashoka Internal'}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        />
      )}

      <div className="master-notice-banner">
        <span>
          <Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--color-green)' }} />
          <strong>Groq AI Screening Assistant:</strong> Click &ldquo;Run Groq AI Analysis&rdquo; on
          any candidate for live AI match scoring, skill gap analysis, and tailored interview
          questions. Ashoka Group HR makes all final hiring decisions.
        </span>
        <Badge tone="navy">{wsApplications.length} workspace applications</Badge>
      </div>

      {actionNotice && (
        <div className="workspace-notice" role="status">
          <span>{actionNotice}</span>
          <button
            type="button"
            className="workspace-notice__close"
            onClick={() => setActionNotice('')}
            aria-label="Dismiss screening notice"
          >
            &times;
          </button>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search candidate, job, or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'MISMATCH', label: 'Role Mismatch Warnings' },
              { id: 'PENDING', label: 'Applied' },
              { id: 'SHORTLISTED', label: 'Shortlisted' },
              { id: 'REJECTED', label: 'Rejected' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`filter-pill ${viewFilter === pill.id ? 'filter-pill--active' : ''}`}
                onClick={() => setViewFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <Select
            aria-label="Filter by job"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            style={{ height: 36, minWidth: 170 }}
            options={[
              { value: 'ALL', label: 'All Jobs' },
              ...wsJobs.map((j) => ({ value: j.id, label: j.title })),
            ]}
          />
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UserCheck size={24} />}
            title="No applications match this screening filter"
            description="Adjust your search or status filter to inspect candidates in this workspace."
          />
        </Card>
      ) : (
        <div className="screening-layout">
          {/* Left Queue */}
          <Card title="Screening Queue" subtitle={`${filteredApps.length} applications`}>
            <div className="screening-list">
              {paginatedQueueApps.map((app) => {
                const isSelected = activeApp?.id === app.id;
                const score = app.evaluation.matchScore;

                return (
                  <button
                    key={app.id}
                    type="button"
                    className={`screening-list-item ${
                      isSelected ? 'screening-list-item--active' : ''
                    }`}
                    onClick={() => setSelectedAppId(app.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <Avatar
                        initials={app.candidate?.initials || 'CN'}
                        size="sm"
                        bgColor={app.brand?.accentColor || '#172B40'}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-primary)' }}>
                          {app.candidate?.fullName}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          Applied: {app.job?.title}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {app.applicationCode} &middot; Stage: {app.stage}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <Badge
                        tone={
                          app.evaluation.isRoleMismatch
                            ? 'danger'
                            : score >= 75
                              ? 'mint'
                              : 'warning'
                        }
                      >
                        {score}% Match
                      </Badge>
                      {app.evaluation.isRoleMismatch && (
                        <div style={{ fontSize: 11, color: 'var(--color-danger-text)', marginTop: 3 }}>
                          Mismatch Warning
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <Pagination
              totalItems={filteredApps.length}
              currentPage={safeQueuePage}
              pageSize={QUEUE_PAGE_SIZE}
              pageSizeOptions={null}
              onPageChange={setQueuePage}
              itemLabel="applications"
              compact
            />
          </Card>

          {/* Right Screening Recommendation Panel */}
          {activeApp && (
            <Card
              title={`${activeApp.candidate?.fullName} — AI Screening Analysis`}
              subtitle={`Applied Role: ${activeApp.job?.title} (${activeApp.brand?.name}) • Candidate Background: ${activeApp.candidate?.currentTitle}`}
              headerAction={<Badge tone="navy">Stage: {activeApp.stage}</Badge>}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Match Score */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 6,
                    }}
                  >
                    <strong style={{ fontSize: 13.5 }}>
                      Match Score: {activeApp.evaluation.matchScore}%
                      {activeApp.evaluation.poweredBy && (
                        <span
                          style={{
                            marginLeft: 8,
                            fontSize: 11,
                            fontWeight: 600,
                            color: 'var(--color-green)',
                          }}
                        >
                          ({activeApp.evaluation.poweredBy})
                        </span>
                      )}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Sparkles size={13} />}
                        loading={analyzingId === activeApp.id}
                        onClick={() => handleRunGroqAnalysis(activeApp)}
                      >
                        Run Groq AI Analysis
                      </Button>
                      <Badge
                        tone={
                          activeApp.evaluation.isRoleMismatch
                            ? 'danger'
                            : activeApp.evaluation.matchScore >= 75
                              ? 'mint'
                              : 'warning'
                        }
                      >
                        {activeApp.evaluation.recommendationLabel}
                      </Badge>
                    </div>
                  </div>
                  <div className="score-meter">
                    <div
                      className="score-meter__fill"
                      style={{
                        width: `${activeApp.evaluation.matchScore}%`,
                        backgroundColor: activeApp.evaluation.isRoleMismatch
                          ? '#C53030'
                          : activeApp.evaluation.matchScore >= 75
                            ? '#236B57'
                            : '#B4690E',
                      }}
                    />
                  </div>

                  {activeApp.evaluation.scoreBreakdown && (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                        gap: 8,
                        marginTop: 10,
                      }}
                    >
                      {[
                        {
                          label: 'Skills (40%)',
                          val: activeApp.evaluation.scoreBreakdown.skillsScore,
                        },
                        {
                          label: 'Role Fit (30%)',
                          val: activeApp.evaluation.scoreBreakdown.roleAlignmentScore,
                        },
                        {
                          label: 'Experience (20%)',
                          val: activeApp.evaluation.scoreBreakdown.experienceScore,
                        },
                        {
                          label: 'Domain (10%)',
                          val: activeApp.evaluation.scoreBreakdown.domainFitScore,
                        },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          style={{
                            padding: '7px 10px',
                            borderRadius: 8,
                            background: 'var(--bg-subtle, #F8FAFC)',
                            border: '1px solid var(--border-subtle, #E2E8F0)',
                          }}
                        >
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {metric.label}
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-navy)' }}>
                            {metric.val ?? 0}%
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Groq AI Summary & Suggested Interview Questions */}
                {activeApp.evaluation.aiSummary && (
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      background: 'var(--bg-subtle, #F8FAFC)',
                      border: '1px solid var(--border-subtle, #E2E8F0)',
                      fontSize: 13,
                      lineHeight: 1.55,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 12,
                        color: 'var(--color-green)',
                        marginBottom: 4,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <Sparkles size={13} />
                      <span>Groq AI Summary</span>
                    </div>
                    <p style={{ margin: 0 }}>{activeApp.evaluation.aiSummary}</p>
                    {Array.isArray(activeApp.evaluation.suggestedInterviewQuestions) &&
                      activeApp.evaluation.suggestedInterviewQuestions.length > 0 && (
                        <div style={{ marginTop: 10 }}>
                          <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 4 }}>
                            Suggested Interview Questions:
                          </div>
                          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5 }}>
                            {activeApp.evaluation.suggestedInterviewQuestions.map((q, idx) => (
                              <li key={idx} style={{ marginBottom: 2 }}>
                                {q}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                )}

                {/* Role Mismatch Warning */}
                {activeApp.evaluation.isRoleMismatch && (
                  <div className="mismatch-alert" role="alert">
                    <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Role Mismatch Warning:</strong> {activeApp.evaluation.mismatchReason}
                    </div>
                  </div>
                )}

                {/* Relevant & Missing Skills + Experience Comparison */}
                <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
                  <div>
                    <div className="detail-item__label">Experience Comparison</div>
                    <div className="detail-item__value">
                      {activeApp.evaluation.experienceComparison}
                    </div>
                  </div>

                  <div>
                    <div className="detail-item__label" style={{ marginBottom: 6 }}>
                      Relevant Skills
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {activeApp.evaluation.relevantSkills.length === 0 ? (
                        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                          No direct skill match
                        </span>
                      ) : (
                        activeApp.evaluation.relevantSkills.map((skill) => (
                          <Badge key={skill} tone="mint">
                            {skill}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="detail-item__label" style={{ marginBottom: 6 }}>
                      Missing Skills
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {activeApp.evaluation.missingSkills.length === 0 ? (
                        <Badge tone="mint">No missing core skills</Badge>
                      ) : (
                        activeApp.evaluation.missingSkills.map((skill) => (
                          <Badge key={skill} tone="danger">
                            {skill}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Alternative Suitable Open Jobs */}
                <div>
                  <div className="detail-item__label" style={{ marginBottom: 8 }}>
                    Alternative Suitable Open Jobs ({activeWorkspace?.name})
                  </div>
                  {activeApp.evaluation.alternativeJobs.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      Current job is already the best match in this workspace.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {activeApp.evaluation.alternativeJobs.map((alt) => (
                        <div key={alt.job.id} className="alt-job-card">
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                              {alt.job.title} ({alt.job.jobLocation})
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                              Match Score: <strong>{alt.matchScore}%</strong> &middot;{' '}
                              {alt.job.experienceRange}
                            </div>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            rightIcon={<ArrowRight size={13} />}
                            onClick={() => handleMoveToJob(activeApp, alt.job)}
                          >
                            Move Application to Job
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* HR Final Decision Actions */}
                <div
                  style={{
                    paddingTop: 14,
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<FileText size={14} />}
                      onClick={() => setPreviewRecord(activeApp)}
                    >
                      Preview Resume
                    </Button>
                    <Link to={`/ats/candidates/${activeApp.candidateId}`}>
                      <Button variant="secondary" size="sm" leftIcon={<Eye size={14} />}>
                        Candidate Profile
                      </Button>
                    </Link>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={<XCircle size={14} />}
                      onClick={() => handleReject(activeApp)}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<CheckCircle2 size={14} />}
                      onClick={() => handleShortlist(activeApp)}
                    >
                      Shortlist
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      <ResumePreviewModal
        candidate={previewRecord?.candidate || null}
        application={previewRecord}
        onClose={() => setPreviewRecord(null)}
      />
    </div>
  );
}
