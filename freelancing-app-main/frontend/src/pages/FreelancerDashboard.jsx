import { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import { ApiError, apiRequest } from "../lib/api";
import { useAuth } from "../state/auth";

export default function FreelancerDashboard() {
  const { token } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [proposalById, setProposalById] = useState({});
  const [busyId, setBusyId] = useState(null);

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
                Freelancer dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Browse open projects and apply with a proposal.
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
            <div className="mt-4 space-y-4">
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

                    <div className="mt-4 grid gap-2 lg:grid-cols-[1fr_auto] items-start">
                      <textarea
                        className="w-full rounded-xl border px-3 py-2 min-h-[70px]"
                        placeholder="Write your proposal…"
                        value={proposalById[p._id] || ""}
                        onChange={(e) =>
                          setProposalById((m) => ({ ...m, [p._id]: e.target.value }))
                        }
                      />
                      <button
                        disabled={busyId === p._id}
                        onClick={async () => {
                          const proposal = (proposalById[p._id] || "").trim();
                          if (!proposal) {
                            setError("Proposal is required");
                            return;
                          }
                          setError("");
                          setBusyId(p._id);
                          try {
                            await apiRequest(`/apply/${p._id}`, {
                              method: "POST",
                              token,
                              body: { proposal },
                            });
                            setProposalById((m) => ({ ...m, [p._id]: "" }));
                          } catch (err) {
                            setError(
                              err instanceof ApiError ? err.message : "Failed to apply",
                            );
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="rounded-xl bg-slate-900 px-4 py-2.5 text-white font-medium disabled:opacity-60"
                      >
                        {busyId === p._id ? "Applying…" : "Apply"}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-600">No open projects yet.</div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

