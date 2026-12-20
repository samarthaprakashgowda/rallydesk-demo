import React, { useState, useMemo } from 'react';
import {
  Phone,
  RefreshCw,
  AlertTriangle,
  Plus,
  CheckCircle2,
  Star,
  Clock,
  X,
  Navigation,
  CalendarClock,
} from 'lucide-react';

function QrMatrix({ seed }) {
  const cells = useMemo(() => {
    const grid = [];
    const size = 9;
    let hash = seed.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isFinder =
          (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        if (isFinder) {
          const border =
            r === 0 ||
            r === 2 ||
            r === size - 1 ||
            r === size - 3 ||
            c === 0 ||
            c === 2 ||
            c === size - 1 ||
            c === size - 3;
          const center =
            (r === 1 && c === 1) || (r === 1 && c === size - 2) || (r === size - 2 && c === 1);
          grid.push(border || center);
        } else {
          hash = (hash * 1664525 + 1013904223) >>> 0;
          grid.push((hash & 1) === 1);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="bg-white p-3 rounded-2xl shadow-inner inline-block">
      <div className="grid grid-cols-9 gap-[2px] w-28 h-28">
        {cells.map((filled, idx) => (
          <div key={idx} className={filled ? 'bg-slate-950 rounded-[1px]' : 'bg-white'} />
        ))}
      </div>
    </div>
  );
}

export default function CustomerView({
  tenant,
  booking,
  livePin,
  pinCountdown,
  onCancelSession,
  onRenewPack,
  onCreateBooking,
}) {
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [bookMode, setBookMode] = useState('coach');
  const [selectedBranchId, setSelectedBranchId] = useState(tenant.branches[0]?.id || '');
  const [selectedCoachId, setSelectedCoachId] = useState(tenant.coaches[0]?.id || '');
  const [selectedSlot, setSelectedSlot] = useState('06:00 PM');
  const [selectedPack, setSelectedPack] = useState(8);
  const [agreed, setAgreed] = useState(false);
  const [customerName, setCustomerName] = useState(booking?.customerName || '');
  const [customerPhone, setCustomerPhone] = useState(booking?.customerPhone || '');

  const [confirmationData, setConfirmationData] = useState(null);
  const [showRenewal, setShowRenewal] = useState(false);
  const [renewalDismissed, setRenewalDismissed] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [disputeSent, setDisputeSent] = useState(false);
  const [manualRotateNonce, setManualRotateNonce] = useState(0);

  const branch = tenant.branches.find((b) => b.id === booking?.branchId);
  const coach = tenant.coaches.find((c) => c.id === booking?.coachId);

  const branchCoaches = tenant.coaches.filter((c) => c.branchIds.includes(selectedBranchId));
  const allBranchSlots = Array.from(new Set(branchCoaches.flatMap((c) => c.slots)));
  const coachesForSlot = branchCoaches.filter((c) => c.slots.includes(selectedSlot));

  const attendedCount = Math.max(
    0,
    (booking?.totalSessions || 0) - (booking?.remainingSessions || 0)
  );
  const progressPct = Math.max(0, Math.min(100, (pinCountdown / 45) * 100));
  const qrSeed = `${booking?.id}-${livePin}-${manualRotateNonce}`;

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (!agreed) return;
    const chosenCoach = tenant.coaches.find((c) => c.id === selectedCoachId) || branchCoaches[0];
    const chosenBranch = tenant.branches.find((b) => b.id === selectedBranchId);
    const finalName = customerName.trim() || booking?.customerName || 'New Member';
    const finalPhone = customerPhone.trim() || booking?.customerPhone || '+91 99000 11223';

    onCreateBooking({
      customerName: finalName,
      customerPhone: finalPhone,
      branchId: selectedBranchId,
      coachId: chosenCoach?.id,
      timeSlot: selectedSlot,
      packSize: selectedPack,
    });

    setConfirmationData({
      coachName: chosenCoach?.name,
      coachPhone: chosenCoach?.phone,
      customerPhone: finalPhone,
      branchName: chosenBranch?.name,
      slot: selectedSlot,
      pack: selectedPack,
    });
    setShowNewBooking(false);
    setAgreed(false);
  };

  if (confirmationData) {
    return (
      <div className="max-w-xl mx-auto bg-[#0f192b] border border-emerald-500/30 rounded-2xl p-6 text-center space-y-4 text-slate-100">
        <CheckCircle2 className="mx-auto text-emerald-400" size={44} />
        <h2 className="text-2xl font-bold text-white">Booking Confirmed</h2>
        <p className="text-sm text-slate-300">
          {confirmationData.pack}-Session Pack at <strong>{confirmationData.branchName}</strong> (
          {confirmationData.slot})
        </p>
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-left text-xs space-y-2 text-slate-300">
          <div className="font-bold text-emerald-400 uppercase tracking-wider">
            Contact Details Shared
          </div>
          <p>
            • Coach {confirmationData.coachName}: {confirmationData.coachPhone}
          </p>
          <p>• Your number shared with coach: {confirmationData.customerPhone}</p>
        </div>
        <button
          onClick={() => setConfirmationData(null)}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-emerald-400 text-slate-950"
        >
          Back to Portal
        </button>
      </div>
    );
  }

  if (showNewBooking) {
    const packMeta = {
      8: { label: 'Starter 8', duration: '4w + 2w grace' },
      10: { label: 'Club 10', duration: '5w + 2w grace' },
      12: { label: 'Pro 12', duration: '6w + 2w grace' },
    };

    return (
      <div className="space-y-5 text-slate-100">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0f1d2e] via-[#102438] to-[#0f192b] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
              {tenant.name} · Member Portal
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Level Up Your Dink, Drive &amp; Third-Shot Drop
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              {tenant.branches.length} Locations · Live Anti-Cheat Check-In · +2 Week Carry-Forward
              Grace Buffer
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowNewBooking(false)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-700 bg-slate-900/80 text-white hover:bg-slate-800"
            >
              My Active Pack
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-400 text-slate-950"
            >
              <Plus size={15} /> Book New Pack
            </button>
          </div>
        </section>

        <form
          onSubmit={handleBookSubmit}
          className="rounded-2xl border border-slate-800 bg-[#0f192b] p-6 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                {tenant.name} · Book New Pack
              </div>
              <h3 className="text-xl font-bold text-white mt-0.5">
                Choose Branch, Coach or Time Slot &amp; Session Pack
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950">Step 1</span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                Step 2
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                Step 3
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              1. Choose Branch
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {tenant.branches.map((b) => {
                const selected = selectedBranchId === b.id;
                return (
                  <button
                    type="button"
                    key={b.id}
                    onClick={() => {
                      setSelectedBranchId(b.id);
                      const firstCoach = tenant.coaches.find((c) => c.branchIds.includes(b.id));
                      if (firstCoach) {
                        setSelectedCoachId(firstCoach.id);
                        if (firstCoach.slots[0]) setSelectedSlot(firstCoach.slots[0]);
                      }
                    }}
                    className={`p-4 rounded-xl border text-left transition space-y-1 ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-sm text-white">{b.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {(b.courts || []).join(' · ')}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                2. Choose Coach First or Time Slot First
              </div>
              <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setBookMode('coach')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    bookMode === 'coach'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Choose Coach First
                </button>
                <button
                  type="button"
                  onClick={() => setBookMode('slot')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    bookMode === 'slot'
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Choose Time Slot First
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2.5">
                {(bookMode === 'slot' && coachesForSlot.length
                  ? coachesForSlot
                  : branchCoaches
                ).map((c) => {
                  const selected = selectedCoachId === c.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => {
                        setSelectedCoachId(c.id);
                        if (c.slots[0] && bookMode === 'coach') setSelectedSlot(c.slots[0]);
                      }}
                      className={`w-full p-4 rounded-xl border text-left transition space-y-1 ${
                        selected
                          ? 'border-emerald-400 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white">Coach {c.name}</span>
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                          <Star size={12} fill="#fbbf24" /> 4.9
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">{c.specialty}</div>
                      {c.branchIds.length > 1 && (
                        <div className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-300">
                          Rotates across {c.branchIds.length} branches
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {(bookMode === 'coach'
                  ? branchCoaches.find((c) => c.id === selectedCoachId)?.slots || allBranchSlots
                  : allBranchSlots
                ).map((slot) => {
                  const selected = selectedSlot === slot;
                  return (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => {
                        setSelectedSlot(slot);
                        if (bookMode === 'slot') {
                          const match = branchCoaches.find((c) => c.slots.includes(slot));
                          if (match) setSelectedCoachId(match.id);
                        }
                      }}
                      className={`w-full px-4 py-3.5 rounded-xl border flex items-center justify-between text-sm transition ${
                        selected
                          ? 'border-emerald-400 bg-emerald-500/10 text-white font-bold'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span>{slot}</span>
                      <span
                        className={`text-xs font-semibold ${
                          selected ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        {selected ? 'Selected' : 'Choose'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              3. Select Session Pack (+2 Week Grace Buffer Included)
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {[8, 10, 12].map((count) => {
                const selected = selectedPack === count;
                const meta = packMeta[count];
                return (
                  <button
                    type="button"
                    key={count}
                    onClick={() => setSelectedPack(count)}
                    className={`p-4 rounded-xl border text-left transition space-y-1 ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-emerald-400">{meta.label}</span>
                      <span className="text-slate-400">{meta.duration}</span>
                    </div>
                    <div className="text-lg font-extrabold text-white">{count} Sessions</div>
                    <div className="text-xs font-semibold text-slate-300">
                      ₹{tenant.pricing[count]?.toLocaleString()}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Rohan Deshpande"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Phone Number (Shared with Coach) *
              </label>
              <input
                type="tel"
                required
                placeholder="e.g., +91 98450 99887"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs text-slate-400 space-y-3">
            <p>{tenant.agreement}</p>
            <label className="flex items-center gap-2 text-slate-200 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="accent-emerald-400"
              />
              I accept the club agreement &amp; confirm this session pack
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewBooking(false)}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!agreed}
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-400 text-slate-950 hover:bg-emerald-300 disabled:opacity-40"
            >
              Pay ₹{tenant.pricing[selectedPack]?.toLocaleString()} &amp; Confirm Booking
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-slate-100">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0f1d2e] via-[#102438] to-[#0f192b] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            {tenant.name} · Member Portal
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Level Up Your Dink, Drive &amp; Third-Shot Drop
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {tenant.branches.length} Locations · Live Anti-Cheat Check-In · +2 Week Carry-Forward
            Grace Buffer
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-700 bg-slate-900/80 text-white hover:bg-slate-800"
          >
            My Active Pack
          </button>
          <button
            type="button"
            onClick={() => setShowNewBooking(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-400 text-slate-950 hover:bg-emerald-300"
          >
            <Plus size={15} /> Book New Pack
          </button>
        </div>
      </section>

      {booking.disputePending && !disputeSent && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-rose-200">
            <Clock size={18} className="text-rose-400 shrink-0" />
            <span>
              Coach marked this session Attended (Pending). Dispute within 2 hours if incorrect.
            </span>
          </div>
          <button
            onClick={() => setDisputeSent(true)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-rose-500 text-white"
          >
            Dispute Session
          </button>
        </div>
      )}

      {disputeSent && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs text-slate-200 flex items-center justify-between">
          <span>Dispute logged for Admin review.</span>
          <button onClick={() => setDisputeSent(false)}>
            <X size={14} />
          </button>
        </div>
      )}

      {showRenewal && (
        <div className="rounded-2xl border border-amber-400/40 bg-[#0f192b] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">Fast-Track Renewal (8, 10, or 12 Sessions)</h3>
            <button onClick={() => setShowRenewal(false)} className="text-slate-400 hover:text-white">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[8, 10, 12].map((pack) => (
              <button
                key={pack}
                onClick={() => {
                  onRenewPack(booking.id, pack);
                  setShowRenewal(false);
                }}
                className="p-3 rounded-xl border border-slate-700 bg-slate-950 hover:border-emerald-400 text-center"
              >
                <div className="font-bold text-white">{pack} Sessions</div>
                <div className="text-xs text-emerald-400">
                  ₹{tenant.pricing[pack]?.toLocaleString()}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0f192b] p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                Member Pass: {booking.id} · {branch?.name}
              </div>
              <h3 className="text-2xl font-bold text-white mt-0.5">{booking.customerName}</h3>
              <p className="text-xs text-slate-400">
                {booking.court} · {booking.timeSlot}
              </p>
            </div>
            <span className="px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-slate-800 text-slate-200 border border-slate-700">
              {booking.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Remaining</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                {booking.remainingSessions}
                <span className="text-sm font-medium text-slate-500">
                  /{booking.totalSessions}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Attended</div>
              <div className="text-2xl font-extrabold text-white mt-1">{attendedCount}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Carried Forward</div>
              <div className="text-2xl font-extrabold text-sky-400 mt-1">
                {booking.carryForward}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">Deducted (&lt;12h)</div>
              <div className="text-2xl font-extrabold text-rose-400 mt-1">0</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <CalendarClock size={15} className="text-sky-400" />
              <span>
                Valid through <strong className="text-white">2027-01-31</strong> (includes{' '}
                <strong className="text-white">+2 weeks</strong> carry-forward grace buffer)
              </span>
            </div>
            {booking.remainingSessions <= 2 && !renewalDismissed ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowRenewal((v) => !v)}
                  className="font-bold text-amber-400 hover:underline"
                >
                  Renew Pack
                </button>
                <button
                  onClick={() => setRenewalDismissed(true)}
                  className="text-slate-400 hover:text-slate-200"
                >
                  Not Interested
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowRenewal((v) => !v)}
                className="font-semibold text-amber-400 hover:underline"
              >
                Renew Pack
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Your Assigned Active Coach
              </div>
              <div className="text-sm font-bold text-white">Coach {coach?.name}</div>
              <div className="text-xs text-slate-400">{coach?.specialty}</div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 pt-0.5">
                <Phone size={13} /> {coach?.phone}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs text-slate-400 sm:text-right">Self-Service Cancellation:</div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onCancelSession(booking.id, 'gt12')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
                >
                  Cancel (&gt;12h Before)
                </button>
                <button
                  onClick={() => onCancelSession(booking.id, 'lt12')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                >
                  Cancel (&lt;12h Before)
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
            <span>
              {reviewSubmitted
                ? `Rated Coach ${coach?.name}: ${rating}/5`
                : `Quick session rating for ${coach?.name}:`}
            </span>
            {!reviewSubmitted && (
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      setRating(n);
                      setReviewSubmitted(true);
                    }}
                    className="text-slate-600 hover:text-amber-400"
                  >
                    <Star size={15} fill={rating >= n ? '#fbbf24' : 'none'} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0f192b] p-6 flex flex-col items-center justify-between text-center space-y-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.15em] text-white">
              Live Rotating Arrival Pass
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Show to your coach at court (auto-rotates every 45s)
            </p>
          </div>

          <QrMatrix seed={qrSeed} />

          <div className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-400 uppercase tracking-wider">Live 4-Digit PIN</span>
              <span className="text-amber-400">{pinCountdown}S LEFT</span>
            </div>
            <div className="text-3xl font-mono font-extrabold tracking-[0.3em] text-emerald-400">
              {livePin.split('').join(' ')}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-2 text-xs font-semibold">
            <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 py-2">
              <Navigation size={13} /> GPS ~100m OK
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-300 py-2">
              <AlertTriangle size={13} className="hidden" /> Window Active
            </div>
          </div>

          <button
            type="button"
            onClick={() => setManualRotateNonce((n) => n + 1)}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 hover:bg-slate-900 py-2 text-xs font-semibold text-slate-200"
          >
            <RefreshCw size={13} /> Rotate Now (Test)
          </button>
        </div>
      </div>
    </div>
  );
}