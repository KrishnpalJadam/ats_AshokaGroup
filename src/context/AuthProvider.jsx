import { useCallback, useMemo, useState } from 'react';
import { ROUTES } from '../config/routes';
import { MOCK_USERS } from '../mock';
import {
  SOFTWARE_MODULE_KEYS,
  USER_ROLES,
  USER_STATUSES,
  WORKSPACE_IDS,
} from '../types';
import { getInitials, getStorageItem, removeStorageItem, setStorageItem } from '../utils';
import { AuthContext } from './contexts';

const AUTH_STORAGE_KEY = 'ashoka_ats_mock_user';
const EMPLOYEES_STORAGE_KEY = 'ashoka_master_employees_v2';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStorageItem(AUTH_STORAGE_KEY, null));

  const login = useCallback(({ email, password }) => {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!trimmedEmail || !trimmedPassword) {
      return {
        success: false,
        error: 'Please enter both your email address and password.',
      };
    }

    const storedEmployees = getStorageItem(EMPLOYEES_STORAGE_KEY, null);
    const employeeDirectory =
      Array.isArray(storedEmployees) && storedEmployees.length > 0
        ? storedEmployees
        : MOCK_USERS;

    const matchedUser = employeeDirectory.find(
      (candidateUser) => candidateUser.email.toLowerCase() === trimmedEmail,
    );

    if (matchedUser && matchedUser.status === USER_STATUSES.INACTIVE) {
      return {
        success: false,
        error: 'This employee account is currently inactive. Please contact your Super Admin.',
      };
    }

    const authenticatedUser = matchedUser
      ? {
          ...matchedUser,
          lastLoginAt: new Date().toISOString(),
        }
      : {
          id: `usr-mock-${Date.now()}`,
          firstName: trimmedEmail.split('@')[0].replace(/[._-]/g, ' ').split(' ')[0] || 'Ashoka',
          lastName: 'User',
          fullName: `${trimmedEmail.split('@')[0]} (Mock HR)`,
          initials: getInitials(trimmedEmail.split('@')[0]),
          email: trimmedEmail,
          phone: '+91 98201 00000',
          role: USER_ROLES.HR_HEAD,
          roleLabel: 'Ashoka HR User',
          designation: 'HR Team Member',
          department: 'Ashoka Group HR',
          employeeType: 'Ashoka Group Employee',
          workspaceIds: [WORKSPACE_IDS.ASHOKA_INTERNAL, WORKSPACE_IDS.EXTERNAL_FRANCHISE],
          defaultWorkspaceId: WORKSPACE_IDS.ASHOKA_INTERNAL,
          defaultRoute: ROUTES.ATS_DASHBOARD,
          modulePermissions: {
            [SOFTWARE_MODULE_KEYS.ATS]: { view: true, create: true, edit: true },
          },
          status: USER_STATUSES.ACTIVE,
          avatarBg: '#236B57',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };

    setUser(authenticatedUser);
    setStorageItem(AUTH_STORAGE_KEY, authenticatedUser);

    return {
      success: true,
      user: authenticatedUser,
      redirectTo: authenticatedUser.defaultRoute || ROUTES.ATS_DASHBOARD,
    };
  }, []);

  const acceptInvitation = useCallback(({ fullName, email, role, roleLabel, workspaceIds }) => {
    const cleanName = (fullName || 'Invited HR User').trim();
    const nameParts = cleanName.split(/\s+/);
    const assignedWorkspaces =
      Array.isArray(workspaceIds) && workspaceIds.length > 0
        ? workspaceIds
        : [WORKSPACE_IDS.ASHOKA_INTERNAL];

    const onboardedUser = {
      id: `usr-invited-${Date.now()}`,
      firstName: nameParts[0] || 'Ashoka',
      lastName: nameParts.slice(1).join(' ') || 'Member',
      fullName: cleanName,
      initials: getInitials(cleanName),
      email: (email || '').trim().toLowerCase(),
      phone: '+91 98201 88100',
      role: role || USER_ROLES.INTERNAL_RECRUITER,
      roleLabel: roleLabel || 'Internal Recruiter',
      designation: roleLabel || 'HR Specialist',
      department: 'Ashoka Group HR',
      employeeType: 'Ashoka Group Employee',
      workspaceIds: assignedWorkspaces,
      defaultWorkspaceId: assignedWorkspaces[0],
      defaultRoute: ROUTES.ATS_DASHBOARD,
      modulePermissions: {
        [SOFTWARE_MODULE_KEYS.ATS]: { view: true, create: true, edit: true },
      },
      status: USER_STATUSES.ACTIVE,
      avatarBg: '#236B57',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    setUser(onboardedUser);
    setStorageItem(AUTH_STORAGE_KEY, onboardedUser);

    return {
      success: true,
      user: onboardedUser,
      redirectTo: ROUTES.ATS_DASHBOARD,
    };
  }, []);

  const updateCurrentUser = useCallback((updatedUser) => {
    if (!updatedUser) return;
    setUser((prev) => {
      if (!prev || prev.id !== updatedUser.id) return prev;
      const merged = { ...prev, ...updatedUser };
      setStorageItem(AUTH_STORAGE_KEY, merged);
      return merged;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeStorageItem(AUTH_STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      acceptInvitation,
      updateCurrentUser,
      logout,
    }),
    [user, login, acceptInvitation, updateCurrentUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
