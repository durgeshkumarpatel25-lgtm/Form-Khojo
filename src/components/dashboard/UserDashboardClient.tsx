"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Bookmark, LogOut, Trash2, UserCheck } from "lucide-react";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import type { OpportunityRecord, UserProfile } from "@/lib/types";
import { daysUntilDeadlineIst } from "@/lib/utils/date";

export function UserDashboardClient({ opportunities }: { opportunities: OpportunityRecord[] }) {
  const { savedIds, toggleSave, reminders, removeReminder, tracked, clearLocalData } = useFormKhojo();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  const savedItems = opportunities.filter((o) => savedIds.includes(o.id));
  const upcomingDeadlines = opportunities
    .filter((o) => {
      const d = daysUntilDeadlineIst(o.applicationDeadline);
      return d !== null && d >= 0 && d <= 14;
    })
    .slice(0, 4);
  const admitAlerts = opportunities.filter((o) => o.category === "admit-cards").slice(0, 3);
  const resultAlerts = opportunities.filter((o) => o.category === "results").slice(0, 3);
  const recommended = opportunities.slice(0, 3);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthMsg("");
    const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authMode === "login" ? { email, password } : { name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthMsg(data.error || "Authentication failed.");
      return;
    }
    setUser(data.user);
    setPassword("");
    setAuthMsg("Signed in successfully.");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function handleDeleteAccountAndData() {
    if (user) {
      await fetch("/api/user/profile", { method: "DELETE" });
      setUser(null);
    }
    clearLocalData();
    setAuthMsg("Your account and local saved data have been deleted.");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-blue sm:text-3xl">
          <UserCheck className="h-7 w-7 text-brand-emerald" />
          मेरा डैशबोर्ड (Citizen Dashboard & Tracker)
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          Works immediately without login using browser storage. Account registration is completely
          optional.
        </p>
      </header>

      {/* Optional Account Box */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Signed in as {user.name}</h2>
              <p className="text-xs text-slate-600">
                {user.email} • Role: {user.role}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="min-h-[42px] inline-flex items-center rounded-xl bg-brand-blue px-4 text-xs font-bold text-white"
                >
                  Open Admin Panel
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-xs font-bold text-slate-800"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
              <button
                type="button"
                onClick={handleDeleteAccountAndData}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-red-50 px-4 text-xs font-bold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" /> Delete Account & Data
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAuth} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Optional Account Sync ({authMode === "login" ? "Sign In" : "Create Account"})
              </h2>
              <button
                type="button"
                onClick={() => setAuthMode((m) => (m === "login" ? "register" : "login"))}
                className="text-xs font-bold text-brand-blue hover:underline"
              >
                {authMode === "login" ? "Need an account? Register" : "Already registered? Sign In"}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              {authMode === "register" && (
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 8 chars)"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-brand-blue px-4 text-sm font-bold text-white"
              >
                {authMode === "login" ? "Sign In" : "Register"}
              </button>
            </div>
            {authMsg && <p className="text-xs font-semibold text-brand-emerald">{authMsg}</p>}
          </form>
        )}
      </section>

      {/* Saved Jobs & Schemes */}
      <section id="saved" className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-blue">
          <Bookmark className="h-5 w-5" /> Saved Jobs & Schemes ({savedItems.length})
        </h2>
        {savedItems.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            No saved items yet. Click &ldquo;Save&rdquo; on any job or scheme card.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {savedItems.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/jobs/${item.slug}`} className="font-bold text-slate-900 hover:text-brand-blue">
                    {item.title}
                  </Link>
                  <div className="text-xs text-slate-600">
                    {item.category} • Deadline: {item.applicationDeadline || "See Notice"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSave(item.id)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Application Tracker (Clearly distinguishing User-entered vs Official status) */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          Application Tracker ({tracked.length})
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Your personal notes/status are kept clearly separate from officially verified recruitment
          stages.
        </p>
        {tracked.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Open any listing and select your application status in &ldquo;Personal Application
            Tracker&rdquo;.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="py-2 pr-4">Listing</th>
                  <th className="py-2 pr-4">User-Entered Status</th>
                  <th className="py-2">Officially Verified Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tracked.map((t) => (
                  <tr key={t.opportunityId}>
                    <td className="py-2.5 pr-4 font-bold">
                      <Link href={`/jobs/${t.slug}`} className="text-brand-blue hover:underline">
                        {t.title}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
                        User-Entered: {t.userEnteredStatus.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                        Official: {t.officialStage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Reminders & Alerts Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-brand-blue">
            <Bell className="h-5 w-5" /> Personal Reminders ({reminders.length})
          </h2>
          {reminders.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No reminders set.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {reminders.map((r) => (
                <li key={r.opportunityId} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <Link href={`/jobs/${r.slug}`} className="font-bold text-slate-900 hover:underline">
                      {r.title}
                    </Link>
                    <div className="text-xs text-slate-600">Target Date: {r.remindAtDate}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeReminder(r.opportunityId)}
                    className="text-xs font-bold text-red-600"
                  >
                    Clear
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-extrabold text-brand-blue">
            Upcoming Deadlines, Admit Cards & Results
          </h2>
          <div className="mt-3 space-y-3 text-sm">
            <div>
              <h3 className="text-xs font-bold uppercase text-rose-700">Closing in 14 Days</h3>
              {upcomingDeadlines.map((o) => (
                <div key={o.id} className="mt-1">
                  <Link href={`/jobs/${o.slug}`} className="font-semibold text-slate-900 hover:underline">
                    {o.title}
                  </Link>{" "}
                  <span className="text-xs text-slate-600">({o.applicationDeadline})</span>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-brand-emerald">Admit Card Alerts</h3>
              {admitAlerts.map((o) => (
                <div key={o.id} className="mt-1">
                  <Link href={`/jobs/${o.slug}`} className="font-semibold text-slate-900 hover:underline">
                    {o.title}
                  </Link>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-brand-blue">Result Alerts</h3>
              {resultAlerts.map((o) => (
                <div key={o.id} className="mt-1">
                  <Link href={`/jobs/${o.slug}`} className="font-semibold text-slate-900 hover:underline">
                    {o.title}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recommended Opportunities */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-extrabold text-brand-blue">Recommended Opportunities</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {recommended.map((o) => (
            <Link
              key={o.id}
              href={`/jobs/${o.slug}`}
              className="rounded-xl border border-slate-200 p-4 hover:border-brand-blue"
            >
              <div className="text-xs font-bold uppercase text-brand-emerald">{o.category}</div>
              <div className="mt-1 text-sm font-bold text-slate-900">{o.title}</div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-6 text-right">
        <button
          type="button"
          onClick={clearLocalData}
          className="text-xs font-bold text-red-700 hover:underline"
        >
          Clear All Local Saved Data from This Browser
        </button>
      </div>
    </div>
  );
}
