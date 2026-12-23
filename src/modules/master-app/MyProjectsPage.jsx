import {
  Clock,
  Edit3,
  ExternalLink,
  FolderKanban,
  Lock,
  Plus,
  Search,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Select } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import { uploadFileToCloud } from '../../services/api';
import { PROJECT_STATUSES } from '../../types';
import { formatDateTime, isSuperAdmin } from '../../utils';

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
  const { projects, addProject, updateProject } = useMasterApp();
  const superAdmin = isSuperAdmin(user);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [editorMode, setEditorMode] = useState(null); // 'add' | 'edit' | null
  const [editingProject, setEditingProject] = useState(null);
  const [formState, setFormState] = useState(INITIAL_PROJECT_FORM);
  const [formError, setFormError] = useState('');
  const [comingSoonProject, setComingSoonProject] = useState(null);
  const [notice, setNotice] = useState('');

  const filteredProjects = projects
    .filter((proj) => statusFilter === 'ALL' || proj.status === statusFilter)
    .filter((proj) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        proj.name.toLowerCase().includes(q) ||
        (proj.description || '').toLowerCase().includes(q) ||
        (proj.url || '').toLowerCase().includes(q)
      );
    });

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
      status: proj.status || PROJECT_STATUSES.ACTIVE,
    });
    setFormError('');
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      const cloudRes = await uploadFileToCloud(file, 'projects');
      setFormState((prev) => ({
        ...prev,
        logoUrl: cloudRes.url,
        logoFileName: file.name,
      }));
    } catch (err) {
      setFormError(err.message || 'Logo upload to Cloudinary failed.');
    }
  };

  const handleSaveProject = (event) => {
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

    const cleanUrl = formState.url.trim();
    if (cleanUrl && !cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      setFormError('Project URL must start with https:// or http:// (or leave blank).');
      return;
    }

    if (editorMode === 'add') {
      const created = addProject(formState);
      setNotice(`Added "${created.name}" to My Projects.`);
    } else if (editorMode === 'edit' && editingProject) {
      updateProject(editingProject.id, formState);
      setNotice(`Updated "${formState.name.trim()}".`);
    }

    setEditorMode(null);
    setEditingProject(null);
  };

  const handleOpenProject = (proj) => {
    if (proj.status === PROJECT_STATUSES.ACTIVE && proj.url && proj.url.trim()) {
      window.open(proj.url.trim(), '_blank', 'noopener,noreferrer');
      return;
    }
    setComingSoonProject(proj);
  };

  return (
    <div>
      <PageHeader
        title="My Projects"
        subtitle="Central Ashoka Group project directory for direct navigation and management."
        badge={<Badge tone="mint">{projects.length} projects</Badge>}
        actions={
          superAdmin && (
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

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search projects by name, description, or URL..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', PROJECT_STATUSES.ACTIVE, PROJECT_STATUSES.INACTIVE].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-pill ${statusFilter === status ? 'filter-pill--active' : ''}`}
                onClick={() => setStatusFilter(status)}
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
        <div className="software-grid">
          {filteredProjects.map((proj) => {
            const isActive = proj.status === PROJECT_STATUSES.ACTIVE;
            const hasUrl = Boolean(proj.url && proj.url.trim());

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

                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {superAdmin && (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Edit3 size={13} />}
                        onClick={() => openEditModal(proj)}
                      >
                        Edit Project
                      </Button>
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
                      Open Project
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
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
            <Button type="submit" form="project-editor-form" variant="primary">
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
            type="url"
            value={formState.url}
            onChange={(e) => setFormState((prev) => ({ ...prev, url: e.target.value }))}
            placeholder="https://example.ashokagroup.com"
            helperText="Leave empty if the project URL is not live yet."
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
