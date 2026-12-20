import React, { useState } from 'react';
import { Settings2, X } from 'lucide-react';

export default function OwnerDrawer({
  tenants,
  activeTenantId,
  setActiveTenantId,
  activeCustomerId,
  setActiveCustomerId,
}) {
  const [open, setOpen] = useState(false);
  const currentTenant = tenants[activeTenantId];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          title="Demo Controls"
          className="p-2.5 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white shadow-lg transition"
        >
          <Settings2 size={16} />
        </button>
      ) : (
        <div className="w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Owner Controls
            </span>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X size={16} />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Active Club</label>
            <select
              value={activeTenantId}
              onChange={(e) => setActiveTenantId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
            >
              {Object.values(tenants).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Demo Member Persona
            </label>
            <select
              value={activeCustomerId}
              onChange={(e) => setActiveCustomerId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
            >
              {currentTenant.bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.customerName} ({b.remainingSessions} left)
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}