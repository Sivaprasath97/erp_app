import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

/** Redirects to /login when signed out; optionally requires one of `permissions`. */
export default function ProtectedRoute({ permissions }) {
  const { isAuthenticated, can } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (permissions && !permissions.some(can)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
