import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  MapPin,
  Star,
  Phone,
  ShieldCheck,
  Utensils,
  BedDouble,
  CheckCircle2,
  CalendarDays,
  Wind,
  Bath,
  Lock,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { formatINR, getTodayISO } from '../utils/format';

export default function PGDetailModal({
  property,
  rooms,
  tenants,
  foodMenu = [],
  currentUser,
  onRequireLogin,
  onOpenBookingForm,
  onClose,
  onSubmitBooking,
}) {
  const [tab, setTab] = useState('rooms');
  const pgRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === property.id),
    [rooms, property.id]
  );

  const getFreeBeds = (room) => {
    const occupied = tenants.filter((t) => t.roomId === room.id && t.status === 'Active').length;
    return Math.max(0, room.totalBeds - occupied);
  };

  const defaultRoomId = useMemo(() => {
    const avail = pgRooms.find((r) => getFreeBeds(r) > 0);
    return avail ? avail.id : pgRooms[0]?.id || '';
  }, [pgRooms, tenants]);

  const [form, setForm] = useState({
    roomId: defaultRoomId,
    type: 'Book Bed',
    applicantName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    moveInDate: getTodayISO(),
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (currentUser) {
      setForm((f) => ({
        ...f,
        applicantName: f.applicantName || currentUser.name || '',
        phone: f.phone || currentUser.phone || '',
        email: f.email || currentUser.email || '',
      }));
    }
  }, [currentUser]);

  const selectedRoom = pgRooms.find((r) => r.id === form.roomId);

  const handleRequestRoom = (roomId) => {
    if (onOpenBookingForm) {
      onOpenBookingForm(property.id, roomId);
      return;
    }
    setForm((f) => ({ ...f, roomId }));
    setSubmitted(false);
    setSubmitError('');
    if (!currentUser) {
      onRequireLogin(
        'login',
        `Login is mandatory to book a room at ${property.name}. Please sign in or register to continue.`
      );
      setTab('book');
      return;
    }
    setTab('book');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!currentUser) {
      onRequireLogin(
        'login',
        `Login is mandatory to book a room at ${property.name}.`
      );
      return;
    }
    if (!form.applicantName.trim() || !form.phone.trim()) return;
    try {
      await onSubmitBooking({
        propertyId: property.id,
        roomId: form.roomId,
        type: form.type,
        applicantName: form.applicantName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || currentUser.email,
        moveInDate: form.moveInDate,
        notes: form.notes.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit booking request.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h2>{property.name}</h2>
              <span className="badge badge-primary">{property.gender}</span>
            </div>
            <div className="pg-card-loc">
              <MapPin size={14} />
              <span>{property.address}</span>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Top Media Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
              marginBottom: 20,
              overflow: 'hidden',
            }}
          >
            <img
              src={property.gallery?.[0] || property.image}
              alt={property.name}
              style={{ width: '100%', height: 220, display: 'block', objectFit: 'cover', borderRadius: 12 }}
            />
            <img
              src={property.gallery?.[1] || property.image}
              alt={`${property.name} common area`}
              style={{ width: '100%', height: 220, display: 'block', objectFit: 'cover', borderRadius: 12 }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 12,
              marginBottom: 18,
              padding: '12px 16px',
              background: 'var(--bg)',
              borderRadius: 12,
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                <Star size={15} fill="#f59e0b" color="#f59e0b" />
                {property.rating} ({property.reviews} reviews)
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                <strong>Deposit:</strong> {property.depositMultiplier} mo rent (50% refundable with 1-month notice)
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                <strong>Notice:</strong> {property.noticePeriodDays} days
              </span>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--primary)' }}>
              <Phone size={14} />
              {property.ownerName}: {property.ownerPhone}
            </div>
          </div>

          <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>{property.description}</p>

          <div className="subtabs" style={{ marginBottom: 18 }}>
            <button
              type="button"
              className={`subtab ${tab === 'rooms' ? 'active' : ''}`}
              onClick={() => setTab('rooms')}
            >
              <BedDouble size={15} /> Rooms &amp; Rent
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
              className={`subtab ${tab === 'rules' ? 'active' : ''}`}
              onClick={() => setTab('rules')}
            >
              <ShieldCheck size={15} /> Rules &amp; Amenities
            </button>
            <button
              type="button"
              className={`subtab ${tab === 'book' ? 'active' : ''}`}
              onClick={() => {
                setTab('book');
                setSubmitted(false);
              }}
            >
              {currentUser ? <CalendarDays size={15} /> : <Lock size={14} />} Book Bed / Visit
            </button>
          </div>

          {tab === 'rooms' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {pgRooms.map((room) => {
                const free = getFreeBeds(room);
                return (
                  <div
                    key={room.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr) auto',
                      alignItems: 'center',
                      gap: 16,
                      padding: '14px 16px',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      background: free > 0 ? '#fff' : 'var(--bg)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <strong style={{ fontSize: 15 }}>Room {room.number}</strong>
                        <span className="badge badge-neutral">{room.sharing} Sharing</span>
                        <span className="badge badge-neutral">Floor {room.floor}</span>
                        {room.ac && (
                          <span className="badge badge-info">
                            <Wind size={11} /> AC
                          </span>
                        )}
                        {room.attachedBath && (
                          <span className="badge badge-neutral">
                            <Bath size={11} /> Attached Bath
                          </span>
                        )}
                      </div>
                      <span className={`badge ${free > 0 ? 'badge-success' : 'badge-danger'}`}>
                        {free > 0 ? `${free} of ${room.totalBeds} beds available` : 'Currently Full'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div style={{ textAlign: 'right' }}>
                        <div className="tabular" style={{ fontWeight: 800, fontSize: 18, color: 'var(--primary)' }}>
                          {formatINR(room.rent)}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-subtle)' }}>per bed / month</div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={free === 0}
                        onClick={() => handleRequestRoom(room.id)}
                      >
                        {free > 0 ? (currentUser ? 'Request Bed' : 'Login & Book') : 'Waitlist'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'menu' && (
            foodMenu.length === 0 ? (
              <div className="empty-state card">
                <Utensils size={30} style={{ margin: '0 auto', opacity: 0.4 }} />
                <h3>Food menu not added yet</h3>
                <p>The PG owner hasn&apos;t added the weekly menu yet.</p>
              </div>
            ) : (
              <div className="table-wrap card">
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
                    {foodMenu.map((m) => (
                      <tr key={m.id || m.day}>
                        <td><strong>{m.day}</strong></td>
                        <td>{m.breakfast || '—'}</td>
                        <td>{m.lunch || '—'}</td>
                        <td>{m.dinner || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {tab === 'rules' && (
            <div className="dash-grid-2" style={{ marginBottom: 0 }}>
              <div className="card card-pad">
                <h4 style={{ marginBottom: 12 }}>Amenities Included</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {property.amenities.map((a) => (
                    <span key={a} className="badge badge-primary" style={{ padding: '6px 12px', fontSize: 12.5 }}>
                      <CheckCircle2 size={13} /> {a}
                    </span>
                  ))}
                </div>
              </div>
              <div className="card card-pad">
                <h4 style={{ marginBottom: 12 }}>House Rules</h4>
                <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-muted)', display: 'grid', gap: 8 }}>
                  {property.rules.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 'book' && (
            !currentUser ? (
              <div
                className="empty-state card"
                style={{ background: 'var(--bg)', borderStyle: 'dashed', borderColor: 'var(--border-strong)' }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent-hover)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                  }}
                >
                  <Lock size={24} />
                </div>
                <h3>Login Required to Book a Room</h3>
                <p style={{ maxWidth: 420, margin: '0 auto 18px' }}>
                  You are browsing as a <strong>Guest</strong>. Please login or create a free account to book a bed or schedule a visit at <strong>{property.name}</strong>.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      onRequireLogin('login', `Sign in to continue booking at ${property.name}.`)
                    }
                  >
                    <LogIn size={15} /> Login to Book
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() =>
                      onRequireLogin('register', `Create a free account to book at ${property.name}.`)
                    }
                  >
                    <UserPlus size={15} /> Create Account
                  </button>
                </div>
              </div>
            ) : submitted ? (
              <div className="empty-state card" style={{ background: 'var(--success-soft)', borderColor: '#b7e3c9' }}>
                <CheckCircle2 size={42} color="var(--success)" style={{ margin: '0 auto' }} />
                <h3 style={{ color: 'var(--success)' }}>Request Submitted!</h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: 420, margin: '0 auto 16px' }}>
                  Your <strong>{form.type}</strong> request for <strong>{property.name}</strong> has been saved to your <strong>User Profile → My Bookings</strong> and sent to the Owner Dashboard!
                </p>
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="card card-pad">
                {submitError && (
                  <div
                    style={{
                      padding: '9px 12px',
                      borderRadius: 8,
                      background: 'var(--danger-soft)',
                      color: 'var(--danger)',
                      fontSize: 13,
                      fontWeight: 600,
                      marginBottom: 14,
                    }}
                  >
                    {submitError}
                  </div>
                )}
                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--primary)',
                    background: 'var(--primary-soft)',
                    padding: '8px 12px',
                    borderRadius: 8,
                    marginBottom: 14,
                  }}
                >
                  Booking as <strong>{currentUser.name}</strong> ({currentUser.email})
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Request Type</label>
                    <select
                      className="select"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                      <option value="Book Bed">Book Bed</option>
                      <option value="Schedule Visit">Schedule Visit</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Preferred Room</label>
                    <select
                      className="select"
                      value={form.roomId}
                      onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                    >
                      {pgRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.number} — {r.sharing} ({formatINR(r.rent)}/mo, {getFreeBeds(r)} free)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Full Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="e.g. Amit Verma"
                      value={form.applicantName}
                      onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Phone Number<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Email</label>
                    <input
                      className="input"
                      type="email"
                      placeholder="amit@email.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Preferred Move-in / Visit Date</label>
                    <input
                      className="input"
                      type="date"
                      value={form.moveInDate}
                      onChange={(e) => setForm({ ...form, moveInDate: e.target.value })}
                    />
                  </div>
                  <div className="form-field full">
                    <label>Notes for Owner</label>
                    <textarea
                      className="textarea"
                      placeholder="Mention workplace/college, stay duration, or preferred visit time..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </div>
                {selectedRoom && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: '10px 14px',
                      background: 'var(--primary-soft)',
                      borderRadius: 8,
                      fontSize: 13,
                      color: 'var(--primary)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <span>
                      Monthly Rent: <strong>{formatINR(selectedRoom.rent)}</strong>
                    </span>
                    <span>
                      Security Deposit: <strong>{formatINR(selectedRoom.rent * property.depositMultiplier)}</strong>
                    </span>
                  </div>
                )}
                <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" className="btn btn-secondary" onClick={onClose}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Submit {form.type}
                  </button>
                </div>
              </form>
            )
          )}
        </div>
      </div>
    </div>
  );
}
