import { LayoutGrid, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Card, EmptyState, PageHeader } from '../../components';
import { ROUTES } from '../../config/routes';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import { MODULE_STATUSES } from '../../types';
import { getUserModulePermission, hasModuleAccess, isSuperAdmin } from '../../utils';
import { SoftwareCard } from './components/SoftwareCard';
import { SoftwareLauncherModal } from './components/SoftwareLauncherModal';

export function MySoftwarePage() {
  const { user } = useAuth();
  const { softwareModules } = useMasterApp();
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('ALL');
  const [comingSoonModule, setComingSoonModule] = useState(null);
  const navigate = useNavigate();

  const superAdmin = isSuperAdmin(user);

  const authorizedModules = softwareModules
    .filter((mod) => mod.status === MODULE_STATUSES.ACTIVE && hasModuleAccess(user, mod.key))
    .filter((mod) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        (mod.category || '').toLowerCase().includes(q)
      );
    })
    .filter((mod) => {
      const hasUrl = Boolean(mod.url && mod.url.trim());
      if (filterMode === 'READY') return hasUrl;
      if (filterMode === 'COMING_SOON') return !hasUrl;
      return true;
    });

  const handleOpenSoftware = (mod) => {
    if (mod.isInternalRoute) {
      navigate(mod.url || ROUTES.ATS_DASHBOARD);
      return;
    }

    if (mod.url && mod.url.trim()) {
      window.open(mod.url.trim(), '_blank', 'noopener,noreferrer');
      return;
    }

    setComingSoonModule(mod);
  };

  return (
    <div>
      <PageHeader
        title="My Software"
        subtitle="Launch software applications authorized for your Ashoka Group employee account."
        badge={<Badge tone="mint">{authorizedModules.length} available</Badge>}
      />

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search authorized software..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {[
              { id: 'ALL', label: 'All Authorized' },
              { id: 'READY', label: 'Ready to Launch' },
              { id: 'COMING_SOON', label: 'Coming Soon' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`filter-pill ${filterMode === pill.id ? 'filter-pill--active' : ''}`}
                onClick={() => setFilterMode(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {authorizedModules.length === 0 ? (
        <Card>
          <EmptyState
            icon={<LayoutGrid size={24} />}
            title="No matching software modules"
            description="No authorized software matches your filter, or no software permissions have been assigned to your account."
          />
        </Card>
      ) : (
        <div className="software-grid">
          {authorizedModules.map((mod) => (
            <SoftwareCard
              key={mod.id}
              module={mod}
              permissions={getUserModulePermission(user, mod.key)}
              onOpen={handleOpenSoftware}
            />
          ))}
        </div>
      )}

      <SoftwareLauncherModal
        module={comingSoonModule}
        isSuperAdmin={superAdmin}
        onClose={() => setComingSoonModule(null)}
      />
    </div>
  );
}
