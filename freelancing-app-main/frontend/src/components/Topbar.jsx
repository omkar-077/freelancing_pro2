import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../state/auth";

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="font-semibold text-slate-900">
          Freelancing App
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="text-sm text-slate-600">
              <span className="font-medium text-slate-900">{user.username}</span>{" "}
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                {user.role}
              </span>
            </div>
          ) : null}
          <button
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
            className="rounded-lg px-3 py-1.5 text-sm font-medium bg-slate-900 text-white hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

