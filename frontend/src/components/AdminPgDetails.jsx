import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  CheckCircle2,
  XCircle,
  Trash2,
  Phone,
  Mail,
  ShieldCheck,
  Utensils,
  Building2,
  UserCheck,
  UserX,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { pgApi } from '../api/pgApi';
import { formatINR, formatDate } from '../utils/format';

export default function AdminPgDetails({
  propertyId,
  onBack,
  onSelectProperty,
  onSetPropertyApproval,
  onDeleteProperty,
  onToggleUserActive,
  notify,
}) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await pgApi.adminGetPropertyDetails(propertyId);
      setDetails(res);
    } catch (err) {
      setError(err.message || 'Could not load PG details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [propertyId]);

  if (loading) {
    return (
      <div className="empty-state card" style={{ padding: 56 }}>
        <Loader2 size={28} style={{ margin: '0 auto 10px', animation: 'spin 0.8s linear infinite', color: 'var(--primary)' }} />
        <p>Loading PG details from database...</p>
      </div>
    );
  }

  if (error || !details?.property) {
    return (
      <div className="empty-state card">
        <AlertCircle size={36} color="var(--danger)" style={{ margin: '0 auto 10px' }} />
        <h3>{error || 'PG Property not found'}</h3>
        <button type="button" className="btn btn-primary" style={{ marginTop: 14 }} onClick={onBack}>
          <ArrowLeft size={15} /> Back to PG List
        </button>
      </div>
    );
  }

  const { property, rooms = [], summary = {}, owner = {}, otherProperties = [] } = details;
  const status = property.approvalStatus || 'APPROVED';

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {/* Top Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> Back to PG List
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {status !== 'APPROVED' && (
            <button
              type="button"
              className="btn btn-success-soft btn-sm"
              onClick={async () => {
                await onSetPropertyApproval(property.id, 'APPROVED');
                notify(`${property.name} approved!`);
                loadDetails();
              }}
            >
              <CheckCircle2 size={14} /> Approve PG
            </button>
          )}
          {status !== 'REJECTED' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                await onSetPropertyApproval(property.id, 'REJECTED');
                notify(`${property.name} rejected.`);
                loadDetails();
              }}
            >
              <XCircle size={14} /> Reject PG
            </button>
          )}
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={async () => {
              try {
                await onDeleteProperty(property.id);
                notify(`Deleted ${property.name}`);
                onBack();
              } catch (err) {
                notify(err.message);
              }
            }}
          >
            <Trash2 size={14} /> Delete PG
          </button>
        </div>
      </div>

      {/* Main Property Card */}
      <div className="card card-pad">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <h2 style={{ fontSize: 24 }}>{property.name}</h2>
              <span className="badge badge-neutral">{property.gender}</span>
              <span
                className={`badge ${
                  status === 'APPROVED'
                    ? 'badge-success'
                    : status === 'REJECTED'
                    ? 'badge-danger'
                    : 'badge-warning'
                }`}
              >
                {status}
              </span>
            </div>
            <div className="pg-card-loc" style={{ fontSize: 13.5 }}>
              <MapPin size={15} />
              <span>{property.address}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', fontWeight: 600 }}>MONTHLY RENT</div>
            <div className="tabular" style={{ fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
              {summary.minRent > 0
                ? summary.minRent === summary.maxRent
                  ? formatINR(summary.minRent)
                  : `${formatINR(summary.minRent)} – ${formatINR(summary.maxRent)}`
                : '—'}
            </div>
          </div>
        </div>

        {/* Images */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 18 }}>
          {(property.gallery?.length ? property.gallery : [property.image]).filter(Boolean).map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${property.name} ${i + 1}`}
              style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border)' }}
            />
          ))}
        </div>

        {/* KPI Strip */}
        <div className="kpi-grid" style={{ marginBottom: 18 }}>
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Rooms</div>
              <div className="kpi-value tabular">{summary.availableRooms} / {summary.totalRooms}</div>
              <div className="kpi-sub">Available / Total</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <BedDouble size={20} />
            </div>
          </div>
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Beds</div>
              <div className="kpi-value tabular">{summary.availableBeds} / {summary.totalBeds}</div>
              <div className="kpi-sub">{summary.occupiedBeds} occupied</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Food Availability</div>
              <div className="kpi-value" style={{ fontSize: 20 }}>
                {summary.foodAvailable ? 'Included' : 'Not Included'}
              </div>
              <div className="kpi-sub">{property.depositMultiplier} mo deposit · {property.noticePeriodDays}d notice</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-hover)' }}>
              <Utensils size={20} />
            </div>
          </div>
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Room Types</div>
              <div className="kpi-value" style={{ fontSize: 18 }}>
                {summary.sharingTypes?.length ? summary.sharingTypes.join(', ') : '—'}
              </div>
              <div className="kpi-sub">{property.area}, {property.city}</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>
              <Building2 size={20} />
            </div>
          </div>
        </div>

        <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{property.description || 'No description provided.'}</p>

        <div className="dash-grid-2" style={{ marginBottom: 0 }}>
          <div>
            <h4 style={{ fontSize: 14, marginBottom: 8 }}>Facilities &amp; Amenities</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {(property.amenities || []).map((a) => (
                <span key={a} className="badge badge-primary">{a}</span>
              ))}
              {(!property.amenities || property.amenities.length === 0) && (
                <span style={{ fontSize: 13, color: 'var(--text-subtle)' }}>None listed</span>
              )}
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: 14, marginBottom: 8 }}>PG Rules &amp; Regulations</h4>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--text-muted)', display: 'grid', gap: 4, fontSize: 13.5 }}>
              {(property.rules || []).map((r) => <li key={r}>{r}</li>)}
              {(!property.rules || property.rules.length === 0) && <li>No rules specified.</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* Rooms Breakdown */}
      <div className="card">
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 16 }}>Rooms &amp; Rent ({rooms.length})</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Room</th>
                <th>Floor</th>
                <th>Sharing</th>
                <th>Beds</th>
                <th>AC / Bath</th>
                <th style={{ textAlign: 'right' }}>Monthly Rent</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td><strong>Room {r.number}</strong></td>
                  <td>Floor {r.floor}</td>
                  <td>{r.sharing}</td>
                  <td>{r.totalBeds}</td>
                  <td>{r.ac ? 'AC' : 'Non-AC'} · {r.attachedBath ? 'Attached Bath' : 'Shared Bath'}</td>
                  <td className="tabular" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--primary)' }}>
                    {formatINR(r.rent)}
                  </td>
                </tr>
              ))}
              {rooms.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 20, color: 'var(--text-subtle)' }}>
                    No rooms added for this PG yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PG Owner Details */}
      <div className="card card-pad">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                background: 'var(--primary-soft)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: 21,
              }}
            >
              {(owner.name || 'O').charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 18 }}>{owner.name || 'Unknown Owner'}</h3>
                <span className={`badge ${owner.active ? 'badge-success' : 'badge-danger'}`}>
                  {owner.active ? 'Active' : 'Deactivated'}
                </span>
                <span className="badge badge-neutral">
                  <ShieldCheck size={12} /> {owner.totalProperties || 1} PG(s) Owned
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                {owner.email && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Mail size={13} /> {owner.email}
                  </span>
                )}
                {owner.phone && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Phone size={13} /> {owner.phone}
                  </span>
                )}
                {owner.createdAt && (
                  <span>Registered: {formatDate(owner.createdAt)}</span>
                )}
              </div>
            </div>
          </div>

          {owner.id && (
            <button
              type="button"
              className={`btn btn-sm ${owner.active ? 'btn-danger-soft' : 'btn-success-soft'}`}
              onClick={async () => {
                await onToggleUserActive(owner.id);
                notify(`${owner.name} ${owner.active ? 'deactivated' : 'activated'}.`);
                loadDetails();
              }}
            >
              {owner.active ? <UserX size={14} /> : <UserCheck size={14} />}
              {owner.active ? 'Deactivate Owner' : 'Activate Owner'}
            </button>
          )}
        </div>

        {/* Owner's Other PG Properties */}
        {otherProperties.length > 0 && (
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <h4 style={{ fontSize: 14, marginBottom: 10 }}>
              Other PG Properties by {owner.name} ({otherProperties.length})
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {otherProperties.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => onSelectProperty(op.id)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 14px',
                    borderRadius: 10,
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--primary)' }}>{op.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>{op.area}, {op.city}</div>
                  <span className="badge badge-neutral" style={{ marginTop: 6 }}>{op.gender}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
