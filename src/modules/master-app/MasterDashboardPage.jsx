import {
  Activity,
  ArrowRight,
  Clock,
  ExternalLink,
  FolderKanban,
  History,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Modal, PageHeader, Pagination, StatCard } from '../../components';
import { ROUTES } from '../../config/routes';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import { ACTIVITY_CATEGORIES, PROJECT_STATUSES } from '../../types';
import { canManageUsers, formatDateTime, isSuperAdmin } from '../../utils';

const CATEGORY_TONES = {
  [ACTIVITY_CATEGORIES.EMPLOYEE]: 'mint',
  [ACTIVITY_CATEGORIES.PERMISSION]: 'purple',
  [ACTIVITY_CATEGORIES.PROJECT]: 'info',
  [ACTIVITY_CATEGORIES.MODULE]: 'info',
  [ACTIVITY_CATEGORIES.WORKSPACE]: 'warning',
};

export function MasterDashboardPage() {
  const { user } = useAuth();
  const { projects, employees, activities } = useMasterApp();
  const [activityPage, setActivityPage] = useState(1);
  const [projectPage, setProjectPage] = useState(1);
  const [comingSoonProject, setComingSoonProject] = useState(null);

  const superAdmin = isSuperAdmin(user);
  const userManager = canManageUsers(user);

  const isProjectActive = (proj) =>
    String(proj?.status || '').toUpperCase() === PROJECT_STATUSES.ACTIVE;
  const activeProjects = projects.filter(isProjectActive);

  const ACTIVITY_PAGE_SIZE = 5;
  const totalActivityPages = Math.max(1, Math.ceil(activities.length / ACTIVITY_PAGE_SIZE));
  const safeActivityPage = Math.min(activityPage, totalActivityPages);
  const paginatedActivities = activities.slice(
    (safeActivityPage - 1) * ACTIVITY_PAGE_SIZE,
    safeActivityPage * ACTIVITY_PAGE_SIZE,
  );

  const PROJECT_PAGE_SIZE = 4;
  const totalProjectPages = Math.max(1, Math.ceil(projects.length / PROJECT_PAGE_SIZE));
  const safeProjectPage = Math.min(projectPage, totalProjectPages);
  const paginatedProjects = projects.slice(
    (safeProjectPage - 1) * PROJECT_PAGE_SIZE,
    safeProjectPage * PROJECT_PAGE_SIZE,
  );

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
        title={`Welcome back, ${user?.firstName || 'Admin'}!`}
        subtitle="Ashoka Group Master App overview for ATS user management and central project access."
        badge={
          <Badge tone={superAdmin ? 'green' : 'mint'}>
            {user?.roleLabel || 'Super Admin'}
          </Badge>
        }
        actions={
          <>
            {userManager && (
              <Link to={ROUTES.MASTER_USERS}>
                <Button variant="secondary" size="sm" leftIcon={<Users size={15} />}>
                  Users &amp; Permissions
                </Button>
              </Link>
            )}
            <Link to={ROUTES.MASTER_PROJECTS}>
              <Button variant="primary" size="sm" leftIcon={<FolderKanban size={15} />}>
                My Projects
              </Button>
            </Link>
          </>
        }
      />

      {/* Overview KPI Row */}
      <div className="dashboard-kpi-grid">
        <StatCard
          label="Total ATS Users"
          value={String(employees.length)}
          icon={<Users size={20} />}
          tone="info"
        />
        <StatCard
          label="Total Projects"
          value={String(projects.length)}
          icon={<FolderKanban size={20} />}
          tone="purple"
        />
        <StatCard
          label="Recent Activities"
          value={String(activities.length)}
          icon={<Activity size={20} />}
          tone="warning"
        />
      </div>

      {/* Recent Activities & Quick Project Access */}
      <div className="master-split-grid">
        <Card
          title="Recent Activities"
          subtitle="Latest ATS employee invitations, role changes, and project updates"
          icon={<History size={17} />}
        >
          <div className="activity-list">
            {paginatedActivities.map((item) => (
              <div key={item.id} className="activity-item">
                <span className="activity-item__dot" aria-hidden="true" />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="activity-item__title">{item.action}</span>
                    <Badge tone={CATEGORY_TONES[item.category] || 'neutral'}>
                      {item.category}
                    </Badge>
                  </div>
                  <div className="activity-item__meta">{item.description}</div>
                  <div className="activity-item__meta" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {item.actorName} &middot; {formatDateTime(item.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            totalItems={activities.length}
            currentPage={safeActivityPage}
            pageSize={ACTIVITY_PAGE_SIZE}
            pageSizeOptions={null}
            onPageChange={setActivityPage}
            itemLabel="activities"
            compact
          />
        </Card>

        <Card
          title="My Projects Directory"
          subtitle={`${activeProjects.length} active of ${projects.length} Ashoka Group projects`}
          icon={<FolderKanban size={17} />}
          headerAction={
            <Link to={ROUTES.MASTER_PROJECTS} className="card-link">
              <span>Manage All</span>
              <ArrowRight size={13} />
            </Link>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {paginatedProjects.map((proj) => {
              const isActive = isProjectActive(proj);
              const hasUrl = Boolean(proj.url && proj.url.trim());
              return (
                <div
                  key={proj.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--surface-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    {proj.logoUrl ? (
                      <img
                        src={proj.logoUrl}
                        alt={proj.name}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 8,
                          objectFit: 'cover',
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 8,
                          backgroundColor: proj.logoBg || '#172B40',
                          color: '#FFFFFF',
                          fontSize: 12,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {proj.logoText || 'AG'}
                      </div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 600,
                          fontSize: 13.5,
                          color: 'var(--text-primary)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {proj.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {isActive ? (hasUrl ? proj.url : 'URL pending') : 'Inactive'}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!isActive}
                    onClick={() => handleOpenProject(proj)}
                    rightIcon={isActive && hasUrl ? <ExternalLink size={12} /> : <Clock size={12} />}
                  >
                    Open
                  </Button>
                </div>
              );
            })}
          </div>

          <Pagination
            totalItems={projects.length}
            currentPage={safeProjectPage}
            pageSize={PROJECT_PAGE_SIZE}
            pageSizeOptions={null}
            onPageChange={setProjectPage}
            itemLabel="projects"
            compact
          />
        </Card>
      </div>

      <Modal
        open={Boolean(comingSoonProject)}
        onClose={() => setComingSoonProject(null)}
        title={comingSoonProject ? `${comingSoonProject.name} — Link Unavailable` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setComingSoonProject(null)}>
              Close
            </Button>
            <Link to={ROUTES.MASTER_PROJECTS}>
              <Button variant="primary">Configure in My Projects</Button>
            </Link>
          </>
        }
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          <strong>{comingSoonProject?.name}</strong> does not currently have an active external
          project URL configured.
        </p>
      </Modal>
    </div>
  );
}
