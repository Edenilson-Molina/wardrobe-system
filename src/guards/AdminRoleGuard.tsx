import { Navigate } from "react-router-dom";
import { ROLES } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import type { AuthGuardProps } from "@/types/auth.interface";

const AdminRoleGuard = ({ children }: AuthGuardProps) => {
  const { hydrated, hasRole } = useSessionStore();

  if (!hydrated) {
    return null;
  }

  if (!hasRole(ROLES.ADMINISTRADOR)) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return <>{children}</>;
};

export default AdminRoleGuard;
