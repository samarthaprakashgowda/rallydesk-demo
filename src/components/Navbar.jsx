import React from 'react';
import { User, ClipboardCheck, ShieldCheck } from 'lucide-react';

export default function Navbar({ tenant, role, setRole }) {
  const monogram = tenant.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const tabs = [
    { id: 'customer', label: 'Customer', icon: User },
    { id: 'coach', label: 'Coach', icon: ClipboardCheck },
    { id: 'admin', label: 'Admin', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0b1220]/95 backdrop-blur text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center font-bold text-sm text-slate-950 shrink-0"
            style={{ backgroundColor: tenant.accentColor || '#34d399' }}
          >
            {monogram}
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">{tenant.name}</h1>
            <p className="text-xs text-slate-400">{tenant.tagline}</p>
          </div>
        </div>

        <nav className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = role === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setRole(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
