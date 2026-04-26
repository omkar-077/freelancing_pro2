import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../lib/api";
import { useAuth } from "../state/auth";

export default function Signup() {
  const { isAuthed, user, signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "client",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (isAuthed && user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-semibold text-slate-900">Create account</h1>
            <Link to="/login" className="text-sm font-medium text-slate-900 underline">
              Login
            </Link>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Choose whether you’re signing up as a client or freelancer.
          </p>

          {error ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
          {success ? (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {success}
            </div>
          ) : null}

          <form
            className="mt-5 space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setSuccess("");
              setSubmitting(true);
              try {
                await signup(form);
                setSuccess("Account created. Please login.");
                setTimeout(() => navigate("/login", { replace: true }), 600);
              } catch (err) {
                if (err instanceof ApiError) setError(err.message);
                else setError("Signup failed");
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Role
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, role: "client" }))}
                  className={[
                    "rounded-xl border px-3 py-2 text-sm font-medium",
                    form.role === "client"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "hover:bg-slate-50",
                  ].join(" ")}
                >
                  Client
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, role: "freelancer" }))}
                  className={[
                    "rounded-xl border px-3 py-2 text-sm font-medium",
                    form.role === "freelancer"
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
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900/30"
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
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                type="password"
                className="mt-1 w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900/30"
                autoComplete="new-password"
                required
              />
            </div>

            <button
              disabled={submitting}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-white font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "Creating…" : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

