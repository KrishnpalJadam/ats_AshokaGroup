import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { MOCK_WORKSPACES } from '../mock';
import { WORKSPACE_IDS } from '../types';
import { getStorageItem, setStorageItem } from '../utils';
import { WorkspaceContext } from './contexts';

const WORKSPACE_STORAGE_PREFIX = 'ashoka_ats_active_workspace_';

export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [selectionByUser, setSelectionByUser] = useState({});
  const [noticeByUser, setNoticeByUser] = useState({});

  const accessibleWorkspaces = useMemo(() => {
    if (!user || !Array.isArray(user.workspaceIds)) {
      return [];
    }
    return MOCK_WORKSPACES.filter((workspace) => user.workspaceIds.includes(workspace.id));
  }, [user]);

  const activeWorkspace = useMemo(() => {
    if (!user || accessibleWorkspaces.length === 0) {
      return MOCK_WORKSPACES[0];
    }

    const inMemoryId = selectionByUser[user.id];
    const storedId = getStorageItem(`${WORKSPACE_STORAGE_PREFIX}${user.id}`, null);
    const candidateId = inMemoryId || storedId || user.defaultWorkspaceId;

    return (
      accessibleWorkspaces.find((ws) => ws.id === candidateId) || accessibleWorkspaces[0]
    );
  }, [user, accessibleWorkspaces, selectionByUser]);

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
      allWorkspaces: MOCK_WORKSPACES,
      accessibleWorkspaces,
      activeWorkspace,
      activeWorkspaceId: activeWorkspace?.id || WORKSPACE_IDS.ASHOKA_INTERNAL,
      canSwitchWorkspace,
      switchWorkspace,
      switchNotice,
      clearSwitchNotice,
    }),
    [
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
