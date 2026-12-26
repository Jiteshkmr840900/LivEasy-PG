import React, { useState } from 'react';
import {
  X,
  Lock,
  UserPlus,
  LogIn,
  CheckCircle2,
  Copy,
} from 'lucide-react';

export default function AuthModal({
  initialMode = 'login',
  initialRole = 'USER',
  reason = '',
  onClose,
  onLogin,
  onRegister,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    uniqueId: '',
    password: '',
    confirmPassword: '',
    role: initialRole === 'OWNER' ? 'PG_OWNER' : initialRole || 'USER',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [assignedId, setAssignedId] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyId = async () => {
    if (!assignedId) return;
    try {
      await navigator.clipboard.writeText(assignedId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      const digits = form.phone.replace(/\D/g, '');
      if (digits.length < 4) {
        setError('Please enter a valid mobile number (at least 4 digits).');
        return;
      }
      if (form.password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Password and Confirm Password do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin(form.uniqueId, form.password);
        onClose();
      } else {
        const res = await onRegister(form);
        const generated = res?.uniqueId || res?.user?.uniqueId || res?.user?.adminUniqueId || '';
        if (!generated) {
          setError('Account was created, but the backend did not return a Unique ID. Please restart the Spring Boot backend and try again.');
          return;
        }
        setAssignedId(generated);
        setForm((f) => ({ ...f, uniqueId: generated, password: '', confirmPassword: '' }));
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-subtle)', marginTop: 2 }}>
              {mode === 'login'
                ? 'Log in using your generated Unique ID & password.'
                : 'Common registration for User, Owner, and Admin.'}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {assignedId ? (
            <div style={{ textAlign: 'center', display: 'grid', gap: 14, padding: '8px 0' }}>
              <CheckCircle2 size={46} color="var(--success)" style={{ margin: '0 auto' }} />
              <h3 style={{ color: 'var(--success)', fontSize: 20 }}>Registration Successful!</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                Please save this ID. You will need it to log in to your account.
              </p>
              <div
                style={{
                  background: 'var(--primary-soft)',
                  border: '1.5px solid var(--primary-border)',
                  borderRadius: 12,
                  padding: '16px 18px',
                  display: 'grid',
                  gap: 10,
                  justifyItems: 'center',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>
                  Your Account ID:
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <code style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.06em' }}>
                    {assignedId}
                  </code>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyId}>
                    <Copy size={13} /> {copied ? 'Copied!' : 'Copy ID'}
                  </button>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setAssignedId('');
                  setMode('login');
                  setError('');
                }}
              >
                <LogIn size={15} /> Go to Login Page
              </button>
            </div>
          ) : (
            <>
              {reason && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 9,
                    padding: '10px 13px',
                    background: 'var(--accent-soft)',
                    border: '1px solid #f2cba8',
                    borderRadius: 10,
                    fontSize: 13,
                    color: 'var(--accent-hover)',
                    marginBottom: 16,
                  }}
                >
                  <Lock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{reason}</span>
                </div>
              )}

              <div
                className="role-switcher"
                style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: 18 }}
              >
                <button
                  type="button"
                  className={`role-btn ${mode === 'login' ? 'active' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                >
                  <LogIn size={14} /> Login
                </button>
                <button
                  type="button"
                  className={`role-btn ${mode === 'register' ? 'active' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                >
                  <UserPlus size={14} /> Register
                </button>
              </div>

              {error && (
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
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
                {mode === 'login' ? (
                  <>
                    <div className="form-field">
                      <label>Unique ID<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <input
                        className="input"
                        required
                        placeholder="e.g. USR-3210, OWN-3210, ADM-3210"
                        value={form.uniqueId}
                        onChange={(e) => setForm({ ...form, uniqueId: e.target.value.toUpperCase() })}
                      />
                    </div>
                    <div className="form-field">
                      <label>Password<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <input
                        className="input"
                        type="password"
                        required
                        placeholder="Enter password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ marginTop: 4, padding: '11px 16px' }}
                      disabled={loading}
                    >
                      {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="form-field">
                      <label>Full Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <input
                        className="input"
                        required
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                      <label>Mobile Number<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <input
                        className="input"
                        required
                        placeholder="e.g. 9876543210"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label>Select Role<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <select
                        className="select"
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                      >
                        <option value="USER">User</option>
                        <option value="PG_OWNER">Owner</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Password<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <input
                        className="input"
                        type="password"
                        required
                        minLength={4}
                        placeholder="Minimum 4 characters"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label>Confirm Password<span className="required-asterisk" aria-hidden="true">*</span></label>
                      <input
                        className="input"
                        type="password"
                        required
                        minLength={4}
                        placeholder="Re-enter password"
                        value={form.confirmPassword}
                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ marginTop: 4, padding: '11px 16px' }}
                      disabled={loading}
                    >
                      {loading ? 'Registering...' : 'Register & Generate Unique ID'}
                    </button>
                  </>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
