import { useCallback, useMemo, useState } from 'react';
import { ROUTES } from '../config/routes';
import { useAuth } from '../hooks/useAuth';
import {
  MOCK_MASTER_ACTIVITIES,
  MOCK_PROJECTS,
  MOCK_SOFTWARE_MODULES,
  MOCK_USERS,
} from '../mock';
import {
  ACTIVITY_CATEGORIES,
  ATS_ROLE_OPTIONS,
  MODULE_STATUSES,
  PROJECT_STATUSES,
  SOFTWARE_MODULE_KEYS,
  USER_ROLES,
  USER_STATUSES,
  WORKSPACE_IDS,
} from '../types';
import {
  getDefaultAtsPermissionsForRole,
  getInitials,
  getStorageItem,
  getWorkspaceAssignmentLabel,
  isSuperAdmin,
  setStorageItem,
  summarizeAtsModulePermissions,
} from '../utils';
import { MasterAppContext } from './contexts';

const MODULES_STORAGE_KEY = 'ashoka_master_modules_v2';
const PROJECTS_STORAGE_KEY = 'ashoka_master_projects_v2';
const EMPLOYEES_STORAGE_KEY = 'ashoka_master_employees_v2';
const ACTIVITIES_STORAGE_KEY = 'ashoka_master_activities_v2';

const AVATAR_COLORS = ['#236B57', '#1D5CC6', '#6D4AFF', '#172B40', '#B4690E'];

function getRoleLabel(role) {
  const matched = ATS_ROLE_OPTIONS.find((item) => item.value === role);
  if (matched) return matched.label;
  switch (role) {
    case USER_ROLES.HR_HEAD:
      return 'HR Manager';
    case USER_ROLES.INTERNAL_RECRUITER:
      return 'HR Executive / Recruiter';
    case USER_ROLES.FRANCHISE_RECRUITER:
      return 'Franchise Manager';
    case USER_ROLES.MASTER_ADMIN:
      return 'Super Admin';
    default:
      return 'ATS Employee';
  }
}

