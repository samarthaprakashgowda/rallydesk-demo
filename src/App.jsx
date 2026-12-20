import React, { useState, useEffect } from 'react';
import { INITIAL_TENANTS } from './data/seedData';
import Navbar from './components/Navbar';
import CustomerView from './components/CustomerView';
import CoachView from './components/CoachView';
import AdminView from './components/AdminView';
import OwnerDrawer from './components/OwnerDrawer';

export default function App() {
  const [tenants, setTenants] = useState(INITIAL_TENANTS);
  const [activeTenantId, setActiveTenantId] = useState('apex');
  const [role, setRole] = useState('customer');
  const [activeCustomerId, setActiveCustomerId] = useState('BK-1042');
  const [livePin, setLivePin] = useState('4829');
  const [pinCountdown, setPinCountdown] = useState(45);

  const tenant = tenants[activeTenantId];

  useEffect(() => {
    const timer = setInterval(() => {
      setPinCountdown((prev) => {
        if (prev <= 1) {
          setLivePin(String(Math.floor(1000 + Math.random() * 9000)));
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const first = tenant.bookings[0];
    if (first && !tenant.bookings.some((b) => b.id === activeCustomerId)) {
      setActiveCustomerId(first.id);
    }
  }, [activeTenantId, tenant.bookings, activeCustomerId]);

  const activeBooking =
    tenant.bookings.find((b) => b.id === activeCustomerId) || tenant.bookings[0];

  const updateTenant = (updater) => {
    setTenants((prev) => ({
      ...prev,
      [activeTenantId]: updater(prev[activeTenantId]),
    }));
  };

  const addAlert = (t, booking, message) => ({
    ...t,
    alerts: [
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        branchId: booking.branchId,
        coachId: booking.coachId,
        message,
      },
      ...t.alerts,
    ],
  });

  const handleVerifyPin = (bookingId) => {
    updateTenant((t) => ({
      ...t,
      bookings: t.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, remainingSessions: Math.max(0, b.remainingSessions - 1), disputePending: false }
          : b
      ),
    }));
  };

  const handleMarkPending = (bookingId) => {
    updateTenant((t) => {
      const booking = t.bookings.find((b) => b.id === bookingId);
      const updated = {
        ...t,
        bookings: t.bookings.map((b) =>
          b.id === bookingId ? { ...b, disputePending: true } : b
        ),
      };
      return addAlert(
        updated,
        booking,
        `${booking.customerName} marked Attended (Pending 2-hour member dispute window).`
      );
    });
  };

  const handleCancelSession = (bookingId, type) => {
    updateTenant((t) => {
      const booking = t.bookings.find((b) => b.id === bookingId);
      const updated = {
        ...t,
        bookings: t.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                carryForward: type === 'gt12' ? b.carryForward + 1 : b.carryForward,
                remainingSessions:
                  type === 'lt12' ? Math.max(0, b.remainingSessions - 1) : b.remainingSessions,
              }
            : b
        ),
      };
      return addAlert(
        updated,
        booking,
        type === 'gt12'
          ? `${booking.court} unblocked — ${booking.customerName} canceled >12h early (session carried forward).`
          : `${booking.court} unblocked — ${booking.customerName} canceled <12h late (1 credit deducted).`
      );
    });
  };

  const handleCoachAbsence = (bookingId, type) => {
    updateTenant((t) => {
      const booking = t.bookings.find((b) => b.id === bookingId);
      const updated = {
        ...t,
        bookings: t.bookings.map((b) =>
          b.id === bookingId ? { ...b, carryForward: b.carryForward + 1 } : b
        ),
      };
      return addAlert(
        updated,
        booking,
        `Coach ${type.toUpperCase()} absence — ${booking.court} unblocked, ${booking.customerName} credit carried forward.`
      );
    });
  };

  const handleRenewPack = (bookingId, packSize) => {
    updateTenant((t) => ({
      ...t,
      bookings: t.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              totalSessions: b.totalSessions + packSize,
              remainingSessions: b.remainingSessions + packSize,
            }
          : b
      ),
    }));
  };

  const handleCreateBooking = (payload) => {
    const newId = `BK-${Math.floor(2000 + Math.random() * 7000)}`;
    const branch = tenant.branches.find((b) => b.id === payload.branchId);
    const newBooking = {
      id: newId,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      branchId: payload.branchId,
      coachId: payload.coachId,
      court: branch?.courts[0] || 'Court 1',
      timeSlot: payload.timeSlot,
      totalSessions: payload.packSize,
      remainingSessions: payload.packSize,
      carryForward: 0,
      status: 'ACTIVE',
      disputePending: false,
    };
    updateTenant((t) => ({ ...t, bookings: [newBooking, ...t.bookings] }));
    setActiveCustomerId(newId);
  };

  const handleUpdateBranding = (patch) => {
    updateTenant((t) => ({ ...t, ...patch }));
  };

  const handleToggleCoachBranch = (coachId, branchId) => {
    updateTenant((t) => ({
      ...t,
      coaches: t.coaches.map((c) => {
        if (c.id !== coachId) return c;
        const exists = c.branchIds.includes(branchId);
        return {
          ...c,
          branchIds: exists
            ? c.branchIds.filter((id) => id !== branchId)
            : [...c.branchIds, branchId],
        };
      }),
    }));
  };

  return (
    <div className="min-h-screen bg-[#070d18] text-slate-100 flex flex-col">
      <Navbar tenant={tenant} role={role} setRole={setRole} />

      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        {role === 'customer' && activeBooking && (
          <CustomerView
            tenant={tenant}
            booking={activeBooking}
            livePin={livePin}
            pinCountdown={pinCountdown}
            onCancelSession={handleCancelSession}
            onRenewPack={handleRenewPack}
            onCreateBooking={handleCreateBooking}
          />
        )}
        {role === 'coach' && (
          <CoachView
            tenant={tenant}
            livePin={livePin}
            onVerifyPin={handleVerifyPin}
            onMarkPending={handleMarkPending}
            onCoachAbsence={handleCoachAbsence}
            pinCountdown={pinCountdown}
          />
        )}
        {role === 'admin' && (
          <AdminView
            tenant={tenant}
            onUpdateBranding={handleUpdateBranding}
            onToggleCoachBranch={handleToggleCoachBranch}
          />
        )}
      </main>

      <footer className="border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-500">
        © 2026 {tenant.name}
      </footer>

      <OwnerDrawer
        tenants={tenants}
        activeTenantId={activeTenantId}
        setActiveTenantId={setActiveTenantId}
        activeCustomerId={activeCustomerId}
        setActiveCustomerId={setActiveCustomerId}
      />
    </div>
  );
}
