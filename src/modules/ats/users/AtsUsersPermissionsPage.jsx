import { ArrowRight, Lock, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar, Badge, Button, Card, DataTable, PageHeader } from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAuth } from '../../../hooks/useAuth';
import { useMasterApp } from '../../../hooks/useMasterApp';
import { SOFTWARE_MODULE_KEYS, USER_ROLES } from '../../../types';
import {
  canManageUsers,
  getUserModulePermission,
  getWorkspaceAssignmentLabel,
} from '../../../utils';

export function AtsUsersPermissionsPage() {
  const { user } = useAuth();
  const { employees } = useMasterApp();
  const userManager = canManageUsers(user);

  const atsEmployees = employees.map((emp) => ({
    ...emp,
    atsPerms: getUserModulePermission(emp, SOFTWARE_MODULE_KEYS.ATS),
  }));

  const columns = [
    {
      key: 'employee',
      label: 'Ashoka Employee',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar initials={row.initials} size="sm" bgColor={row.avatarBg || '#172B40'} />
          <div>
            <div style={{ fontWeight: 700 }}>{row.fullName}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role & Department',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.roleLabel}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{row.department}</div>
        </div>
      ),
    },
    {
      key: 'workspaces',
      label: 'Workspace Access',
      render: (row) => (
        <Badge tone="navy">{getWorkspaceAssignmentLabel(row.workspaceIds)}</Badge>
      ),
    },
    {
      key: 'atsPerms',
      label: 'ATS Permissions',
      render: (row) => {
        if (!row.atsPerms.hasAccess) {
          return <Badge tone="neutral">No ATS Access</Badge>;
        }
        return (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {row.atsPerms.view && <Badge tone="info">View</Badge>}
            {row.atsPerms.create && <Badge tone="mint">Create</Badge>}
            {row.atsPerms.edit && <Badge tone="purple">Edit</Badge>}
            {row.role === USER_ROLES.SUPER_ADMIN ? (
              <Badge tone="green">Delete (Super Admin)</Badge>
            ) : (
              <Badge tone="neutral">
                <Lock size={10} />
                <span>No Delete</span>
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'ACTIVE' ? 'mint' : 'neutral'}>{row.status}</Badge>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Users & Permissions"
        subtitle="Ashoka Group HR employee access synced with Master App User Management."
        badge={<Badge tone="mint">{atsEmployees.length} employees</Badge>}
        actions={
          userManager && (
            <Link to={ROUTES.MASTER_USERS}>
              <Button variant="primary" rightIcon={<ArrowRight size={15} />}>
                Manage Users in Master App
              </Button>
            </Link>
          )
        }
      />

      <div className="master-notice-banner">
        <span>
          <ShieldCheck
            size={15}
            style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--color-green)' }}
          />
          <strong>Centralized Employee Governance:</strong> Employee accounts, workspace
          assignments, and module permissions are managed centrally in Master App. Franchise owners
          and external clients do not have logins.
        </span>
        <Badge tone="navy">Delete: Super Admin Only</Badge>
      </div>

      <Card title="ATS Access Directory" icon={<Users size={17} />} noPadding>
        <DataTable columns={columns} data={atsEmployees} rowKey="id" />
      </Card>
    </div>
  );
}
