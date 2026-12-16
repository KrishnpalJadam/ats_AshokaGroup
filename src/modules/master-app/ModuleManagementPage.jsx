import {
  Boxes,
  Edit3,
  Eye,
  Plus,
  Power,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Select,
  SoftwareIcon,
} from '../../components';
import { ROUTES } from '../../config/routes';
import { SOFTWARE_ICON_OPTIONS } from '../../config/softwareIcons';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import { MODULE_STATUSES } from '../../types';
import { formatDateTime, hasModuleAccess, isSuperAdmin } from '../../utils';

const INITIAL_MODULE_FORM = {
  name: '',
  description: '',
  url: '',
  icon: 'Layers',
  status: MODULE_STATUSES.ACTIVE,
  category: 'Operations',
};

export function ModuleManagementPage() {
  const { user } = useAuth();
  const {
    softwareModules,
    employees,
    addSoftwareModule,
    updateSoftwareModule,
    toggleSoftwareModuleStatus,
    deleteSoftwareModule,
  } = useMasterApp();

  const superAdmin = isSuperAdmin(user);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editorMode, setEditorMode] = useState(null); // 'add' | 'edit' | null
  const [selectedModule, setSelectedModule] = useState(null);
  const [viewModule, setViewModule] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formState, setFormState] = useState(INITIAL_MODULE_FORM);
  const [formError, setFormError] = useState('');

  if (!superAdmin) {
    return (
      <div>
        <PageHeader
          title="Module Management"
          subtitle="Super Admin configuration for Ashoka Group software modules and launch URLs."
        />
        <Card>
          <EmptyState
            icon={<ShieldAlert size={26} />}
            title="Super Admin Access Required"
            description="Only a Super Admin can add, edit, activate, or configure software module URLs in Master App."
            action={
              <Link to={ROUTES.MASTER_DASHBOARD}>
                <Button variant="primary">Back to Master Dashboard</Button>
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const filteredModules = softwareModules
    .filter((mod) => statusFilter === 'ALL' || mod.status === statusFilter)
    .filter((mod) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        (mod.url || '').toLowerCase().includes(q)
      );
    });

  const openAddModal = () => {
    setEditorMode('add');
    setSelectedModule(null);
    setFormState(INITIAL_MODULE_FORM);
    setFormError('');
  };

  const openEditModal = (mod) => {
    setEditorMode('edit');
    setSelectedModule(mod);
    setFormState({
      name: mod.name,
      description: mod.description,
      url: mod.url || '',
      icon: mod.icon || 'Layers',
      status: mod.status || MODULE_STATUSES.ACTIVE,
      category: mod.category || 'Operations',
    });
    setFormError('');
  };

  const closeEditorModal = () => {
    setEditorMode(null);
    setSelectedModule(null);
    setFormError('');
  };

  const handleSaveModule = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.name.trim()) {
      setFormError('Software name is required.');
      return;
    }

    if (!formState.description.trim()) {
      setFormError('Short description is required.');
      return;
    }

    if (formState.url.trim() && !selectedModule?.isInternalRoute) {
      const urlVal = formState.url.trim();
      if (!urlVal.startsWith('http://') && !urlVal.startsWith('https://')) {
        setFormError('External Software URL must start with https:// or http:// (or leave blank for Coming Soon).');
        return;
      }
    }

    if (editorMode === 'add') {
      addSoftwareModule(formState);
    } else if (editorMode === 'edit' && selectedModule) {
      updateSoftwareModule(selectedModule.id, formState);
    }

    closeEditorModal();
  };

  const columns = [
    {
      key: 'name',
      label: 'Software Module',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="software-card__icon"
            style={{ width: 38, height: 38, borderRadius: 9 }}
          >
            <SoftwareIcon name={row.icon} size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.name}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {row.category || 'Software'} &middot; key: {row.key}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span style={{ color: 'var(--text-secondary)', display: 'block', maxWidth: 280 }}>
          {row.description}
        </span>
      ),
    },
    {
      key: 'url',
      label: 'Configured URL',
      render: (row) =>
        row.isInternalRoute ? (
          <Badge tone="navy">Internal: {row.url}</Badge>
        ) : row.url ? (
          <span style={{ fontSize: 12.5, color: 'var(--color-info-text)', wordBreak: 'break-all' }}>
            {row.url}
          </span>
        ) : (
          <Badge tone="warning">Not configured (Coming Soon)</Badge>
        ),
    },
    {
      key: 'assignedCount',
      label: 'Authorized Users',
      render: (row) => {
        const count = employees.filter((emp) => hasModuleAccess(emp, row.key)).length;
        return <Badge tone="info">{count} employees</Badge>;
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge tone={row.status === MODULE_STATUSES.ACTIVE ? 'mint' : 'neutral'}>
          {row.status === MODULE_STATUSES.ACTIVE ? 'Active' : 'Inactive'}
        </Badge>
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
            title="View module details"
            onClick={() => setViewModule(row)}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="icon-action-btn"
            title="Edit software module"
            onClick={() => openEditModal(row)}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="icon-action-btn"
            title={
              row.status === MODULE_STATUSES.ACTIVE ? 'Set Inactive' : 'Set Active'
            }
            onClick={() => toggleSoftwareModuleStatus(row.id)}
          >
            <Power size={15} />
          </button>
          <button
            type="button"
            className="icon-action-btn icon-action-btn--danger"
            disabled={row.key === 'ats'}
            title={
              row.key === 'ats'
                ? 'Core ATS module cannot be deleted'
                : 'Delete software module (Super Admin)'
            }
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  const authorizedEmployeesForView = viewModule
    ? employees.filter((emp) => hasModuleAccess(emp, viewModule.key))
    : [];

  return (
    <div>
      <PageHeader
        title="Module Management"
        subtitle="Add, edit, activate, and configure launch URLs for Ashoka Group software modules."
        badge={<Badge tone="green">Super Admin Only</Badge>}
        actions={
          <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
            Add Software Module
          </Button>
        }
      />

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search software modules or URLs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {[
              { id: 'ALL', label: 'All Modules' },
              { id: MODULE_STATUSES.ACTIVE, label: 'Active' },
              { id: MODULE_STATUSES.INACTIVE, label: 'Inactive' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`filter-pill ${statusFilter === pill.id ? 'filter-pill--active' : ''}`}
                onClick={() => setStatusFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card title="Software Modules Registry" icon={<Boxes size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredModules}
          rowKey="id"
          emptyMessage="No software modules match the current filter."
        />
      </Card>

      {/* Add / Edit Software Module Modal */}
      <Modal
        open={Boolean(editorMode)}
        onClose={closeEditorModal}
        title={editorMode === 'add' ? 'Add Software Module' : `Edit ${selectedModule?.name}`}
        subtitle="Configure software details, icon, active status, and external launcher URL."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={closeEditorModal}>
              Cancel
            </Button>
            <Button type="submit" form="module-editor-form" variant="primary">
              Save Module
            </Button>
          </>
        }
      >
        <form id="module-editor-form" onSubmit={handleSaveModule} className="auth-form">
          {formError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid-2">
            <Input
              label="Software Name"
              required
              value={formState.name}
              onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., POS, Inventory, Skillify"
            />
            <Input
              label="Category"
              value={formState.category}
              onChange={(e) => setFormState((prev) => ({ ...prev, category: e.target.value }))}
              placeholder="e.g., Finance, Operations"
            />
          </div>

          <div className="field">
            <label htmlFor="module-description" className="field__label">
              <span>Description</span>
              <span className="field__required">*</span>
            </label>
            <textarea
              id="module-description"
              className="field__textarea"
              value={formState.description}
              onChange={(e) => setFormState((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Short description shown on the software launcher card"
            />
          </div>

          <div className="form-grid-2">
            <Input
              label="Software URL"
              value={formState.url}
              disabled={Boolean(selectedModule?.isInternalRoute)}
              onChange={(e) => setFormState((prev) => ({ ...prev, url: e.target.value }))}
              placeholder="https://app.ashokagroup.com"
              helperText={
                selectedModule?.isInternalRoute
                  ? 'Built-in ATS route is fixed to /ats/dashboard.'
                  : 'Leave blank to display Coming Soon when employees click Open Software.'
              }
            />

            <Select
              label="Module Status"
              required
              value={formState.status}
              onChange={(e) => setFormState((prev) => ({ ...prev, status: e.target.value }))}
              options={[
                { value: MODULE_STATUSES.ACTIVE, label: 'Active (Visible to authorized staff)' },
                { value: MODULE_STATUSES.INACTIVE, label: 'Inactive (Hidden from launcher)' },
              ]}
            />
          </div>

          <div className="field">
            <span className="field__label">Software Icon</span>
            <div className="icon-picker-grid">
              {SOFTWARE_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`icon-picker-btn ${
                    formState.icon === opt.value ? 'icon-picker-btn--active' : ''
                  }`}
                  onClick={() => setFormState((prev) => ({ ...prev, icon: opt.value }))}
                >
                  <SoftwareIcon name={opt.value} size={16} />
                  <span>{opt.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      {/* View Software Module Modal */}
      <Modal
        open={Boolean(viewModule)}
        onClose={() => setViewModule(null)}
        title={viewModule ? `${viewModule.name} — Module Details` : 'Module Details'}
        size="md"
        footer={
          <Button variant="primary" onClick={() => setViewModule(null)}>
            Close
          </Button>
        }
      >
        {viewModule && (
          <>
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Software Name</div>
                <div className="detail-item__value">{viewModule.name}</div>
              </div>
              <div>
                <div className="detail-item__label">Status</div>
                <div className="detail-item__value">{viewModule.status}</div>
              </div>
              <div>
                <div className="detail-item__label">Launch URL</div>
                <div className="detail-item__value">
                  {viewModule.url || 'Not configured (Coming Soon)'}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Last Updated</div>
                <div className="detail-item__value">
                  {formatDateTime(viewModule.updatedAt)} ({viewModule.updatedBy})
                </div>
              </div>
            </div>

            <div>
              <div className="detail-item__label" style={{ marginBottom: 6 }}>
                Description
              </div>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {viewModule.description}
              </p>
            </div>

            <div>
              <div className="detail-item__label" style={{ marginBottom: 8 }}>
                Authorized Ashoka Group Employees ({authorizedEmployeesForView.length})
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {authorizedEmployeesForView.map((emp) => (
                  <Badge key={emp.id} tone="mint">
                    {emp.fullName} ({emp.roleLabel})
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* Super Admin Delete Module Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Software Module"
        subtitle="Super Admin exclusive action"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteSoftwareModule(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Delete Module
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Are you sure you want to remove <strong>{deleteTarget?.name}</strong> from the Master App
          registry?
        </p>
      </Modal>
    </div>
  );
}