export function MasterAppProvider({ children }) {
  const { user, updateCurrentUser } = useAuth();

  const [softwareModules, setSoftwareModules] = useState(() =>
    getStorageItem(MODULES_STORAGE_KEY, MOCK_SOFTWARE_MODULES),
  );
  const [projects, setProjects] = useState(() =>
    getStorageItem(PROJECTS_STORAGE_KEY, MOCK_PROJECTS),
  );
  const [employees, setEmployees] = useState(() =>
    getStorageItem(EMPLOYEES_STORAGE_KEY, MOCK_USERS),
  );
  const [activities, setActivities] = useState(() =>
    getStorageItem(ACTIVITIES_STORAGE_KEY, MOCK_MASTER_ACTIVITIES),
  );

  const appendActivity = useCallback(
    ({ action, category, description, targetName }) => {
      const entry = {
        id: `mact-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        action,
        category,
        description,
        actorName: user?.fullName || 'Super Admin',
        actorRole: user?.roleLabel || 'Admin',
        targetName,
        timestamp: new Date().toISOString(),
      };
      setActivities((prev) => {
        const next = [entry, ...prev];
        setStorageItem(ACTIVITIES_STORAGE_KEY, next);
        return next;
      });
    },
    [user],
  );

  // Central Project Management (My Projects)
  const addProject = useCallback(
    (payload) => {
      const cleanName = (payload.name || '').trim();
      const initials = getInitials(cleanName || 'AG');
      const newProject = {
        id: `proj-${Date.now()}`,
        name: cleanName,
        description: (payload.description || '').trim(),
        url: (payload.url || '').trim(),
        logoUrl: payload.logoUrl || '',
        logoText: (payload.logoText || initials).trim().slice(0, 3).toUpperCase(),
        logoBg: payload.logoBg || AVATAR_COLORS[projects.length % AVATAR_COLORS.length],
        status: payload.status || PROJECT_STATUSES.ACTIVE,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.fullName || 'Super Admin',
      };

      setProjects((prev) => {
        const next = [...prev, newProject];
        setStorageItem(PROJECTS_STORAGE_KEY, next);
        return next;
      });

      appendActivity({
        action: 'Project added',
        category: ACTIVITY_CATEGORIES.PROJECT,
        description: `Added project "${newProject.name}" (${newProject.status}) to My Projects.`,
        targetName: newProject.name,
      });

      return newProject;
    },
    [projects.length, user, appendActivity],
  );

  const updateProject = useCallback(
    (projectId, payload) => {
      let updatedProject = null;
      setProjects((prev) => {
        const next = prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          const nextName = payload.name !== undefined ? payload.name.trim() : proj.name;
          updatedProject = {
            ...proj,
            name: nextName,
            description:
              payload.description !== undefined ? payload.description.trim() : proj.description,
            url: payload.url !== undefined ? payload.url.trim() : proj.url,
            logoUrl: payload.logoUrl !== undefined ? payload.logoUrl : proj.logoUrl,
            logoText:
              payload.logoText !== undefined
                ? payload.logoText.trim().slice(0, 3).toUpperCase() || getInitials(nextName)
                : proj.logoText,
            status: payload.status || proj.status,
            updatedAt: new Date().toISOString(),
            updatedBy: user?.fullName || 'Super Admin',
          };
          return updatedProject;
        });
        setStorageItem(PROJECTS_STORAGE_KEY, next);
        return next;
      });

      if (updatedProject) {
        appendActivity({
          action: 'Project updated',
          category: ACTIVITY_CATEGORIES.PROJECT,
          description: `Updated "${updatedProject.name}" (${updatedProject.status}) in My Projects.`,
          targetName: updatedProject.name,
        });
      }

      return updatedProject;
    },
    [user, appendActivity],
  );

  const toggleProjectStatus = useCallback(
    (projectId) => {
      let toggled = null;
      setProjects((prev) => {
        const next = prev.map((proj) => {
          if (proj.id !== projectId) return proj;
          const nextStatus =
            proj.status === PROJECT_STATUSES.ACTIVE
              ? PROJECT_STATUSES.INACTIVE
              : PROJECT_STATUSES.ACTIVE;
          toggled = {
            ...proj,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
            updatedBy: user?.fullName || 'Super Admin',
          };
          return toggled;
        });
        setStorageItem(PROJECTS_STORAGE_KEY, next);
        return next;
      });

      if (toggled) {
        appendActivity({
          action: 'Project status changed',
          category: ACTIVITY_CATEGORIES.PROJECT,
          description: `Marked "${toggled.name}" as ${toggled.status}.`,
          targetName: toggled.name,
        });
      }
    },
    [user, appendActivity],
  );

  const deleteProject = useCallback(
    (projectId) => {
      if (!isSuperAdmin(user)) return false;
      const target = projects.find((proj) => proj.id === projectId);
      if (!target) return false;

      setProjects((prev) => {
        const next = prev.filter((proj) => proj.id !== projectId);
        setStorageItem(PROJECTS_STORAGE_KEY, next);
        return next;
      });

      appendActivity({
        action: 'Project removed',
        category: ACTIVITY_CATEGORIES.PROJECT,
        description: `Deleted project "${target.name}" (Super Admin exclusive action).`,
        targetName: target.name,
      });

      return true;
    },
    [user, projects, appendActivity],
  );

  // Legacy Software Module helpers retained for compatibility
  const addSoftwareModule = useCallback(
    (payload) => {
      const slug = (payload.name || 'module')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const newModule = {
        id: `mod-${Date.now()}`,
        key: slug || `mod-${Date.now()}`,
        name: payload.name.trim(),
        description: payload.description.trim(),
        url: (payload.url || '').trim(),
        isInternalRoute: false,
        icon: payload.icon || 'Layers',
        status: payload.status || MODULE_STATUSES.ACTIVE,
        category: payload.category || 'Operations',
        updatedAt: new Date().toISOString(),
        updatedBy: user?.fullName || 'Super Admin',
      };

      setSoftwareModules((prev) => {
        const next = [...prev, newModule];
        setStorageItem(MODULES_STORAGE_KEY, next);
        return next;
      });
      return newModule;
    },
    [user],
  );

  const updateSoftwareModule = useCallback(
    (moduleId, payload) => {
      let updatedModule = null;
      setSoftwareModules((prev) => {
        const next = prev.map((mod) => {
          if (mod.id !== moduleId) return mod;
          updatedModule = {
            ...mod,
            ...payload,
            updatedAt: new Date().toISOString(),
            updatedBy: user?.fullName || 'Super Admin',
          };
          return updatedModule;
        });
        setStorageItem(MODULES_STORAGE_KEY, next);
        return next;
      });
      return updatedModule;
    },
    [user],
  );

  const toggleSoftwareModuleStatus = useCallback(
    (moduleId) => {
      setSoftwareModules((prev) => {
        const next = prev.map((mod) =>
          mod.id === moduleId
            ? {
                ...mod,
                status:
                  mod.status === MODULE_STATUSES.ACTIVE
                    ? MODULE_STATUSES.INACTIVE
                    : MODULE_STATUSES.ACTIVE,
                updatedAt: new Date().toISOString(),
                updatedBy: user?.fullName || 'Super Admin',
              }
            : mod,
        );
        setStorageItem(MODULES_STORAGE_KEY, next);
        return next;
      });
    },
    [user],
  );

  const deleteSoftwareModule = useCallback(
    (moduleId) => {
      if (!isSuperAdmin(user)) return false;
      setSoftwareModules((prev) => {
        const next = prev.filter((mod) => mod.id !== moduleId);
        setStorageItem(MODULES_STORAGE_KEY, next);
        return next;
      });
      return true;
    },
    [user],
  );

  // ATS-Only Employee Management
  const inviteEmployee = useCallback(
    (payload) => {
      const cleanName = payload.fullName.trim();
      const parts = cleanName.split(/\s+/);
      const role = payload.role || USER_ROLES.HR_EXECUTIVE;
      const roleInfo = ATS_ROLE_OPTIONS.find((item) => item.value === role);
      const workspaceIds =
        Array.isArray(payload.workspaceIds) && payload.workspaceIds.length > 0
          ? payload.workspaceIds
          : roleInfo?.defaultWorkspaceIds || [WORKSPACE_IDS.ASHOKA_INTERNAL];

      const atsPermissions =
        payload.atsPermissions || getDefaultAtsPermissionsForRole(role);

      const newEmployee = {
        id: `usr-${Date.now()}`,
        firstName: parts[0] || 'Ashoka',
        lastName: parts.slice(1).join(' ') || 'Employee',
        fullName: cleanName,
        initials: getInitials(cleanName),
        email: payload.email.trim().toLowerCase(),
        phone: (payload.phone || '').trim() || '+91 98201 00000',
        role,
        roleLabel: getRoleLabel(role),
        designation: (payload.designation || '').trim() || getRoleLabel(role),
        department: (payload.department || '').trim() || 'Human Resources',
        employeeType: 'Ashoka Group Employee',
        assignedProject: 'ATS',
        workspaceIds,
        defaultWorkspaceId: workspaceIds[0],
        defaultRoute:
          role === USER_ROLES.SUPER_ADMIN ? ROUTES.MASTER_DASHBOARD : ROUTES.ATS_DASHBOARD,
        atsPermissions,
        modulePermissions: {
          [SOFTWARE_MODULE_KEYS.ATS]: summarizeAtsModulePermissions(atsPermissions),
        },
        status: USER_STATUSES.INVITED,
        avatarBg: AVATAR_COLORS[employees.length % AVATAR_COLORS.length],
        createdAt: new Date().toISOString(),
        lastLoginAt: '',
      };

      setEmployees((prev) => {
        const next = [newEmployee, ...prev];
        setStorageItem(EMPLOYEES_STORAGE_KEY, next);
        return next;
      });

      appendActivity({
        action: 'ATS employee invited',
        category: ACTIVITY_CATEGORIES.EMPLOYEE,
        description: `Invited ${newEmployee.fullName} (${newEmployee.email}) to ATS as ${
          newEmployee.roleLabel
        } (${getWorkspaceAssignmentLabel(workspaceIds)}).`,
        targetName: newEmployee.fullName,
      });

      return newEmployee;
    },
    [employees.length, appendActivity],
  );

  const updateEmployee = useCallback(
    (employeeId, payload) => {
      let updatedEmployee = null;
      setEmployees((prev) => {
        const next = prev.map((emp) => {
          if (emp.id !== employeeId) return emp;
          const cleanName = (payload.fullName || emp.fullName).trim();
          const parts = cleanName.split(/\s+/);
          const nextWorkspaces =
            Array.isArray(payload.workspaceIds) && payload.workspaceIds.length > 0
              ? payload.workspaceIds
              : emp.workspaceIds;
          const nextRole = payload.role || emp.role;
          const nextAtsPerms =
            payload.atsPermissions ||
            emp.atsPermissions ||
            getDefaultAtsPermissionsForRole(nextRole);

          updatedEmployee = {
            ...emp,
            firstName: parts[0] || emp.firstName,
            lastName: parts.slice(1).join(' ') || '',
            fullName: cleanName,
            initials: getInitials(cleanName),
            email: payload.email ? payload.email.trim().toLowerCase() : emp.email,
            phone: payload.phone !== undefined ? payload.phone.trim() : emp.phone,
            designation:
              payload.designation !== undefined ? payload.designation.trim() : emp.designation,
            department:
              payload.department !== undefined ? payload.department.trim() : emp.department,
            role: nextRole,
            roleLabel: getRoleLabel(nextRole),
            assignedProject: 'ATS',
            workspaceIds: nextWorkspaces,
            defaultWorkspaceId: nextWorkspaces.includes(emp.defaultWorkspaceId)
              ? emp.defaultWorkspaceId
              : nextWorkspaces[0],
            atsPermissions: nextAtsPerms,
            modulePermissions: {
              [SOFTWARE_MODULE_KEYS.ATS]: summarizeAtsModulePermissions(nextAtsPerms),
            },
          };
          return updatedEmployee;
        });
        setStorageItem(EMPLOYEES_STORAGE_KEY, next);
        return next;
      });

      if (updatedEmployee) {
        updateCurrentUser(updatedEmployee);
        appendActivity({
          action: 'ATS permissions updated',
          category: ACTIVITY_CATEGORIES.PERMISSION,
          description: `Updated ATS role (${updatedEmployee.roleLabel}) and module permissions for ${updatedEmployee.fullName}.`,
          targetName: updatedEmployee.fullName,
        });
      }

      return updatedEmployee;
    },
    [updateCurrentUser, appendActivity],
  );

  const updateEmployeePermissions = useCallback(
    (employeeId, { workspaceIds, atsPermissions, role }) => {
      let updatedEmployee = null;
      setEmployees((prev) => {
        const next = prev.map((emp) => {
          if (emp.id !== employeeId) return emp;
          const nextWorkspaces =
            Array.isArray(workspaceIds) && workspaceIds.length > 0
              ? workspaceIds
              : emp.workspaceIds;
          const nextRole = role || emp.role;
          const nextAtsPerms = atsPermissions || emp.atsPermissions || {};

          updatedEmployee = {
            ...emp,
            role: nextRole,
            roleLabel: getRoleLabel(nextRole),
            assignedProject: 'ATS',
            workspaceIds: nextWorkspaces,
            defaultWorkspaceId: nextWorkspaces.includes(emp.defaultWorkspaceId)
              ? emp.defaultWorkspaceId
              : nextWorkspaces[0],
            atsPermissions: nextAtsPerms,
            modulePermissions: {
              [SOFTWARE_MODULE_KEYS.ATS]: summarizeAtsModulePermissions(nextAtsPerms),
            },
          };
          return updatedEmployee;
        });
        setStorageItem(EMPLOYEES_STORAGE_KEY, next);
        return next;
      });

      if (updatedEmployee) {
        updateCurrentUser(updatedEmployee);
        appendActivity({
          action: 'ATS module permissions changed',
          category: ACTIVITY_CATEGORIES.PERMISSION,
          description: `Updated ATS permissions and ${getWorkspaceAssignmentLabel(
            updatedEmployee.workspaceIds,
          )} access for ${updatedEmployee.fullName}.`,
          targetName: updatedEmployee.fullName,
        });
      }

      return updatedEmployee;
    },
    [updateCurrentUser, appendActivity],
  );

  const toggleEmployeeStatus = useCallback(
    (employeeId) => {
      let updatedEmployee = null;
      setEmployees((prev) => {
        const next = prev.map((emp) => {
          if (emp.id !== employeeId) return emp;
          const nextStatus =
            emp.status === USER_STATUSES.ACTIVE
              ? USER_STATUSES.INACTIVE
              : USER_STATUSES.ACTIVE;
          updatedEmployee = {
            ...emp,
            status: nextStatus,
          };
          return updatedEmployee;
        });
        setStorageItem(EMPLOYEES_STORAGE_KEY, next);
        return next;
      });

      if (updatedEmployee) {
        appendActivity({
          action:
            updatedEmployee.status === USER_STATUSES.ACTIVE
              ? 'Employee activated'
              : 'Employee deactivated',
          category: ACTIVITY_CATEGORIES.EMPLOYEE,
          description: `${
            updatedEmployee.status === USER_STATUSES.ACTIVE ? 'Activated' : 'Deactivated'
          } ATS employee account for ${updatedEmployee.fullName}.`,
          targetName: updatedEmployee.fullName,
        });
      }
    },
    [appendActivity],
  );

  const deleteEmployee = useCallback(
    (employeeId) => {
      if (!isSuperAdmin(user)) return false;
      if (user?.id === employeeId) return false;

      const target = employees.find((emp) => emp.id === employeeId);
      if (!target) return false;

      setEmployees((prev) => {
        const next = prev.filter((emp) => emp.id !== employeeId);
        setStorageItem(EMPLOYEES_STORAGE_KEY, next);
        return next;
      });

      appendActivity({
        action: 'Employee removed',
        category: ACTIVITY_CATEGORIES.EMPLOYEE,
        description: `Deleted ATS employee record for ${target.fullName} (Super Admin exclusive action).`,
        targetName: target.fullName,
      });

      return true;
    },
    [user, employees, appendActivity],
  );

  const resetMasterDemoData = useCallback(() => {
    setSoftwareModules(MOCK_SOFTWARE_MODULES);
    setProjects(MOCK_PROJECTS);
    setEmployees(MOCK_USERS);
    setActivities(MOCK_MASTER_ACTIVITIES);
    setStorageItem(MODULES_STORAGE_KEY, MOCK_SOFTWARE_MODULES);
    setStorageItem(PROJECTS_STORAGE_KEY, MOCK_PROJECTS);
    setStorageItem(EMPLOYEES_STORAGE_KEY, MOCK_USERS);
    setStorageItem(ACTIVITIES_STORAGE_KEY, MOCK_MASTER_ACTIVITIES);
  }, []);

  const value = useMemo(
    () => ({
      softwareModules,
      projects,
      employees,
      activities,
      addProject,
      updateProject,
      toggleProjectStatus,
      deleteProject,
      addSoftwareModule,
      updateSoftwareModule,
      toggleSoftwareModuleStatus,
      deleteSoftwareModule,
      inviteEmployee,
      updateEmployee,
      updateEmployeePermissions,
      toggleEmployeeStatus,
      deleteEmployee,
      resetMasterDemoData,
    }),
    [
      softwareModules,
      projects,
      employees,
      activities,
      addProject,
      updateProject,
      toggleProjectStatus,
      deleteProject,
      addSoftwareModule,
      updateSoftwareModule,
      toggleSoftwareModuleStatus,
      deleteSoftwareModule,
      inviteEmployee,
      updateEmployee,
      updateEmployeePermissions,
      toggleEmployeeStatus,
      deleteEmployee,
      resetMasterDemoData,
    ],
  );

  return <MasterAppContext.Provider value={value}>{children}</MasterAppContext.Provider>;
}
