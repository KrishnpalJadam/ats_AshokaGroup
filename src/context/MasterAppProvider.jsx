import { useCallback, useEffect, useMemo, useState } from 'react';
import { ROUTES } from '../config/routes';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../services/api';
import {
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
  isSuperAdmin,
  summarizeAtsModulePermissions,
} from '../utils';
import { MasterAppContext } from './contexts';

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
  const { user, isAuthenticated, updateCurrentUser } = useAuth();

  const [softwareModules, setSoftwareModules] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshMasterData = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await apiRequest('/master/bootstrap');
      setSoftwareModules(data.softwareModules || []);
      setProjects(data.projects || []);
      setEmployees(data.employees || []);
      setActivities(data.activities || []);
    } catch (err) {
      console.error('Failed to load Master App data:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSoftwareModules([]);
      setProjects([]);
      setEmployees([]);
      setActivities([]);
      return;
    }
    refreshMasterData();
  }, [isAuthenticated, refreshMasterData]);

  // Central Project Management (My Projects)
  const addProject = useCallback(
    (payload) => {
      const cleanName = (payload.name || '').trim();
      const initials = getInitials(cleanName || 'AG');
      const tempId = `proj-temp-${Date.now()}`;
      const optimisticProject = {
        id: tempId,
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

      setProjects((prev) => [optimisticProject, ...prev]);

      apiRequest('/master/projects', { method: 'POST', body: payload })
        .then((res) => {
          if (res?.project) {
            setProjects((prev) =>
              prev.map((item) => (item.id === tempId ? res.project : item)),
            );
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to add project:', err);
          refreshMasterData();
        });

      return optimisticProject;
    },
    [projects.length, user, refreshMasterData],
  );

  const updateProject = useCallback(
    (projectId, payload) => {
      let updatedProject = null;
      setProjects((prev) =>
        prev.map((proj) => {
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
        }),
      );

      apiRequest(`/master/projects/${projectId}`, { method: 'PATCH', body: payload })
        .then((res) => {
          if (res?.project) {
            setProjects((prev) =>
              prev.map((item) => (item.id === projectId ? res.project : item)),
            );
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to update project:', err);
          refreshMasterData();
        });

      return updatedProject;
    },
    [user, refreshMasterData],
  );

  const toggleProjectStatus = useCallback(
    (projectId) => {
      setProjects((prev) =>
        prev.map((proj) =>
          proj.id === projectId
            ? {
                ...proj,
                status:
                  proj.status === PROJECT_STATUSES.ACTIVE
                    ? PROJECT_STATUSES.INACTIVE
                    : PROJECT_STATUSES.ACTIVE,
                updatedAt: new Date().toISOString(),
                updatedBy: user?.fullName || 'Super Admin',
              }
            : proj,
        ),
      );

      apiRequest(`/master/projects/${projectId}/toggle-status`, { method: 'POST' })
        .then((res) => {
          if (res?.project) {
            setProjects((prev) =>
              prev.map((item) => (item.id === projectId ? res.project : item)),
            );
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to toggle project status:', err);
          refreshMasterData();
        });
    },
    [user, refreshMasterData],
  );

  const deleteProject = useCallback(
    (projectId) => {
      if (!isSuperAdmin(user)) return false;
      setProjects((prev) => prev.filter((proj) => proj.id !== projectId));

      apiRequest(`/master/projects/${projectId}`, { method: 'DELETE' })
        .then((res) => {
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to delete project:', err);
          refreshMasterData();
        });

      return true;
    },
    [user, refreshMasterData],
  );

  // Software Modules
  const addSoftwareModule = useCallback(
    (payload) => {
      const slug = (payload.name || 'module')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const tempId = `mod-temp-${Date.now()}`;
      const newModule = {
        id: tempId,
        key: slug || tempId,
        name: payload.name.trim(),
        description: (payload.description || '').trim(),
        url: (payload.url || '').trim(),
        isInternalRoute: false,
        icon: payload.icon || 'Layers',
        status: payload.status || MODULE_STATUSES.ACTIVE,
        category: payload.category || 'Operations',
        updatedAt: new Date().toISOString(),
        updatedBy: user?.fullName || 'Super Admin',
      };

      setSoftwareModules((prev) => [...prev, newModule]);

      apiRequest('/master/modules', { method: 'POST', body: payload })
        .then((res) => {
          if (res?.module) {
            setSoftwareModules((prev) =>
              prev.map((m) => (m.id === tempId ? res.module : m)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to add software module:', err);
          refreshMasterData();
        });

      return newModule;
    },
    [user, refreshMasterData],
  );

  const updateSoftwareModule = useCallback(
    (moduleId, payload) => {
      let updatedModule = null;
      setSoftwareModules((prev) =>
        prev.map((mod) => {
          if (mod.id !== moduleId) return mod;
          updatedModule = {
            ...mod,
            ...payload,
            updatedAt: new Date().toISOString(),
            updatedBy: user?.fullName || 'Super Admin',
          };
          return updatedModule;
        }),
      );

      apiRequest(`/master/modules/${moduleId}`, { method: 'PATCH', body: payload })
        .then((res) => {
          if (res?.module) {
            setSoftwareModules((prev) =>
              prev.map((m) => (m.id === moduleId ? res.module : m)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to update software module:', err);
          refreshMasterData();
        });

      return updatedModule;
    },
    [user, refreshMasterData],
  );

  const toggleSoftwareModuleStatus = useCallback(
    (moduleId) => {
      setSoftwareModules((prev) =>
        prev.map((mod) =>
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
        ),
      );

      apiRequest(`/master/modules/${moduleId}/toggle-status`, { method: 'POST' })
        .then((res) => {
          if (res?.module) {
            setSoftwareModules((prev) =>
              prev.map((m) => (m.id === moduleId ? res.module : m)),
            );
          }
        })
        .catch((err) => {
          console.error('Failed to toggle software module status:', err);
          refreshMasterData();
        });
    },
    [user, refreshMasterData],
  );

  const deleteSoftwareModule = useCallback(
    (moduleId) => {
      if (!isSuperAdmin(user)) return false;
      setSoftwareModules((prev) => prev.filter((mod) => mod.id !== moduleId));
      apiRequest(`/master/modules/${moduleId}`, { method: 'DELETE' }).catch((err) => {
        console.error('Failed to delete software module:', err);
        refreshMasterData();
      });
      return true;
    },
    [user, refreshMasterData],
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

      const tempId = `usr-temp-${Date.now()}`;
      const optimisticEmployee = {
        id: tempId,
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

      setEmployees((prev) => [optimisticEmployee, ...prev]);

      apiRequest('/master/employees', {
        method: 'POST',
        body: { ...payload, workspaceIds, atsPermissions },
      })
        .then((res) => {
          if (res?.employee) {
            setEmployees((prev) =>
              prev.map((e) => (e.id === tempId ? res.employee : e)),
            );
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to invite employee:', err);
          refreshMasterData();
        });

      return optimisticEmployee;
    },
    [employees.length, refreshMasterData],
  );

  const updateEmployee = useCallback(
    (employeeId, payload) => {
      let updatedEmployee = null;
      setEmployees((prev) =>
        prev.map((emp) => {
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
        }),
      );

      if (updatedEmployee) {
        updateCurrentUser(updatedEmployee);
      }

      apiRequest(`/master/employees/${employeeId}`, { method: 'PATCH', body: payload })
        .then((res) => {
          if (res?.employee) {
            setEmployees((prev) =>
              prev.map((e) => (e.id === employeeId ? res.employee : e)),
            );
            updateCurrentUser(res.employee);
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to update employee:', err);
          refreshMasterData();
        });

      return updatedEmployee;
    },
    [updateCurrentUser, refreshMasterData],
  );

  const updateEmployeePermissions = useCallback(
    (employeeId, { workspaceIds, atsPermissions, role }) => {
      let updatedEmployee = null;
      setEmployees((prev) =>
        prev.map((emp) => {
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
        }),
      );

      if (updatedEmployee) {
        updateCurrentUser(updatedEmployee);
      }

      apiRequest(`/master/employees/${employeeId}/permissions`, {
        method: 'PATCH',
        body: { workspaceIds, atsPermissions, role },
      })
        .then((res) => {
          if (res?.employee) {
            setEmployees((prev) =>
              prev.map((e) => (e.id === employeeId ? res.employee : e)),
            );
            updateCurrentUser(res.employee);
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to update employee permissions:', err);
          refreshMasterData();
        });

      return updatedEmployee;
    },
    [updateCurrentUser, refreshMasterData],
  );

  const toggleEmployeeStatus = useCallback(
    (employeeId) => {
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === employeeId
            ? {
                ...emp,
                status:
                  emp.status === USER_STATUSES.ACTIVE
                    ? USER_STATUSES.INACTIVE
                    : USER_STATUSES.ACTIVE,
              }
            : emp,
        ),
      );

      apiRequest(`/master/employees/${employeeId}/toggle-status`, { method: 'POST' })
        .then((res) => {
          if (res?.employee) {
            setEmployees((prev) =>
              prev.map((e) => (e.id === employeeId ? res.employee : e)),
            );
          }
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to toggle employee status:', err);
          refreshMasterData();
        });
    },
    [refreshMasterData],
  );

  const deleteEmployee = useCallback(
    (employeeId) => {
      if (!isSuperAdmin(user)) return false;
      if (user?.id === employeeId) return false;

      setEmployees((prev) => prev.filter((emp) => emp.id !== employeeId));

      apiRequest(`/master/employees/${employeeId}`, { method: 'DELETE' })
        .then((res) => {
          if (res?.activity) {
            setActivities((prev) => [res.activity, ...prev]);
          }
        })
        .catch((err) => {
          console.error('Failed to delete employee:', err);
          refreshMasterData();
        });

      return true;
    },
    [user, refreshMasterData],
  );

  const resetMasterDemoData = useCallback(() => {
    refreshMasterData();
  }, [refreshMasterData]);

  const value = useMemo(
    () => ({
      softwareModules,
      projects,
      employees,
      activities,
      loading,
      refreshMasterData,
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
      loading,
      refreshMasterData,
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
