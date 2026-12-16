import {
  AlertTriangle,
  Eye,
  FileText,
  FolderKanban,
  GitMerge,
  Layers,
  Search,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  DataTable,
  Modal,
  PageHeader,
  Select,
  StatCard,
} from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { findPotentialDuplicateCandidates, formatDate } from '../../../utils';
import { ResumePreviewModal } from '../components/ResumePreviewModal';

export function CandidatesPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const {
    jobs,
    candidates,
    getEnrichedApplications,
    mergeDuplicateCandidates,
  } = useAtsData();

  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [tagFilter, setTagFilter] = useState('ALL');
  const [multiOnly, setMultiOnly] = useState(false);

  const [previewCandidate, setPreviewCandidate] = useState(null);
  const [duplicatesModalOpen, setDuplicatesModalOpen] = useState(false);
  const [dismissedDupIds, setDismissedDupIds] = useState([]);

  const wsCandidates = candidates.filter((c) => c.workspaceId === activeWorkspaceId);
  const wsJobs = jobs.filter((j) => j.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId);

  const appsByCandidate = wsApplications.reduce((acc, app) => {
    const list = acc[app.candidateId] || [];
    list.push(app);
    acc[app.candidateId] = list;
    return acc;
  }, {});

  const allTags = Array.from(
    new Set(wsCandidates.flatMap((c) => c.tags || []).filter(Boolean)),
  );

  const duplicatePairs = findPotentialDuplicateCandidates(wsCandidates).filter(
    (dup) => !dismissedDupIds.includes(dup.id),
  );

  const multiAppCandidatesCount = wsCandidates.filter(
    (c) => (appsByCandidate[c.id] || []).length > 1,
  ).length;

  const filteredCandidates = wsCandidates
    .filter((c) => {
      if (!multiOnly) return true;
      return (appsByCandidate[c.id] || []).length > 1;
    })
    .filter((c) => {
      if (tagFilter === 'ALL') return true;
      return (c.tags || []).includes(tagFilter);
    })
    .filter((c) => {
      if (jobFilter === 'ALL') return true;
      const candApps = appsByCandidate[c.id] || [];
      return candApps.some((app) => app.jobId === jobFilter);
    })
    .filter((c) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.currentLocation.toLowerCase().includes(q) ||
        (c.skills || []).some((s) => s.toLowerCase().includes(q)) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });

  const columns = [
    {
      key: 'candidate',
      label: 'Candidate',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar initials={row.initials} size="md" bgColor="#172B40" />
          <div>
            <Link
              to={`/ats/candidates/${row.id}`}
              style={{ fontWeight: 700, color: 'var(--color-navy)' }}
            >
              {row.fullName}
            </Link>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {row.email} &middot; {row.phone}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {row.currentLocation}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'profile',
      label: 'Experience & Education',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.totalExperienceYears} yrs</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.education}</div>
        </div>
      ),
    },
    {
      key: 'skillsTags',
      label: 'Skills & Tags',
      render: (row) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 220 }}>
          {(row.skills || []).slice(0, 2).map((skill) => (
            <Badge key={skill} tone="navy">
              {skill}
            </Badge>
          ))}
          {(row.tags || []).slice(0, 2).map((tag) => (
            <Badge key={tag} tone="mint">
              {tag}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'applications',
      label: 'Applications (Separate)',
      render: (row) => {
        const candApps = appsByCandidate[row.id] || [];
        if (candApps.length === 0) {
          return <Badge tone="neutral">0 applications</Badge>;
        }
        const latest = candApps[0];
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Badge tone={candApps.length > 1 ? 'purple' : 'info'}>
                {candApps.length} application{candApps.length > 1 ? 's' : ''}
              </Badge>
              <Badge tone="mint">{latest.stage}</Badge>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              {latest.job?.title || 'Role'} &middot; {latest.sourceWebsiteName || row.source}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Applied {formatDate(latest.appliedAt)}
            </div>
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <Link to={`/ats/candidates/${row.id}`}>
            <button type="button" className="icon-action-btn" title="View candidate profile">
              <Eye size={15} />
            </button>
          </Link>
          <button
            type="button"
            className="icon-action-btn"
            title="Preview resume"
            onClick={() => setPreviewCandidate(row)}
          >
            <FileText size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Candidates"
          subtitle={`Central candidate directory for ${activeWorkspace?.name || 'Ashoka Internal'} (Candidate & Application kept separate).`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        />
      )}

      {duplicatePairs.length > 0 && (
        <div className="duplicate-banner" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>
              <strong>Duplicate Detection:</strong> Found {duplicatePairs.length} potential
              duplicate candidate record{duplicatePairs.length > 1 ? 's' : ''} in{' '}
              {activeWorkspace?.name}.
            </span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<GitMerge size={14} />}
            onClick={() => setDuplicatesModalOpen(true)}
          >
            Review Duplicates ({duplicatePairs.length})
          </Button>
        </div>
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Workspace Candidates"
          value={String(wsCandidates.length)}
          icon={<Users size={20} />}
          tone="info"
        />
        <StatCard
          label="Total Applications"
          value={String(wsApplications.length)}
          icon={<FolderKanban size={20} />}
          tone="mint"
        />
        <StatCard
          label="Multi-Job Candidates"
          value={String(multiAppCandidatesCount)}
          icon={<Layers size={20} />}
          tone="purple"
        />
        <StatCard
          label="Potential Duplicates"
          value={String(duplicatePairs.length)}
          icon={<AlertTriangle size={20} />}
          tone="warning"
        />
      </div>

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search name, email, phone, skills, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select
            aria-label="Filter by applied job"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            style={{ height: 36, minWidth: 180 }}
            options={[
              { value: 'ALL', label: 'All Applied Jobs' },
              ...wsJobs.map((j) => ({ value: j.id, label: j.title })),
            ]}
          />

          <Select
            aria-label="Filter by tag"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            style={{ height: 36, minWidth: 150 }}
            options={[
              { value: 'ALL', label: 'All Tags' },
              ...allTags.map((t) => ({ value: t, label: t })),
            ]}
          />

          <label className="ats-toggle-label">
            <input
              type="checkbox"
              checked={multiOnly}
              onChange={(e) => setMultiOnly(e.target.checked)}
            />
            <span>Multiple Applications Only</span>
          </label>
        </div>
      </div>

      <Card title="Candidate Database" icon={<Users size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredCandidates}
          rowKey="id"
          emptyMessage="No candidates match your filters in this workspace."
        />
      </Card>

      <ResumePreviewModal
        candidate={previewCandidate}
        application={previewCandidate ? (appsByCandidate[previewCandidate.id] || [])[0] : null}
        onClose={() => setPreviewCandidate(null)}
      />

      {/* Duplicate Detection Review Modal */}
      <Modal
        open={duplicatesModalOpen}
        onClose={() => setDuplicatesModalOpen(false)}
        title="Duplicate Candidate Detection"
        subtitle="Merge duplicate profiles while preserving all separate job applications."
        size="lg"
        footer={
          <Button variant="primary" onClick={() => setDuplicatesModalOpen(false)}>
            Done
          </Button>
        }
      >
        {duplicatePairs.length === 0 ? (
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
            No unresolved duplicate candidate records in this workspace.
          </p>
        ) : (
          duplicatePairs.map((pair) => (
            <Card
              key={pair.id}
              title={`Potential Match: ${pair.primary.fullName} & ${pair.duplicate.fullName}`}
              headerAction={
                <div style={{ display: 'flex', gap: 6 }}>
                  {pair.reasons.map((r) => (
                    <Badge key={r} tone="warning">
                      {r}
                    </Badge>
                  ))}
                </div>
              }
            >
              <div className="detail-grid" style={{ marginBottom: 14 }}>
                <div>
                  <div className="detail-item__label">Primary Record</div>
                  <div className="detail-item__value">{pair.primary.fullName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {pair.primary.email} &middot; {pair.primary.phone}
                  </div>
                </div>
                <div>
                  <div className="detail-item__label">Duplicate Record</div>
                  <div className="detail-item__value">{pair.duplicate.fullName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {pair.duplicate.email} &middot; {pair.duplicate.phone}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setDismissedDupIds((prev) => [...prev, pair.id])}
                >
                  Keep Separate
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<GitMerge size={14} />}
                  onClick={() => mergeDuplicateCandidates(pair.primary.id, pair.duplicate.id)}
                >
                  Merge Into Primary
                </Button>
              </div>
            </Card>
          ))
        )}
      </Modal>
    </div>
  );
}
