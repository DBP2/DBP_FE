import { Navigate, Outlet, useLocation } from 'react-router';

import { ROUTES } from '@/router/routes';
import { useAuthStore } from '@/store/authStore';

export function RequireAuth() {
  const isLoggedIn = useAuthStore((state) => state.user !== null);
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to={ROUTES.WELCOME} replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export function GuestOnly() {
  const isLoggedIn = useAuthStore((state) => state.user !== null);
  const location = useLocation();

  if (isLoggedIn) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? ROUTES.HOME} replace />;
  }
  return <Outlet />;
}
