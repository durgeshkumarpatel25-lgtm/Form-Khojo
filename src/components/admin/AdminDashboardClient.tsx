"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Play, RefreshCw, ShieldCheck } from "lucide-react";
import type {
  AuditLogEntry,
  AutomationJobLog,
  FeedbackSubmission,
  IngestionSource,
  OpportunityRecord,
} from "@/lib/types";

interface AdminOverviewData {
  metrics: {
    totalListings: number;
    activeApplications: number;
    expiredApplications: number;
    pendingVerification: number;
    failedAutomationJobs: number;
    duplicateReports: number;
    aiUsage: { usedToday: number; limit: number };
    storageEstimateMb: number;
    totalViews: number;
    revenueInrEstimated: number;
  };
  opportunities: OpportunityRecord[];
  sources: IngestionSource[];
  logs: AutomationJobLog[];
  feedback: FeedbackSubmission[];
  auditLogs: AuditLogEntry[];
}

export function AdminDashboardClient() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [authError, setAuthError] = useState(false);
  const [email, setEmail] = useState("admin@formkhojo.in");
  const [password, setPassword] = useState("");
  const [loginMsg, setLoginMsg] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.status === 403 || res.status === 401) {
      setAuthError(true);
      setData(null);
      return;
    }
    if (res.ok) {
      setAuthError(false);
      setData((await res.json()) as AdminOverviewData);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginMsg("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json();
    if (!res.ok) {
      setLoginMsg(body.error || "Login failed");
      return;
    }
    setPassword("");
    await loadOverview();
  }

  async function runAction(
    action: string,
    targetId: string,
    updates?: Record<string, string>
  ) {
    setActionMsg(`Running ${action}...`);
    const res = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, targetId, updates }),
    });
    const body = await res.json();
    if (res.ok) {
      setActionMsg(`Completed ${action} on ${targetId}`);
      setEditingId(null);
      await loadOverview();
    } else {
      setActionMsg(body.error || `Failed ${action}`);
    }
  }

  if (authError) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-brand-blue">
            <ShieldCheck className="h-6 w-6 text-brand-emerald" /> Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Configure <code>ADMIN_EMAIL</code> and <code>ADMIN_BOOTSTRAP_PASSWORD</code> in{" "}
            <code>.env.local</code> for local admin access.
          </p>
          <form onSubmit={handleAdminLogin} className="mt-4 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
            <button
              type="submit"
              className="min-h-[46px] w-full rounded-xl bg-brand-blue font-bold text-white"
            >
              Sign In to Admin Panel
            </button>
          </form>
          {loginMsg && <p className="mt-3 text-xs font-bold text-red-700">{loginMsg}</p>}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center text-sm text-slate-600">Loading Admin Panel...</div>;
  }

  const m = data.metrics;
  const healthySources = data.sources.filter((s) => s.lastStatus === "healthy").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">
            FormKhojo Admin Control Center
          </h1>
          <p className="text-sm text-slate-600">
            Review source evidence, manage listings, monitor automation & costs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => runAction("run_automation", "all")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-emerald px-4 text-sm font-bold text-white hover:bg-brand-emerald-dark"
          >
            <Play className="h-4 w-4" /> Run Automation Manually
          </button>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </header>

      {actionMsg && (
        <div role="status" className="mt-4 rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-brand-blue">
          {actionMsg}
        </div>
      )}

      {/* 12 Admin Metrics */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="Total Listings" value={m.totalListings} />
        <MetricCard label="Active Apps" value={m.activeApplications} />
        <MetricCard label="Expired Apps" value={m.expiredApplications} />
        <MetricCard label="Pending Review" value={m.pendingVerification} />
        <MetricCard label="Healthy Sources" value={`${healthySources}/${data.sources.length}`} />
        <MetricCard label="Failed Jobs" value={m.failedAutomationJobs} />
        <MetricCard label="Duplicates Caught" value={m.duplicateReports} />
        <MetricCard label="AI Tokens Today" value={`${m.aiUsage.usedToday}/${m.aiUsage.limit}`} />
        <MetricCard label="Storage Est." value={`${m.storageEstimateMb} MB`} />
        <MetricCard label="Total Views" value={m.totalViews} />
        <MetricCard label="Revenue (INR)" value={`₹${m.revenueInrEstimated}`} />
        <MetricCard label="User Feedback" value={data.feedback.length} />
      </section>

      {/* Listings Review Queue */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          Listings & Source Evidence Review ({data.opportunities.length})
        </h2>
        <div className="mt-4 space-y-4">
          {data.opportunities.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-bold uppercase">
                      {item.verificationStatus}
                    </span>
                    <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-brand-blue">
                      {item.currentStage}
                    </span>
                    <span className="text-slate-500">Source: {item.sourceId}</span>
                  </div>
                  <h3 className="mt-1 font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600">
                    Evidence URL: <span className="font-mono">{item.officialWebsiteUrl}</span> •
                    Hash: <code>{item.contentHash.slice(0, 14)}</code> • Verified:{" "}
                    {item.lastVerifiedAt}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => runAction("approve", item.id)}
                    className="rounded-lg bg-emerald-100 px-2.5 py-1.5 text-emerald-900"
                  >
                    Approve / Publish
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setEditTitle(item.title);
                      setEditDeadline(item.applicationDeadline || "");
                    }}
                    className="rounded-lg bg-blue-100 px-2.5 py-1.5 text-blue-900"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction("reject", item.id)}
                    className="rounded-lg bg-rose-100 px-2.5 py-1.5 text-rose-900"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction("archive", item.id)}
                    className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-800"
                  >
                    Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => runAction("restore", item.id)}
                    className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-amber-900"
                  >
                    Restore
                  </button>
                </div>
              </div>

              {editingId === item.id && (
                <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs sm:col-span-2"
                  />
                  <input
                    type="date"
                    value={editDeadline}
                    onChange={(e) => setEditDeadline(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      runAction("edit", item.id, {
                        title: editTitle,
                        ...(editDeadline ? { applicationDeadline: editDeadline } : {}),
                      })
                    }
                    className="rounded-lg bg-brand-blue px-3 py-2 text-xs font-bold text-white"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Source Health & Automation Controls */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          Ingestion Sources (Priority 1–6)
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                <th className="py-2 pr-3">Prio</th>
                <th className="py-2 pr-3">Source</th>
                <th className="py-2 pr-3">Kind</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Failures</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.sources.map((src) => (
                <tr key={src.id}>
                  <td className="py-2.5 pr-3 font-bold">P{src.priority}</td>
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-slate-900">{src.name}</div>
                    <div className="text-xs text-slate-500">{src.permissionNotes}</div>
                  </td>
                  <td className="py-2.5 pr-3">{src.kind}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        src.enabled ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {src.enabled ? src.lastStatus : "disabled"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">{src.consecutiveFailures}</td>
                  <td className="py-2.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => runAction("reprocess", src.id)}
                      className="rounded-lg bg-brand-blue px-2.5 py-1 text-xs font-bold text-white"
                    >
                      Reprocess
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(src.enabled ? "disable_source" : "enable_source", src.id)
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-800"
                    >
                      {src.enabled ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Logs, Feedback & Audit Trail */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-extrabold text-brand-blue">
            Automation Logs ({data.logs.length})
          </h2>
          {data.logs.length === 0 ? (
            <p className="mt-2 text-xs text-slate-600">No automation runs recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {data.logs.slice(0, 10).map((log) => (
                <li key={log.id} className="rounded-lg bg-slate-50 p-2.5">
                  <strong>{log.sourceName}</strong> — {log.status} (New: {log.newCount}, Dup:{" "}
                  {log.duplicateCount})
                  {log.errorMessage && <div className="text-red-700">{log.errorMessage}</div>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-extrabold text-brand-blue">
            User Feedback & Audit Logs
          </h2>
          <div className="mt-3 space-y-2 text-xs">
            {data.feedback.map((fb) => (
              <div key={fb.id} className="rounded-lg bg-amber-50 p-2.5">
                <strong>[{fb.type}] {fb.name}:</strong> {fb.message}
              </div>
            ))}
            {data.auditLogs.slice(0, 8).map((a) => (
              <div key={a.id} className="rounded-lg bg-slate-50 p-2">
                <code>{a.action}</code> on <strong>{a.targetId}</strong> ({a.createdAt})
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-semibold text-slate-600">{label}</div>
      <div className="mt-1 text-xl font-extrabold text-slate-900">{value}</div>
    </div>
  );
}
