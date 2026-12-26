import React, { useState, useMemo } from 'react';
import {
  UserCircle2,
  FileText,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  Plus,
  Utensils,
  CreditCard,
  Home,
  Edit3,
  Save,
  Compass,
} from 'lucide-react';
import { formatMonthLabel, formatINR, formatDate } from '../utils/format';
import ReceiptModal from './ReceiptModal';
import RoomBookingModal from './RoomBookingModal';

export default function TenantPortal({
  data,
  currentUser,
  onUpdateProfile,
  onAddComplaint,
  onMarkPaid,
  onSubmitBooking,
  onCancelBooking,
  onSubmitLeavingNotice,
  onRequireLogin,
  onExplorePGs,
  notify,
}) {
  const [tab, setTab] = useState('overview');
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [noticeForm, setNoticeForm] = useState({
    proposedLeavingDate: '',
    reason: '',
    message: '',
  });
  const [submittingNotice, setSubmittingNotice] = useState(false);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
  });
  const [complaint, setComplaint] = useState({
    category: 'WiFi',
    priority: 'Medium',
    title: '',
    description: '',
  });

  // Match logged-in user to their active tenant record (by tenantId or email)
  const tenant = useMemo(() => {
    if (!currentUser) return null;
    if (currentUser.tenantId) {
      const byId = data.tenants.find((t) => t.id === currentUser.tenantId);
      if (byId) return byId;
    }
    return data.tenants.find(
      (t) => t.status === 'Active' && t.email?.toLowerCase() === currentUser.email?.toLowerCase()
    ) || null;
  }, [data.tenants, currentUser]);

  const property = data.properties.find((p) => p.id === tenant?.propertyId);
  const room = data.rooms.find((r) => r.id === tenant?.roomId);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return data.bookings.filter(
      (b) =>
        b.userId === currentUser.id ||
        (b.email && b.email.toLowerCase() === currentUser.email?.toLowerCase())
    );
  }, [data.bookings, currentUser]);

  const myPayments = useMemo(
    () =>
      tenant
        ? data.payments
            .filter((p) => p.tenantId === tenant.id)
            .sort((a, b) => b.month.localeCompare(a.month))
        : [],
    [data.payments, tenant]
  );

  const pendingDue = myPayments
    .filter((p) => p.status !== 'Paid')
    .reduce((s, p) => s + Number(p.amount), 0);

  const myComplaints = useMemo(() => {
    if (!currentUser) return [];
    return data.complaints.filter(
      (c) =>
        (tenant && c.tenantName === tenant.name) ||
        c.tenantName === currentUser.name
    );
  }, [data.complaints, currentUser, tenant]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await onUpdateProfile(profileForm);
    setEditingProfile(false);
    notify('Profile updated!');
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    if (!tenant || !complaint.title.trim()) return;
    await onAddComplaint({
      propertyId: tenant.propertyId,
      roomNumber: room?.number || '—',
      tenantName: tenant.name,
      category: complaint.category,
      priority: complaint.priority,
      title: complaint.title.trim(),
      description: complaint.description.trim(),
    });
    setComplaint({ category: 'WiFi', priority: 'Medium', title: '', description: '' });
    setShowComplaintForm(false);
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>User Profile Dashboard</h1>
          <p>Manage your personal details, PG room bookings, rent receipts &amp; complaints.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onExplorePGs}
          >
            <Compass size={15} /> Explore PGs
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowBookingForm(true)}
          >
            <Plus size={15} /> Book a Room
          </button>
        </div>
      </div>

      {/* Profile Banner */}
      <div
        className="card card-pad"
        style={{
          marginBottom: 20,
          background: 'linear-gradient(115deg, #0f5c56 0%, #177870 100%)',
          color: '#fff',
          border: 'none',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: 22,
            }}
          >
            {(currentUser?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ color: '#fff', fontSize: 22 }}>{currentUser?.name}</h2>
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.2)',
                }}
              >
                {currentUser?.role}
              </span>
            </div>
            <div style={{ fontSize: 13, opacity: 0.9, marginTop: 3 }}>
              {currentUser?.email} {currentUser?.phone ? `· ${currentUser.phone}` : ''}
            </div>
            {tenant && (
              <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 3 }}>
                <Home size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {property?.name} · Room {room?.number} (Bed {tenant.bedNo})
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)' }}
          onClick={() => {
            setProfileForm({ name: currentUser?.name || '', phone: currentUser?.phone || '' });
            setEditingProfile((v) => !v);
          }}
        >
          <Edit3 size={14} /> Edit Profile
        </button>
      </div>

      {/* Inline Edit Profile Form */}
      {editingProfile && (
        <form onSubmit={handleSaveProfile} className="card card-pad" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Edit Profile Details</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>Full Name</label>
              <input
                className="input"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Phone Number</label>
              <input
                className="input"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingProfile(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={14} /> Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Sub Tabs (matching Owner Dashboard layout) */}
      <div className="subtabs">
        <button
          type="button"
          className={`subtab ${tab === 'overview' ? 'active' : ''}`}
          onClick={() => setTab('overview')}
        >
          <UserCircle2 size={15} /> Overview
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'bookings' ? 'active' : ''}`}
          onClick={() => setTab('bookings')}
        >
          <CalendarDays size={15} /> My Bookings ({myBookings.length})
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'rent' ? 'active' : ''}`}
          onClick={() => setTab('rent')}
        >
          <CreditCard size={15} /> Rent &amp; Receipts
          {pendingDue > 0 && <span className="badge-dot">!</span>}
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'complaints' ? 'active' : ''}`}
          onClick={() => setTab('complaints')}
        >
          <AlertCircle size={15} /> Complaints ({myComplaints.length})
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'menu' ? 'active' : ''}`}
          onClick={() => setTab('menu')}
        >
          <Utensils size={15} /> Food Menu
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'leave' ? 'active' : ''}`}
          onClick={() => setTab('leave')}
        >
          <CalendarDays size={15} /> Leave PG / Notice
        </button>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Active Room</div>
                <div className="kpi-value">{tenant ? `Room ${room?.number}` : 'None'}</div>
                <div className="kpi-sub">
                  {tenant ? `${property?.area} · Bed ${tenant.bedNo}` : 'Browse & book a PG room'}
                </div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                <Home size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Monthly Rent</div>
                <div className="kpi-value tabular">{tenant ? formatINR(tenant.rent) : '₹0'}</div>
                <div className="kpi-sub">
                  {tenant ? `Deposit: ${formatINR(tenant.deposit)}` : 'No active lease'}
                </div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <CreditCard size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Pending Rent Due</div>
                <div
                  className="kpi-value tabular"
                  style={{ color: pendingDue > 0 ? 'var(--danger)' : 'var(--success)' }}
                >
                  {formatINR(pendingDue)}
                </div>
                <div className="kpi-sub">
                  {pendingDue > 0 ? 'Pay via UPI & print receipt' : 'All dues cleared'}
                </div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                <FileText size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Booking Requests</div>
                <div className="kpi-value tabular">{myBookings.length}</div>
                <div className="kpi-sub">
                  {myBookings.filter((b) => b.status === 'Pending').length} pending approval
                </div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-hover)' }}>
                <CalendarDays size={20} />
              </div>
            </div>
          </div>

          {!tenant && (
            <div className="empty-state card" style={{ marginBottom: 20 }}>
              <Home size={38} style={{ margin: '0 auto', opacity: 0.45 }} />
              <h3>No active PG room assigned yet</h3>
              <p style={{ maxWidth: 440, margin: '0 auto 16px' }}>
                Explore verified PGs and submit a <strong>Book Bed</strong> request. Once the owner approves it, your room, rent ledger &amp; receipts will appear here!
              </p>
              <button type="button" className="btn btn-primary" onClick={onExplorePGs}>
                <Compass size={15} /> Explore &amp; Book PGs
              </button>
            </div>
          )}
        </>
      )}

      {/* MY BOOKINGS */}
      {tab === 'bookings' && (
        <section className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 16 }}>My Booking &amp; Visit Requests</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PG / Room</th>
                  <th>Type / Date</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myBookings.map((b) => {
                  const pg = data.properties.find((p) => p.id === b.propertyId);
                  const rm = data.rooms.find((r) => r.id === b.roomId);
                  return (
                    <tr key={b.id}>
                      <td>
                        <strong>{pg?.name}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                          Room {rm?.number} ({rm?.sharing}) · {formatINR(rm?.rent)}/mo
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{b.type}</span>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginTop: 3 }}>
                          {formatDate(b.moveInDate)}
                        </div>
                      </td>
                      <td>
                        {b.paymentStatus === 'Paid' ? (
                          <div>
                            <span className="badge badge-success tabular">
                              Paid {formatINR(b.amountPaid)}
                            </span>
                            <div style={{ fontSize: 11, color: 'var(--text-subtle)', marginTop: 2 }}>
                              {b.paymentMethod} {b.transactionId ? `· ${b.transactionId}` : ''}
                            </div>
                          </div>
                        ) : b.paymentStatus === 'Verification Pending' ? (
                          <div>
                            <span className="badge badge-info tabular">
                              UTR Verifying · {formatINR(b.amountPaid)}
                            </span>
                            <div style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--text-subtle)', marginTop: 2 }}>
                              UTR: {b.transactionId}
                            </div>
                          </div>
                        ) : (
                          <span className="badge badge-neutral">Pay Later</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span
                            className={`badge ${
                              b.status === 'Approved'
                                ? 'badge-success'
                                : b.status === 'Rejected' || b.status === 'Cancelled'
                                ? 'badge-danger'
                                : 'badge-warning'
                            }`}
                          >
                            {b.status}
                          </span>
                          {b.status === 'Pending' && onCancelBooking && (
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              style={{ padding: '2px 8px', fontSize: 11 }}
                              onClick={async () => {
                                await onCancelBooking(b.id);
                                notify('Booking cancelled.');
                              }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {myBookings.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                      You haven&apos;t submitted any booking requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* RENT & RECEIPTS */}
      {tab === 'rent' && (
        <section className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 16 }}>My Rent History &amp; Receipts</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {myPayments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{formatMonthLabel(p.month)}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                        Due {formatDate(p.dueDate)}
                      </div>
                    </td>
                    <td className="tabular" style={{ fontWeight: 700 }}>
                      {formatINR(p.amount)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          p.status === 'Paid'
                            ? 'badge-success'
                            : p.status === 'Overdue'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        {p.status !== 'Paid' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onMarkPaid(p.id, 'UPI')}
                          >
                            Pay UPI
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setReceiptPayment(p)}
                        >
                          <FileText size={13} /> Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {myPayments.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                      No rent records yet. Rent history appears after your booking is approved.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* COMPLAINTS */}
      {tab === 'complaints' && (
        <section className="card">
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h3 style={{ fontSize: 16 }}>My Maintenance Tickets</h3>
            {tenant && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowComplaintForm((v) => !v)}
              >
                <Plus size={14} /> Raise Ticket
              </button>
            )}
          </div>
          <div className="card-pad">
            {showComplaintForm && (
              <form
                onSubmit={handleComplaintSubmit}
                style={{
                  background: 'var(--bg)',
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  marginBottom: 16,
                  display: 'grid',
                  gap: 10,
                }}
              >
                <div className="form-grid">
                  <div className="form-field">
                    <label>Category</label>
                    <select
                      className="select"
                      value={complaint.category}
                      onChange={(e) => setComplaint({ ...complaint, category: e.target.value })}
                    >
                      <option>WiFi</option>
                      <option>Plumbing</option>
                      <option>Electrical</option>
                      <option>Food</option>
                      <option>Cleaning</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Priority</label>
                    <select
                      className="select"
                      value={complaint.priority}
                      onChange={(e) => setComplaint({ ...complaint, priority: e.target.value })}
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>
                <div className="form-field">
                  <label>Issue Title<span className="required-asterisk" aria-hidden="true">*</span></label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. Fan regulator not working"
                    value={complaint.title}
                    onChange={(e) => setComplaint({ ...complaint, title: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Details</label>
                  <textarea
                    className="textarea"
                    placeholder="Describe the issue..."
                    value={complaint.description}
                    onChange={(e) => setComplaint({ ...complaint, description: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowComplaintForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Submit Ticket
                  </button>
                </div>
              </form>
            )}

            <div style={{ display: 'grid', gap: 10 }}>
              {myComplaints.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {c.category} · {formatDate(c.createdAt)}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      c.status === 'Resolved'
                        ? 'badge-success'
                        : c.status === 'In Progress'
                        ? 'badge-info'
                        : 'badge-warning'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
              {myComplaints.length === 0 && (
                <div style={{ textAlign: 'center', padding: '18px 0', color: 'var(--text-subtle)' }}>
                  <CheckCircle2 size={24} style={{ margin: '0 auto 6px', opacity: 0.45 }} />
                  {tenant ? 'No complaints raised yet.' : 'Active room required to raise maintenance tickets.'}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FOOD MENU */}
      {tab === 'menu' && (
        <section className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 16 }}>This Week&apos;s PG Food Menu</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Breakfast</th>
                  <th>Lunch</th>
                  <th>Dinner</th>
                </tr>
              </thead>
              <tbody>
                {(data.foodMenu || []).map((m) => (
                  <tr key={m.id || m.day}>
                    <td><strong>{m.day}</strong></td>
                    <td>{m.breakfast || '—'}</td>
                    <td>{m.lunch || '—'}</td>
                    <td>{m.dinner || '—'}</td>
                  </tr>
                ))}
                {(data.foodMenu || []).length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                      Weekly food menu hasn&apos;t been published by the owner yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* LEAVE PG / NOTICE */}
      {tab === 'leave' && (
        <section className="card card-pad" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 17 }}>Leave PG / Notice</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                To be eligible for a <strong>50% security deposit refund</strong>, submit notice at least <strong>one calendar month</strong> before your proposed leaving date.
              </p>
            </div>
            {tenant && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowNoticeModal(true)}
              >
                <Plus size={14} /> Send Leaving Notice
              </button>
            )}
          </div>

          {!tenant && (
            <div className="empty-state card">
              <p>An active PG tenancy is required to submit a leaving notice.</p>
            </div>
          )}

          {/* Notice History */}
          {(data.leavingRequests || []).filter(
            (lr) => lr.userId === currentUser?.id || (tenant && lr.tenantId === tenant.id)
          ).length > 0 ? (
            <div className="table-wrap card">
              <table>
                <thead>
                  <tr>
                    <th>Submitted</th>
                    <th>Leaving Date</th>
                    <th>Refund Eligibility</th>
                    <th>Status</th>
                    <th>Owner Response</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.leavingRequests || [])
                    .filter((lr) => lr.userId === currentUser?.id || (tenant && lr.tenantId === tenant.id))
                    .map((lr) => (
                      <tr key={lr.id}>
                        <td>{formatDate(lr.noticeSubmissionDate)}</td>
                        <td>{formatDate(lr.proposedLeavingDate)}</td>
                        <td>
                          <span className={`badge ${lr.refundEligibility === 'REFUND_ELIGIBLE' ? 'badge-success' : 'badge-warning'}`}>
                            {lr.refundEligibility === 'REFUND_ELIGIBLE'
                              ? `50% Eligible (${formatINR(lr.finalRefundPayable)})`
                              : 'Not Eligible'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${lr.noticeStatus === 'NOTICE_APPROVED' ? 'badge-success' : lr.noticeStatus === 'NOTICE_REJECTED' ? 'badge-danger' : 'badge-info'}`}>
                            {lr.noticeStatus}
                          </span>
                        </td>
                        <td>{lr.ownerResponse || '—'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : tenant ? (
            <div className="empty-state card">
              <p>No leaving notices submitted yet. Click <strong>Send Leaving Notice</strong> above to submit one.</p>
            </div>
          ) : null}
        </section>
      )}

      {/* Leave PG / Notice Popup Modal */}
      {showNoticeModal && tenant && (
        <div className="modal-backdrop" onClick={() => setShowNoticeModal(false)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Leave PG / Send Notice</h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-subtle)', marginTop: 2 }}>
                  Submit notice at least 1 calendar month early for 50% deposit refund eligibility.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setShowNoticeModal(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!noticeForm.proposedLeavingDate) return;
                setSubmittingNotice(true);
                try {
                  await onSubmitLeavingNotice(noticeForm);
                  setNoticeForm({ proposedLeavingDate: '', reason: '', message: '' });
                  setShowNoticeModal(false);
                  notify('Your PG leaving notice has been sent to the Owner successfully.');
                } catch (err) {
                  notify(err.message || 'Could not submit leaving notice.');
                } finally {
                  setSubmittingNotice(false);
                }
              }}
            >
              <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
                <div className="form-grid">
                  <div className="form-field">
                    <label>PG Name</label>
                    <input className="input" value={property?.name || ''} disabled />
                  </div>
                  <div className="form-field">
                    <label>Room Number</label>
                    <input className="input" value={room?.number || ''} disabled />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Notice Submission Date</label>
                    <input
                      className="input"
                      type="date"
                      value={new Date().toISOString().slice(0, 10)}
                      disabled
                    />
                  </div>
                  <div className="form-field">
                    <label>Proposed Leaving Date<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      type="date"
                      required
                      min={new Date().toISOString().slice(0, 10)}
                      value={noticeForm.proposedLeavingDate}
                      onChange={(e) => setNoticeForm({ ...noticeForm, proposedLeavingDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-field">
                  <label>Reason for Leaving<span className="required-asterisk" aria-hidden="true">*</span></label>
                  <input
                    className="input"
                    required
                    placeholder="e.g. Relocation / Job change"
                    value={noticeForm.reason}
                    onChange={(e) => setNoticeForm({ ...noticeForm, reason: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Additional Message to Owner (optional)</label>
                  <textarea
                    className="textarea"
                    placeholder="Any note for the PG Owner..."
                    value={noticeForm.message}
                    onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowNoticeModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingNotice}>
                  {submittingNotice ? 'Submitting...' : 'Submit Notice to Owner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {receiptPayment && (
        <ReceiptModal
          payment={receiptPayment}
          tenant={tenant}
          property={property}
          room={room}
          onClose={() => setReceiptPayment(null)}
        />
      )}

      {showBookingForm && (
        <RoomBookingModal
          properties={data.properties}
          rooms={data.rooms}
          tenants={data.tenants}
          currentUser={currentUser}
          onRequireLogin={onRequireLogin}
          onClose={() => setShowBookingForm(false)}
          onSubmitBooking={onSubmitBooking}
        />
      )}
    </div>
  );
}
