import {
  ArrowRight,
  Award,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
  PageHeader,
  Select,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import {
  ADDITIONAL_PIPELINE_STATUSES,
  ALL_PIPELINE_STATUSES,
  PIPELINE_STAGES,
  SELECTION_DECISIONS,
} from '../../../types';
import {
  evaluateCandidateScreening,
  formatDate,
  formatDateTime,
} from '../../../utils';
import { ResumePreviewModal } from '../components/ResumePreviewModal';
import { SelectionApprovalsPage } from '../selection/SelectionApprovalsPage';

const STAGE_BADGE_TONES = {
  Applied: 'info',
  Shortlisted: 'mint',
  'Scheduled for Interview': 'warning',
  Interviewed: 'warning',
  'Second Round': 'purple',
  'Exercise / Task': 'purple',
  'Offer Letter': 'info',
  Acceptance: 'mint',
  Onboarding: 'green',
  Rejected: 'danger',
  Withdrawn: 'neutral',
  'On Hold': 'warning',
  'No Show': 'danger',
};

export function HiringPipelinePage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    brands,
    jobs,
    assessmentSubmissions,
    interviews,
    selections,
    getEnrichedApplications,
    updateApplicationStage,
    updateApplicationInterview,
    addApplicationNote,
    saveSelectionDecision,
  } = useAtsData();

  const rawTab = searchParams.get('tab');
  const activeTab = rawTab === 'approvals' ? 'approvals' : 'board';

  const setTab = (nextTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    if (nextTab !== 'board') {
      next.delete('app');
    }
    setSearchParams(next);
  };

  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [statusTrayFilter, setStatusTrayFilter] = useState(null);

  const [draggedAppId, setDraggedAppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [stageNotice, setStageNotice] = useState('');

  const [selectedAppId, setSelectedAppId] = useState(searchParams.get('app') || null);
  const [previewRecord, setPreviewRecord] = useState(null);

  const [interviewForm, setInterviewForm] = useState({
    date: '',
    time: '',
    panel: '',
    notes: '',
  });
  const [noteInput, setNoteInput] = useState('');
  const [selectionNotes, setSelectionNotes] = useState('');

  const wsJobs = jobs.filter((j) => j.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId).map((app) => ({
    ...app,
    evaluation: evaluateCandidateScreening(app.candidate, app.job, wsJobs),
  }));

  const pendingApprovalsCount = wsApplications.filter((app) => {
    const sel = selections.find((s) => s.applicationId === app.id);
    const decision =
      sel?.decision ||
      (app.stage === 'Rejected' ? SELECTION_DECISIONS.REJECTED : SELECTION_DECISIONS.PENDING);
    return decision === SELECTION_DECISIONS.PENDING;
  }).length;

  const filteredApps = wsApplications
    .filter((app) => jobFilter === 'ALL' || app.jobId === jobFilter)
    .filter((app) => brandFilter === 'ALL' || app.brandId === brandFilter)
    .filter((app) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (app.candidate?.fullName || '').toLowerCase().includes(q) ||
        (app.job?.title || '').toLowerCase().includes(q) ||
        app.applicationCode.toLowerCase().includes(q)
      );
    });

  const activeModalApp = wsApplications.find((app) => app.id === selectedAppId) || null;

  const openDetailModal = (app) => {
    setSelectedAppId(app.id);
    setInterviewForm({
      date: app.interviewDetails?.date || '',
      time: app.interviewDetails?.time || '',
      panel: app.interviewDetails?.panel || '',
      notes: app.interviewDetails?.notes || '',
    });
    const existingSel = selections.find((s) => s.applicationId === app.id);
    setSelectionNotes(existingSel?.decisionNotes || '');
    setNoteInput('');
  };

  const handleModalSelectionDecision = (decision) => {
    if (!activeModalApp) return;
    saveSelectionDecision(activeModalApp.id, {
      decision,
      decisionNotes: selectionNotes,
    });
    setStageNotice(
      `Recorded selection decision "${decision}" for ${activeModalApp.candidate?.fullName} (${activeModalApp.applicationCode}).`,
    );
    if (decision === SELECTION_DECISIONS.MOVED_TO_OFFER) {
      const appId = activeModalApp.id;
      setSelectedAppId(null);
      navigate(`${ROUTES.ATS_OFFERS}?tab=offers&app=${appId}`);
    }
  };

  const handleMoveStage = (app, targetStage) => {
    if (!app || app.stage === targetStage) return;
    updateApplicationStage(app.id, targetStage);
    setStageNotice(
      `Updated ${app.candidate?.fullName || 'Candidate'} (${app.applicationCode}) to "${targetStage}".`,
    );
  };

  const handleDropOnStage = (event, targetStage) => {
    event.preventDefault();
    setDragOverStage(null);
    const appId = draggedAppId || event.dataTransfer.getData('text/plain');
    setDraggedAppId(null);
    if (!appId) return;
    const app = wsApplications.find((item) => item.id === appId);
    if (app) {
      handleMoveStage(app, targetStage);
    }
  };

  const handleSaveInterview = (event) => {
    event.preventDefault();
    if (!activeModalApp) return;
    updateApplicationInterview(activeModalApp.id, interviewForm);
    setStageNotice(
      `Saved interview schedule for ${activeModalApp.candidate?.fullName} (${interviewForm.date || 'TBD'}).`,
    );
  };

  const handleSaveNote = (event) => {
    event.preventDefault();
    if (!activeModalApp || !noteInput.trim()) return;
    addApplicationNote(activeModalApp.id, noteInput);
    setNoteInput('');
    setStageNotice(`Added HR note to ${activeModalApp.applicationCode}.`);
  };

  const statusTrayApps = statusTrayFilter
    ? filteredApps.filter((app) => app.stage === statusTrayFilter)
    : [];

  return (
    <div>
      <PageHeader
        title="Hiring Pipeline"
        subtitle={`Drag-and-drop recruitment Kanban board and selection approvals for ${activeWorkspace?.name || 'Ashoka Internal'}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
      />

      <div className="tab-bar" role="tablist" aria-label="Hiring Pipeline Views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'board'}
          className={`tab-btn ${activeTab === 'board' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('board')}
        >
          Pipeline Board ({wsApplications.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'approvals'}
          className={`tab-btn ${activeTab === 'approvals' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('approvals')}
        >
          Selection &amp; Approvals ({pendingApprovalsCount} pending)
        </button>
      </div>

      {activeTab === 'approvals' ? (
        <SelectionApprovalsPage embedded />
      ) : (
        <>

      {stageNotice && (
        <div className="workspace-notice" role="status">
          <span>{stageNotice}</span>
          <button
            type="button"
            className="workspace-notice__close"
            onClick={() => setStageNotice('')}
            aria-label="Dismiss pipeline notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Toolbar */}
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

          <Select
            aria-label="Filter by job"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            style={{ height: 36, minWidth: 180 }}
            options={[
              { value: 'ALL', label: 'All Jobs' },
              ...wsJobs.map((j) => ({ value: j.id, label: j.title })),
            ]}
          />

          <Select
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            style={{ height: 36, minWidth: 160 }}
            options={[
              { value: 'ALL', label: 'All Brands' },
              ...brands.map((b) => ({ value: b.id, label: b.name })),
            ]}
          />
        </div>
      </div>

      {/* Additional Status Drop & Filter Bar */}
      <div className="status-drop-bar" aria-label="Additional application statuses">
        {ADDITIONAL_PIPELINE_STATUSES.map((statusName) => {
          const count = filteredApps.filter((a) => a.stage === statusName).length;
          const isOver = dragOverStage === statusName;
          const isActive = statusTrayFilter === statusName;

          return (
            <button
              key={statusName}
              type="button"
              className={`status-drop-zone ${isOver ? 'status-drop-zone--over' : ''} ${
                isActive ? 'status-drop-zone--active' : ''
              }`}
              onClick={() =>
                setStatusTrayFilter((prev) => (prev === statusName ? null : statusName))
              }
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(statusName);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDropOnStage(e, statusName)}
            >
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                {statusName}
              </span>
              <Badge tone={STAGE_BADGE_TONES[statusName] || 'neutral'}>{count}</Badge>
            </button>
          );
        })}
      </div>

      {/* Optional Additional Status List Drawer */}
      {statusTrayFilter && (
        <div style={{ marginBottom: 18 }}>
          <Card
            title={`Applications Marked: ${statusTrayFilter} (${statusTrayApps.length})`}
            headerAction={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStatusTrayFilter(null)}
              >
                Hide List
              </Button>
            }
            noPadding
          >
            <DataTable
              rowKey="id"
              data={statusTrayApps}
              emptyMessage={`No applications currently in ${statusTrayFilter}.`}
              columns={[
                {
                  key: 'candidate',
                  label: 'Candidate',
                  render: (row) => row.candidate?.fullName || 'Candidate',
                },
                {
                  key: 'job',
                  label: 'Applied Job',
                  render: (row) => `${row.job?.title || ''} (${row.applicationCode})`,
                },
                {
                  key: 'updated',
                  label: 'Updated',
                  render: (row) => formatDate(row.updatedAt),
                },
                {
                  key: 'actions',
                  label: 'Action',
                  render: (row) => (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openDetailModal(row)}
                    >
                      Inspect &amp; Move
                    </Button>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      )}

      {/* 9-Stage Kanban Board */}
      <div className="kanban-board" role="region" aria-label="9-stage hiring pipeline board">
        {PIPELINE_STAGES.map((stageName, stageIndex) => {
          const stageApps = filteredApps.filter((app) => app.stage === stageName);
          const nextStage = PIPELINE_STAGES[stageIndex + 1] || null;
          const isOver = dragOverStage === stageName;

          return (
            <section
              key={stageName}
              className={`kanban-col ${isOver ? 'kanban-col--over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stageName);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDropOnStage(e, stageName)}
            >
              <header className="kanban-col__header">
                <span className="kanban-col__title">{stageName}</span>
                <Badge tone={STAGE_BADGE_TONES[stageName] || 'neutral'}>
                  {stageApps.length}
                </Badge>
              </header>

              <div className="kanban-col__body">
                {stageApps.length === 0 ? (
                  <div
                    style={{
                      padding: '18px 10px',
                      textAlign: 'center',
                      fontSize: 12,
                      color: 'var(--text-muted)',
                    }}
                  >
                    Drop application here
                  </div>
                ) : (
                  stageApps.map((app) => (
                    <article
                      key={app.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedAppId(app.id);
                        e.dataTransfer.setData('text/plain', app.id);
                      }}
                      onDragEnd={() => {
                        setDraggedAppId(null);
                        setDragOverStage(null);
                      }}
                      className="kanban-card"
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                        <div>
                          <div className="kanban-card__title">{app.candidate?.fullName}</div>
                          <div className="kanban-card__role">{app.job?.title}</div>
                        </div>
                        <Badge
                          style={{
                            backgroundColor: app.brand?.badgeBg || '#EEF3F0',
                            color: app.brand?.badgeText || '#172B40',
                          }}
                        >
                          {app.brand?.code}
                        </Badge>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Badge
                          tone={
                            app.evaluation.isRoleMismatch
                              ? 'danger'
                              : app.evaluation.matchScore >= 75
                                ? 'mint'
                                : 'warning'
                          }
                        >
                          {app.evaluation.matchScore}% Match
                        </Badge>
                        {app.interviewDetails?.date && (
                          <Badge tone="info">
                            <CalendarClock size={11} />
                            <span>{app.interviewDetails.date}</span>
                          </Badge>
                        )}
                      </div>

                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {app.applicationCode} &middot; {app.sourceWebsiteName}
                      </div>

                      <div className="kanban-card__footer">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDetailModal(app)}
                          leftIcon={<Eye size={13} />}
                        >
                          Details
                        </Button>
                        {nextStage && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleMoveStage(app, nextStage)}
                            rightIcon={<ArrowRight size={13} />}
                          >
                            Next
                          </Button>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
        </>
      )}

      {/* Application Pipeline Details Modal */}
      <Modal
        open={Boolean(activeModalApp)}
        onClose={() => setSelectedAppId(null)}
        title={
          activeModalApp
            ? `${activeModalApp.candidate?.fullName} — ${activeModalApp.job?.title}`
            : ''
        }
        subtitle={
          activeModalApp
            ? `${activeModalApp.applicationCode} • Current Stage: ${activeModalApp.stage}`
            : ''
        }
        size="lg"
        footer={
          activeModalApp && (
            <>
              <Button
                variant="secondary"
                leftIcon={<FileText size={14} />}
                onClick={() => setPreviewRecord(activeModalApp)}
              >
                Preview Resume
              </Button>
              <Link to={`/ats/candidates/${activeModalApp.candidateId}`}>
                <Button variant="secondary" leftIcon={<FolderKanban size={14} />}>
                  Candidate Profile
                </Button>
              </Link>
              <Button variant="primary" onClick={() => setSelectedAppId(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {activeModalApp && (
          <>
            {/* Update Stage Controls */}
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-mint)',
                border: '1px solid #bce0cd',
              }}
            >
              <div className="form-grid-2" style={{ alignItems: 'end' }}>
                <Select
                  label="Update Pipeline Stage / Status"
                  value={activeModalApp.stage}
                  onChange={(e) => handleMoveStage(activeModalApp, e.target.value)}
                  options={ALL_PIPELINE_STATUSES.map((s) => ({ value: s, label: s }))}
                />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {PIPELINE_STAGES.indexOf(activeModalApp.stage) >= 0 &&
                    PIPELINE_STAGES.indexOf(activeModalApp.stage) <
                      PIPELINE_STAGES.length - 1 && (
                      <Button
                        variant="primary"
                        onClick={() => {
                          const idx = PIPELINE_STAGES.indexOf(activeModalApp.stage);
                          handleMoveStage(activeModalApp, PIPELINE_STAGES[idx + 1]);
                        }}
                        rightIcon={<ArrowRight size={14} />}
                      >
                        Advance to{' '}
                        {PIPELINE_STAGES[PIPELINE_STAGES.indexOf(activeModalApp.stage) + 1]}
                      </Button>
                    )}
                </div>
              </div>
            </div>

            {/* Candidate & Job Details */}
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Candidate</div>
                <div className="detail-item__value">
                  {activeModalApp.candidate?.fullName} ({activeModalApp.candidate?.totalExperienceYears}{' '}
                  yrs)
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {activeModalApp.candidate?.email} &middot; {activeModalApp.candidate?.phone}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Job &amp; Source Website</div>
                <div className="detail-item__value">
                  {activeModalApp.job?.title} ({activeModalApp.brand?.name})
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  <Globe size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {activeModalApp.sourceWebsiteName}
                </div>
              </div>
            </div>

            {/* Selection & Approval Decision */}
            {(() => {
              const appSubmissions = assessmentSubmissions.filter(
                (s) => s.applicationId === activeModalApp.id,
              );
              const appInterviews = interviews.filter(
                (i) => i.applicationId === activeModalApp.id,
              );
              const latestFeedback = appInterviews.find((i) => i.feedback)?.feedback || null;
              const existingSel = selections.find(
                (s) => s.applicationId === activeModalApp.id,
              );
              const currentDecision =
                existingSel?.decision ||
                (activeModalApp.stage === 'Rejected'
                  ? SELECTION_DECISIONS.REJECTED
                  : SELECTION_DECISIONS.PENDING);

              return (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--surface-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <strong style={{ fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Award size={15} color="var(--color-green)" />
                      <span>Selection &amp; Approval Decision</span>
                    </strong>
                    <Badge
                      tone={
                        currentDecision === SELECTION_DECISIONS.REJECTED
                          ? 'danger'
                          : currentDecision === SELECTION_DECISIONS.APPROVED
                            ? 'mint'
                            : currentDecision === SELECTION_DECISIONS.MOVED_TO_OFFER
                              ? 'purple'
                              : 'warning'
                      }
                    >
                      {currentDecision}
                    </Badge>
                  </div>

                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-secondary)' }}>
                    <span>
                      Screening: <strong>{activeModalApp.evaluation.matchScore}% Match</strong>
                    </span>
                    <span>
                      Assessments:{' '}
                      <strong>
                        {appSubmissions.length > 0
                          ? appSubmissions.map((s) => s.scoreDisplay).join(', ')
                          : 'Not Submitted'}
                      </strong>
                    </span>
                    <span>
                      Interview:{' '}
                      <strong>
                        {latestFeedback ? latestFeedback.recommendation : 'Awaiting Feedback'}
                      </strong>
                    </span>
                  </div>

                  <Input
                    placeholder="Selection / approval remarks..."
                    value={selectionNotes}
                    onChange={(e) => setSelectionNotes(e.target.value)}
                  />

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      leftIcon={<CheckCircle2 size={14} />}
                      onClick={() => handleModalSelectionDecision(SELECTION_DECISIONS.APPROVED)}
                    >
                      Approve Candidate
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowRight size={14} />}
                      onClick={() =>
                        handleModalSelectionDecision(SELECTION_DECISIONS.MOVED_TO_OFFER)
                      }
                    >
                      Move to Offer
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      leftIcon={<XCircle size={14} />}
                      onClick={() => handleModalSelectionDecision(SELECTION_DECISIONS.REJECTED)}
                    >
                      Reject Candidate
                    </Button>
                  </div>
                </div>
              );
            })()}

            {/* Interview Details Editor */}
            <form
              onSubmit={handleSaveInterview}
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <strong style={{ fontSize: 13.5 }}>Interview Details</strong>
              <div className="form-grid-2">
                <Input
                  label="Interview Date"
                  type="date"
                  value={interviewForm.date}
                  onChange={(e) =>
                    setInterviewForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                />
                <Input
                  label="Time"
                  placeholder="e.g., 11:00 AM"
                  value={interviewForm.time}
                  onChange={(e) =>
                    setInterviewForm((prev) => ({ ...prev, time: e.target.value }))
                  }
                />
              </div>
              <Input
                label="Interview Panel"
                placeholder="e.g., Krishna Rajput & Store Lead"
                value={interviewForm.panel}
                onChange={(e) =>
                  setInterviewForm((prev) => ({ ...prev, panel: e.target.value }))
                }
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="secondary" size="sm">
                  Save Interview Details
                </Button>
              </div>
            </form>

            {/* HR Notes */}
            <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong style={{ fontSize: 13.5 }}>HR Notes</strong>
              {activeModalApp.notes && (
                <div className="note-card">
                  <p className="note-card__text" style={{ whiteSpace: 'pre-line' }}>
                    {activeModalApp.notes}
                  </p>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Input
                    placeholder="Add pipeline note..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="secondary">
                  Add Note
                </Button>
              </div>
            </form>

            {/* Application History Timeline */}
            <div>
              <strong style={{ fontSize: 13.5, display: 'block', marginBottom: 8 }}>
                Application History
              </strong>
              <div className="status-timeline">
                {(activeModalApp.timeline || []).map((step, idx) => (
                  <div
                    key={`${step.label}-${idx}`}
                    className={`status-step ${
                      step.status === 'Current' ? 'status-step--current' : ''
                    }`}
                  >
                    <span className="status-step__dot" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{step.label}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {step.note}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {formatDateTime(step.date)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </Modal>

      <ResumePreviewModal
        candidate={previewRecord?.candidate || null}
        application={previewRecord}
        onClose={() => setPreviewRecord(null)}
      />
    </div>
  );
}
