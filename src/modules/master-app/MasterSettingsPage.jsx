import { Building2, FolderKanban, RefreshCw, Settings, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, PageHeader } from '../../components';
import { ROUTES } from '../../config/routes';
import { useMasterApp } from '../../hooks/useMasterApp';
import { useToast } from '../../hooks/useToast';

export function MasterSettingsPage() {
  const { projects, employees, refreshMasterData } = useMasterApp();
  const toast = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const handleSync = async () => {
    setRefreshing(true);
    try {
      await refreshMasterData();
      toast.success('Master App settings & directory synced with database.');
    } catch (err) {
      toast.error(err?.message || 'Failed to sync Master App data.');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Master App organization policies, project directory controls, and ATS user governance."
        badge={<Badge tone="navy">Master App</Badge>}
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw size={14} />}
            loading={refreshing}
            onClick={handleSync}
          >
            Sync Data
          </Button>
        }
      />

      <div className="settings-grid">
        <Card title="Central Project Management Policy" icon={<Settings size={17} />}>
          <div className="detail-grid">
            <div>
              <div className="detail-item__label">Organization</div>
              <div className="detail-item__value">Ashoka Group</div>
            </div>
            <div>
              <div className="detail-item__label">Authentication Mode</div>
              <div className="detail-item__value">Independent (Non-SSO)</div>
            </div>
            <div>
              <div className="detail-item__label">Configured Projects</div>
              <div className="detail-item__value">{projects.length} Ashoka Projects</div>
            </div>
            <div>
              <div className="detail-item__label">Employee Project Assignment</div>
              <div className="detail-item__value">ATS Only</div>
            </div>
          </div>
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Software &amp; portals listed in My Software provide central navigation to live Ashoka Group websites
            and portals without storing credentials.
          </p>
          <div style={{ marginTop: 12 }}>
            <Link to={ROUTES.MASTER_PROJECTS}>
              <Button variant="secondary" size="sm" leftIcon={<FolderKanban size={14} />}>
                Manage My Software
              </Button>
            </Link>
          </div>
        </Card>

        <Card title="ATS User &amp; Permission Governance" icon={<Building2 size={17} />}>
          <div className="detail-grid">
            <div>
              <div className="detail-item__label">Managed Workspaces</div>
              <div className="detail-item__value">Ashoka Internal &amp; Franchise</div>
            </div>
            <div>
              <div className="detail-item__label">External Client Logins</div>
              <div className="detail-item__value">Disabled (Ashoka Staff Only)</div>
            </div>
            <div>
              <div className="detail-item__label">ATS Directory</div>
              <div className="detail-item__value">{employees.length} ATS Users</div>
            </div>
            <div>
              <div className="detail-item__label">Delete Authority</div>
              <div className="detail-item__value">Super Admin &amp; HR Governance</div>
            </div>
          </div>
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Employee creation in Users &amp; Permissions assigns ATS access using the 7 recruitment
            roles and 9 ATS module permission sets (View, Create, Edit).
          </p>
          <div style={{ marginTop: 12 }}>
            <Link to={ROUTES.MASTER_USERS}>
              <Button variant="secondary" size="sm" leftIcon={<Users size={14} />}>
                Manage Users &amp; Permissions
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
