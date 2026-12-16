import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Edit3,
  Eye,
  Plus,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../config/routes';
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
import { getBrandById } from '../../../mock';
import {
  EMPLOYMENT_TYPES,
  REQUISITION_PRIORITIES,
  REQUISITION_STATUSES,
} from '../../../types';
import { formatDate } from '../../../utils';

const STATUS_TONES = {
  [REQUISITION_STATUSES.DRAFT]: 'neutral',
  [REQUISITION_STATUSES.PENDING_APPROVAL]: 'warning',
  [REQUISITION_STATUSES.APPROVED]: 'info',
  [REQUISITION_STATUSES.REJECTED]: 'danger',
  [REQUISITION_STATUSES.PUBLISHED]: 'mint',
};

const PRIORITY_TONES = {
  [REQUISITION_PRIORITIES.LOW]: 'neutral',
  [REQUISITION_PRIORITIES.MEDIUM]: 'info',
  [REQUISITION_PRIORITIES.HIGH]: 'warning',
  [REQUISITION_PRIORITIES.URGENT]: 'danger',
};

const INITIAL_FORM = {
  jobTitle: '',
  brandId: 'brd-teamax',
  clientName: '',
  department: '',
  vacancies: '1',
  jobLocation: '',
  reportingLocation: '',
  employmentType: EMPLOYMENT_TYPES.FULL_TIME,
  salaryRange: '',
  experience: '',
  jobDescription: '',
  hiringReason: '',
  priority: REQUISITION_PRIORITIES.MEDIUM,
  status: REQUISITION_STATUSES.DRAFT,
};

