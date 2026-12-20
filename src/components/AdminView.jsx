import React, { useState } from 'react';
import {
  Users,
  GitBranch,
  Settings,
  Bell,
  LockOpen,
} from 'lucide-react';

export default function AdminView({ tenant, onUpdateBranding, onToggleCoachBranch }) {
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'rotation' | 'settings' | 'logs'
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [coachFilter, setCoachFilter] = useState('ALL');

  const filteredBookings = tenant.bookings.filter((b) => {
    const matchBranch = branchFilter === 'ALL' || b.branchId === branchFilter;
    const matchCoach = coachFilter === 'ALL' || b.coachId === coachFilter;
    return matchBranch && matchCoach;
  });

  const filteredAlerts = tenant.alerts.filter((a) => {
    const matchBranch = branchFilter === 'ALL' || a.branchId === branchFilter;
    const matchCoach = coachFilter === 'ALL' || a.coachId === coachFilter;
    return matchBranch && matchCoach;
  });

  const tabs = [
    { id: 'bookings', label: 'Bookings & Alerts', icon: Users },
    { id: 'rotation', label: 'Branches & Coach Rotation', icon: GitBranch },
    { id: 'settings', label: 'Club Settings', icon: Settings },
    { id: 'logs', label: `Audit Logs (${tenant.alerts.length})`, icon: Bell },
  ];

  return (
    <div className="space-y-5 text-slate-100">
      {/* Top Admin Header Banner + Sub-Tabs */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0f1d2e] via-[#102438] to-[#0f192b] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            {tenant.name} · Admin Dashboard
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Operations, Coach Rotation &amp; Club Settings
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  active
                    ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                    : 'bg-slate-950/70 text-slate-200 border-slate-700 hover:bg-slate-800'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tab 1: Bookings & Alerts */}
      {activeTab === 'bookings' && (
        <div className="space-y-5">
          {/* Filters Card */}
          <div className="rounded-2xl border border-slate-800 bg-[#0f192b] p-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Filter by Branch
                </label>
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white min-w-[160px]"
                >
                  <option value="ALL">All Branches ({tenant.branches.length})</option>
                  {tenant.branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Filter by Coach
                </label>
                <select
                  value={coachFilter}
                  onChange={(e) => setCoachFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white min-w-[160px]"
                >
                  <option value="ALL">All Coaches</option>
                  {tenant.coaches.map((c) => (
                    <option key={c.id} value={c.id}>Coach {c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              Showing <strong className="text-white">{filteredBookings.length}</strong> bookings
            </div>
          </div>

          {/* Unblocked Courts Panel */}
          <div className="rounded-2xl border border-slate-800 bg-[#0f192b] p-5 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <LockOpen size={15} className="text-emerald-400" />
              Unblocked Courts ({filteredAlerts.length})
            </h3>
            {filteredAlerts.length === 0 ? (
              <p className="text-xs text-slate-400">
                No unblocked courts matching the current Branch / Coach filter.
              </p>
            ) : (
              <div className="space-y-2 pt-1">
                {filteredAlerts.map((a) => (
                  <div
                    key={a.id}
                    className="text-xs rounded-xl border border-rose-500/30 bg-rose-950/40 text-rose-200 px-3.5 py-2.5"
                  >
                    <strong className="text-white">{a.time}</strong> — {a.message}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Bookings & Session Ledger Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0f192b] overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 font-bold text-sm text-white">
              Active Bookings &amp; Session Ledger
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Member &amp; Phone</th>
                    <th className="px-5 py-3">Branch &amp; Court</th>
                    <th className="px-5 py-3">Coach</th>
                    <th className="px-5 py-3">Credits Left</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredBookings.map((b) => {
                    const br = tenant.branches.find((x) => x.id === b.branchId);
                    const co = tenant.coaches.find((x) => x.id === b.coachId);
                    const renewalEligible = b.remainingSessions <= 2;

                    return (
                      <tr key={b.id} className="hover:bg-slate-900/50 transition">
                        <td className="px-5 py-3.5 font-mono font-semibold text-slate-200">
                          {b.id}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-bold text-white">{b.customerName}</div>
                          <div className="text-[11px] text-slate-400">{b.customerPhone}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-200">{br?.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {b.court} · {b.timeSlot}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-200 font-medium">
                          Coach {co?.name}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-bold text-white">
                            {b.remainingSessions}/{b.totalSessions}
                          </span>{' '}
                          <span className="text-slate-400">(CF: {b.carryForward})</span>
                        </td>
                        <td className="px-5 py-3.5">
                          {renewalEligible ? (
                            <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                              Renewal Eligible
                            </span>
                          ) : (
                            <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                              {b.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Branches & Coach Rotation */}
      {activeTab === 'rotation' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0f192b] p-5 space-y-4">
          <h3 className="font-bold text-white">Coach Branch Rotation</h3>
          <div className="space-y-3">
            {tenant.coaches.map((coach) => (
              <div
                key={coach.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-bold text-white">Coach {coach.name}</div>
                  <div className="text-xs text-slate-400">{coach.specialty}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tenant.branches.map((br) => {
                    const assigned = coach.branchIds.includes(br.id);
                    return (
                      <button
                        key={br.id}
                        onClick={() => onToggleCoachBranch(coach.id, br.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                          assigned
                            ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                            : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                      >
                        {br.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Club Settings */}
      {activeTab === 'settings' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0f192b] p-5 grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Club Name</label>
            <input
              type="text"
              value={tenant.name}
              onChange={(e) => onUpdateBranding({ name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Tagline</label>
            <input
              type="text"
              value={tenant.tagline}
              onChange={(e) => onUpdateBranding({ tagline: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Brand Accent Color</label>
            <input
              type="color"
              value={tenant.accentColor || '#34d399'}
              onChange={(e) => onUpdateBranding({ accentColor: e.target.value })}
              className="w-full h-10 bg-slate-950 border border-slate-700 rounded-xl cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Audit Logs */}
      {activeTab === 'logs' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0f192b] p-5 space-y-2.5">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Bell size={15} className="text-emerald-400" />
            Audit Logs ({tenant.alerts.length})
          </h3>
          {tenant.alerts.length === 0 ? (
            <p className="text-xs text-slate-400">No events logged yet.</p>
          ) : (
            tenant.alerts.map((a) => (
              <div
                key={a.id}
                className="text-xs rounded-xl border border-slate-800 bg-slate-950/70 text-slate-200 px-3.5 py-2.5"
              >
                <strong className="text-emerald-400">{a.time}</strong> — {a.message}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
