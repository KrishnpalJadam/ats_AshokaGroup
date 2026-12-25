import { ROLE_PERMISSIONS } from '../mock/permissions';
import { ATS_PERMISSION_MODULES, USER_ROLES, WORKSPACE_IDS } from '../types';

export function getUserPermissions(user) {
  if (!user || !user.role) return [];
  const normalizedRole = String(user.role).toUpperCase();
  return ROLE_PERMISSIONS[normalizedRole] || ROLE_PERMISSIONS[user.role] || [];
}

export function hasPermission(user, permission) {
  if (!permission) return true;
  const permissions = getUserPermissions(user);
  return permissions.includes(permission);
}

export function canAccessWorkspace(user, workspaceId) {
  if (!user || !Array.isArray(user.workspaceIds)) return false;
  return user.workspaceIds.includes(workspaceId);
}

export function isSuperAdmin(user) {
  return String(user?.role || '').toUpperCase() === USER_ROLES.SUPER_ADMIN;
}

export function canManageUsers(user) {
  const role = String(user?.role || '').toUpperCase();
  return (
    role === USER_ROLES.SUPER_ADMIN ||
    role === USER_ROLES.HR_MANAGER ||
    role === USER_ROLES.HR_HEAD
  );
}

/**
 * Generates default View / Create / Edit permissions across the 9 ATS modules
 * based on the selected ATS role. Delete remains strictly Super Admin exclusive.
 */
export function getDefaultAtsPermissionsForRole(role) {
  const buildMap = (overrides = {}, defaults = { view: false, create: false, edit: false }) =>
    ATS_PERMISSION_MODULES.reduce((acc, mod) => {
      const target = overrides[mod.key] || defaults;
      acc[mod.key] = {
        view: Boolean(target.view),
        create: mod.supportsCreate ? Boolean(target.create) : false,
        edit: mod.supportsEdit ? Boolean(target.edit) : false,
      };
      return acc;
    }, {});

  switch (role) {
    case USER_ROLES.SUPER_ADMIN:
    case USER_ROLES.HR_MANAGER:
    case USER_ROLES.HR_HEAD:
    case USER_ROLES.MASTER_ADMIN:
      return buildMap(
        {
          reports: { view: true, create: false, edit: false },
          settings: {
            view: true,
            create: false,
            edit: role === USER_ROLES.SUPER_ADMIN || role === USER_ROLES.HR_MANAGER || role === USER_ROLES.HR_HEAD,
          },
        },
        { view: true, create: true, edit: true },
      );

    case USER_ROLES.HR_EXECUTIVE:
    case USER_ROLES.INTERNAL_RECRUITER:
      return buildMap({
        jobs: { view: true, create: true, edit: true },
        candidates: { view: true, create: true, edit: true },
        pipeline: { view: true, create: true, edit: true },
        assessments: { view: true, create: true, edit: true },
        interviews: { view: true, create: true, edit: true },
        offers: { view: true, create: true, edit: true },
        notifications: { view: true, create: true, edit: false },
        reports: { view: true, create: false, edit: false },
        settings: { view: false, create: false, edit: false },
      });

    case USER_ROLES.HIRING_MANAGER:
      return buildMap({
        jobs: { view: true, create: true, edit: false },
        candidates: { view: true, create: false, edit: false },
        pipeline: { view: true, create: false, edit: true },
        assessments: { view: true, create: false, edit: false },
        interviews: { view: true, create: true, edit: true },
        offers: { view: true, create: false, edit: false },
        notifications: { view: true, create: false, edit: false },
        reports: { view: true, create: false, edit: false },
        settings: { view: false, create: false, edit: false },
      });

    case USER_ROLES.INTERVIEWER:
      return buildMap({
        jobs: { view: true, create: false, edit: false },
        candidates: { view: true, create: false, edit: false },
        pipeline: { view: true, create: false, edit: false },
        assessments: { view: true, create: false, edit: true },
        interviews: { view: true, create: false, edit: true },
        offers: { view: false, create: false, edit: false },
        notifications: { view: true, create: false, edit: false },
        reports: { view: false, create: false, edit: false },
        settings: { view: false, create: false, edit: false },
      });

    case USER_ROLES.FRANCHISE_ADMIN:
      return buildMap({
        jobs: { view: true, create: true, edit: true },
        candidates: { view: true, create: true, edit: true },
        pipeline: { view: true, create: true, edit: true },
        assessments: { view: true, create: true, edit: true },
        interviews: { view: true, create: true, edit: true },
        offers: { view: true, create: true, edit: true },
        notifications: { view: true, create: true, edit: true },
        reports: { view: true, create: false, edit: false },
        settings: { view: true, create: false, edit: false },
      });

    case USER_ROLES.FRANCHISE_MANAGER:
    case USER_ROLES.FRANCHISE_RECRUITER:
      return buildMap({
        jobs: { view: true, create: true, edit: true },
        candidates: { view: true, create: true, edit: true },
        pipeline: { view: true, create: false, edit: true },
        assessments: { view: true, create: false, edit: false },
        interviews: { view: true, create: true, edit: true },
        offers: { view: true, create: false, edit: true },
        notifications: { view: true, create: true, edit: false },
        reports: { view: true, create: false, edit: false },
        settings: { view: false, create: false, edit: false },
      });

    default:
      return buildMap();
  }
}

export function summarizeAtsModulePermissions(atsPermissions = {}) {
  const entries = Object.values(atsPermissions || {});
  return {
    view: entries.some((item) => Boolean(item?.view)),
    create: entries.some((item) => Boolean(item?.create)),
    edit: entries.some((item) => Boolean(item?.edit)),
  };
}

/**
 * Resolves module-level permissions (View, Create, Edit, Delete) for a user.
 * Delete remains strictly exclusive to Super Admin.
 */
export function getUserModulePermission(user, moduleKey) {
  if (!user || !moduleKey) {
    return { view: false, create: false, edit: false, delete: false, hasAccess: false };
  }

  if (isSuperAdmin(user)) {
    return { view: true, create: true, edit: true, delete: true, hasAccess: true };
  }

  const perms = user.modulePermissions?.[moduleKey] || {};
  const view = Boolean(perms.view);
  const create = Boolean(perms.create);
  const edit = Boolean(perms.edit);

  return {
    view,
    create,
    edit,
    delete: false,
    hasAccess: view || create || edit,
  };
}

export function hasModuleAccess(user, moduleKey) {
  return getUserModulePermission(user, moduleKey).hasAccess;
}

export function getWorkspaceAssignmentLabel(workspaceIds = []) {
  const hasInternal = workspaceIds.includes(WORKSPACE_IDS.ASHOKA_INTERNAL);
  const hasFranchise = workspaceIds.includes(WORKSPACE_IDS.EXTERNAL_FRANCHISE);

  if (hasInternal && hasFranchise) return 'Both Workspaces';
  if (hasInternal) return 'Ashoka Internal';
  if (hasFranchise) return 'External Franchise / Client';
  return 'Unassigned';
}
