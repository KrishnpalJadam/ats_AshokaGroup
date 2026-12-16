import { Building2, RotateCcw, Settings, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Card, Modal, PageHeader } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import { isSuperAdmin } from '../../utils';

export function MasterSettingsPage() {
  const { user } = useAuth();
  const { projects, employees, activities, resetMasterDemoData } = useMasterApp();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const superAdmin = isSuperAdmin(user);

  const handleReset = () => {
    resetMasterDemoData();
    setConfirmResetOpen(false);
    setResetDone(true);
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Master App organization policies, project directory controls, and ATS user governance."
        badge={<Badge tone="navy">Master App</Badge>}
      />

      {resetDone && (
        <div className="workspace-notice" role="status">
          <span>
            Master App mock data (projects, ATS employees, and recent activities) has been restored
            to default settings.
          </span>
        </div>
      )}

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
            Projects listed in My Projects (Ashoka Group, TeaMax Cafe, London Kids Preschool,
            Alphabetz International Preschool) provide central Super Admin navigation without storing
            credentials or automatically assigning projects to employees.
          </p>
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
              <div className="detail-item__value">Super Admin Exclusive</div>
            </div>
          </div>
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Employee creation in Users &amp; Permissions assigns ATS access using the 7 recruitment
            roles and 9 ATS module permission sets (View, Create, Edit). Delete authority remains
            restricted to Super Admin.
          </p>
        </Card>
      </div>


      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset Master App Mock Data?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset}>
              Restore Defaults
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          This will discard custom project edits, newly invited ATS employees, and activity logs
          stored in your browser.
        </p>
      </Modal>
    </div>
  );
}
