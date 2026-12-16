import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { useAuth } from '../hooks/useAuth';

export function PublicOnlyRoute() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={user?.defaultRoute || ROUTES.ATS_DASHBOARD} replace />;
  }

  return <Outlet />;
}
