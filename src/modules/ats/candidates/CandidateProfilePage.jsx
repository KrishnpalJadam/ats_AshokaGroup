import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  FileText,
  FolderKanban,
  Globe,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Plus,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { getWorkspaceById } from '../../../mock';
import { evaluateCandidateScreening, formatDate, formatDateTime } from '../../../utils';
import { ResumePreviewModal } from '../components/ResumePreviewModal';

export function CandidateProfilePage() {
  const { candidateId } = useParams();
  const {
    jobs,
    candidates,
    interviews,
    getEnrichedApplications,
    addCandidateNote,
    addCandidateTag,
    removeCandidateTag,
  } = useAtsData();

  const [newTag, setNewTag] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [resumeOpen, setResumeOpen] = useState(false);

  const candidate = candidates.find((c) => c.id === candidateId);

  if (!candidate) {
    return (
      <Card>
        <EmptyState
          title="Candidate Not Found"
          description="The requested candidate profile could not be located."
          action={
            <Link to={ROUTES.ATS_CANDIDATES}>
              <Button variant="primary">Back to Candidates</Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const candidateApplications = getEnrichedApplications().filter(
    (app) => app.candidateId === candidate.id,
  );
  const candidateInterviews = interviews.filter((item) => item.candidateId === candidate.id);
  const workspace = getWorkspaceById(candidate.workspaceId);
  const wsJobs = jobs.filter((j) => j.workspaceId === candidate.workspaceId);

  const handleAddTag = (event) => {
    event.preventDefault();
    if (!newTag.trim()) return;
    addCandidateTag(candidate.id, newTag);
    setNewTag('');
  };

  const handleAddNote = (event) => {
    event.preventDefault();
    if (!noteInput.trim()) return;
    addCandidateNote(candidate.id, noteInput);
    setNoteInput('');
  };

  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <Link to={ROUTES.ATS_CANDIDATES} className="auth-link">
          <ArrowLeft size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
          Back to Candidate Directory
        </Link>
      </div>

      <PageHeader
        title={candidate.fullName}
        subtitle={`${candidate.currentTitle} • ${candidate.currentCompany} • ${candidate.totalExperienceYears} yrs experience`}
        badge={<Badge tone="mint">{workspace?.name || 'Ashoka Internal'}</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={<FileText size={15} />}
            onClick={() => setResumeOpen(true)}
          >
            Preview Resume
          </Button>
        }
      />

      <div className="profile-grid">
        {/* Left Column: Candidate Details, Tags & HR Notes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card title="Candidate Details">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <Avatar initials={candidate.initials} size="lg" bgColor="#172B40" />
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{candidate.fullName}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Source: {candidate.source} &middot; Added {formatDate(candidate.createdAt)}
                </div>
              </div>
            </div>

            <div className="detail-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div>
                <div className="detail-item__label">Email</div>
                <div className="detail-item__value">
                  <Mail size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {candidate.email}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Phone</div>
                <div className="detail-item__value">
                  <Phone size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {candidate.phone}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Current Location</div>
                <div className="detail-item__value">
                  <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {candidate.currentLocation}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Education &amp; Experience</div>
                <div className="detail-item__value">
                  {candidate.education} &middot; {candidate.totalExperienceYears} Years
                </div>
              </div>
              <div>
                <div className="detail-item__label">Resume File</div>
                <div className="detail-item__value">{candidate.resumeFileName}</div>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div className="detail-item__label" style={{ marginBottom: 6 }}>
                Skills
              </div>
              <div className="tag-list">
                {(candidate.skills || []).map((skill) => (
                  <Badge key={skill} tone="navy">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>

          <Card title="Candidate Tags" icon={<Tag size={16} />}>
            <div className="tag-list" style={{ marginBottom: 12 }}>
              {(candidate.tags || []).length === 0 ? (
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No tags added yet.</span>
              ) : (
                candidate.tags.map((tag) => (
                  <span key={tag} className="tag-chip">
                    <span>{tag}</span>
                    <button
                      type="button"
                      className="tag-chip__remove"
                      onClick={() => removeCandidateTag(candidate.id, tag)}
                      aria-label={`Remove ${tag}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))
              )}
            </div>

            <form onSubmit={handleAddTag} style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <Input
                  placeholder="Add candidate tag (e.g., Immediate Joiner)"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" leftIcon={<Plus size={14} />}>
                Add Tag
              </Button>
            </form>
          </Card>

          <Card title="HR Notes" icon={<MessageSquarePlus size={16} />}>
            <form onSubmit={handleAddNote} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
              <textarea
                className="field__textarea"
                placeholder="Add HR screening feedback, salary expectations, or follow-up note..."
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" variant="primary" size="sm">
                  Save HR Note
                </Button>
              </div>
            </form>

            <div className="notes-feed">
              {(candidate.hrNotes || []).length === 0 ? (
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No HR notes recorded yet.
                </span>
              ) : (
                candidate.hrNotes.map((note) => (
                  <div key={note.id} className="note-card">
                    <div className="note-card__meta">
                      <span className="note-card__author">{note.author}</span>
                      <span>{formatDateTime(note.createdAt)}</span>
                    </div>
                    <p className="note-card__text">{note.text}</p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Separate Application History & Interview History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card
            title={`Application History (${candidateApplications.length})`}
            subtitle="Each application tracks its own job, source website, and independent hiring pipeline."
            icon={<FolderKanban size={17} />}
          >
          {candidateApplications.length === 0 ? (
            <EmptyState
              title="No applications linked"
              description="This candidate has not applied to any job yet."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {candidateApplications.map((app) => {
                const screening = evaluateCandidateScreening(candidate, app.job, wsJobs);

                return (
                  <div
                    key={app.id}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--surface-subtle)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                          {app.job?.title || 'Job Role'}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                          {app.applicationCode} &middot; {app.brand?.name} &middot; Applied{' '}
                          {formatDate(app.appliedAt)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Badge tone="mint">{app.stage}</Badge>
                        <Badge
                          tone={
                            screening.matchScore >= 75
                              ? 'green'
                              : screening.isRoleMismatch
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          AI Match: {screening.matchScore}%
                        </Badge>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        gap: 12,
                        flexWrap: 'wrap',
                        marginTop: 10,
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span>
                        <Globe size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        Source: {app.sourceWebsiteName}
                      </span>
                      <span>Workspace: {getWorkspaceById(app.workspaceId)?.name}</span>
                    </div>

                    {app.notes && (
                      <p style={{ marginTop: 8, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {app.notes}
                      </p>
                    )}

                    <div
                      style={{
                        marginTop: 12,
                        paddingTop: 10,
                        borderTop: '1px solid var(--border-color)',
                        display: 'flex',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Link to={`${ROUTES.ATS_CANDIDATES}?tab=screening&app=${app.id}`}>
                        <Button variant="secondary" size="sm" leftIcon={<UserCheck size={14} />}>
                          AI Screening
                        </Button>
                      </Link>
                      <Link to={`${ROUTES.ATS_HIRING_PIPELINE}?app=${app.id}`}>
                        <Button variant="primary" size="sm" rightIcon={<ArrowRight size={14} />}>
                          Open in Pipeline
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

          <Card
            title={`Interview History (${candidateInterviews.length})`}
            subtitle="All scheduled and completed interview rounds across applications."
            icon={<CalendarClock size={17} />}
          >
            {candidateInterviews.length === 0 ? (
              <EmptyState
                title="No interviews recorded yet"
                description="Scheduled rounds and panel scorecards will appear here."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {candidateInterviews.map((item) => {
                  const job = jobs.find((j) => j.id === item.jobId);
                  return (
                    <div key={item.id} className="note-card">
                      <div className="note-card__meta">
                        <span className="note-card__author">
                          {item.round} — {job?.title || 'Job Role'}
                        </span>
                        <Badge
                          tone={
                            item.feedback
                              ? item.feedback.recommendation === 'Rejected'
                                ? 'danger'
                                : 'mint'
                              : 'warning'
                          }
                        >
                          {item.feedback ? item.feedback.recommendation : item.status}
                        </Badge>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        Panel: {item.interviewer} &middot; {formatDate(item.date)} ({item.time})
                      </div>
                      {item.feedback && (
                        <div style={{ marginTop: 6, fontSize: 12.5, color: 'var(--text-primary)' }}>
                          Ratings: Tech {item.feedback.technicalRating}/5 &middot; Comm{' '}
                          {item.feedback.communicationRating}/5 &middot; Exp{' '}
                          {item.feedback.experienceRating}/5
                          {item.feedback.notes && (
                            <div style={{ color: 'var(--text-secondary)', marginTop: 3 }}>
                              &ldquo;{item.feedback.notes}&rdquo;
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      <ResumePreviewModal
        candidate={resumeOpen ? candidate : null}
        application={candidateApplications[0] || null}
        onClose={() => setResumeOpen(false)}
      />
    </div>
  );
}
