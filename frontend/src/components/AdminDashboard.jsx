import React, { useMemo, useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Building2,
  CheckCircle2,
  XCircle,
  Trash2,
  UserCheck,
  UserX,
  LayoutDashboard,
  MapPin,
  Filter,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { formatDate } from '../utils/format';
import {
  ALL_STATES,
  getStateForProperty,
  getCitiesForState,
  getAreasForCity,
} from '../utils/indiaLocations';
import AdminPgDetails from './AdminPgDetails';

function resolveState(property) {
  return getStateForProperty(property);
}

const PAGE_SIZE = 10;

export default function AdminDashboard({
  data,
  onToggleUserActive,
  onSetPropertyApproval,
  onDeleteProperty,
  notify,
}) {
  const [tab, setTab] = useState('overview');
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [ownerFilter, setOwnerFilter] = useState('All');

  // Draft (selected) dropdown filters — applied ONLY when clicking Apply Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Applied dropdown filters
  const [appliedFilters, setAppliedFilters] = useState({
    status: 'All',
    state: 'All',
    city: 'All',
    area: 'All',
    type: 'All',
  });

  // Independent live Smart Search (works instantly while typing!)
  const [smartSearch, setSmartSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const owners = useMemo(
    () => (data.users || []).filter((u) => u.role === 'PG_OWNER' || u.role === 'OWNER'),
    [data.users]
  );

  const ownerActiveMap = useMemo(() => {
    const map = {};
    owners.forEach((o) => {
      map[o.id] = o.active !== false;
    });
    return map;
  }, [owners]);

  const stats = useMemo(() => {
    const activeOwners = owners.filter((o) => o.active !== false).length;
    const inactiveOwners = owners.length - activeOwners;
    const approvedPGs = data.properties.filter((p) => (p.approvalStatus || 'APPROVED') === 'APPROVED').length;
    const pendingPGs = data.properties.filter((p) => p.approvalStatus === 'PENDING').length;
    const rejectedPGs = data.properties.filter((p) => p.approvalStatus === 'REJECTED').length;
    return { activeOwners, inactiveOwners, approvedPGs, pendingPGs, rejectedPGs };
  }, [owners, data.properties]);

  // Dynamic cascading State → City → Area options (all 28 Indian states + live DB entries)
  const stateOptions = useMemo(() => {
    const set = new Set(ALL_STATES);
    data.properties.forEach((p) => {
      const s = resolveState(p);
      if (s && s !== 'Other') set.add(s);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data.properties]);

  const cityOptions = useMemo(
    () => getCitiesForState(stateFilter, data.properties),
    [data.properties, stateFilter]
  );

  const areaOptions = useMemo(
    () => getAreasForCity(stateFilter, cityFilter, data.properties),
    [data.properties, stateFilter, cityFilter]
  );

  const typeOptions = useMemo(() => {
    const set = new Set();
    data.properties.forEach((p) => {
      if (p.gender) set.add(p.gender.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data.properties]);

  const formatTypeLabel = (raw) => {
    if (raw === 'Boys') return 'Boys PG';
    if (raw === 'Girls') return 'Girls PG';
    if (raw === 'Co-ed') return 'Co-living / Unisex PG';
    return `${raw} PG`;
  };

  // Reset pagination to page 1 when Smart Search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [smartSearch]);

  // Step 1: Apply dropdown filters (Status, State, City, Area, PG Type)
  const dropdownFilteredPGs = useMemo(() => {
    return data.properties
      .filter((p) => {
        const approval = (p.approvalStatus || 'APPROVED').toUpperCase();
        const ownerActive = p.ownerId ? ownerActiveMap[p.ownerId] !== false : true;
        const matchStatus =
          appliedFilters.status === 'All' ||
          (appliedFilters.status === 'PENDING' && approval === 'PENDING') ||
          (appliedFilters.status === 'APPROVED' && approval === 'APPROVED') ||
          (appliedFilters.status === 'REJECTED' && approval === 'REJECTED') ||
          (appliedFilters.status === 'ACTIVE' && approval === 'APPROVED' && ownerActive) ||
          (appliedFilters.status === 'INACTIVE' && (approval !== 'APPROVED' || !ownerActive));

        const matchState =
          appliedFilters.state === 'All' || resolveState(p) === appliedFilters.state;
        const matchCity =
          appliedFilters.city === 'All' || (p.city || '').trim() === appliedFilters.city;
        const matchArea =
          appliedFilters.area === 'All' || (p.area || '').trim() === appliedFilters.area;
        const matchType =
          appliedFilters.type === 'All' ||
          (p.gender || '').toLowerCase() === appliedFilters.type.toLowerCase();

        return matchStatus && matchState && matchCity && matchArea && matchType;
      })
      .sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
      );
  }, [data.properties, appliedFilters, ownerActiveMap]);

  // Step 2: Apply independent Smart Search on top of applied dropdown filters
  const displayedPGs = useMemo(() => {
    const q = smartSearch.trim().toLowerCase();
    if (!q) return dropdownFilteredPGs;
    return dropdownFilteredPGs.filter((p) => {
      const fields = [
        p.name,
        p.ownerName,
        resolveState(p),
        p.city,
        p.area,
        p.address,
        p.gender,
        formatTypeLabel(p.gender || ''),
      ];
      return fields.some((f) => (f || '').toLowerCase().includes(q));
    });
  }, [dropdownFilteredPGs, smartSearch]);

  // Step 3: Paginate (10 records per page)
  const totalPages = Math.max(1, Math.ceil(displayedPGs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedPGs = useMemo(
    () => displayedPGs.slice(startIdx, startIdx + PAGE_SIZE),
    [displayedPGs, startIdx]
  );

  const handleStateChange = (nextState) => {
    setStateFilter(nextState);
    setCityFilter('All');
    setAreaFilter('All');
  };

  const handleCityChange = (nextCity) => {
    setCityFilter(nextCity);
    setAreaFilter('All');
  };

  const handleApplyFilters = () => {
    setAppliedFilters({
      status: statusFilter,
      state: stateFilter,
      city: cityFilter,
      area: areaFilter,
      type: typeFilter,
    });
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setStatusFilter('All');
    setStateFilter('All');
    setCityFilter('All');
    setAreaFilter('All');
    setTypeFilter('All');
    setAppliedFilters({ status: 'All', state: 'All', city: 'All', area: 'All', type: 'All' });
    setCurrentPage(1);
  };

  const hasDropdownFilters =
    statusFilter !== 'All' ||
    stateFilter !== 'All' ||
    cityFilter !== 'All' ||
    areaFilter !== 'All' ||
    typeFilter !== 'All' ||
    appliedFilters.status !== 'All' ||
    appliedFilters.state !== 'All' ||
    appliedFilters.city !== 'All' ||
    appliedFilters.area !== 'All' ||
    appliedFilters.type !== 'All';

  const filteredOwners = useMemo(() => {
    if (ownerFilter === 'Active') return owners.filter((o) => o.active !== false);
    if (ownerFilter === 'Inactive') return owners.filter((o) => o.active === false);
    return owners;
  }, [owners, ownerFilter]);

  return (
    <div className="container">
      <div className="dash-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={28} color="var(--primary)" /> Admin Control Panel
          </h1>
          <p>Manage registered PG Owners and approve, reject, or maintain PG listings.</p>
        </div>
      </div>

      <div className="subtabs">
        <button
          type="button"
          className={`subtab ${tab === 'overview' ? 'active' : ''}`}
          onClick={() => setTab('overview')}
        >
          <LayoutDashboard size={15} /> Overview
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'owners' ? 'active' : ''}`}
          onClick={() => setTab('owners')}
        >
          <Users size={15} /> PG Owners ({owners.length})
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'properties' ? 'active' : ''}`}
          onClick={() => setTab('properties')}
        >
          <Building2 size={15} /> PG Listings ({data.properties.length})
          {stats.pendingPGs > 0 && <span className="badge-dot">{stats.pendingPGs}</span>}
        </button>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="kpi-grid">
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Total PG Owners</div>
              <div className="kpi-value tabular">{owners.length}</div>
              <div className="kpi-sub">
                {stats.activeOwners} active · {stats.inactiveOwners} deactivated
              </div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-hover)' }}>
              <Users size={20} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Total PG Listings</div>
              <div className="kpi-value tabular">{data.properties.length}</div>
              <div className="kpi-sub">Across all registered owners</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <Building2 size={20} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Approved Listings</div>
              <div className="kpi-value tabular">{stats.approvedPGs}</div>
              <div className="kpi-sub">Publicly visible to users &amp; guests</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Pending Approval</div>
              <div className="kpi-value tabular">{stats.pendingPGs}</div>
              <div className="kpi-sub">{stats.rejectedPGs} rejected</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
              <XCircle size={20} />
            </div>
          </div>
        </div>
      )}

      {/* PG OWNERS ONLY */}
      {tab === 'owners' && (
        <>
          <div className="toolbar">
            <div className="chip-row">
              {['All', 'Active', 'Inactive'].map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`chip ${ownerFilter === f ? 'active' : ''}`}
                  onClick={() => setOwnerFilter(f)}
                >
                  {f === 'All' ? 'All PG Owners' : f}
                </button>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>PG Owner</th>
                    <th>Email / Phone</th>
                    <th>Properties</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOwners.map((o) => {
                    const ownedCount = data.properties.filter(
                      (p) => p.ownerId === o.id || p.ownerName?.toLowerCase() === o.name?.toLowerCase()
                    ).length;
                    return (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.name}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>PG_OWNER</div>
                        </td>
                        <td>
                          {o.email}
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>{o.phone || '—'}</div>
                        </td>
                        <td>
                          <span className="badge badge-neutral">{ownedCount} PG(s)</span>
                        </td>
                        <td>
                          <span className={`badge ${o.active !== false ? 'badge-success' : 'badge-danger'}`}>
                            {o.active !== false ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td>{formatDate(o.createdAt)}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${o.active !== false ? 'btn-danger-soft' : 'btn-success-soft'}`}
                            onClick={async () => {
                              try {
                                await onToggleUserActive(o.id);
                                notify(`${o.name} ${o.active !== false ? 'deactivated' : 'activated'}.`);
                              } catch (err) {
                                notify(err.message);
                              }
                            }}
                          >
                            {o.active !== false ? <UserX size={13} /> : <UserCheck size={13} />}
                            {o.active !== false ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredOwners.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-subtle)' }}>
                        No PG Owner accounts found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* PG LISTINGS */}
      {tab === 'properties' && (
        selectedPropertyId ? (
          <AdminPgDetails
            propertyId={selectedPropertyId}
            onBack={() => setSelectedPropertyId(null)}
            onSelectProperty={(id) => setSelectedPropertyId(id)}
            onSetPropertyApproval={onSetPropertyApproval}
            onDeleteProperty={onDeleteProperty}
            onToggleUserActive={onToggleUserActive}
            notify={notify}
          />
        ) : (
          <>
            <div className="card card-pad" style={{ marginBottom: 18, display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Filter size={16} color="var(--primary)" /> Filter PG Properties
                </h3>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: '1 1 260px', maxWidth: 420 }}>
                  <Search
                    size={15}
                    style={{ position: 'absolute', left: 11, color: 'var(--text-subtle)', pointerEvents: 'none' }}
                  />
                  <input
                    className="input"
                    aria-label="Search"
                    style={{ paddingLeft: 34, paddingRight: smartSearch ? 34 : 12 }}
                    placeholder="Search by PG name, owner, location..."
                    value={smartSearch}
                    onChange={(e) => setSmartSearch(e.target.value)}
                  />
                  {smartSearch && (
                    <button
                      type="button"
                      onClick={() => setSmartSearch('')}
                      aria-label="Clear search"
                      style={{
                        position: 'absolute',
                        right: 8,
                        background: 'none',
                        border: 'none',
                        padding: 4,
                        color: 'var(--text-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* 1–5: Cascading Dropdown Filters (Apply Filters button controls these) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12 }}>
                <div className="form-field">
                  <label>Status</label>
                  <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="All">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                <div className="form-field">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} /> State
                  </label>
                  <select className="select" value={stateFilter} onChange={(e) => handleStateChange(e.target.value)}>
                    <option value="All">All States</option>
                    {stateOptions.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>City</label>
                  <select
                    className="select"
                    value={cityFilter}
                    disabled={stateFilter === 'All'}
                    onChange={(e) => handleCityChange(e.target.value)}
                  >
                    <option value="All">
                      {stateFilter === 'All' ? 'Select State first' : 'All Cities'}
                    </option>
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Area / Locality</label>
                  <select
                    className="select"
                    value={areaFilter}
                    disabled={cityFilter === 'All'}
                    onChange={(e) => setAreaFilter(e.target.value)}
                  >
                    <option value="All">
                      {cityFilter === 'All' ? 'Select City first' : 'All Areas'}
                    </option>
                    {areaOptions.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>PG Type</label>
                  <select className="select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="All">All Types</option>
                    {typeOptions.map((t) => (
                      <option key={t} value={t}>{formatTypeLabel(t)}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Apply / Reset Filter Buttons (right aligned) */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 10,
                  paddingTop: 10,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleApplyFilters}
                  style={{ height: 38 }}
                >
                  <Filter size={14} /> Apply Filters
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetFilters}
                  disabled={!hasDropdownFilters}
                  style={{ height: 38 }}
                >
                  <RotateCcw size={14} /> Reset Filters
                </button>
              </div>
            </div>

            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>PG Property</th>
                      <th>PG Owner</th>
                      <th>Type</th>
                      <th>Approval</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedPGs.map((p) => {
                      const status = p.approvalStatus || 'APPROVED';
                      return (
                        <tr key={p.id}>
                          <td>
                            <button
                              type="button"
                              onClick={() => setSelectedPropertyId(p.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                textAlign: 'left',
                                color: 'var(--primary)',
                                fontWeight: 700,
                                cursor: 'pointer',
                                textDecoration: 'underline',
                                textDecorationColor: 'var(--primary-border)',
                                textUnderlineOffset: 3,
                              }}
                            >
                              {p.name}
                            </button>
                            <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                              {p.area}, {p.city} · {resolveState(p)}
                            </div>
                          </td>
                          <td>
                            {p.ownerName}
                            <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                              {p.ownerPhone || '—'}
                            </div>
                          </td>
                          <td><span className="badge badge-neutral">{formatTypeLabel(p.gender)}</span></td>
                          <td>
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
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              {status !== 'APPROVED' && (
                                <button
                                  type="button"
                                  className="btn btn-success-soft btn-sm"
                                  onClick={async () => {
                                    await onSetPropertyApproval(p.id, 'APPROVED');
                                    notify(`${p.name} approved!`);
                                  }}
                                >
                                  <CheckCircle2 size={13} /> Approve
                                </button>
                              )}
                              {status !== 'REJECTED' && (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={async () => {
                                    await onSetPropertyApproval(p.id, 'REJECTED');
                                    notify(`${p.name} rejected.`);
                                  }}
                                >
                                  <XCircle size={13} /> Reject
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-danger-soft btn-sm btn-icon"
                                title="Delete PG listing"
                                onClick={async () => {
                                  try {
                                    await onDeleteProperty(p.id);
                                    notify(`Deleted ${p.name}`);
                                  } catch (err) {
                                    notify(err.message);
                                  }
                                }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {displayedPGs.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-subtle)' }}>
                          No PG properties match the selected filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {displayedPGs.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '14px 20px',
                    borderTop: '1px solid var(--border)',
                    background: 'var(--bg)',
                  }}
                >
                  <span className="tabular" style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>
                    Showing <strong>{startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, displayedPGs.length)}</strong> of{' '}
                    <strong>{displayedPGs.length}</strong> PG Properties
                  </span>

                  {totalPages > 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safePage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          className={`btn btn-sm tabular ${pageNum === safePage ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ minWidth: 34, padding: '5px 10px' }}
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={safePage === totalPages}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )
      )}
    </div>
  );
}
