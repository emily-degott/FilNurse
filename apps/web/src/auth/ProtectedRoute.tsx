import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, type UserRole } from './auth.store';
import { useViewAsStore } from './viewAs.store';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const user = useAuthStore((state) => state.user);
  const viewAs = useViewAsStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Während einer Impersonation bleibt /operator/dashboard erreichbar (der
  // Operator navigiert manuell zurück), obwohl user.role gerade die Rolle
  // des imitierten Users trägt — die Original-Rolle aus dem viewAsStore
  // zählt zusätzlich als gültig.
  const effectiveRoles =
    viewAs.active && viewAs.type !== 'public'
      ? [user.role, viewAs.originalUser.role]
      : [user.role];

  if (!effectiveRoles.some((role) => allowedRoles.includes(role))) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
