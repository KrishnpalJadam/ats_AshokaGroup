import { History, Search } from 'lucide-react';
import { useState } from 'react';
import { Badge, Card, DataTable, PageHeader } from '../../components';
import { useMasterApp } from '../../hooks/useMasterApp';
import { ACTIVITY_CATEGORIES } from '../../types';
import { formatDateTime } from '../../utils';

const CATEGORY_TONES = {
  [ACTIVITY_CATEGORIES.EMPLOYEE]: 'info',
  [ACTIVITY_CATEGORIES.PERMISSION]: 'purple',
  [ACTIVITY_CATEGORIES.MODULE]: 'mint',
  [ACTIVITY_CATEGORIES.WORKSPACE]: 'warning',
};

export function RecentActivitiesPage() {
  const { activities } = useMasterApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const filteredActivities = activities.filter((item) => {
    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    if (!matchesCategory) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.action.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.actorName.toLowerCase().includes(q) ||
      item.targetName.toLowerCase().includes(q)
    );
  });

  const columns = [
    {
      key: 'category',
      label: 'Category',
      render: (row) => (
        <Badge tone={CATEGORY_TONES[row.category] || 'neutral'}>{row.category}</Badge>
      ),
    },
    {
      key: 'action',
      label: 'Event',
      render: (row) => <strong style={{ color: 'var(--text-primary)' }}>{row.action}</strong>,
    },
    {
      key: 'description',
      label: 'Details',
      render: (row) => (
        <span style={{ color: 'var(--text-secondary)' }}>{row.description}</span>
      ),
    },
    {
      key: 'actor',
      label: 'Performed By',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.actorName}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{row.actorRole}</div>
        </div>
      ),
    },
    {
      key: 'timestamp',
      label: 'Timestamp',
      render: (row) => (
        <span style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
          {formatDateTime(row.timestamp)}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Recent Activities"
        subtitle="Audit log of employee invitations, module URL changes, and permission updates."
        badge={<Badge tone="navy">{filteredActivities.length} records</Badge>}
      />

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search activities by employee, module, or action..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', ...Object.values(ACTIVITY_CATEGORIES)].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${categoryFilter === cat ? 'filter-pill--active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
              >
                {cat === 'ALL' ? 'All Events' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card title="Master App Activity Feed" icon={<History size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredActivities}
          rowKey="id"
          emptyMessage="No matching activity logs found."
        />
      </Card>
    </div>
  );
}
