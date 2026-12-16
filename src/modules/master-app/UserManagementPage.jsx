import {
  Edit3,
  Eye,
  KeyRound,
  Lock,
  Power,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Select,
} from '../../components';
import { ROUTES } from '../../config/routes';
import { useAuth } from '../../hooks/useAuth';
import { useMasterApp } from '../../hooks/useMasterApp';
import {
  ASSIGNABLE_PROJECTS,
  ATS_PERMISSION_MODULES,
  ATS_ROLE_OPTIONS,
  USER_ROLES,
  USER_STATUSES,
  WORKSPACE_IDS,
} from '../../types';
import {
  canManageUsers,
  formatDateTime,
  getDefaultAtsPermissionsForRole,
  getWorkspaceAssignmentLabel,
  isSuperAdmin,
  isValidEmail,
} from '../../utils';

const STATUS_BADGE_MAP = {
  [USER_STATUSES.ACTIVE]: 'mint',
  [USER_STATUSES.INVITED]: 'warning',
  [USER_STATUSES.INACTIVE]: 'neutral',
};

const WORKSPACE_ASSIGNMENT_OPTIONS = [
  {
    key: 'INTERNAL',
    label: 'Ashoka Internal',
    desc: 'Corporate & company outlets',
    workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL],
  },
  {
    key: 'FRANCHISE',
    label: 'External Franchise / Client',
    desc: 'HR-managed franchise hiring',
    workspaceIds: [WORKSPACE_IDS.EXTERNAL_FRANCHISE],
  },
  {
    key: 'BOTH',
    label: 'Both Workspaces',
    desc: 'Internal & Franchise access',
    workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
  },
];

function getWorkspaceOptionKey(workspaceIds = []) {
  const hasInternal = workspaceIds.includes(WORKSPACE_IDS.ASHOKA_INTERNAL);
  const hasFranchise = workspaceIds.includes(WORKSPACE_IDS.EXTERNAL_FRANCHISE);
  if (hasInternal && hasFranchise) return 'BOTH';
  if (hasFranchise) return 'FRANCHISE';
  return 'INTERNAL';
}

function getWorkspaceOptionFromIds(workspaceIds = []) {
  return getWorkspaceOptionKey(workspaceIds);
}

function getEnabledAtsModulesCount(atsPermissions = {}) {
  return ATS_PERMISSION_MODULES.filter((mod) => {
    const p = atsPermissions?.[mod.key];
    return Boolean(p && (p.view || p.create || p.edit));
  }).length;
}

