import { useCallback, useEffect, useMemo, useState } from 'react';
import { ROUTES } from '../config/routes';
import {
  apiRequest,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '../services/api';
import { AuthContext } from './contexts';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(() => Boolean(getAuthToken()));

  // Restore authenticated session from JWT on page reload
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    let cancelled = false;
    apiRequest('/auth/me')
      .then((data) => {
        if (!cancelled && data?.user) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearAuthToken();
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!trimmedEmail || !trimmedPassword) {
      return {
        success: false,
        error: 'Please enter both your email address and password.',
      };
    }

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email: trimmedEmail, password: trimmedPassword },
        auth: false,
      });

      setAuthToken(data.token);
      setUser(data.user);

      return {
        success: true,
        user: data.user,
        redirectTo: data.redirectTo || data.user?.defaultRoute || ROUTES.ATS_DASHBOARD,
      };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Unable to sign in. Please check your credentials.',
      };
    }
  }, []);

  const acceptInvitation = useCallback(
    async ({ token, fullName, email, password, role, roleLabel, workspaceIds }) => {
      try {
        const data = await apiRequest('/auth/accept-invitation', {
          method: 'POST',
          body: { token, fullName, email, password, role, roleLabel, workspaceIds },
          auth: false,
        });

        setAuthToken(data.token);
        setUser(data.user);

        return {
          success: true,
          user: data.user,
          redirectTo: data.redirectTo || ROUTES.ATS_DASHBOARD,
        };
      } catch (err) {
        return {
          success: false,
          error: err.message || 'Unable to accept invitation.',
        };
      }
    },
    [],
  );

  const updateCurrentUser = useCallback((updatedUser) => {
    if (!updatedUser) return;
    setUser((prev) => {
      if (!prev || prev.id !== updatedUser.id) return prev;
      return { ...prev, ...updatedUser };
    });
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAuthLoading,
      login,
      acceptInvitation,
      updateCurrentUser,
      logout,
    }),
    [user, isAuthLoading, login, acceptInvitation, updateCurrentUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
