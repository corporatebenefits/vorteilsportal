import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../state/auth';
import { paths } from '../lib/paths';

/** Das Vorteilsportal ist geschlossen: ohne Anmeldung geht es zum Login. */
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to={paths.login} replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <Outlet />;
}