export function ManpowerRequisitionsPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const navigate = useNavigate();
  const { brands, requisitions, addRequisition, updateRequisition, updateRequisitionStatus } =
    useAtsData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const [editorMode, setEditorMode] = useState(null); // 'add' | 'edit' | null
  const [editingReq, setEditingReq] = useState(null);
  const [viewingReq, setViewingReq] = useState(null);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');

  const wsRequisitions = requisitions.filter((req) => req.workspaceId === activeWorkspaceId);

  const filteredRequisitions = wsRequisitions
    .filter((req) => statusFilter === 'ALL' || req.status === statusFilter)
    .filter((req) => brandFilter === 'ALL' || req.brandId === brandFilter)
    .filter((req) => priorityFilter === 'ALL' || req.priority === priorityFilter)
    .filter((req) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        req.jobTitle.toLowerCase().includes(q) ||
        req.requisitionCode.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q) ||
        req.jobLocation.toLowerCase().includes(q) ||
        (req.clientName || '').toLowerCase().includes(q)
      );
    });

  const pendingCount = wsRequisitions.filter(
    (r) => r.status === REQUISITION_STATUSES.PENDING_APPROVAL,
  ).length;
  const approvedCount = wsRequisitions.filter(
    (r) => r.status === REQUISITION_STATUSES.APPROVED,
  ).length;
  const publishedCount = wsRequisitions.filter(
    (r) => r.status === REQUISITION_STATUSES.PUBLISHED,
  ).length;

  const openAddModal = () => {
    setEditorMode('add');
    setEditingReq(null);
    setFormState(INITIAL_FORM);
    setFormError('');
  };

  const openEditModal = (req) => {
    setEditorMode('edit');
    setEditingReq(req);
    setFormState({
      jobTitle: req.jobTitle,
      brandId: req.brandId,
      clientName: req.clientName || '',
      department: req.department,
      vacancies: String(req.vacancies),
      jobLocation: req.jobLocation,
      reportingLocation: req.reportingLocation,
      employmentType: req.employmentType,
      salaryRange: req.salaryRange,
      experience: req.experience,
      jobDescription: req.jobDescription,
      hiringReason: req.hiringReason,
      priority: req.priority,
      status: req.status,
    });
    setFormError('');
  };

  const handleSave = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.jobTitle.trim()) {
      setFormError('Job Title is required.');
      return;
    }
    if (!formState.department.trim() || !formState.jobLocation.trim()) {
      setFormError('Department and Job Location are required.');
      return;
    }
    if (!formState.jobDescription.trim() || !formState.hiringReason.trim()) {
      setFormError('Job Description and Hiring Reason are required.');
      return;
    }

    if (editorMode === 'add') {
      addRequisition({
        ...formState,
        workspaceId: activeWorkspaceId,
      });
    } else if (editorMode === 'edit' && editingReq) {
      updateRequisition(editingReq.id, formState);
    }

    setEditorMode(null);
    setEditingReq(null);
  };

  const columns = [
    {
      key: 'jobTitle',
      label: 'Requisition',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.jobTitle}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.requisitionCode} &middot; {row.department}
          </div>
        </div>
      ),
    },
    {
      key: 'brand',
      label: 'Brand / Client',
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
            {row.clientName && (
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                {row.clientName}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'location',
      label: 'Location & Type',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{row.jobLocation}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {row.employmentType} &middot; {row.vacancies} vacancies
          </div>
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => (
        <Badge tone={PRIORITY_TONES[row.priority] || 'neutral'}>{row.priority}</Badge>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge tone={STATUS_TONES[row.status] || 'neutral'}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="icon-action-btn"
            title="View requisition"
            onClick={() => setViewingReq(row)}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="icon-action-btn"
            title="Edit requisition"
            onClick={() => openEditModal(row)}
          >
            <Edit3 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Manpower Requisitions"
          subtitle={`Create, track, and approve headcount requests for ${activeWorkspace?.name || 'Ashoka Internal'}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
          actions={
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
              New Requisition
            </Button>
          }
        />
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Total Requisitions"
          value={String(wsRequisitions.length)}
          icon={<ClipboardList size={20} />}
          tone="info"
        />
        <StatCard
          label="Pending Approval"
          value={String(pendingCount)}
          icon={<Clock size={20} />}
          tone="warning"
        />
        <StatCard
          label="Approved"
          value={String(approvedCount)}
          icon={<ClipboardCheck size={20} />}
          tone="purple"
        />
        <StatCard
          label="Published"
          value={String(publishedCount)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
      </div>

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search requisitions by title, code, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', ...Object.values(REQUISITION_STATUSES)].map((status) => (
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

          <Select
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            style={{ height: 36, minWidth: 150 }}
            options={[
              { value: 'ALL', label: 'All Brands' },
              ...brands.map((b) => ({ value: b.id, label: b.name })),
            ]}
          />

          <Select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ height: 36, minWidth: 140 }}
            options={[
              { value: 'ALL', label: 'All Priorities' },
              ...Object.values(REQUISITION_PRIORITIES).map((p) => ({ value: p, label: p })),
            ]}
          />
        </div>

        {embedded && (
          <div className="toolbar__right">
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
              New Requisition
            </Button>
          </div>
        )}
      </div>

      <Card title="Requisitions Queue" icon={<ClipboardList size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredRequisitions}
          rowKey="id"
          emptyMessage="No manpower requisitions match the selected filters in this workspace."
        />
      </Card>

      {/* Add / Edit Requisition Modal */}
      <Modal
        open={Boolean(editorMode)}
        onClose={() => setEditorMode(null)}
        title={
          editorMode === 'add'
            ? 'Create Manpower Requisition'
            : `Edit Requisition — ${editingReq?.requisitionCode}`
        }
        subtitle={`Workspace: ${activeWorkspace?.name}`}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorMode(null)}>
              Cancel
            </Button>
            <Button type="submit" form="requisition-form" variant="primary">
              Save Requisition
            </Button>
          </>
        }
      >
        <form id="requisition-form" onSubmit={handleSave} className="auth-form">
          {formError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid-2">
            <Input
              label="Job Title"
              required
              value={formState.jobTitle}
              onChange={(e) => setFormState((prev) => ({ ...prev, jobTitle: e.target.value }))}
              placeholder="e.g., Cafe Manager"
            />
            <Select
              label="Brand / Client"
              required
              value={formState.brandId}
              onChange={(e) => setFormState((prev) => ({ ...prev, brandId: e.target.value }))}
              options={brands.map((b) => ({ value: b.id, label: b.name }))}
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Client / Outlet Unit"
              value={formState.clientName}
              onChange={(e) => setFormState((prev) => ({ ...prev, clientName: e.target.value }))}
              placeholder="e.g., TeaMax Hyderabad Flagship"
            />
            <Input
              label="Department"
              required
              value={formState.department}
              onChange={(e) => setFormState((prev) => ({ ...prev, department: e.target.value }))}
              placeholder="e.g., Store Operations"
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
            <Select
              label="Employment Type"
              required
              value={formState.employmentType}
              onChange={(e) => setFormState((prev) => ({ ...prev, employmentType: e.target.value }))}
              options={Object.values(EMPLOYMENT_TYPES).map((t) => ({ value: t, label: t }))}
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Job Location"
              required
              value={formState.jobLocation}
              onChange={(e) => setFormState((prev) => ({ ...prev, jobLocation: e.target.value }))}
              placeholder="e.g., Hyderabad or All India"
            />
            <Input
              label="Reporting Location"
              required
              value={formState.reportingLocation}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, reportingLocation: e.target.value }))
              }
              placeholder="e.g., Hyderabad Regional Hub"
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Salary Range"
              required
              value={formState.salaryRange}
              onChange={(e) => setFormState((prev) => ({ ...prev, salaryRange: e.target.value }))}
              placeholder="e.g., ₹4.5L - ₹6.0L"
            />
            <Input
              label="Experience"
              required
              value={formState.experience}
              onChange={(e) => setFormState((prev) => ({ ...prev, experience: e.target.value }))}
              placeholder="e.g., 3-5 yrs"
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Hiring Reason"
              required
              value={formState.hiringReason}
              onChange={(e) => setFormState((prev) => ({ ...prev, hiringReason: e.target.value }))}
              placeholder="e.g., New Store Launch, Replacement"
            />
            <div className="form-grid-2">
              <Select
                label="Priority"
                required
                value={formState.priority}
                onChange={(e) => setFormState((prev) => ({ ...prev, priority: e.target.value }))}
                options={Object.values(REQUISITION_PRIORITIES).map((p) => ({
                  value: p,
                  label: p,
                }))}
              />
              <Select
                label="Status"
                required
                value={formState.status}
                onChange={(e) => setFormState((prev) => ({ ...prev, status: e.target.value }))}
                options={Object.values(REQUISITION_STATUSES).map((s) => ({
                  value: s,
                  label: s,
                }))}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="req-desc" className="field__label">
              <span>Job Description</span>
              <span className="field__required">*</span>
            </label>
            <textarea
              id="req-desc"
              className="field__textarea"
              value={formState.jobDescription}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, jobDescription: e.target.value }))
              }
              placeholder="Summarize role scope, key deliverables, and reporting structure..."
            />
          </div>
        </form>
      </Modal>

      {/* View Requisition Modal */}
      <Modal
        open={Boolean(viewingReq)}
        onClose={() => setViewingReq(null)}
        title={viewingReq ? `${viewingReq.jobTitle} (${viewingReq.requisitionCode})` : ''}
        subtitle={viewingReq ? `Requested by ${viewingReq.requestedBy}` : ''}
        size="md"
        footer={
          viewingReq && (
            <>
              {viewingReq.status === REQUISITION_STATUSES.DRAFT && (
                <Button
                  variant="secondary"
                  leftIcon={<Send size={14} />}
                  onClick={() => {
                    updateRequisitionStatus(viewingReq.id, REQUISITION_STATUSES.PENDING_APPROVAL);
                    setViewingReq(null);
                  }}
                >
                  Submit for Approval
                </Button>
              )}
              {viewingReq.status === REQUISITION_STATUSES.PENDING_APPROVAL && (
                <>
                  <Button
                    variant="danger"
                    leftIcon={<XCircle size={14} />}
                    onClick={() => {
                      updateRequisitionStatus(viewingReq.id, REQUISITION_STATUSES.REJECTED);
                      setViewingReq(null);
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    leftIcon={<CheckCircle2 size={14} />}
                    onClick={() => {
                      updateRequisitionStatus(viewingReq.id, REQUISITION_STATUSES.APPROVED);
                      setViewingReq(null);
                    }}
                  >
                    Approve
                  </Button>
                </>
              )}
              {viewingReq.status === REQUISITION_STATUSES.APPROVED && (
                <Button
                  variant="primary"
                  leftIcon={<Send size={14} />}
                  onClick={() => {
                    const reqId = viewingReq.id;
                    setViewingReq(null);
                    navigate(`${ROUTES.ATS_JOBS}?tab=all-jobs&fromReq=${reqId}`);
                  }}
                >
                  Create Job from Requisition
                </Button>
              )}
              <Button variant="secondary" onClick={() => setViewingReq(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {viewingReq && (
          <>
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Brand / Client</div>
                <div className="detail-item__value">
                  {getBrandById(viewingReq.brandId)?.name} &middot; {viewingReq.clientName}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Status &amp; Priority</div>
                <div className="detail-item__value">
                  {viewingReq.status} &middot; {viewingReq.priority}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Department &amp; Vacancies</div>
                <div className="detail-item__value">
                  {viewingReq.department} &middot; {viewingReq.vacancies} openings
                </div>
              </div>
              <div>
                <div className="detail-item__label">Job / Reporting Location</div>
                <div className="detail-item__value">
                  {viewingReq.jobLocation} &rarr; {viewingReq.reportingLocation}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Salary &amp; Experience</div>
                <div className="detail-item__value">
                  {viewingReq.salaryRange} &middot; {viewingReq.experience}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Updated On</div>
                <div className="detail-item__value">{formatDate(viewingReq.updatedAt)}</div>
              </div>
            </div>

            <div>
              <div className="detail-item__label">Hiring Reason</div>
              <p style={{ marginTop: 4, fontSize: 13.5, color: 'var(--text-primary)' }}>
                {viewingReq.hiringReason}
              </p>
            </div>

            <div>
              <div className="detail-item__label">Job Description</div>
              <p style={{ marginTop: 4, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {viewingReq.jobDescription}
              </p>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