export function UserManagementPage() {
  const { user } = useAuth();
  const {
    employees,
    inviteEmployee,
    updateEmployee,
    updateEmployeePermissions,
    toggleEmployeeStatus,
    deleteEmployee,
  } = useMasterApp();

  const superAdmin = isSuperAdmin(user);
  const userManager = canManageUsers(user);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [notice, setNotice] = useState('');

  const [editorMode, setEditorMode] = useState(null); // 'invite' | 'edit' | null
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [permissionEmployee, setPermissionEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState('');

  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    assignedProject: 'ats',
    role: USER_ROLES.HR_EXECUTIVE,
    workspaceOption: 'INTERNAL',
    atsPermissions: getDefaultAtsPermissionsForRole(USER_ROLES.HR_EXECUTIVE),
  });

  const [permModalState, setPermModalState] = useState({
    role: USER_ROLES.HR_EXECUTIVE,
    workspaceOption: 'INTERNAL',
    atsPermissions: {},
  });

  if (!userManager) {
    return (
      <div>
        <PageHeader
          title="Users & Permissions"
          subtitle="Create ATS employees, assign roles, and configure ATS recruitment permissions."
        />
        <Card>
          <EmptyState
            icon={<ShieldAlert size={26} />}
            title="Administrator Access Required"
            description="Only Super Admins and HR Managers can create Ashoka Group ATS employees or modify permissions."
            action={
              <Link to={ROUTES.MASTER_DASHBOARD}>
                <Button variant="primary">Back to Dashboard</Button>
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const filteredEmployees = employees
    .filter((emp) => statusFilter === 'ALL' || emp.status === statusFilter)
    .filter((emp) => roleFilter === 'ALL' || emp.role === roleFilter)
    .filter((emp) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        (emp.roleLabel || '').toLowerCase().includes(q)
      );
    });

  const openInviteModal = () => {
    const defaultRole = USER_ROLES.HR_EXECUTIVE;
    const roleMeta = ATS_ROLE_OPTIONS.find((item) => item.value === defaultRole);
    setEditorMode('invite');
    setEditingEmployee(null);
    setFormError('');
    setFormState({
      fullName: '',
      email: '',
      assignedProject: 'ats',
      role: defaultRole,
      workspaceOption: getWorkspaceOptionFromIds(roleMeta?.defaultWorkspaceIds),
      atsPermissions: getDefaultAtsPermissionsForRole(defaultRole),
    });
  };

  const openEditModal = (emp) => {
    const role = emp.role || USER_ROLES.HR_EXECUTIVE;
    setEditorMode('edit');
    setEditingEmployee(emp);
    setFormError('');
    setFormState({
      fullName: emp.fullName,
      email: emp.email,
      assignedProject: 'ats',
      role,
      workspaceOption: getWorkspaceOptionKey(emp.workspaceIds),
      atsPermissions: JSON.parse(
        JSON.stringify(emp.atsPermissions || getDefaultAtsPermissionsForRole(role)),
      ),
    });
  };

  const openPermissionsModal = (emp) => {
    const role = emp.role || USER_ROLES.HR_EXECUTIVE;
    setPermissionEmployee(emp);
    setPermModalState({
      role,
      workspaceOption: getWorkspaceOptionKey(emp.workspaceIds),
      atsPermissions: JSON.parse(
        JSON.stringify(emp.atsPermissions || getDefaultAtsPermissionsForRole(role)),
      ),
    });
  };

  const handleRoleSelectInForm = (nextRole) => {
    const roleMeta = ATS_ROLE_OPTIONS.find((item) => item.value === nextRole);
    setFormState((prev) => ({
      ...prev,
      role: nextRole,
      workspaceOption: getWorkspaceOptionFromIds(roleMeta?.defaultWorkspaceIds),
      atsPermissions: getDefaultAtsPermissionsForRole(nextRole),
    }));
  };

  const togglePermissionCell = (setter, moduleKey, action) => {
    setter((prev) => {
      const current = prev.atsPermissions?.[moduleKey] || {
        view: false,
        create: false,
        edit: false,
      };
      const nextValue = !current[action];
      const nextModulePerm = {
        ...current,
        [action]: nextValue,
      };
      if ((action === 'create' || action === 'edit') && nextValue) {
        nextModulePerm.view = true;
      }
      if (action === 'view' && !nextValue) {
        nextModulePerm.create = false;
        nextModulePerm.edit = false;
      }
      return {
        ...prev,
        atsPermissions: {
          ...prev.atsPermissions,
          [moduleKey]: nextModulePerm,
        },
      };
    });
  };

  const handleSaveEmployee = (event) => {
    event.preventDefault();
    setFormError('');

    if (!formState.fullName.trim()) {
      setFormError('Employee name is required.');
      return;
    }

    const emailClean = formState.email.trim().toLowerCase();
    if (!isValidEmail(emailClean)) {
      setFormError('Please enter a valid Ashoka Group email address.');
      return;
    }

    if (!emailClean.endsWith('@ashokagroup.com')) {
      setFormError(
        'Only Ashoka Group employees (@ashokagroup.com) can be added. External franchise owners do not get separate logins.',
      );
      return;
    }

    const duplicate = employees.some(
      (emp) => emp.email.toLowerCase() === emailClean && emp.id !== editingEmployee?.id,
    );
    if (duplicate) {
      setFormError('An employee with this Ashoka Group email already exists.');
      return;
    }

    const selectedWorkspace = WORKSPACE_ASSIGNMENT_OPTIONS.find(
      (opt) => opt.key === formState.workspaceOption,
    );
    const workspaceIds = selectedWorkspace?.workspaceIds || [WORKSPACE_IDS.ASHOKA_INTERNAL];

    if (editorMode === 'invite') {
      const created = inviteEmployee({
        fullName: formState.fullName,
        email: emailClean,
        role: formState.role,
        workspaceIds,
        atsPermissions: formState.atsPermissions,
      });
      setNotice(
        `Sent ATS invitation to ${created.fullName} (${created.email}) as ${created.roleLabel}.`,
      );
    } else if (editorMode === 'edit' && editingEmployee) {
      updateEmployee(editingEmployee.id, {
        fullName: formState.fullName,
        email: emailClean,
        role: formState.role,
        workspaceIds,
        atsPermissions: formState.atsPermissions,
      });
      setNotice(`Updated ATS role and permissions for ${formState.fullName}.`);
    }

    setEditorMode(null);
    setEditingEmployee(null);
  };

  const handleSavePermissionsOnly = (event) => {
    event.preventDefault();
    if (!permissionEmployee) return;

    const selectedWorkspace = WORKSPACE_ASSIGNMENT_OPTIONS.find(
      (opt) => opt.key === permModalState.workspaceOption,
    );
    const workspaceIds = selectedWorkspace?.workspaceIds || [WORKSPACE_IDS.ASHOKA_INTERNAL];

    updateEmployeePermissions(permissionEmployee.id, {
      role: permModalState.role,
      workspaceIds,
      atsPermissions: permModalState.atsPermissions,
    });
    setNotice(`Saved ATS permissions for ${permissionEmployee.fullName}.`);
    setPermissionEmployee(null);
  };

  const selectableRoleOptions = ATS_ROLE_OPTIONS.filter(
    (item) => superAdmin || item.value !== USER_ROLES.SUPER_ADMIN,
  );

  const columns = [
    {
      key: 'employee',
      label: 'Employee',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar initials={row.initials} size="md" bgColor={row.avatarBg || '#236B57'} />
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.fullName}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'project',
      label: 'Assigned Project',
      render: () => <Badge tone="mint">ATS</Badge>,
    },
    {
      key: 'role',
      label: 'ATS Role & Workspace',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.roleLabel}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {getWorkspaceAssignmentLabel(row.workspaceIds)}
          </div>
        </div>
      ),
    },
    {
      key: 'permissions',
      label: 'ATS Permissions',
      render: (row) => {
        if (row.role === USER_ROLES.SUPER_ADMIN) {
          return <Badge tone="green">Full Access + Delete (Super Admin)</Badge>;
        }
        const enabledCount = getEnabledAtsModulesCount(row.atsPermissions);
        return (
          <Badge tone="info">
            {enabledCount} / {ATS_PERMISSION_MODULES.length} ATS Modules
          </Badge>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge tone={STATUS_BADGE_MAP[row.status] || 'neutral'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => {
        const isSelf = row.id === user?.id;
        return (
          <div className="table-actions">
            <button
              type="button"
              className="icon-action-btn"
              title="View employee & ATS permissions"
              onClick={() => setViewEmployee(row)}
            >
              <Eye size={15} />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              title="Edit employee"
              onClick={() => openEditModal(row)}
            >
              <Edit3 size={15} />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              title="Customize ATS permissions"
              onClick={() => openPermissionsModal(row)}
            >
              <KeyRound size={15} />
            </button>
            <button
              type="button"
              className="icon-action-btn"
              disabled={isSelf}
              title={
                isSelf
                  ? 'You cannot deactivate your own active session'
                  : row.status === USER_STATUSES.ACTIVE
                    ? 'Deactivate employee'
                    : 'Activate employee'
              }
              onClick={() => toggleEmployeeStatus(row.id)}
            >
              <Power size={15} />
            </button>
            {superAdmin && (
              <button
                type="button"
                className="icon-action-btn icon-action-btn--danger"
                disabled={isSelf}
                title={
                  isSelf
                    ? 'You cannot delete your own account'
                    : 'Delete employee (Super Admin exclusive)'
                }
                onClick={() => setDeleteTarget(row)}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const renderAtsPermissionMatrix = (atsPermissions, setter, targetRole) => {
    const isTargetSuperAdmin = targetRole === USER_ROLES.SUPER_ADMIN;
    return (
      <div className="perm-matrix-wrap">
        <table className="perm-matrix">
          <thead>
            <tr>
              <th>ATS Module</th>
              <th>View</th>
              <th>Create</th>
              <th>Edit</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {ATS_PERMISSION_MODULES.map((mod) => {
              const perms = atsPermissions?.[mod.key] || {
                view: false,
                create: false,
                edit: false,
              };

              return (
                <tr key={mod.key}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{mod.label}</div>
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      className="perm-check"
                      checked={isTargetSuperAdmin ? true : Boolean(perms.view)}
                      disabled={isTargetSuperAdmin}
                      onChange={() => togglePermissionCell(setter, mod.key, 'view')}
                      aria-label={`${mod.label} View`}
                    />
                  </td>
                  <td>
                    {mod.supportsCreate ? (
                      <input
                        type="checkbox"
                        className="perm-check"
                        checked={isTargetSuperAdmin ? true : Boolean(perms.create)}
                        disabled={isTargetSuperAdmin}
                        onChange={() => togglePermissionCell(setter, mod.key, 'create')}
                        aria-label={`${mod.label} Create`}
                      />
                    ) : (
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>&mdash;</span>
                    )}
                  </td>
                  <td>
                    {mod.supportsEdit ? (
                      <input
                        type="checkbox"
                        className="perm-check"
                        checked={isTargetSuperAdmin ? true : Boolean(perms.edit)}
                        disabled={isTargetSuperAdmin}
                        onChange={() => togglePermissionCell(setter, mod.key, 'edit')}
                        aria-label={`${mod.label} Edit`}
                      />
                    ) : (
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>&mdash;</span>
                    )}
                  </td>
                  <td>
                    {isTargetSuperAdmin ? (
                      <Badge tone="green">Allowed</Badge>
                    ) : (
                      <Badge tone="neutral" title="Delete permission is exclusive to Super Admin">
                        <Lock size={11} />
                        <span>Super Admin Only</span>
                      </Badge>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title="Users & Permissions"
        subtitle="Create ATS employees, assign ATS recruitment roles, and configure ATS module permissions."
        badge={<Badge tone="mint">{employees.length} ATS users</Badge>}
        actions={
          <Button variant="primary" leftIcon={<UserPlus size={16} />} onClick={openInviteModal}>
            Add Employee
          </Button>
        }
      />

      <div className="master-notice-banner">
        <span>
          <strong>ATS Employee Onboarding Only:</strong> Employees added here receive ATS project
          access based on their selected ATS role and permissions. Delete permission remains
          exclusively with Super Admin.
        </span>
        <Badge tone="navy">Assigned Project: ATS</Badge>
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
              placeholder="Search ATS users by name, email, or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', USER_STATUSES.ACTIVE, USER_STATUSES.INVITED, USER_STATUSES.INACTIVE].map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-pill ${statusFilter === status ? 'filter-pill--active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'ALL' ? 'All Statuses' : status}
                </button>
              ),
            )}
          </div>

          <Select
            aria-label="Filter by ATS role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ height: 36, minWidth: 190 }}
            options={[
              { value: 'ALL', label: 'All ATS Roles' },
              ...ATS_ROLE_OPTIONS.map((r) => ({ value: r.value, label: r.label })),
            ]}
          />
        </div>
      </div>

      <Card title="ATS Users & Role Permissions" icon={<Users size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredEmployees}
          rowKey="id"
          emptyMessage="No ATS employees match the current filters."
        />
      </Card>

      {/* Add / Edit ATS Employee Modal */}
      <Modal
        open={Boolean(editorMode)}
        onClose={() => setEditorMode(null)}
        title={
          editorMode === 'invite'
            ? 'Add Employee (ATS)'
            : `Edit Employee — ${editingEmployee?.fullName}`
        }
        subtitle="Assign ATS role and customize module-level recruitment permissions."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorMode(null)}>
              Cancel
            </Button>
            <Button type="submit" form="employee-editor-form" variant="primary">
              {editorMode === 'invite' ? 'Create Employee & Send Invite' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <form id="employee-editor-form" onSubmit={handleSaveEmployee} className="auth-form">
          {formError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid-2">
            <Input
              label="Employee Name"
              required
              value={formState.fullName}
              onChange={(e) => setFormState((prev) => ({ ...prev, fullName: e.target.value }))}
              placeholder="e.g., Kavya Patel"
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={formState.email}
              onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="name@ashokagroup.com"
              helperText="Ashoka Group employee email (@ashokagroup.com)."
            />
          </div>

          <div className="form-grid-2">
            <Select
              label="Assign Project"
              required
              value={formState.assignedProject}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, assignedProject: e.target.value }))
              }
              options={ASSIGNABLE_PROJECTS.map((p) => ({ value: p.key, label: p.label }))}
              helperText="Currently ATS is the only project available for employee assignment."
            />

            <Select
              label="ATS Role"
              required
              value={formState.role}
              onChange={(e) => handleRoleSelectInForm(e.target.value)}
              options={selectableRoleOptions.map((r) => ({ value: r.value, label: r.label }))}
              helperText="Selecting a role auto-populates its recommended ATS permissions below."
            />
          </div>

          <div className="field">
            <span className="field__label">ATS Workspace Access</span>
            <div className="workspace-radio-grid">
              {WORKSPACE_ASSIGNMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`workspace-radio-card ${
                    formState.workspaceOption === opt.key ? 'workspace-radio-card--active' : ''
                  }`}
                  onClick={() =>
                    setFormState((prev) => ({ ...prev, workspaceOption: opt.key }))
                  }
                >
                  <span className="workspace-radio-card__title">{opt.label}</span>
                  <span className="workspace-radio-card__desc">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span className="field__label">ATS Permissions (View / Create / Edit)</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<RotateCcw size={13} />}
                onClick={() => handleRoleSelectInForm(formState.role)}
              >
                Reset to Role Defaults
              </Button>
            </div>
            {renderAtsPermissionMatrix(
              formState.atsPermissions,
              setFormState,
              formState.role,
            )}
          </div>
        </form>
      </Modal>

      {/* Dedicated Customize Permissions Modal */}
      <Modal
        open={Boolean(permissionEmployee)}
        onClose={() => setPermissionEmployee(null)}
        title={`ATS Permissions — ${permissionEmployee?.fullName}`}
        subtitle="Customize ATS role, workspace assignment, and module-level permissions."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPermissionEmployee(null)}>
              Cancel
            </Button>
            <Button type="submit" form="permissions-only-form" variant="primary">
              Save Permissions
            </Button>
          </>
        }
      >
        <form id="permissions-only-form" onSubmit={handleSavePermissionsOnly} className="auth-form">
          <div className="form-grid-2">
            <Select
              label="ATS Role"
              value={permModalState.role}
              onChange={(e) => {
                const nextRole = e.target.value;
                setPermModalState((prev) => ({
                  ...prev,
                  role: nextRole,
                  atsPermissions: getDefaultAtsPermissionsForRole(nextRole),
                }));
              }}
              options={selectableRoleOptions.map((r) => ({ value: r.value, label: r.label }))}
            />
            <div className="field">
              <span className="field__label">Assigned Project</span>
              <div style={{ paddingTop: 6 }}>
                <Badge tone="mint">ATS — Applicant Tracking System</Badge>
              </div>
            </div>
          </div>

          <div className="field">
            <span className="field__label">Workspace Assignment</span>
            <div className="workspace-radio-grid">
              {WORKSPACE_ASSIGNMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`workspace-radio-card ${
                    permModalState.workspaceOption === opt.key
                      ? 'workspace-radio-card--active'
                      : ''
                  }`}
                  onClick={() =>
                    setPermModalState((prev) => ({ ...prev, workspaceOption: opt.key }))
                  }
                >
                  <span className="workspace-radio-card__title">{opt.label}</span>
                  <span className="workspace-radio-card__desc">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field__label">ATS Module Permissions</span>
            {renderAtsPermissionMatrix(
              permModalState.atsPermissions,
              setPermModalState,
              permModalState.role,
            )}
          </div>
        </form>
      </Modal>

      {/* View Employee Modal */}
      <Modal
        open={Boolean(viewEmployee)}
        onClose={() => setViewEmployee(null)}
        title={viewEmployee ? `${viewEmployee.fullName} — ATS Profile` : 'Employee Profile'}
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                const target = viewEmployee;
                setViewEmployee(null);
                openPermissionsModal(target);
              }}
            >
              Edit Permissions
            </Button>
            <Button variant="primary" onClick={() => setViewEmployee(null)}>
              Close
            </Button>
          </>
        }
      >
        {viewEmployee && (
          <>
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Email Address</div>
                <div className="detail-item__value">{viewEmployee.email}</div>
              </div>
              <div>
                <div className="detail-item__label">Assigned Project</div>
                <div className="detail-item__value">ATS — Applicant Tracking System</div>
              </div>
              <div>
                <div className="detail-item__label">ATS Role &amp; Status</div>
                <div className="detail-item__value">
                  {viewEmployee.roleLabel} &middot; {viewEmployee.status}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Workspace Access</div>
                <div className="detail-item__value">
                  {getWorkspaceAssignmentLabel(viewEmployee.workspaceIds)}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Delete Authority</div>
                <div className="detail-item__value">
                  {viewEmployee.role === USER_ROLES.SUPER_ADMIN
                    ? 'Allowed (Super Admin)'
                    : 'Super Admin Exclusive'}
                </div>
              </div>
              <div>
                <div className="detail-item__label">Created On</div>
                <div className="detail-item__value">{formatDateTime(viewEmployee.createdAt)}</div>
              </div>
            </div>

            <div>
              <div className="detail-item__label" style={{ marginBottom: 8 }}>
                ATS Module Permissions Breakdown
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ATS_PERMISSION_MODULES.map((mod) => {
                  const isTargetSuper = viewEmployee.role === USER_ROLES.SUPER_ADMIN;
                  const p = viewEmployee.atsPermissions?.[mod.key] || {};
                  const active = isTargetSuper || p.view || p.create || p.edit;
                  return (
                    <div
                      key={mod.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <strong style={{ fontSize: 13 }}>{mod.label}</strong>
                      {active ? (
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                          {(isTargetSuper || p.view) && <Badge tone="info">View</Badge>}
                          {mod.supportsCreate && (isTargetSuper || p.create) && (
                            <Badge tone="mint">Create</Badge>
                          )}
                          {mod.supportsEdit && (isTargetSuper || p.edit) && (
                            <Badge tone="purple">Edit</Badge>
                          )}
                          {isTargetSuper && <Badge tone="green">Delete</Badge>}
                        </div>
                      ) : (
                        <Badge tone="neutral">No Access</Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </Modal>

      {/* Super Admin Delete Employee Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Employee Account"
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
                deleteEmployee(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Delete Employee
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Remove <strong>{deleteTarget?.fullName}</strong> ({deleteTarget?.email}) from Ashoka Group
          Master App?
        </p>
      </Modal>
    </div>
  );
}
