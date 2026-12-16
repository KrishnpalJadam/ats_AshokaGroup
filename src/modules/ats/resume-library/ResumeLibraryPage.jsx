import { Eye, FileText, Search, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Card,
  DataTable,
  PageHeader,
  Select,
  StatCard,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { evaluateCandidateScreening, formatDate } from '../../../utils';
import { ResumePreviewModal } from '../components/ResumePreviewModal';

export function ResumeLibraryPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const { jobs, getEnrichedApplications } = useAtsData();

  const [search, setSearch] = useState('');
  const [jobFilter, setJobFilter] = useState('ALL');
  const [screeningFilter, setScreeningFilter] = useState('ALL');
  const [previewRecord, setPreviewRecord] = useState(null);

  const wsJobs = jobs.filter((j) => j.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId);

  const rows = wsApplications.map((app) => {
    const evaluation = evaluateCandidateScreening(app.candidate, app.job, wsJobs);
    return {
      ...app,
      evaluation,
    };
  });

  const filteredRows = rows
    .filter((row) => jobFilter === 'ALL' || row.jobId === jobFilter)
    .filter((row) => {
      if (screeningFilter === 'ALL') return true;
      if (screeningFilter === 'MISMATCH') return row.evaluation.isRoleMismatch;
      if (screeningFilter === 'STRONG') return row.evaluation.matchScore >= 75;
      if (screeningFilter === 'SHORTLISTED') return row.stage === 'Shortlisted';
      if (screeningFilter === 'REJECTED') return row.stage === 'Rejected';
      return true;
    })
    .filter((row) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (row.candidate?.fullName || '').toLowerCase().includes(q) ||
        (row.candidate?.resumeFileName || '').toLowerCase().includes(q) ||
        (row.job?.title || '').toLowerCase().includes(q) ||
        (row.candidate?.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    });

  const strongMatches = rows.filter((r) => r.evaluation.matchScore >= 75).length;
  const mismatchCount = rows.filter((r) => r.evaluation.isRoleMismatch).length;

  const columns = [
    {
      key: 'candidateName',
      label: 'Candidate Name',
      render: (row) => (
        <div>
          <Link
            to={`/ats/candidates/${row.candidateId}`}
            style={{ fontWeight: 700, color: 'var(--color-navy)' }}
          >
            {row.candidate?.fullName || 'Candidate'}
          </Link>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.candidate?.email}
          </div>
        </div>
      ),
    },
    {
      key: 'resumeFile',
      label: 'Resume File',
      render: (row) => (
        <button
          type="button"
          className="auth-link"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
          onClick={() => setPreviewRecord(row)}
        >
          <FileText size={14} />
          <span>{row.candidate?.resumeFileName || 'Resume.pdf'}</span>
        </button>
      ),
    },
    {
      key: 'appliedJob',
      label: 'Applied Job',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.job?.title || 'Open Role'}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.brand?.name} &middot; {row.applicationCode}
          </div>
        </div>
      ),
    },
    {
      key: 'experience',
      label: 'Experience',
      render: (row) => `${row.candidate?.totalExperienceYears ?? 0} yrs`,
    },
    {
      key: 'skills',
      label: 'Skills',
      render: (row) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 210 }}>
          {(row.candidate?.skills || []).slice(0, 3).map((skill) => (
            <Badge key={skill} tone="navy">
              {skill}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'uploadDate',
      label: 'Upload Date',
      render: (row) => formatDate(row.candidate?.resumeUpdatedAt || row.appliedAt),
    },
    {
      key: 'screeningStatus',
      label: 'Screening Status',
      render: (row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
          <Badge
            tone={
              row.evaluation.isRoleMismatch
                ? 'danger'
                : row.evaluation.matchScore >= 75
                  ? 'mint'
                  : 'warning'
            }
          >
            {row.evaluation.matchScore}% &middot;{' '}
            {row.evaluation.isRoleMismatch ? 'Role Mismatch' : 'Match'}
          </Badge>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Stage: {row.stage}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="icon-action-btn"
            title="Preview resume"
            onClick={() => setPreviewRecord(row)}
          >
            <Eye size={15} />
          </button>
          <Link to={`${ROUTES.ATS_CANDIDATES}?tab=screening&app=${row.id}`}>
            <button type="button" className="icon-action-btn" title="Open AI screening review">
              <UserCheck size={15} />
            </button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Resume Library"
          subtitle={`Central CV repository and screening snapshot for ${activeWorkspace?.name || 'Ashoka Internal'}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        />
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Total Resumes"
          value={String(rows.length)}
          icon={<FileText size={20} />}
          tone="info"
        />
        <StatCard
          label="Strong Matches (75%+)"
          value={String(strongMatches)}
          icon={<UserCheck size={20} />}
          tone="mint"
        />
        <StatCard
          label="Role Mismatches"
          value={String(mismatchCount)}
          icon={<FileText size={20} />}
          tone="warning"
        />
        <StatCard
          label="Open Jobs"
          value={String(wsJobs.length)}
          icon={<FileText size={20} />}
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
              placeholder="Search candidate, resume filename, skills, job..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select
            aria-label="Filter by job"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            style={{ height: 36, minWidth: 170 }}
            options={[
              { value: 'ALL', label: 'All Applied Jobs' },
              ...wsJobs.map((j) => ({ value: j.id, label: j.title })),
            ]}
          />

          <Select
            aria-label="Filter by screening status"
            value={screeningFilter}
            onChange={(e) => setScreeningFilter(e.target.value)}
            style={{ height: 36, minWidth: 180 }}
            options={[
              { value: 'ALL', label: 'All Screening Statuses' },
              { value: 'STRONG', label: 'Strong Match (75%+)' },
              { value: 'MISMATCH', label: 'Role Mismatch Warning' },
              { value: 'SHORTLISTED', label: 'Shortlisted' },
              { value: 'REJECTED', label: 'Rejected' },
            ]}
          />
        </div>
      </div>

      <Card title="Uploaded Resumes" icon={<FileText size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredRows}
          rowKey="id"
          emptyMessage="No resumes match your search criteria in this workspace."
        />
      </Card>

      <ResumePreviewModal
        candidate={previewRecord?.candidate || null}
        application={previewRecord}
        onClose={() => setPreviewRecord(null)}
      />
    </div>
  );
}
