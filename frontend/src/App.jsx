import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { CheckCircle2, Lock, ShieldCheck, UserCircle2, LogIn, WifiOff, RefreshCw } from 'lucide-react';
import { useAppStore } from './store/useAppStore';
import { getCurrentMonth } from './utils/format';
import Navbar from './components/Navbar';
import TenantFinder from './components/TenantFinder';
import TenantPortal from './components/TenantPortal';
import OwnerDashboard from './components/OwnerDashboard';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';

export default function App() {
  const store = useAppStore();
  const [view, setView] = useState('finder');
  const [toast, setToast] = useState(null);
  const [authModal, setAuthModal] = useState({
    open: false,
    mode: 'login',
    reason: '',
    role: 'USER',
  });

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(window.__staynestToastTimer);
    window.__staynestToastTimer = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const openAuth = useCallback((mode = 'login', reason = '', role = 'USER') => {
    setAuthModal({ open: true, mode, reason, role });
  }, []);

  const closeAuth = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const currentMonth = getCurrentMonth();

  const pendingBookingsCount = useMemo(
    () => store.data.bookings.filter((b) => b.status === 'Pending').length,
    [store.data.bookings]
  );

  const pendingRentCount = useMemo(
    () =>
      store.data.payments.filter((p) => p.month === currentMonth && p.status !== 'Paid').length,
    [store.data.payments, currentMonth]
  );

  const pendingApprovalsCount = useMemo(
    () => store.data.properties.filter((p) => p.approvalStatus === 'PENDING').length,
    [store.data.properties]
  );

  const isOwnerRole =
    store.currentUser?.role === 'PG_OWNER' || store.currentUser?.role === 'OWNER';
  const isAdminRole = store.currentUser?.role === 'ADMIN';

  // On login / initial session restore, land every logged-in role directly on their dashboard
  useEffect(() => {
    if (!store.currentUser || view !== 'finder') return;
    if (isAdminRole) setView('admin');
    else if (isOwnerRole) setView('owner');
    else setView('portal');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.currentUser?.id]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        view={view}
        setView={setView}
        currentUser={store.currentUser}
        onOpenAuth={openAuth}
        onLogout={() => {
          store.logout();
          setView('finder');
          notify('Logged out — now browsing as Guest.');
        }}
        pendingBookingsCount={pendingBookingsCount}
        pendingRentCount={pendingRentCount}
        pendingApprovalsCount={pendingApprovalsCount}
        realtimeConnected={store.realtimeConnected}
      />

      {store.backendStatus === 'offline' && (
        <div
          className="no-print"
          style={{
            background: 'var(--danger-soft)',
            borderBottom: '1px solid #f5c2c2',
            color: 'var(--danger)',
            padding: '10px 24px',
            fontSize: 13.5,
          }}
        >
          <div
            style={{
              maxWidth: 1280,
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <WifiOff size={16} />
              <span>
                <strong>Spring Boot SQL Backend Offline.</strong> Start your backend on port <code>8080</code> for live data and real-time sync.
              </span>
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                const ok = await store.refreshFromBackend();
                notify(ok ? 'Connected to live Spring Boot SQL API!' : 'Backend still unreachable on port 8080.');
              }}
            >
              <RefreshCw size={13} /> Retry Connection
            </button>
          </div>
        </div>
      )}

      <main style={{ flex: 1, paddingBottom: 48 }}>
        {view === 'finder' && (
          <TenantFinder
            data={store.data}
            currentUser={store.currentUser}
            onRequireLogin={openAuth}
            onSubmitBooking={async (booking) => {
              const saved = await store.addBooking(booking);
              notify('Booking request sent live to Owner Dashboard!');
              return saved;
            }}
          />
        )}

        {view === 'portal' && (
          store.currentUser ? (
            <TenantPortal
              data={store.data}
              currentUser={store.currentUser}
              onUpdateProfile={store.updateProfile}
              onAddComplaint={async (c) => {
                await store.addComplaint(c);
                notify('Maintenance ticket raised live!');
              }}
              onMarkPaid={async (paymentId, mode) => {
                await store.markPaymentPaid(paymentId, mode);
                notify(`Payment recorded via ${mode}! Receipt ready.`);
              }}
              onSubmitBooking={async (booking) => {
                const saved = await store.addBooking(booking);
                notify('Room booking form submitted live!');
                return saved;
              }}
              onCancelBooking={store.cancelBooking}
              onSubmitLeavingNotice={store.submitLeavingNotice}
              onRequireLogin={openAuth}
              onExplorePGs={() => setView('finder')}
              notify={notify}
            />
          ) : (
            <div className="container">
              <div className="empty-state card" style={{ maxWidth: 520, margin: '48px auto' }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                  }}
                >
                  <UserCircle2 size={28} />
                </div>
                <h3>User Profile — Login Required</h3>
                <p style={{ maxWidth: 380, margin: '0 auto 18px' }}>
                  Sign in or register as a User to view your bookings, rent receipts, and maintenance tickets.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openAuth('login', 'Sign in to access your User Profile dashboard.', 'USER')}
                  >
                    <LogIn size={15} /> Login as User
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => openAuth('register', 'Create your free User account.', 'USER')}
                  >
                    Create Account
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {view === 'owner' && (
          isOwnerRole || isAdminRole ? (
            <OwnerDashboard
              data={store.data}
              currentUser={store.currentUser}
              onAddProperty={store.addProperty}
              onDeleteProperty={store.deleteProperty}
              onUpdatePropertyUpi={store.updatePropertyUpi}
              onLoadCatalog50={store.loadCatalog50}
              onAddRoom={store.addRoom}
              onDeleteRoom={store.deleteRoom}
              onAddTenant={store.addTenant}
              onCheckoutTenant={store.checkoutTenant}
              onToggleIdVerified={store.toggleIdVerified}
              onMarkPaid={store.markPaymentPaid}
              onGenerateRent={store.generateMonthlyRent}
              onApproveBooking={store.approveBookingToTenant}
              onVerifyBookingPayment={store.verifyBookingPayment}
              onRejectBooking={(id) => store.updateBookingStatus(id, 'Rejected')}
              onUpdateComplaintStatus={store.updateComplaintStatus}
              onAddMenuItem={store.addMenuItem}
              onUpdateMenuItem={store.updateMenuItem}
              onDeleteMenuItem={store.deleteMenuItem}
              onApproveLeavingNotice={store.approveLeavingNotice}
              onRejectLeavingNotice={store.rejectLeavingNotice}
              notify={notify}
            />
          ) : (
            <div className="container">
              <div className="empty-state card" style={{ maxWidth: 520, margin: '48px auto' }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent-hover)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                  }}
                >
                  {store.currentUser ? <Lock size={26} /> : <ShieldCheck size={28} />}
                </div>
                <h3>Owner Access Required</h3>
                <p style={{ maxWidth: 380, margin: '0 auto 18px' }}>
                  {store.currentUser
                    ? `You are signed in as ${store.currentUser.name} (${store.currentUser.role}). Sign in or register with a PG Owner account to access the Owner Dashboard.`
                    : 'Sign in or register a PG Owner account to add PGs, manage rooms, tenants, rent collection, and bookings.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-accent"
                    onClick={() =>
                      openAuth('login', 'Sign in with your PG Owner account.', 'OWNER')
                    }
                  >
                    <ShieldCheck size={15} /> Login as Owner
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      openAuth('register', 'Create a PG Owner account to manage your PG.', 'PG_OWNER')
                    }
                  >
                    Register Owner
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {view === 'admin' && (
          isAdminRole ? (
            <AdminDashboard
              data={store.data}
              onToggleUserActive={store.adminToggleUserActive}
              onSetPropertyApproval={store.adminSetPropertyApproval}
              onDeleteProperty={store.deleteProperty}
              notify={notify}
            />
          ) : (
            <div className="container">
              <div className="empty-state card" style={{ maxWidth: 520, margin: '48px auto' }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: 'var(--info-soft)',
                    color: 'var(--info)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                  }}
                >
                  <ShieldCheck size={28} />
                </div>
                <h3>Admin Access Required</h3>
                <p style={{ maxWidth: 380, margin: '0 auto 18px' }}>
                  Only authorized platform Administrators can access the Admin Control Panel.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openAuth('login', 'Sign in with your Unique Admin ID & password.', 'ADMIN')}
                  >
                    <ShieldCheck size={15} /> Admin Login
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => openAuth('register', 'Register a new Admin account to receive your auto-assigned Unique Admin ID.', 'ADMIN')}
                  >
                    Register Admin
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </main>

      {authModal.open && (
        <AuthModal
          initialMode={authModal.mode}
          initialRole={authModal.role}
          reason={authModal.reason}
          onClose={closeAuth}
          onLogin={async (uniqueId, password) => {
            const user = await store.login(uniqueId, password);
            const role = user.role;
            if (role === 'ADMIN') setView('admin');
            else if (role === 'PG_OWNER' || role === 'OWNER') setView('owner');
            else setView('portal');
            notify(`Welcome back, ${user.name} (${user.uniqueId || role})!`);
          }}
          onRegister={async (payload) => {
            const res = await store.register(payload);
            notify(`Registered! Your Account ID: ${res.uniqueId}`);
            return res;
          }}
        />
      )}

      {toast && (
        <div className="toast no-print" role="status">
          <CheckCircle2 size={16} color="#4ade80" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
