import React, { useState, useMemo, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  BedDouble,
  CheckCircle2,
  Lock,
  LogIn,
  UserPlus,
  ShieldCheck,
  Briefcase,
  Phone,
  FileText,
  CreditCard,
  Smartphone,
  Landmark,
  Wallet,
  Loader2,
  Printer,
  Copy,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { formatINR, getTodayISO } from '../utils/format';

const TOKEN_AMOUNT = 1000;
const TEST_AMOUNT = 1;

export default function RoomBookingModal({
  properties = [],
  rooms = [],
  tenants = [],
  initialPropertyId = '',
  initialRoomId = '',
  currentUser,
  onRequireLogin,
  onClose,
  onSubmitBooking,
}) {
  const defaultPropertyId = useMemo(() => {
    if (initialPropertyId && properties.some((p) => p.id === initialPropertyId)) {
      return initialPropertyId;
    }
    return properties[0]?.id || '';
  }, [initialPropertyId, properties]);

  const getFreeBeds = (room) => {
    const occupied = tenants.filter((t) => t.roomId === room.id && t.status === 'Active').length;
    return Math.max(0, Number(room.totalBeds || 0) - occupied);
  };

  const [form, setForm] = useState({
    propertyId: defaultPropertyId,
    roomId: initialRoomId,
    type: 'Book Bed',
    applicantName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    occupation: 'Working Professional',
    organization: '',
    idProofType: 'Aadhaar',
    idProofNumber: '',
    moveInDate: getTodayISO(),
    stayDuration: '12+ Months',
    emergencyContact: '',
    notes: '',
    agreed: true,
  });

  // Payment checkout state
  const [paymentOption, setPaymentOption] = useState('TOKEN'); // 'TOKEN' | 'FIRST_MONTH' | 'FULL' | 'PAY_LATER'
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI' | 'Card' | 'Net Banking'
  const [utrNumber, setUtrNumber] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [bank, setBank] = useState('HDFC Bank');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [savedSummary, setSavedSummary] = useState(null);

  const pgRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === form.propertyId),
    [rooms, form.propertyId]
  );

  useEffect(() => {
    if (pgRooms.length === 0) {
      if (form.roomId) setForm((f) => ({ ...f, roomId: '' }));
      return;
    }
    if (!pgRooms.some((r) => r.id === form.roomId)) {
      const firstAvail = pgRooms.find((r) => getFreeBeds(r) > 0) || pgRooms[0];
      setForm((f) => ({ ...f, roomId: firstAvail.id }));
    }
  }, [pgRooms, form.roomId]);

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

  const selectedProperty = properties.find((p) => p.id === form.propertyId);
  const selectedRoom = pgRooms.find((r) => r.id === form.roomId);
  const selectedFreeBeds = selectedRoom ? getFreeBeds(selectedRoom) : 0;

  const monthlyRent = Number(selectedRoom?.rent || 0);
  const securityDeposit = monthlyRent * Number(selectedProperty?.depositMultiplier || 1);
  const totalMoveIn = monthlyRent + securityDeposit;

  const amountToPayNow = useMemo(() => {
    if (paymentOption === 'TEST_1') return TEST_AMOUNT;
    if (paymentOption === 'TOKEN') return TOKEN_AMOUNT;
    if (paymentOption === 'FIRST_MONTH') return monthlyRent;
    if (paymentOption === 'FULL') return totalMoveIn;
    return 0;
  }, [paymentOption, monthlyRent, totalMoveIn]);

  const ownerUpiId = (selectedProperty?.ownerUpiId || '').trim();
  const upiNote = `LivEasy PG ${selectedRoom ? `Room ${selectedRoom.number}` : ''} Booking`;
  const upiDeepLink = useMemo(() => {
    if (!ownerUpiId || amountToPayNow <= 0) return '';
    const params = new URLSearchParams({
      pa: ownerUpiId,
      pn: selectedProperty?.name || 'LivEasy PG',
      am: String(amountToPayNow),
      cu: 'INR',
      tn: upiNote,
    });
    return `upi://pay?${params.toString()}`;
  }, [ownerUpiId, amountToPayNow, selectedProperty?.name, upiNote]);

  const handleCopyUpi = async () => {
    if (!ownerUpiId) return;
    try {
      await navigator.clipboard.writeText(ownerUpiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore
    }
  };

  const validatePayment = () => {
    if (paymentOption === 'PAY_LATER' || amountToPayNow <= 0) return null;
    if (paymentMethod === 'UPI') {
      if (!ownerUpiId) {
        return 'Owner has not added their UPI ID for this PG yet. Please choose Pay Later or ask the owner to add their UPI ID.';
      }
      const cleanUtr = utrNumber.trim();
      if (cleanUtr.length < 6) {
        return 'After paying in your UPI app, please enter your UTR / Transaction Reference Number (min 6 characters).';
      }
    } else if (paymentMethod === 'Card') {
      const digits = card.number.replace(/\s+/g, '');
      if (!card.name.trim()) return 'Please enter cardholder name.';
      if (digits.length < 12) return 'Please enter a valid card number (at least 12 digits).';
      if (!/^\d{2}\/\d{2}$/.test(card.expiry.trim())) return 'Please enter card expiry as MM/YY.';
      if (card.cvv.trim().length < 3) return 'Please enter a valid 3-digit CVV.';
    }
    return null;
  };

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!currentUser) {
      onRequireLogin('login', 'Login is mandatory to submit a room booking form.');
      return;
    }
    if (!form.propertyId || !form.roomId) {
      setError('Please select a PG property and room.');
      return;
    }
    if (!form.applicantName.trim() || !form.phone.trim()) {
      setError('Full Name and Phone Number are required.');
      return;
    }
    if (!form.agreed) {
      setError('Please accept the house rules & notice period terms.');
      return;
    }
    const payErr = validatePayment();
    if (payErr) {
      setError(payErr);
      return;
    }

    setSubmitting(true);
    try {
      const isPayingNow = paymentOption !== 'PAY_LATER' && amountToPayNow > 0;
      const isUpiQr = isPayingNow && paymentMethod === 'UPI';

      if (isPayingNow && !isUpiQr) {
        await new Promise((r) => setTimeout(r, 900));
      }

      const txnId = isUpiQr
        ? utrNumber.trim().toUpperCase()
        : isPayingNow
          ? `TXN-${getTodayISO().replace(/-/g, '')}-${String(Date.now()).slice(-5)}`
          : null;

      const payStatus = isUpiQr
        ? 'Verification Pending'
        : isPayingNow
          ? 'Paid'
          : 'Unpaid';

      const methodLabel = isUpiQr
        ? 'UPI QR / App'
        : isPayingNow
          ? paymentMethod === 'Net Banking'
            ? `Net Banking (${bank})`
            : paymentMethod
          : 'Pay Later';

      const saved = await onSubmitBooking({
        propertyId: form.propertyId,
        roomId: form.roomId,
        type: form.type,
        applicantName: form.applicantName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || currentUser.email,
        occupation: form.occupation,
        organization: form.organization.trim(),
        idProofType: form.idProofType,
        idProofNumber: form.idProofNumber.trim(),
        moveInDate: form.moveInDate,
        stayDuration: form.stayDuration,
        emergencyContact: form.emergencyContact.trim(),
        notes: form.notes.trim(),
        paymentOption,
        paymentMethod: methodLabel,
        paymentStatus: payStatus,
        amountPaid: isPayingNow ? amountToPayNow : 0,
        transactionId: txnId,
        paidAt: isPayingNow ? getTodayISO() : null,
      });

      setSavedSummary({
        id: saved?.id || 'REQ',
        propertyName: selectedProperty?.name,
        propertyAddress: selectedProperty?.address,
        roomNumber: selectedRoom?.number,
        sharing: selectedRoom?.sharing,
        type: form.type,
        moveInDate: form.moveInDate,
        totalMoveIn,
        amountPaid: saved?.amountPaid ?? (isPayingNow ? amountToPayNow : 0),
        paymentStatus: saved?.paymentStatus || payStatus,
        paymentMethod: saved?.paymentMethod || methodLabel,
        transactionId: saved?.transactionId || txnId,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Could not submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-wide" style={{ maxWidth: 780 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <div>
            <h2>Room Booking &amp; Payment</h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-subtle)', marginTop: 2 }}>
              Fill in your details and choose to pay now (Token / Rent / Full) or pay on move-in.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {!currentUser ? (
          <div className="modal-body">
            <div
              className="empty-state card"
              style={{ background: 'var(--bg)', borderStyle: 'dashed', borderColor: 'var(--border-strong)' }}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: '50%',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent-hover)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                }}
              >
                <Lock size={25} />
              </div>
              <h3>Login Mandatory to Book a Room</h3>
              <p style={{ maxWidth: 430, margin: '0 auto 18px' }}>
                Please login or register a free User account to fill out and submit the booking form{selectedProperty ? ` for ${selectedProperty.name}` : ''}.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onRequireLogin('login', 'Sign in to open the Room Booking Form.', 'USER')}
                >
                  <LogIn size={15} /> Login to Book
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onRequireLogin('register', 'Create a free User account to book a room.', 'USER')}
                >
                  <UserPlus size={15} /> Register Account
                </button>
              </div>
            </div>
          </div>
        ) : submitted ? (
          <>
            <div className="modal-body receipt-print-area">
              <div
                className="empty-state card"
                style={{ background: 'var(--success-soft)', borderColor: '#b7e3c9' }}
              >
                <CheckCircle2 size={46} color="var(--success)" style={{ margin: '0 auto' }} />
                <h3 style={{ color: 'var(--success)', fontSize: 20 }}>
                  {savedSummary?.paymentStatus === 'Verification Pending'
                    ? 'Booking & UTR Submitted!'
                    : savedSummary?.paymentStatus === 'Paid'
                      ? 'Booking & Payment Confirmed!'
                      : 'Booking Request Submitted!'}
                </h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: 480, margin: '6px auto 16px' }}>
                  {savedSummary?.paymentStatus === 'Verification Pending'
                    ? 'Your UTR / Transaction Reference has been sent to the PG Owner. Once they verify it in their UPI app, status turns Paid automatically in real time!'
                    : `Your ${savedSummary?.type} request for ${savedSummary?.propertyName} (Room ${savedSummary?.roomNumber}, ${savedSummary?.sharing} Sharing) has been saved to SQL and sent live to the Owner Dashboard.`}
                </p>
                <div
                  style={{
                    display: 'inline-grid',
                    gap: 6,
                    textAlign: 'left',
                    background: '#fff',
                    border: '1px solid #b7e3c9',
                    borderRadius: 12,
                    padding: '16px 20px',
                    fontSize: 13.5,
                    minWidth: 320,
                  }}
                >
                  <div><strong>Booking ID:</strong> <code>{savedSummary?.id}</code></div>
                  <div><strong>Applicant:</strong> {form.applicantName} ({form.phone})</div>
                  <div><strong>Move-in / Visit:</strong> {savedSummary?.moveInDate}</div>
                  <div><strong>Payment Status:</strong>{' '}
                    <span
                      className={`badge ${savedSummary?.paymentStatus === 'Paid'
                          ? 'badge-success'
                          : savedSummary?.paymentStatus === 'Verification Pending'
                            ? 'badge-info'
                            : 'badge-warning'
                        }`}
                    >
                      {savedSummary?.paymentStatus}
                    </span>
                  </div>
                  <div><strong>Payment Method:</strong> {savedSummary?.paymentMethod}</div>
                  <div><strong>Amount Paid Now:</strong> <strong className="tabular">{formatINR(savedSummary?.amountPaid)}</strong></div>
                  {savedSummary?.transactionId && (
                    <div><strong>Transaction ID:</strong> <code>{savedSummary.transactionId}</code></div>
                  )}
                  <div>
                    <strong>Remaining Move-in Balance:</strong>{' '}
                    <strong className="tabular">
                      {formatINR(Math.max(0, (savedSummary?.totalMoveIn || 0) - (savedSummary?.amountPaid || 0)))}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer no-print">
              <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                <Printer size={15} /> Print Slip
              </button>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-body" style={{ display: 'grid', gap: 18 }}>
              {error && (
                <div
                  style={{
                    padding: '10px 13px',
                    borderRadius: 9,
                    background: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              {/* Section 1: Room Selection */}
              <div className="card card-pad" style={{ background: 'var(--bg)' }}>
                <h4 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
                  <BedDouble size={16} color="var(--primary)" /> 1. Select PG &amp; Room
                </h4>
                <div className="form-grid">
                  <div className="form-field">
                    <label>PG Property<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <select
                      className="select"
                      required
                      value={form.propertyId}
                      onChange={(e) => setForm({ ...form, propertyId: e.target.value, roomId: '' })}
                    >
                      {properties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.area}, {p.city} ({p.gender})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Room &amp; Sharing<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <select
                      className="select"
                      required
                      value={form.roomId}
                      onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                    >
                      {pgRooms.map((r) => {
                        const free = getFreeBeds(r);
                        return (
                          <option key={r.id} value={r.id}>
                            Room {r.number} · {r.sharing} ({r.ac ? 'AC' : 'Non-AC'}) — {formatINR(r.rent)}/mo ({free} free)
                          </option>
                        );
                      })}
                      {pgRooms.length === 0 && <option value="">No rooms available in this PG</option>}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Request Type<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <select
                      className="select"
                      value={form.type}
                      onChange={(e) => {
                        const nextType = e.target.value;
                        setForm({ ...form, type: nextType });
                        if (nextType === 'Schedule Visit') setPaymentOption('PAY_LATER');
                        else if (paymentOption === 'PAY_LATER') setPaymentOption('TOKEN');
                      }}
                    >
                      <option value="Book Bed">Book Bed (Reserve Now)</option>
                      <option value="Schedule Visit">Schedule PG Visit First</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Preferred Move-in / Visit Date<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      type="date"
                      required
                      min={getTodayISO()}
                      value={form.moveInDate}
                      onChange={(e) => setForm({ ...form, moveInDate: e.target.value })}
                    />
                  </div>
                </div>
                {selectedRoom && selectedFreeBeds === 0 && form.type === 'Book Bed' && (
                  <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--warning)', fontWeight: 600 }}>
                    Note: Room {selectedRoom.number} currently shows 0 free beds — owner can review as waitlist.
                  </div>
                )}
              </div>

              {/* Section 2: Personal Details */}
              <div>
                <h4 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
                  <Phone size={15} color="var(--primary)" /> 2. Applicant Details
                </h4>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Full Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="Enter your full name"
                      value={form.applicantName}
                      onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Mobile Number<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Email Address<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Emergency Contact (Name &amp; Phone)</label>
                    <input
                      className="input"
                      placeholder="e.g. Father — +91 98XXX XXXXX"
                      value={form.emergencyContact}
                      onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Occupation & KYC */}
              <div>
                <h4 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
                  <Briefcase size={15} color="var(--primary)" /> 3. Stay, Occupation &amp; ID Proof
                </h4>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Occupation</label>
                    <select
                      className="select"
                      value={form.occupation}
                      onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                    >
                      <option value="Working Professional">Working Professional</option>
                      <option value="Student">Student</option>
                      <option value="Self Employed">Self Employed / Freelancer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Company / College Name</label>
                    <input
                      className="input"
                      placeholder="e.g. Infosys / VIT / Coaching"
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>ID Proof Type</label>
                    <select
                      className="select"
                      value={form.idProofType}
                      onChange={(e) => setForm({ ...form, idProofType: e.target.value })}
                    >
                      <option value="Aadhaar">Aadhaar Card</option>
                      <option value="PAN">PAN Card</option>
                      <option value="Passport">Passport</option>
                      <option value="Driving License">Driving License</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>ID Reference Number</label>
                    <input
                      className="input"
                      placeholder="e.g. XXXX-XXXX-1234"
                      value={form.idProofNumber}
                      onChange={(e) => setForm({ ...form, idProofNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Expected Stay Duration</label>
                    <select
                      className="select"
                      value={form.stayDuration}
                      onChange={(e) => setForm({ ...form, stayDuration: e.target.value })}
                    >
                      <option value="1-3 Months">1–3 Months</option>
                      <option value="6 Months">6 Months</option>
                      <option value="12+ Months">12+ Months (Long Term)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Special Requests / Notes</label>
                    <input
                      className="input"
                      placeholder="Food preference, parking, visit time..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Payment Checkout */}
              <div className="card card-pad" style={{ background: '#fcfbf8', borderColor: 'var(--primary-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <h4 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                    <CreditCard size={16} color="var(--primary)" /> 4. Payment Option (Checkout)
                  </h4>
                  <span className={`badge ${paymentMethod === 'UPI' ? 'badge-success' : 'badge-info'}`} style={{ fontSize: 10.5 }}>
                    {paymentMethod === 'UPI'
                      ? 'Real UPI QR & Deep Link'
                      : 'Sandbox Card / NetBanking'}
                  </span>
                </div>

                {/* Amount Options */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginBottom: 14 }}>
                  {[
                    { key: 'TEST_1', label: '₹1 Live Test', amount: TEST_AMOUNT, sub: 'Test real UPI QR' },
                    { key: 'TOKEN', label: 'Token Advance', amount: TOKEN_AMOUNT, sub: 'Hold bed now' },
                    { key: 'FIRST_MONTH', label: 'First Month Rent', amount: monthlyRent, sub: 'Adjusts in rent ledger' },
                    { key: 'FULL', label: 'Full Move-in', amount: totalMoveIn, sub: 'Rent + Deposit' },
                    { key: 'PAY_LATER', label: 'Pay Later', amount: 0, sub: 'On visit / move-in' },
                  ].map((opt) => {
                    const active = paymentOption === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setPaymentOption(opt.key)}
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border-strong)'}`,
                          background: active ? 'var(--primary-soft)' : '#fff',
                          color: 'var(--text)',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <div style={{ fontSize: 12, fontWeight: 700, color: active ? 'var(--primary)' : 'var(--text)' }}>
                          {opt.label}
                        </div>
                        <div className="tabular" style={{ fontSize: 15, fontWeight: 800, marginTop: 2 }}>
                          {opt.amount > 0 ? formatINR(opt.amount) : '₹0 Now'}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-subtle)' }}>{opt.sub}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Payment Method Details when Paying Now */}
                {paymentOption !== 'PAY_LATER' && amountToPayNow > 0 && (
                  <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
                    <div className="chip-row" style={{ marginBottom: 12 }}>
                      {[
                        { key: 'UPI', icon: Smartphone, label: 'UPI (GPay / PhonePe)' },
                        { key: 'Card', icon: CreditCard, label: 'Credit / Debit Card' },
                        { key: 'Net Banking', icon: Landmark, label: 'Net Banking' },
                      ].map(({ key, icon: Icon, label }) => (
                        <button
                          key={key}
                          type="button"
                          className={`chip ${paymentMethod === key ? 'active' : ''}`}
                          onClick={() => {
                            setPaymentMethod(key);
                            setError('');
                          }}
                        >
                          <Icon size={13} /> {label}
                        </button>
                      ))}
                    </div>

                    {paymentMethod === 'UPI' && (
                      !ownerUpiId ? (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 10,
                            padding: '12px 14px',
                            borderRadius: 10,
                            background: 'var(--warning-soft)',
                            color: 'var(--warning)',
                            fontSize: 13,
                          }}
                        >
                          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                          <div>
                            <strong>Owner UPI ID not configured for this PG yet.</strong>
                            <div style={{ marginTop: 3 }}>
                              Sign in to <strong>Owner Dashboard → Properties</strong> to add your real UPI ID (e.g. <code>yourname@okhdfcbank</code>) — then a live scannable GPay/PhonePe/Paytm QR code will appear right here! Or select <strong>Pay Later</strong> below.
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'auto 1fr',
                            gap: 18,
                            alignItems: 'center',
                          }}
                        >
                          <div
                            style={{
                              background: '#fff',
                              border: '1.5px solid var(--border-strong)',
                              borderRadius: 12,
                              padding: 12,
                              textAlign: 'center',
                            }}
                          >
                            <QRCodeSVG
                              value={upiDeepLink}
                              size={138}
                              level="M"
                              includeMargin={false}
                            />
                            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-subtle)', marginTop: 6 }}>
                              Scan with ANY UPI App
                            </div>
                          </div>

                          <div style={{ display: 'grid', gap: 10 }}>
                            <div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', fontWeight: 600 }}>
                                Pay directly to Owner UPI ID
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3, flexWrap: 'wrap' }}>
                                <code style={{ fontSize: 13.5, fontWeight: 700, background: 'var(--bg)', padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)' }}>
                                  {ownerUpiId}
                                </code>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyUpi}>
                                  <Copy size={12} /> {copiedUpi ? 'Copied!' : 'Copy'}
                                </button>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <a
                                href={upiDeepLink}
                                className="btn btn-primary btn-sm"
                                style={{ textDecoration: 'none' }}
                              >
                                <ExternalLink size={13} /> Open GPay / PhonePe / Paytm ({formatINR(amountToPayNow)})
                              </a>
                            </div>

                            <div className="form-field">
                              <label>After paying, enter 12-digit UTR / Ref No.<span className="required-asterisk" aria-hidden="true">*</span></label>
                              <input
                                className="input tabular"
                                placeholder="e.g. 435819204512"
                                value={utrNumber}
                                onChange={(e) => setUtrNumber(e.target.value)}
                              />
                              <div style={{ fontSize: 11, color: 'var(--text-subtle)' }}>
                                Owner verifies your UTR in their UPI app &amp; marks payment as Paid.
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    )}

                    {paymentMethod === 'Card' && (
                      <div className="form-grid">
                        <div className="form-field full">
                          <label>Cardholder Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                          <input
                            className="input"
                            placeholder="Name on card"
                            value={card.name}
                            onChange={(e) => setCard({ ...card, name: e.target.value })}
                          />
                        </div>
                        <div className="form-field full">
                          <label>Card Number<span className="required-asterisk" aria-hidden="true">*</span></label>
                          <input
                            className="input tabular"
                            placeholder="1234 5678 9012 3456"
                            value={card.number}
                            onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                          />
                        </div>
                        <div className="form-field">
                          <label>Expiry (MM/YY)<span className="required-asterisk" aria-hidden="true">*</span></label>
                          <input
                            className="input tabular"
                            placeholder="08/29"
                            maxLength={5}
                            value={card.expiry}
                            onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                          />
                        </div>
                        <div className="form-field">
                          <label>CVV<span className="required-asterisk" aria-hidden="true">*</span></label>
                          <input
                            className="input tabular"
                            type="password"
                            placeholder="123"
                            maxLength={4}
                            value={card.cvv}
                            onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })}
                          />
                        </div>
                        <div className="form-field full" style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                          Card number &amp; CVV are never saved to the SQL database.
                        </div>
                      </div>
                    )}

                    {paymentMethod === 'Net Banking' && (
                      <div className="form-field">
                        <label>Select Bank</label>
                        <select className="select" value={bank} onChange={(e) => setBank(e.target.value)}>
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>State Bank of India (SBI)</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {selectedRoom && (
                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: '1px solid var(--border)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 10,
                      fontSize: 13,
                    }}
                  >
                    <span>
                      <FileText size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      Move-in Total: <strong className="tabular">{formatINR(totalMoveIn)}</strong>
                      {' '}({formatINR(monthlyRent)} rent + {formatINR(securityDeposit)} deposit)
                    </span>
                    <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                      <Wallet size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      Pay Now: <strong className="tabular" style={{ fontSize: 15 }}>{formatINR(amountToPayNow)}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Agreement */}
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: 13, color: 'var(--text-muted)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.agreed}
                  onChange={(e) => setForm({ ...form, agreed: e.target.checked })}
                  style={{ marginTop: 3 }}
                />
                <span>
                  I agree to follow PG house rules and the{' '}
                  <strong>{selectedProperty?.noticePeriodDays || 30}-day notice period</strong> policy.
                </span>
              </label>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !form.roomId}
              >
                {submitting ? (
                  <>
                    <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
                    {paymentOption !== 'PAY_LATER' ? 'Processing Payment...' : 'Submitting...'}
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    {paymentOption !== 'PAY_LATER' && amountToPayNow > 0
                      ? paymentMethod === 'UPI'
                        ? `Submit UTR (${formatINR(amountToPayNow)}) & Book`
                        : `Pay ${formatINR(amountToPayNow)} & Book Room`
                      : `Submit ${form.type} Request`}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
