import {
  Clock,
  Edit3,
  ExternalLink,
  FolderKanban,
  Loader2,
  Lock,
  Plus,
  Power,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
} from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import { useToast } from '../../hooks/useToast';
import { uploadFileToCloud } from '../../services/api';
import { PROJECT_STATUSES } from '../../types';
import { canManageUsers, formatDateTime, isSuperAdmin } from '../../utils';

const INITIAL_PROJECT_FORM = {
  name: '',
  logoUrl: '',
  logoFileName: '',
  description: '',
  url: '',
  status: PROJECT_STATUSES.ACTIVE,
};

export function MyProjectsPage() {
  const { user } = useAuth();
  const { projects, addProject, updateProject, toggleProjectStatus, deleteProject } = useMasterApp();
  const toast = useToast();
  const canManageProjects = isSuperAdmin(user) || canManageUsers(user);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [editorMode, setEditorMode] = useState(null); // 'add' | 'edit' | null
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [formState, setFormState] = useState(INITIAL_PROJECT_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [busyProjectId, setBusyProjectId] = useState('');
  const [comingSoonProject, setComingSoonProject] = useState(null);

  const isProjectActive = (proj) =>
    String(proj?.status || '').toUpperCase() === PROJECT_STATUSES.ACTIVE;

  const filteredProjects = projects
    .filter(
      (proj) =>
        statusFilter === 'ALL' ||
        String(proj.status || '').toUpperCase() === statusFilter,
    )
    .filter((proj) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        proj.name.toLowerCase().includes(q) ||
        (proj.description || '').toLowerCase().includes(q) ||
        (proj.url || '').toLowerCase().includes(q)
      );
    });

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProjects = filteredProjects.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const openAddModal = () => {
    setEditorMode('add');
    setEditingProject(null);
    setFormState(INITIAL_PROJECT_FORM);
    setFormError('');
  };

  const openEditModal = (proj) => {
    setEditorMode('edit');
    setEditingProject(proj);
    setFormState({
      name: proj.name || '',
      logoUrl: proj.logoUrl || '',
      logoFileName: proj.logoUrl ? 'Current logo uploaded' : '',
      description: proj.description || '',
      url: proj.url || '',
      status: isProjectActive(proj) ? PROJECT_STATUSES.ACTIVE : PROJECT_STATUSES.INACTIVE,
    });
    setFormError('');
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormError('');
    setUploadingLogo(true);
    try {
      const cloudRes = await uploadFileToCloud(file, 'projects');
      setFormState((prev) => ({
        ...prev,
        logoUrl: cloudRes.url,
        logoFileName: file.name,
      }));
      toast.success('Project logo uploaded.');
    } catch (err) {
      const msg = err.message || 'Logo upload to Cloudinary failed.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveProject = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.name.trim()) {
      setFormError('Project Name is required.');
      return;
    }

    if (!formState.description.trim()) {
      setFormError('Short Description is required.');
      return;
    }

    let cleanUrl = formState.url.trim();
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    const payload = {
      ...formState,
      name: formState.name.trim(),
      description: formState.description.trim(),
      url: cleanUrl,
    };

    setSaving(true);
    try {
      if (editorMode === 'add') {
        const created = await addProject(payload);
        toast.success(`Added "${created?.name || payload.name}" to My Software.`);
      } else if (editorMode === 'edit' && editingProject) {
        await updateProject(editingProject.id, payload);
        toast.success(`Updated "${payload.name}".`);
      }
      setEditorMode(null);
      setEditingProject(null);
    } catch (err) {
      const msg = err?.message || 'Failed to save project. Please try again.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (proj) => {
    setBusyProjectId(proj.id);
    try {
      const updated = await toggleProjectStatus(proj.id);
      toast.success(`Marked "${proj.name}" as ${updated?.status || 'updated'}.`);
    } catch (err) {
      toast.error(err?.message || 'Failed to update project status.');
    } finally {
      setBusyProjectId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setSaving(true);
    try {
      await deleteProject(deletingProject.id);
      toast.success(`Deleted "${deletingProject.name}" from My Software.`);
      setDeletingProject(null);
    } catch (err) {
      toast.error(err?.message || 'Failed to delete project.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenProject = (proj) => {
    if (isProjectActive(proj) && proj.url && proj.url.trim()) {
      window.open(proj.url.trim(), '_blank', 'noopener,noreferrer');
      return;
    }
    setComingSoonProject(proj);
  };

  return (
    <div>
      <PageHeader
        title="My Software"
        subtitle="Central Ashoka Group software & project directory for direct navigation and management."
        badge={<Badge tone="mint">{projects.length} projects</Badge>}
        actions={
          canManageProjects && (
            <Button variant="primary" leftIcon={<Plus size={16} />} onClick={openAddModal}>
              Add New Project
            </Button>
          )
        }
      />

      <div className="master-notice-banner">
        <span>
          <strong>Central Project Management:</strong> These projects are managed centrally for quick
          access and are completely separate from ATS employee assignments.
        </span>
        <Badge tone="navy">Quick Navigation Only</Badge>
      </div>

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search projects by name, description, or URL..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="filter-pills">
            {['ALL', PROJECT_STATUSES.ACTIVE, PROJECT_STATUSES.INACTIVE].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-pill ${statusFilter === status ? 'filter-pill--active' : ''}`}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
              >
                {status === 'ALL'
                  ? 'All Projects'
                  : status === PROJECT_STATUSES.ACTIVE
                    ? 'Active'
                    : 'Inactive'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderKanban size={24} />}
            title="No matching projects"
            description="Adjust your search or add a new Ashoka Group project."
          />
        </Card>
      ) : (
        <>
          <div className="software-grid">
            {paginatedProjects.map((proj) => {
              const isActive = isProjectActive(proj);
              const hasUrl = Boolean(proj.url && proj.url.trim());
              const isBusy = busyProjectId === proj.id;

            return (
              <article key={proj.id} className="software-card">
                <div>
                  <div className="software-card__top">
                    {proj.logoUrl ? (
                      <img
                        src={proj.logoUrl}
                        alt={proj.name}
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          objectFit: 'cover',
                          border: '1px solid var(--border-color)',
                        }}
                      />
                    ) : (
                      <div
                        className="software-card__icon"
                        style={{
                          backgroundColor: proj.logoBg || '#172B40',
                          color: '#FFFFFF',
                          fontWeight: 700,
                          fontSize: 15,
                        }}
                      >
                        {proj.logoText || 'AG'}
                      </div>
                    )}

                    <Badge tone={isActive ? 'mint' : 'neutral'}>
                      {isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  <h3 className="software-card__title">{proj.name}</h3>
                  <p className="software-card__desc">{proj.description}</p>
                  <div
                    style={{
                      marginTop: 10,
                      fontSize: 12,
                      color: 'var(--text-muted)',
                      wordBreak: 'break-all',
                    }}
                  >
                    {hasUrl ? proj.url : 'URL not configured yet'}
                  </div>
                </div>

                <div className="software-card__footer">
                  <span className="software-card__meta">
                    Updated {formatDateTime(proj.updatedAt)}
                  </span>

                  <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
                    {canManageProjects && (
                      <>
                        <button
                          type="button"
                          className="icon-action-btn"
                          title={isActive ? 'Mark Inactive' : 'Mark Active'}
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(proj)}
                        >
                          {isBusy ? <Loader2 size={14} className="btn-spinner" /> : <Power size={14} />}
                        </button>
                        <button
                          type="button"
                          className="icon-action-btn"
                          title="Edit project"
                          disabled={isBusy}
                          onClick={() => openEditModal(proj)}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-action-btn"
                          title="Delete project"
                          disabled={isBusy}
                          onClick={() => setDeletingProject(proj)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                    <Button
                      variant={isActive && hasUrl ? 'primary' : 'secondary'}
                      size="sm"
                      disabled={!isActive}
                      onClick={() => handleOpenProject(proj)}
                      rightIcon={
                        !isActive ? (
                          <Lock size={13} />
                        ) : hasUrl ? (
                          <ExternalLink size={13} />
                        ) : (
                          <Clock size={13} />
                        )
                      }
                    >
                      Open Site
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
          </div>

          <div style={{ marginTop: 14 }}>
            <Pagination
              totalItems={filteredProjects.length}
              currentPage={safePage}
              pageSize={pageSize}
              pageSizeOptions={[6, 12, 24]}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
              itemLabel="projects"
            />
          </div>
        </>
      )}

      {/* Add / Edit Project Modal */}
      <Modal
        open={Boolean(editorMode)}
        onClose={() => setEditorMode(null)}
        title={editorMode === 'add' ? 'Add New Project' : `Edit Project — ${editingProject?.name}`}
        subtitle="Central Ashoka Group project configuration (no login credentials stored here)."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorMode(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="project-editor-form"
              variant="primary"
              loading={saving}
              disabled={uploadingLogo}
            >
              {editorMode === 'add' ? 'Add Project' : 'Save Project'}
            </Button>
          </>
        }
      >
        <form id="project-editor-form" onSubmit={handleSaveProject} className="auth-form">
          {formError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <Input
            label="Project Name"
            required
            value={formState.name}
            onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., TeaMax Cafe"
          />

          <div className="field">
            <label htmlFor="project-logo-upload" className="field__label">
              Project Logo
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {formState.logoUrl && (
                <img
                  src={formState.logoUrl}
                  alt="Project logo preview"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    objectFit: 'cover',
                    border: '1px solid var(--border-color)',
                  }}
                />
              )}
              <label
                htmlFor="project-logo-upload"
                className="btn btn--secondary btn--sm"
                style={{ cursor: 'pointer' }}
              >
                <Upload size={14} />
                <span>{formState.logoUrl ? 'Change Logo' : 'Upload Logo'}</span>
              </label>
              <input
                id="project-logo-upload"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
              />
              {formState.logoFileName && (
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {formState.logoFileName}
                </span>
              )}
              {formState.logoUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setFormState((prev) => ({ ...prev, logoUrl: '', logoFileName: '' }))
                  }
                >
                  Clear
                </Button>
              )}
            </div>
            <span className="field__hint">
              Optional image upload; uses project initials if omitted.
            </span>
          </div>

          <div className="field">
            <label htmlFor="project-description" className="field__label">
              Description <span className="field__required">*</span>
            </label>
            <textarea
              id="project-description"
              className="field__textarea"
              required
              value={formState.description}
              onChange={(e) => setFormState((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Short summary of what this Ashoka Group project is for..."
            />
          </div>

          <Input
            label="Project URL"
            type="text"
            value={formState.url}
            onChange={(e) => setFormState((prev) => ({ ...prev, url: e.target.value }))}
            placeholder="https://www.teamaxcafe.in"
            helperText="Enter full URL (https:// is added automatically if omitted)."
          />

          <Select
            label="Status"
            required
            value={formState.status}
            onChange={(e) => setFormState((prev) => ({ ...prev, status: e.target.value }))}
            options={[
              { value: PROJECT_STATUSES.ACTIVE, label: 'Active' },
              { value: PROJECT_STATUSES.INACTIVE, label: 'Inactive' },
            ]}
          />
        </form>
      </Modal>

      {/* Delete Project Confirmation Modal */}
      <Modal
        open={Boolean(deletingProject)}
        onClose={() => setDeletingProject(null)}
        title={`Delete Project — ${deletingProject?.name || ''}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingProject(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={saving} onClick={handleConfirmDelete}>
              Delete Project
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Are you sure you want to permanently remove <strong>{deletingProject?.name}</strong> from
          My Software?
        </p>
      </Modal>

      {/* URL Not Available Modal */}
      <Modal
        open={Boolean(comingSoonProject)}
        onClose={() => setComingSoonProject(null)}
        title={comingSoonProject ? `${comingSoonProject.name} — Coming Soon` : ''}
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setComingSoonProject(null)}>
            Close
          </Button>
        }
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          The launch URL for <strong>{comingSoonProject?.name}</strong> is not available or the
          project is currently inactive.
        </p>
      </Modal>
    </div>
  );
}
