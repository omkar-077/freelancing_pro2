import { Navigate } from "react-router-dom";
import { useAuth } from "../state/auth";

export default function RoleRouter() {
  const { user, loading } = useAuth();
  if (loading) return null;
  const role = user?.role;
  if (role === "client") return <Navigate to="/client" replace />;
  if (role === "freelancer") return <Navigate to="/freelancer" replace />;
  return <Navigate to="/login" replace />;
}

