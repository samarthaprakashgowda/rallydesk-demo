import React, { useState } from 'react';
import {
  Phone,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

export default function CoachView({
  tenant,
  livePin,
  pinCountdown = 45,
  onVerifyPin,
  onMarkPending,
  onCoachAbsence,
}) {
  const [selectedCoachId, setSelectedCoachId] = useState(tenant.coaches[0]?.id || '');
  const [pinByBooking, setPinByBooking] = useState({});
  const [feedback, setFeedback] = useState('');

  const coach = tenant.coaches.find((c) => c.id === selectedCoachId) || tenant.coaches[0];
  const coachBookings = tenant.bookings.filter((b) => b.coachId === coach?.id);
  const assignedBranches = tenant.branches.filter((b) => coach?.branchIds.includes(b.id));

  const handleCheckIn = (bookingId) => {
    const entered = (pinByBooking[bookingId] || '').trim();
    if (entered === livePin) {
      onVerifyPin(bookingId);
      setPinByBooking((prev) => ({ ...prev, [bookingId]: '' }));
      setFeedback('Verified! Session deducted & attendance logged.');
    } else {
      setFeedback(`Invalid PIN. Ask the member for their live 4-digit code (demo: ${livePin}).`);
    }
    setTimeout(() => setFeedback(''), 3500);
  };

  return (
    <div className="space-y-5 text-slate-100">
      {/* Coach Portal Header & Selector Pills */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0f1d2e] via-[#102438] to-[#0f192b] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            {tenant.name} · Coach Portal
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Coach {coach?.name}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {coach?.specialty} · Rotating across {assignedBranches.length} branch
            {assignedBranches.length === 1 ? '' : 'es'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tenant.coaches.map((c) => {
            const active = c.id === coach?.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCoachId(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  active
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                    : 'bg-slate-950/70 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                Coach {c.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Assigned Branches & Slots Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {assignedBranches.map((br, idx) => (
          <div
            key={br.id}
            className="rounded-2xl border border-slate-800 bg-[#0f192b] p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-400">
                <MapPin size={14} /> {br.name}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-700">
                {idx % 2 === 0 ? 'Mon / Wed / Fri' : 'Tue / Thu / Sat'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Slots: {(coach?.slots || []).join(' • ')}
            </p>
          </div>
        ))}
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/40 bg-slate-900 text-emerald-300 text-xs font-medium px-4 py-3">
          {feedback}
        </div>
      )}

      {/* Main Two-Column Coach Console */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Live PIN Verification Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0f192b] p-5 space-y-4 self-start">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white">
            <ShieldCheck size={15} className="text-emerald-400" />
            Verify Member&apos;s Live PIN
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Enter the member&apos;s live rotating 4-digit code shown on their phone right now (rotates
            every 45s). Requires active slot window + GPS match.
          </p>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold">
            <span className="text-emerald-400">✓ GPS ~100m OK</span>
            <span className="text-sky-400">✓ Slot Active</span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex items-center justify-center gap-3">
            {[0, 1, 2, 3].map((i) => {
              const firstBookingId = coachBookings[0]?.id;
              const val = (pinByBooking[firstBookingId] || '')[i];
              return (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full ${
                    val ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400">
            Demo tip: Current live member PIN is{' '}
            <strong className="text-white font-mono">{livePin}</strong> ({pinCountdown}s left).
          </p>
        </div>

        {/* Right: Assigned Students Across Branches */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0f192b] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Assigned Students Across Branches ({coachBookings.length})
            </h3>
          </div>

          <div className="space-y-3">
            {coachBookings.map((b) => {
              const br = tenant.branches.find((x) => x.id === b.branchId);
              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-base text-white">{b.customerName}</span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                          <Phone size={12} /> {b.customerPhone}
                        </span>
                        {b.disputePending && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <Clock size={11} /> 2h Dispute Window
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        {br?.name} · {b.court} · {b.timeSlot} ·{' '}
                        <strong className="text-white">
                          {b.remainingSessions}/{b.totalSessions} left
                        </strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="PIN"
                        value={pinByBooking[b.id] || ''}
                        onChange={(e) =>
                          setPinByBooking((prev) => ({ ...prev, [b.id]: e.target.value }))
                        }
                        className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-center text-white focus:outline-none focus:border-emerald-400"
                      />
                      <button
                        onClick={() => handleCheckIn(b.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 hover:bg-emerald-500/30"
                      >
                        <CheckCircle2 size={13} /> Verify PIN
                      </button>
                      <button
                        onClick={() => onMarkPending(b.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25"
                      >
                        Mark Attended (Pending)
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">
                      Report Coach Absence (Unblocks court &amp; carries student forward):
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onCoachAbsence(b.id, 'known')}
                        className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-950/60 text-amber-300 border border-amber-500/30 hover:bg-amber-900/60"
                      >
                        Known Absence
                      </button>
                      <button
                        onClick={() => onCoachAbsence(b.id, 'unknown')}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-rose-950/60 text-rose-300 border border-rose-500/30 hover:bg-rose-900/60"
                      >
                        <AlertCircle size={12} /> Unknown Absence
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}