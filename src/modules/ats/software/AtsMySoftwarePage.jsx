import { Building2, Clock, ExternalLink, LayoutGrid, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Modal, PageHeader, Pagination } from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAuth } from '../../../hooks/useAuth';
import { useMasterApp } from '../../../hooks/useMasterApp';
import { PERMISSIONS, PROJECT_STATUSES } from '../../../types';
import { hasPermission } from '../../../utils';

export function AtsMySoftwarePage() {
  const { user } = useAuth();
  const { projects } = useMasterApp();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [comingSoonProject, setComingSoonProject] = useState(null);

  const canViewMasterApp = hasPermission(user, PERMISSIONS.MASTER_APP_VIEW);

  const activeProjects = projects
    .filter((proj) => String(proj.status || '').toUpperCase() === PROJECT_STATUSES.ACTIVE)
    .filter((proj) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        proj.name.toLowerCase().includes(q) ||
        (proj.description || '').toLowerCase().includes(q) ||
        (proj.url || '').toLowerCase().includes(q)
      );
    });

  const totalPages = Math.max(1, Math.ceil(activeProjects.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProjects = activeProjects.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handleOpenProject = (proj) => {
    if (proj.url && proj.url.trim()) {
      window.open(proj.url.trim(), '_blank', 'noopener,noreferrer');
      return;
    }
    setComingSoonProject(proj);
  };

  return (
    <div>
      {/* <PageHeader
        title="My Software"
        subtitle="Quick navigation links to configured Ashoka Group projects and portals."
        badge={<Badge tone="mint">{activeProjects.length} active links</Badge>}
        actions={
          canViewMasterApp && (
            <Link to={ROUTES.MASTER_PROJECTS}>
              <Button variant="secondary" size="sm" leftIcon={<Building2 size={15} />}>
                Manage in Master App
              </Button>
            </Link>
          )
        }
      /> */}

      <div className="master-notice-banner">
        <span>
          <strong>Ashoka Group Project &amp; Software Directory:</strong> Launch configured
          Ashoka Group project portals from this navigation directory, separate from ATS
          recruitment operations.
        </span>
        <Badge tone="navy">Quick Navigation</Badge>
      </div>

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search configured projects or portals..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {activeProjects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<LayoutGrid size={24} />}
            title="No matching project links"
            description="No active Ashoka Group project portals match your search filter."
          />
        </Card>
      ) : (
        <>
          <div className="software-grid">
            {paginatedProjects.map((proj) => {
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
                    <Badge tone={hasUrl ? 'mint' : 'warning'}>
                      {hasUrl ? 'Active' : 'Coming Soon'}
                    </Badge>
                  </div>

                  <h3 className="software-card__title">{proj.name}</h3>
                  <p className="software-card__desc">{proj.description}</p>
                </div>

                <div className="software-card__footer">
                  <span className="software-card__meta" title={proj.url || 'URL pending'}>
                    {hasUrl ? proj.url : 'URL not configured yet'}
                  </span>

                  <Button
                    variant={hasUrl ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => handleOpenProject(proj)}
                    rightIcon={hasUrl ? <ExternalLink size={13} /> : <Clock size={13} />}
                  >
                    Open Project
                  </Button>
                </div>
              </article>
            );
          })}
          </div>

          <div style={{ marginTop: 14 }}>
            <Pagination
              totalItems={activeProjects.length}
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
          The link for <strong>{comingSoonProject?.name}</strong> has not been configured yet.
        </p>
      </Modal>
    </div>
  );
}
