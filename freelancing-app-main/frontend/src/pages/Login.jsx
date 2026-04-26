import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api";
import { useAuth } from "../state/auth";

const CRED_KEY = "freelancing_app_credentials";

export default function Login() {
  const { isAuthed, login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = useMemo(() => {
    const from = location.state?.from;
    return typeof from === "string" ? from : "/dashboard";
  }, [location.state]);

  const [intentRole, setIntentRole] = useState("client");
  const [form, setForm] = useState({ username: "", password: "" });
  const [rememberCreds, setRememberCreds] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthed && user) return <Navigate to="/dashboard" replace />;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CRED_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.username || parsed?.password) {
        setForm({
          username: parsed?.username || "",
          password: parsed?.password || "",
        });
      }
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div className="hidden lg:block">
            <h1 className="text-4xl font-semibold text-slate-900 leading-tight">
              Welcome back.
            </h1>
            <p className="mt-3 text-slate-600">
              Login as a <span className="font-medium">client</span> or{" "}
              <span className="font-medium">freelancer</span> to access your
              dashboard.
            </p>
            <div className="mt-6 rounded-2xl border bg-white p-5">
              <div className="text-sm text-slate-500">Backend endpoints used</div>
              <ul className="mt-2 text-sm font-mono text-slate-800 space-y-1">
                <li>POST /auth/login</li>
                <li>GET /me</li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900">Login</h2>
              <Link
                to="/signup"
                className="text-sm font-medium text-slate-900 underline"
              >
                Sign up
              </Link>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Use the same credentials you created via signup.
            </p>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <form
              className="mt-5 space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                setSubmitting(true);
                try {
                  const data = await login(form);
                  const role = data?.user?.role;
                  if (role && role !== intentRole) {
                    setError(`This account is a ${role}. Please select ${role} to login.`);
                    return;
                  }
                  if (rememberCreds) {
                    localStorage.setItem(CRED_KEY, JSON.stringify(form));
                  } else {
                    localStorage.removeItem(CRED_KEY);
                  }
                  navigate(redirectTo, { replace: true });
                } catch (err) {
                  if (err instanceof ApiError) setError(err.message);
                  else setError("Login failed");
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Login as
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIntentRole("client")}
                    className={[
                      "rounded-xl border px-3 py-2 text-sm font-medium",
                      intentRole === "client"
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "hover:bg-slate-50",
                    ].join(" ")}
                  >
                    Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setIntentRole("freelancer")}
                    className={[
                      "rounded-xl border px-3 py-2 text-sm font-medium",
                      intentRole === "freelancer"
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "hover:bg-slate-50",
                    ].join(" ")}
                  >
                    Freelancer
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Username
                </label>
                <input
                  value={form.username}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, username: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900/30"
                  placeholder="e.g. omkar"
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <input
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  type="password"
                  className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900/30"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={rememberCreds}
                  onChange={(e) => setRememberCreds(e.target.checked)}
                  className="h-4 w-4"
                />
                Remember username & password (demo only)
              </label>

              <button
                disabled={submitting}
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-white font-medium hover:bg-slate-800 disabled:opacity-60"
              >
                {submitting ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div className="mt-5 text-xs text-slate-500">
              Don’t have an account?{" "}
              <Link to="/signup" className="underline text-slate-900 font-medium">
                Create one
              </Link>
              .
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

