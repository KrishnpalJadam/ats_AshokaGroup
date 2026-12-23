import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../services/api';
import { WORKSPACE_IDS } from '../types';
import { getStorageItem, isSuperAdmin, setStorageItem } from '../utils';
import { WorkspaceContext } from './contexts';

const WORKSPACE_STORAGE_PREFIX = 'ashoka_ats_active_workspace_';

const FALLBACK_WORKSPACE = {
  id: WORKSPACE_IDS.ASHOKA_INTERNAL,
  name: 'Ashoka Internal',
  displayLabel: 'Ashoka Group (Internal)',
  shortName: 'Internal',
  accentColor: '#236B57',
};

export function WorkspaceProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [allWorkspaces, setAllWorkspaces] = useState([]);
  const [selectionByUser, setSelectionByUser] = useState({});
  const [noticeByUser, setNoticeByUser] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      setAllWorkspaces([]);
      return;
    }

    let cancelled = false;
    apiRequest('/workspaces')
      .then((data) => {
        if (!cancelled && Array.isArray(data?.workspaces)) {
          setAllWorkspaces(data.workspaces);
        }
      })
      .catch((err) => {
        console.error('Failed to load workspaces:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const accessibleWorkspaces = useMemo(() => {
    if (!user) return [];
    if (isSuperAdmin(user)) {
      return allWorkspaces;
    }
    if (!Array.isArray(user.workspaceIds)) {
      return [];
    }
    return allWorkspaces.filter((workspace) => user.workspaceIds.includes(workspace.id));
  }, [user, allWorkspaces]);

  const activeWorkspace = useMemo(() => {
    if (!user || accessibleWorkspaces.length === 0) {
      return allWorkspaces[0] || FALLBACK_WORKSPACE;
    }

    const inMemoryId = selectionByUser[user.id];
    const storedId = getStorageItem(`${WORKSPACE_STORAGE_PREFIX}${user.id}`, null);
    const candidateId = inMemoryId || storedId || user.defaultWorkspaceId;

    return (
      accessibleWorkspaces.find((ws) => ws.id === candidateId) || accessibleWorkspaces[0]
    );
  }, [user, accessibleWorkspaces, allWorkspaces, selectionByUser]);

  const canSwitchWorkspace = accessibleWorkspaces.length > 1;
  const switchNotice = user ? noticeByUser[user.id] || '' : '';

  const switchWorkspace = useCallback(
    (workspaceId) => {
      if (!user) return false;
      const targetWorkspace = accessibleWorkspaces.find((ws) => ws.id === workspaceId);
      if (!targetWorkspace) return false;

      setSelectionByUser((prev) => ({
        ...prev,
        [user.id]: targetWorkspace.id,
      }));
      setStorageItem(`${WORKSPACE_STORAGE_PREFIX}${user.id}`, targetWorkspace.id);
      setNoticeByUser((prev) => ({
        ...prev,
        [user.id]: `Active workspace switched to ${targetWorkspace.name}. Dashboard, Requisitions, and Jobs now show ${targetWorkspace.name} records.`,
      }));
      return true;
    },
    [user, accessibleWorkspaces],
  );

  const clearSwitchNotice = useCallback(() => {
    if (!user) return;
    setNoticeByUser((prev) => ({
      ...prev,
      [user.id]: '',
    }));
  }, [user]);

  const value = useMemo(
    () => ({
      allWorkspaces,
      accessibleWorkspaces,
      activeWorkspace,
      activeWorkspaceId: activeWorkspace?.id || WORKSPACE_IDS.ASHOKA_INTERNAL,
      canSwitchWorkspace,
      switchWorkspace,
      switchNotice,
      clearSwitchNotice,
    }),
    [
      allWorkspaces,
      accessibleWorkspaces,
      activeWorkspace,
      canSwitchWorkspace,
      switchWorkspace,
      switchNotice,
      clearSwitchNotice,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
