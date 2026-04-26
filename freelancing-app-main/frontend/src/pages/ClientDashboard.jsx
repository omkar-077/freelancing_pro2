import { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import { ApiError, apiRequest } from "../lib/api";
import { useAuth } from "../state/auth";

export default function ClientDashboard() {
  const { token } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", budget: "" });
  const [creating, setCreating] = useState(false);

  async function loadProjects() {
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/projects", { token });
      setProjects(data?.projects || []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar />
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="rounded-2xl border bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-slate-900">
                Client dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Create projects and see what freelancers can apply to.
              </p>
            </div>
            <button
              onClick={loadProjects}
              className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="rounded-2xl border bg-white p-5">
            <h2 className="font-semibold text-slate-900">Create a project</h2>
            <form
              className="mt-4 space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setError("");
                setCreating(true);
                try {
                  await apiRequest("/projects", {
                    method: "POST",
                    token,
                    body: {
                      title: form.title,
                      description: form.description,
                      budget: Number(form.budget),
                    },
                  });
                  setForm({ title: "", description: "", budget: "" });
                  await loadProjects();
                } catch (err) {
                  setError(
                    err instanceof ApiError ? err.message : "Failed to create project",
                  );
                } finally {
                  setCreating(false);
                }
              }}
            >
              <input
                className="w-full rounded-xl border px-3 py-2"
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
              <textarea
                className="w-full rounded-xl border px-3 py-2 min-h-[90px]"
                placeholder="Description"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                required
              />
              <input
                className="w-full rounded-xl border px-3 py-2"
                placeholder="Budget (number)"
                value={form.budget}
                onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
                required
              />
              <button
                disabled={creating}
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-white font-medium disabled:opacity-60"
              >
                {creating ? "Creating…" : "Create project"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border bg-white p-5">
            <h2 className="font-semibold text-slate-900">Open projects</h2>
            {error ? (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}
            {loading ? (
              <div className="mt-4 text-sm text-slate-600">Loading…</div>
            ) : (
              <div className="mt-4 space-y-3">
                {projects.length ? (
                  projects.map((p) => (
                    <div key={p._id} className="rounded-xl border p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-slate-900">{p.title}</div>
                          <div className="mt-1 text-sm text-slate-600">
                            {p.description}
                          </div>
                        </div>
                        <div className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-800">
                          ₹{p.budget}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-slate-600">No projects yet.</div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

