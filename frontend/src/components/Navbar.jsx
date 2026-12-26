import React from 'react';
import {
  Home,
  Compass,
  LayoutDashboard,
  UserCircle2,
  LogIn,
  LogOut,
  ShieldCheck,
  Radio,
} from 'lucide-react';

export default function Navbar({
  view,
  setView,
  currentUser,
  onOpenAuth,
  onLogout,
  pendingBookingsCount,
  pendingRentCount,
  pendingApprovalsCount = 0,
  realtimeConnected,
}) {
  const role = currentUser?.role;
  const isAdmin = role === 'ADMIN';
  const isOwner = role === 'PG_OWNER' || role === 'OWNER';

  return (
    <header className="topbar no-print">
      <div className="topbar-inner">
        <div
          className="brand"
          onClick={() => setView(currentUser ? (isAdmin ? 'admin' : isOwner ? 'owner' : 'portal') : 'finder')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setView(currentUser ? (isAdmin ? 'admin' : isOwner ? 'owner' : 'portal') : 'finder')}
        >
          <div className="brand-mark">
            <Home size={20} strokeWidth={2.4} />
          </div>
          <div>
            <div className="brand-name">LivEasy PG</div>
            <div className="brand-sub">Find. Book. Live.</div>
          </div>
        </div>

        <div className="topbar-actions">
          {currentUser ? (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setView(isAdmin ? 'admin' : isOwner ? 'owner' : 'portal')}
                title="View your profile"
                style={{ gap: 6 }}
              >
                {isAdmin ? (
                  <ShieldCheck size={14} color="var(--info)" />
                ) : isOwner ? (
                  <ShieldCheck size={14} color="var(--accent)" />
                ) : (
                  <UserCircle2 size={14} color="var(--primary)" />
                )}
                <span>{currentUser.name.split(' ')[0]}</span>
                <span
                  className={`badge ${isAdmin ? 'badge-info' : isOwner ? 'badge-accent' : 'badge-primary'
                    }`}
                  style={{ padding: '1px 6px', fontSize: 10 }}
                >
                  {isOwner ? 'PG_OWNER' : role}
                </span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onLogout}
                title="Logout"
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onOpenAuth('login', '', 'USER')}
            >
              <LogIn size={14} />
              Login / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
