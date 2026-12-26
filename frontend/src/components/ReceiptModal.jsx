import React from 'react';
import { X, Printer, CheckCircle2, Home } from 'lucide-react';
import { formatMonthLabel, formatINR, formatDate } from '../utils/format';

export default function ReceiptModal({ payment, tenant, property, room, onClose }) {
  if (!payment || !tenant) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <h2>Rent Receipt</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body receipt-print-area">
          <div className="receipt-box">
            <div className="receipt-head">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 7,
                      background: 'var(--primary)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Home size={16} />
                  </div>
                  <strong style={{ fontSize: 18, fontFamily: 'var(--font-display)' }}>LivEasy PG</strong>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {property?.name || 'StayNest Residency'}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', maxWidth: 260 }}>
                  {property?.address}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-subtle)', fontWeight: 700 }}>
                  Official Rent Receipt
                </div>
                <div className="tabular" style={{ fontWeight: 800, fontSize: 15, marginTop: 2 }}>
                  {payment.receiptNo || `PENDING-${payment.id.toUpperCase()}`}
                </div>
                <div style={{ marginTop: 6 }}>
                  {payment.status === 'Paid' ? (
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} /> PAID
                    </span>
                  ) : (
                    <span className="badge badge-warning">{payment.status.toUpperCase()}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="receipt-grid">
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
                  Received From (Tenant)
                </div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{tenant.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{tenant.phone}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{tenant.email}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 700, marginBottom: 4 }}>
                  Accommodation Details
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  Room {room?.number || '—'} · Bed {tenant.bedNo}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {room?.sharing || 'Standard'} Sharing {room?.ac ? '· AC' : '· Non-AC'}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Rent Month: <strong>{formatMonthLabel(payment.month)}</strong>
                </div>
              </div>
            </div>

            <table style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
              <thead>
                <tr>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Monthly PG Room Rent ({formatMonthLabel(payment.month)})</td>
                  <td className="tabular" style={{ textAlign: 'right', fontWeight: 600 }}>
                    {formatINR(payment.amount)}
                  </td>
                </tr>
                <tr>
                  <td>Payment Mode</td>
                  <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{payment.mode || 'Not Paid Yet'}</td>
                </tr>
                <tr>
                  <td>Paid On / Due Date</td>
                  <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                    {payment.paidDate ? formatDate(payment.paidDate) : `Due: ${formatDate(payment.dueDate)}`}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="receipt-total">
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Total Amount</span>
              <span className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
                {formatINR(payment.amount)}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, fontSize: 12, color: 'var(--text-subtle)' }}>
              <div>
                Landlord / Owner: <strong style={{ color: 'var(--text)' }}>{property?.ownerName || 'StayNest Owner'}</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                This is a computer-generated receipt.
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer no-print">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
