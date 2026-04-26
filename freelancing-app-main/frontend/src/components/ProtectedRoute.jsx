import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../state/auth";

export default function ProtectedRoute() {
  const { isAuthed, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50">
        <div className="text-slate-600">Loading…</div>
      </div>
    );
  }
  if (!isAuthed) return <Navigate to="/login" replace />;
  return <Outlet />;
}

