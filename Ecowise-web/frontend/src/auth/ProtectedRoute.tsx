import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isSessionValid } from "../lib/session";

/** Gate on real session (sync read) so it stays correct right after login before React state catches up. */
export function ProtectedRoute() {
  const location = useLocation();

  if (!isSessionValid()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
