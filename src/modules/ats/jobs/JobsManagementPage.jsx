import {
  Briefcase,
  CheckCircle2,
  Edit3,
  Eye,
  Globe,
  Lock,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
import { getBrandById, getWorkspaceById } from '../../../mock';
import { ASSESSMENT_KINDS, EMPLOYMENT_TYPES, JOB_STATUSES } from '../../../types';
import { formatDate } from '../../../utils';

const JOB_STATUS_TONES = {
  [JOB_STATUSES.DRAFT]: 'warning',
  [JOB_STATUSES.PUBLISHED]: 'mint',
  [JOB_STATUSES.CLOSED]: 'neutral',
};

function createEmptyJobForm(workspaceId) {
  return {
    title: '',
    workspaceId,
    brandId: 'brd-teamax',
    clientName: '',
    department: '',
    jobLocation: '',
    reportingLocation: '',
    employmentType: EMPLOYMENT_TYPES.FULL_TIME,
    salaryRange: '',
    experienceRange: '',
    vacancies: '1',
    description: '',
    responsibilitiesText: '',
    requiredSkillsText: '',
    applicationDeadline: '2026-02-28',
    publishedWebsites: ['brd-teamax'],
    isAllIndia: false,
    relocationAvailable: false,
    customFormId: '',
    customQuizId: '',
    status: JOB_STATUSES.DRAFT,
  };
}

export function JobsManagementPage({ embedded = false, forcedStatusFilter = null } = {}) {
  const { activeWorkspace, activeWorkspaceId, accessibleWorkspaces } = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    brands,
    jobs,
    requisitions,
    assessments,
    createJob,
    updateJob,
    publishJob,
    closeJob,
  } = useAtsData();
  const availableForms = assessments.filter((a) => a.kind === ASSESSMENT_KINDS.FORM);
  const availableQuizzes = assessments.filter((a) => a.kind === ASSESSMENT_KINDS.QUIZ);

  const fromReqId = searchParams.get('fromReq');
  const linkedReq = fromReqId ? requisitions.find((r) => r.id === fromReqId) : null;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [publishBanner, setPublishBanner] = useState('');

  const [editorMode, setEditorMode] = useState(linkedReq ? 'create' : null); // 'create' | 'edit' | null
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);
  const [publishTargetJob, setPublishTargetJob] = useState(null);
  const [publishWebsitesSelection, setPublishWebsitesSelection] = useState([]);
  const [formState, setFormState] = useState(() => {
    if (!linkedReq) return createEmptyJobForm(activeWorkspaceId);
    return {
      ...createEmptyJobForm(linkedReq.workspaceId || activeWorkspaceId),
      title: linkedReq.jobTitle || '',
      brandId: linkedReq.brandId || 'brd-teamax',
      clientName: linkedReq.clientName || '',
      department: linkedReq.department || '',
      jobLocation: linkedReq.jobLocation === 'All India' ? '' : linkedReq.jobLocation || '',
      isAllIndia: linkedReq.jobLocation === 'All India',
      reportingLocation: linkedReq.reportingLocation || '',
      employmentType: linkedReq.employmentType || EMPLOYMENT_TYPES.FULL_TIME,
      salaryRange: linkedReq.salaryRange || '',
      experienceRange: linkedReq.experience || '',
      vacancies: String(linkedReq.vacancies || 1),
      description: linkedReq.jobDescription || '',
      publishedWebsites: [linkedReq.brandId || 'brd-teamax'],
      sourceRequisitionId: linkedReq.id,
    };
  });
  const [formError, setFormError] = useState('');

  const wsJobs = jobs.filter((job) => job.workspaceId === activeWorkspaceId);
  const effectiveStatusFilter =
    forcedStatusFilter && forcedStatusFilter !== 'ALL' ? forcedStatusFilter : statusFilter;

  const filteredJobs = wsJobs
    .filter((job) => effectiveStatusFilter === 'ALL' || job.status === effectiveStatusFilter)
    .filter((job) => brandFilter === 'ALL' || job.brandId === brandFilter)
    .filter((job) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.requisitionCode.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        (job.jobLocation || job.location || '').toLowerCase().includes(q)
      );
    });

  const publishedCount = wsJobs.filter((j) => j.status === JOB_STATUSES.PUBLISHED).length;
  const draftCount = wsJobs.filter((j) => j.status === JOB_STATUSES.DRAFT).length;
  const closedCount = wsJobs.filter((j) => j.status === JOB_STATUSES.CLOSED).length;

  const openCreateModal = () => {
    setEditorMode('create');
    setEditingJob(null);
    setFormState(createEmptyJobForm(activeWorkspaceId));
    setFormError('');
  };

  const openEditModal = (job) => {
    setEditorMode('edit');
    setEditingJob(job);
    setFormState({
      title: job.title,
      workspaceId: job.workspaceId,
      brandId: job.brandId,
      clientName: job.clientName || '',
      department: job.department,
      jobLocation: job.jobLocation || job.location || '',
      reportingLocation: job.reportingLocation || '',
      employmentType: job.employmentType,
      salaryRange: job.salaryRange,
      experienceRange: job.experienceRange,
      vacancies: String(job.vacancies ?? job.openings ?? 1),
      description: job.description || '',
      responsibilitiesText: (job.responsibilities || []).join('\n'),
      requiredSkillsText: (job.requiredSkills || []).join(', '),
      applicationDeadline: job.applicationDeadline || '2026-02-28',
      publishedWebsites: job.publishedWebsites || [job.brandId],
      isAllIndia: Boolean(job.isAllIndia),
      relocationAvailable: Boolean(job.relocationAvailable),
      customFormId: job.customFormId || '',
      customQuizId: job.customQuizId || '',
      status: job.status,
    });
    setFormError('');
  };

  const toggleWebsiteInForm = (brandId) => {
    setFormState((prev) => {
      const exists = prev.publishedWebsites.includes(brandId);
      const next = exists
        ? prev.publishedWebsites.filter((id) => id !== brandId)
        : [...prev.publishedWebsites, brandId];
      return { ...prev, publishedWebsites: next };
    });
  };

  const handleSaveJob = (event, forcePublish = false) => {
    event.preventDefault();
    setFormError('');

    if (!formState.title.trim()) {
      setFormError('Job Title is required.');
      return;
    }
    if (!formState.department.trim()) {
      setFormError('Department is required.');
      return;
    }
    if (!formState.isAllIndia && !formState.jobLocation.trim()) {
      setFormError('Job Location is required (or enable All India).');
      return;
    }
    if (!formState.description.trim()) {
      setFormError('Job Description is required.');
      return;
    }
    if (formState.publishedWebsites.length === 0) {
      setFormError('Select at least one Career Website for publishing.');
      return;
    }

    const responsibilities = formState.responsibilitiesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const requiredSkills = formState.requiredSkillsText
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);

    const payload = {
      title: formState.title,
      workspaceId: formState.workspaceId,
      brandId: formState.brandId,
      clientName: formState.clientName,
      department: formState.department,
      jobLocation: formState.isAllIndia ? 'All India' : formState.jobLocation,
      reportingLocation: formState.reportingLocation || formState.jobLocation,
      employmentType: formState.employmentType,
      salaryRange: formState.salaryRange,
      experienceRange: formState.experienceRange,
      vacancies: Number(formState.vacancies) || 1,
      description: formState.description,
      responsibilities,
      requiredSkills,
      applicationDeadline: formState.applicationDeadline,
      publishedWebsites: formState.publishedWebsites,
      isAllIndia: formState.isAllIndia,
      relocationAvailable: formState.relocationAvailable,
      customFormId: formState.customFormId || null,
      customQuizId: formState.customQuizId || null,
      sourceRequisitionId: formState.sourceRequisitionId || null,
      status: forcePublish ? JOB_STATUSES.PUBLISHED : formState.status,
    };

    if (editorMode === 'create') {
      const created = createJob(payload);
      if (fromReqId) {
        setSearchParams({});
      }
      if (created.status === JOB_STATUSES.PUBLISHED) {
        const names = created.publishedWebsites
          .map((id) => getBrandById(id)?.name)
          .filter(Boolean)
          .join(', ');
        setPublishBanner(`Published "${created.title}" across: ${names}.`);
      }
    } else if (editorMode === 'edit' && editingJob) {
      const updated = updateJob(editingJob.id, payload);
      if (updated?.status === JOB_STATUSES.PUBLISHED) {
        const names = updated.publishedWebsites
          .map((id) => getBrandById(id)?.name)
          .filter(Boolean)
          .join(', ');
        setPublishBanner(`Updated & live "${updated.title}" across: ${names}.`);
      }
    }

    setEditorMode(null);
    setEditingJob(null);
  };

  const openPublishModal = (job) => {
    setPublishTargetJob(job);
    setPublishWebsitesSelection(
      job.publishedWebsites?.length ? job.publishedWebsites : [job.brandId],
    );
  };

  const confirmPublish = () => {
    if (!publishTargetJob || publishWebsitesSelection.length === 0) return;
    publishJob(publishTargetJob.id, publishWebsitesSelection);
    const names = publishWebsitesSelection
      .map((id) => getBrandById(id)?.name)
      .filter(Boolean)
      .join(', ');
    setPublishBanner(`Published "${publishTargetJob.title}" to: ${names}.`);
    setPublishTargetJob(null);
  };

  const columns = [
    {
      key: 'title',
      label: 'Job Role',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.title}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.requisitionCode} &middot; {row.department}
          </div>
        </div>
      ),
    },
    {
      key: 'brandLocation',
      label: 'Brand & Location',
      render: (row) => {
        const brand = getBrandById(row.brandId);
        return (
          <div>
            <Badge
              style={{
                backgroundColor: brand?.badgeBg || '#EEF3F0',
                color: brand?.badgeText || '#172B40',
              }}
            >
              {brand?.name || 'Ashoka Group'}
            </Badge>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              {row.jobLocation || row.location} &middot; {row.vacancies ?? row.openings} vacancies
            </div>
          </div>
        );
      },
    },
    {
      key: 'websites',
      label: 'Published Career Websites',
      render: (row) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 230 }}>
          {(row.publishedWebsites || []).map((siteId) => {
            const siteBrand = getBrandById(siteId);
            return (
              <Badge key={siteId} tone="info">
                <Globe size={11} />
                <span>{siteBrand?.code || siteId}</span>
              </Badge>
            );
          })}
        </div>
      ),
    },
    {
      key: 'deadline',
      label: 'Deadline',
      render: (row) => (
        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          {formatDate(row.applicationDeadline || row.closingDate)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge tone={JOB_STATUS_TONES[row.status] || 'neutral'}>{row.status}</Badge>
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
            title="View job details"
            onClick={() => setViewingJob(row)}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="icon-action-btn"
            title="Edit job"
            onClick={() => openEditModal(row)}
          >
            <Edit3 size={15} />
          </button>
          {row.status !== JOB_STATUSES.PUBLISHED && (
            <button
              type="button"
              className="icon-action-btn"
              title="Publish job to selected career websites"
              onClick={() => openPublishModal(row)}
            >
              <Send size={15} />
            </button>
          )}
          {row.status === JOB_STATUSES.PUBLISHED && (
            <button
              type="button"
              className="icon-action-btn icon-action-btn--danger"
              title="Close job"
              onClick={() => closeJob(row.id)}
            >
              <Lock size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Jobs & Requisitions"
          subtitle={`Create, edit, and publish multi-brand jobs for ${activeWorkspace?.name || 'Ashoka Internal'}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
          actions={
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openCreateModal}>
              Create Job
            </Button>
          }
        />
      )}

      {publishBanner && (
        <div className="workspace-notice" role="status">
          <span>{publishBanner}</span>
        </div>
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Workspace Jobs"
          value={String(wsJobs.length)}
          icon={<Briefcase size={20} />}
          tone="info"
        />
        <StatCard
          label="Published Live"
          value={String(publishedCount)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Drafts"
          value={String(draftCount)}
          icon={<Edit3 size={20} />}
          tone="warning"
        />
        <StatCard
          label="Closed"
          value={String(closedCount)}
          icon={<Lock size={20} />}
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
              placeholder="Search jobs by title, code, department, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {(!forcedStatusFilter || forcedStatusFilter === 'ALL') && (
            <div className="filter-pills">
              {['ALL', ...Object.values(JOB_STATUSES)].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-pill ${statusFilter === status ? 'filter-pill--active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'ALL' ? 'All' : status}
                </button>
              ))}
            </div>
          )}

          <Select
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            style={{ height: 36, minWidth: 160 }}
            options={[
              { value: 'ALL', label: 'All Confirmed Brands' },
              ...brands.map((b) => ({ value: b.id, label: b.name })),
            ]}
          />
        </div>

        {embedded && (
          <div className="toolbar__right">
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openCreateModal}>
              Create Job
            </Button>
          </div>
        )}
      </div>

      <Card title="Jobs & Multi-Brand Publishing" icon={<Briefcase size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredJobs}
          rowKey="id"
          emptyMessage="No jobs found in this workspace matching your filters."
        />
      </Card>

      {/* Create / Edit Job Modal */}
      <Modal
        open={Boolean(editorMode)}
        onClose={() => setEditorMode(null)}
        title={editorMode === 'create' ? 'Create New Job' : `Edit Job — ${editingJob?.title}`}
        subtitle="Central ATS job definition with multi-brand career website publishing."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorMode(null)}>
              Cancel
            </Button>
            <Button type="submit" form="job-editor-form" variant="secondary">
              Save ({formState.status})
            </Button>
            <Button
              type="button"
              variant="primary"
              leftIcon={<Send size={15} />}
              onClick={(e) => handleSaveJob(e, true)}
            >
              Save &amp; Publish
            </Button>
          </>
        }
      >
        <form
          id="job-editor-form"
          onSubmit={(e) => handleSaveJob(e, false)}
          className="auth-form"
        >
          {formError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid-2">
            <Input
              label="Job Title"
              required
              value={formState.title}
              onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Cafe Manager"
            />
            <Select
              label="Workspace"
              required
              value={formState.workspaceId}
              onChange={(e) => setFormState((prev) => ({ ...prev, workspaceId: e.target.value }))}
              options={accessibleWorkspaces.map((ws) => ({
                value: ws.id,
                label: ws.name,
              }))}
            />
          </div>

          <div className="form-grid-2">
            <Select
              label="Brand / Client"
              required
              value={formState.brandId}
              onChange={(e) => setFormState((prev) => ({ ...prev, brandId: e.target.value }))}
              options={brands.map((b) => ({ value: b.id, label: b.name }))}
            />
            <Input
              label="Client / Outlet Label"
              value={formState.clientName}
              onChange={(e) => setFormState((prev) => ({ ...prev, clientName: e.target.value }))}
              placeholder="e.g., TeaMax Hyderabad Flagship"
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Department"
              required
              value={formState.department}
              onChange={(e) => setFormState((prev) => ({ ...prev, department: e.target.value }))}
              placeholder="e.g., Store Operations"
            />
            <Select
              label="Employment Type"
              required
              value={formState.employmentType}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, employmentType: e.target.value }))
              }
              options={Object.values(EMPLOYMENT_TYPES).map((t) => ({ value: t, label: t }))}
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Job Location"
              required={!formState.isAllIndia}
              disabled={formState.isAllIndia}
              value={formState.isAllIndia ? 'All India' : formState.jobLocation}
              onChange={(e) => setFormState((prev) => ({ ...prev, jobLocation: e.target.value }))}
              placeholder="e.g., Hyderabad"
            />
            <Input
              label="Reporting Location"
              value={formState.reportingLocation}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, reportingLocation: e.target.value }))
              }
              placeholder="e.g., Hyderabad Regional Hub"
            />
          </div>

          <div className="ats-toggle-row">
            <label className="ats-toggle-label">
              <input
                type="checkbox"
                checked={formState.isAllIndia}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, isAllIndia: e.target.checked }))
                }
              />
              <span>All India Role</span>
            </label>
            <label className="ats-toggle-label">
              <input
                type="checkbox"
                checked={formState.relocationAvailable}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, relocationAvailable: e.target.checked }))
                }
              />
              <span>Relocation Available</span>
            </label>
          </div>

          <div className="form-grid-2">
            <Input
              label="Salary Range"
              required
              value={formState.salaryRange}
              onChange={(e) => setFormState((prev) => ({ ...prev, salaryRange: e.target.value }))}
              placeholder="e.g., ₹4.8L - ₹6.5L"
            />
            <Input
              label="Experience"
              required
              value={formState.experienceRange}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, experienceRange: e.target.value }))
              }
              placeholder="e.g., 3-5 yrs"
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Vacancies"
              type="number"
              min="1"
              required
              value={formState.vacancies}
              onChange={(e) => setFormState((prev) => ({ ...prev, vacancies: e.target.value }))}
            />
            <Input
              label="Application Deadline"
              type="date"
              required
              value={formState.applicationDeadline}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, applicationDeadline: e.target.value }))
              }
            />
          </div>

          <div className="form-grid-2">
            <Select
              label="Screening Form"
              value={formState.customFormId}
              onChange={(e) => setFormState((prev) => ({ ...prev, customFormId: e.target.value }))}
              options={[
                { value: '', label: 'None — Standard Fields Only' },
                ...availableForms.map((f) => ({ value: f.id, label: f.title })),
              ]}
            />
            <Select
              label="MCQ Assessment Quiz"
              value={formState.customQuizId}
              onChange={(e) => setFormState((prev) => ({ ...prev, customQuizId: e.target.value }))}
              options={[
                { value: '', label: 'None' },
                ...availableQuizzes.map((q) => ({ value: q.id, label: q.title })),
              ]}
            />
          </div>

          <Select
            label="Publishing Status"
            value={formState.status}
            onChange={(e) => setFormState((prev) => ({ ...prev, status: e.target.value }))}
            options={Object.values(JOB_STATUSES).map((s) => ({ value: s, label: s }))}
          />

          <div className="field">
            <span className="field__label">
              Selected Career Websites (Multi-Brand Publishing){' '}
              <span className="field__required">*</span>
            </span>
            <div className="website-checkbox-grid">
              {brands.map((brand) => {
                const checked = formState.publishedWebsites.includes(brand.id);
                return (
                  <label
                    key={brand.id}
                    className={`website-checkbox-card ${
                      checked ? 'website-checkbox-card--active' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleWebsiteInForm(brand.id)}
                    />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{brand.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {brand.websiteDomain}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="field">
            <label htmlFor="job-desc" className="field__label">
              <span>Job Description</span>
              <span className="field__required">*</span>
            </label>
            <textarea
              id="job-desc"
              className="field__textarea"
              value={formState.description}
              onChange={(e) => setFormState((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Role overview shown on public brand career portals..."
            />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="job-resp" className="field__label">
                Responsibilities (one per line)
              </label>
              <textarea
                id="job-resp"
                className="field__textarea"
                value={formState.responsibilitiesText}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, responsibilitiesText: e.target.value }))
                }
                placeholder="Supervise shift operations&#10;Manage inventory and sales targets"
              />
            </div>

            <div className="field">
              <label htmlFor="job-skills" className="field__label">
                Required Skills (comma-separated)
              </label>
              <textarea
                id="job-skills"
                className="field__textarea"
                value={formState.requiredSkillsText}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, requiredSkillsText: e.target.value }))
                }
                placeholder="Store Operations, POS Billing, Team Leadership"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* View Job Modal */}
      <Modal
        open={Boolean(viewingJob)}
        onClose={() => setViewingJob(null)}
        title={viewingJob ? `${viewingJob.title} (${viewingJob.requisitionCode})` : ''}
        subtitle={
          viewingJob
            ? `${getWorkspaceById(viewingJob.workspaceId)?.name || ''} • ${viewingJob.department}`
            : ''
        }
        size="lg"
        footer={
          viewingJob && (
            <>
              {viewingJob.status !== JOB_STATUSES.PUBLISHED ? (
                <Button
                  variant="primary"
                  leftIcon={<Send size={14} />}
                  onClick={() => {
                    const target = viewingJob;
                    setViewingJob(null);
                    openPublishModal(target);
                  }}
                >
                  Publish Job
                </Button>
              ) : (
                <Button
                  variant="danger"
                  leftIcon={<Lock size={14} />}
                  onClick={() => {
                    closeJob(viewingJob.id);
                    setViewingJob(null);
                  }}
                >
                  Close Job
                </Button>
              )}
            </>
          )
        }
      >
        {viewingJob && (
          <>
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Primary Brand / Client</div>
                <div className="detail-item__value">
                  {getBrandById(viewingJob.brandId)?.name} &middot; {viewingJob.clientName}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Publishing Status</div>
                <div className="detail-item__value">{viewingJob.status}</div>
              </div>
              <div>
                <div className="detail-item__label">Job / Reporting Location</div>
                <div className="detail-item__value">
                  {viewingJob.jobLocation} &rarr; {viewingJob.reportingLocation}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Salary &amp; Experience</div>
                <div className="detail-item__value">
                  {viewingJob.salaryRange} &middot; {viewingJob.experienceRange}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Vacancies &amp; Deadline</div>
                <div className="detail-item__value">
                  {viewingJob.vacancies} openings &middot; Due{' '}
                  {formatDate(viewingJob.applicationDeadline)}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Location Flags</div>
                <div className="detail-item__value">
                  {viewingJob.isAllIndia ? 'All India' : 'City Specific'} &middot;{' '}
                  {viewingJob.relocationAvailable ? 'Relocation Available' : 'No Relocation'}
                </div>
              </div>
            </div>

            <div>
              <div className="detail-item__label" style={{ marginBottom: 6 }}>
                Selected Career Websites
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(viewingJob.publishedWebsites || []).map((siteId) => {
                  const brand = getBrandById(siteId);
                  return (
                    <Badge key={siteId} tone="mint">
                      <Globe size={11} />
                      <span>
                        {brand?.name} ({brand?.websiteDomain})
                      </span>
                    </Badge>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="detail-item__label">Description</div>
              <p style={{ marginTop: 4, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {viewingJob.description}
              </p>
            </div>

            {(viewingJob.requiredSkills || []).length > 0 && (
              <div>
                <div className="detail-item__label" style={{ marginBottom: 6 }}>
                  Required Skills
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {viewingJob.requiredSkills.map((skill) => (
                    <Badge key={skill} tone="navy">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </Modal>

      {/* Publish Multi-Brand Websites Modal */}
      <Modal
        open={Boolean(publishTargetJob)}
        onClose={() => setPublishTargetJob(null)}
        title={`Publish Job — ${publishTargetJob?.title}`}
        subtitle="Select one or more Ashoka Group brand career portals."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPublishTargetJob(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={publishWebsitesSelection.length === 0}
              leftIcon={<Send size={14} />}
              onClick={confirmPublish}
            >
              Publish Now
            </Button>
          </>
        }
      >
        <div className="website-checkbox-grid" style={{ gridTemplateColumns: '1fr' }}>
          {brands.map((brand) => {
            const checked = publishWebsitesSelection.includes(brand.id);
            return (
              <label
                key={brand.id}
                className={`website-checkbox-card ${
                  checked ? 'website-checkbox-card--active' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setPublishWebsitesSelection((prev) =>
                      prev.includes(brand.id)
                        ? prev.filter((id) => id !== brand.id)
                        : [...prev, brand.id],
                    )
                  }
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{brand.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {brand.websiteDomain}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
