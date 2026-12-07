import { Navigate, Outlet, useLocation } from "react-router-dom";

import { homePathFor } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/authStore";
import type { UserRole } from "@/types/api";

/** Route guard: sends anonymous users to /login and users without the role to their home. */
export default function RequireAuth({ roles }: { roles?: UserRole[] }) {
  const { token, user } = useAuthStore();
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathFor(user)} replace />;
  }
  return <Outlet />;
}
