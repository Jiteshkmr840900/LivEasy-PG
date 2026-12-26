import React, { useMemo, useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  Users,
  Wallet,
  CalendarCheck,
  AlertTriangle,
  Utensils,
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  FileText,
  UserMinus,
  ShieldCheck,
  X,
  RefreshCw,
  Pencil,
  Save,
} from 'lucide-react';
import {
  AMENITIES_LIST,
  DAYS_OF_WEEK,
  PROPERTY_IMAGES,
  getCurrentMonth,
  getMonthOptions,
  getTodayISO,
  formatMonthLabel,
  formatINR,
  formatDate,
} from '../utils/format';
import ReceiptModal from './ReceiptModal';

export default function OwnerDashboard({
  data,
  currentUser,
  onAddProperty,
  onDeleteProperty,
  onUpdatePropertyUpi,
  onLoadCatalog50,
  onAddRoom,
  onDeleteRoom,
  onAddTenant,
  onCheckoutTenant,
  onToggleIdVerified,
  onMarkPaid,
  onGenerateRent,
  onApproveBooking,
  onVerifyBookingPayment,
  onRejectBooking,
  onUpdateComplaintStatus,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onApproveLeavingNotice,
  onRejectLeavingNotice,
  notify,
}) {
  const monthOptions = useMemo(() => getMonthOptions(3, 2), []);
  const [tab, setTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [pgFilter, setPgFilter] = useState('All');
  const [rentStatusFilter, setRentStatusFilter] = useState('All');
  const [tenantSearch, setTenantSearch] = useState('');
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [showAddTenant, setShowAddTenant] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [payModeById, setPayModeById] = useState({});
  const [upiDraftById, setUpiDraftById] = useState({});

  const [newProperty, setNewProperty] = useState({
    name: '',
    city: '',
    area: '',
    address: '',
    gender: 'Co-ed',
    ownerName: currentUser?.name || '',
    ownerPhone: currentUser?.phone || '',
    ownerUpiId: '',
    depositMultiplier: 1,
    noticePeriodDays: 30,
    image: PROPERTY_IMAGES[0].url,
    amenities: ['WiFi', 'Power Backup', 'CCTV'],
    rulesText: 'No loud music after 10:30 PM\nRent due by 5th of every month',
    description: '',
  });

  const [newRoom, setNewRoom] = useState({
    propertyId: data.properties[0]?.id || '',
    number: '',
    floor: 1,
    sharing: 'Double',
    totalBeds: 2,
    rent: 8000,
    ac: true,
    attachedBath: true,
  });

  const [newTenant, setNewTenant] = useState({
    name: '',
    phone: '',
    email: '',
    propertyId: data.properties[0]?.id || '',
    roomId: '',
    bedNo: 1,
    idType: 'Aadhaar',
    checkIn: getTodayISO(),
  });

  const [menuForm, setMenuForm] = useState({
    day: 'Mon',
    breakfast: '',
    lunch: '',
    dinner: '',
  });
  const [editingMenuId, setEditingMenuId] = useState(null);
  const [editingMenuDraft, setEditingMenuDraft] = useState({
    breakfast: '',
    lunch: '',
    dinner: '',
  });

  // Sync default propertyId once properties load / are added
  useEffect(() => {
    if (data.properties.length > 0) {
      setNewRoom((prev) =>
        prev.propertyId && data.properties.some((p) => p.id === prev.propertyId)
          ? prev
          : { ...prev, propertyId: data.properties[0].id }
      );
      setNewTenant((prev) =>
        prev.propertyId && data.properties.some((p) => p.id === prev.propertyId)
          ? prev
          : { ...prev, propertyId: data.properties[0].id }
      );
    }
  }, [data.properties]);

  const isAdminViewer = currentUser?.role === 'ADMIN';
  const scopedProperties = useMemo(() => {
    if (isAdminViewer) return data.properties;
    return data.properties.filter(
      (p) => p.ownerId && currentUser?.id && p.ownerId === currentUser.id
    );
  }, [data.properties, currentUser, isAdminViewer]);
  const scopedPropIds = useMemo(
    () => new Set(scopedProperties.map((p) => p.id)),
    [scopedProperties]
  );
  const scopedRooms = useMemo(
    () => (isAdminViewer ? data.rooms : data.rooms.filter((r) => scopedPropIds.has(r.propertyId))),
    [data.rooms, scopedPropIds, isAdminViewer]
  );
  const scopedTenants = useMemo(
    () => (isAdminViewer ? data.tenants : data.tenants.filter((t) => scopedPropIds.has(t.propertyId))),
    [data.tenants, scopedPropIds, isAdminViewer]
  );
  const scopedTenantIds = useMemo(
    () => new Set(scopedTenants.map((t) => t.id)),
    [scopedTenants]
  );
  const scopedPayments = useMemo(
    () => (isAdminViewer ? data.payments : data.payments.filter((p) => scopedTenantIds.has(p.tenantId))),
    [data.payments, scopedTenantIds, isAdminViewer]
  );
  const scopedBookings = useMemo(
    () => (isAdminViewer ? data.bookings : data.bookings.filter((b) => scopedPropIds.has(b.propertyId))),
    [data.bookings, scopedPropIds, isAdminViewer]
  );
  const scopedComplaints = useMemo(
    () => (isAdminViewer ? data.complaints : data.complaints.filter((c) => scopedPropIds.has(c.propertyId))),
    [data.complaints, scopedPropIds, isAdminViewer]
  );
  const scopedLeaving = useMemo(
    () => (isAdminViewer ? (data.leavingRequests || []) : (data.leavingRequests || []).filter((l) => scopedPropIds.has(l.propertyId))),
    [data.leavingRequests, scopedPropIds, isAdminViewer]
  );

  const stats = useMemo(() => {
    const roomsFiltered =
      pgFilter === 'All' ? scopedRooms : scopedRooms.filter((r) => r.propertyId === pgFilter);
    const activeTenants = scopedTenants.filter(
      (t) => t.status === 'Active' && (pgFilter === 'All' || t.propertyId === pgFilter)
    );
    const totalBeds = roomsFiltered.reduce((s, r) => s + Number(r.totalBeds || 0), 0);
    const occupiedBeds = activeTenants.length;
    const occupancyPct = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    const monthPayments = scopedPayments.filter((p) => {
      if (p.month !== selectedMonth) return false;
      if (pgFilter === 'All') return true;
      const t = scopedTenants.find((x) => x.id === p.tenantId);
      return t?.propertyId === pgFilter;
    });

    const expectedRent = monthPayments.reduce((s, p) => s + Number(p.amount), 0);
    const collectedRent = monthPayments
      .filter((p) => p.status === 'Paid')
      .reduce((s, p) => s + Number(p.amount), 0);
    const pendingRent = Math.max(0, expectedRent - collectedRent);
    const collectionPct = expectedRent ? Math.round((collectedRent / expectedRent) * 100) : 0;

    const pendingBookings = scopedBookings.filter((b) => b.status === 'Pending').length;
    const openComplaints = scopedComplaints.filter((c) => c.status !== 'Resolved').length;
    const unpaidCount = monthPayments.filter((p) => p.status !== 'Paid').length;

    return {
      totalRooms: roomsFiltered.length,
      totalBeds,
      occupiedBeds,
      occupancyPct,
      expectedRent,
      collectedRent,
      pendingRent,
      collectionPct,
      pendingBookings,
      openComplaints,
      unpaidCount,
      monthPayments,
      activeTenants,
    };
  }, [scopedRooms, scopedTenants, scopedPayments, scopedBookings, scopedComplaints, pgFilter, selectedMonth]);

  const getRoomOccupancy = (roomId) =>
    data.tenants.filter((t) => t.roomId === roomId && t.status === 'Active');

  const handleToggleAmenity = (amenity) => {
    setNewProperty((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handlePropertySubmit = async (e) => {
    e.preventDefault();
    try {
      const rules = newProperty.rulesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const saved = await onAddProperty({
        name: newProperty.name.trim(),
        city: newProperty.city.trim(),
        area: newProperty.area.trim(),
        address: newProperty.address.trim(),
        gender: newProperty.gender,
        rating: 5.0,
        reviews: 0,
        image: newProperty.image,
        gallery: [newProperty.image],
        ownerName: newProperty.ownerName.trim() || currentUser?.name || 'Owner',
        ownerPhone: newProperty.ownerPhone.trim() || currentUser?.phone || '',
        ownerUpiId: (newProperty.ownerUpiId || '').trim(),
        depositMultiplier: Number(newProperty.depositMultiplier),
        noticePeriodDays: Number(newProperty.noticePeriodDays),
        amenities: newProperty.amenities,
        rules,
        description: newProperty.description.trim(),
      });
      setShowAddProperty(false);
      setNewProperty({
        name: '',
        city: '',
        area: '',
        address: '',
        gender: 'Co-ed',
        ownerName: currentUser?.name || '',
        ownerPhone: currentUser?.phone || '',
        depositMultiplier: 1,
        noticePeriodDays: 30,
        image: PROPERTY_IMAGES[0].url,
        amenities: ['WiFi', 'Power Backup', 'CCTV'],
        rulesText: 'No loud music after 10:30 PM\nRent due by 5th of every month',
        description: '',
      });
      notify(`PG property "${saved.name}" added live!`);
    } catch (err) {
      notify(err.message || 'Could not add PG property.');
    }
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    if (!newRoom.number.trim() || !newRoom.propertyId) return;
    try {
      await onAddRoom({
        ...newRoom,
        number: newRoom.number.trim(),
        floor: Number(newRoom.floor),
        totalBeds: Number(newRoom.totalBeds),
        rent: Number(newRoom.rent),
      });
      setShowAddRoom(false);
      setNewRoom((prev) => ({
        ...prev,
        number: '',
        floor: 1,
        sharing: 'Double',
        totalBeds: 2,
        rent: 8000,
      }));
      notify('New room added live!');
    } catch (err) {
      notify(err.message || 'Failed to add room.');
    }
  };

  const tenantModalRooms = useMemo(
    () =>
      data.rooms.filter((r) => {
        if (r.propertyId !== newTenant.propertyId) return false;
        return getRoomOccupancy(r.id).length < r.totalBeds;
      }),
    [data.rooms, data.tenants, newTenant.propertyId]
  );

  const handleTenantSubmit = async (e) => {
    e.preventDefault();
    const chosenRoom =
      tenantModalRooms.find((r) => r.id === newTenant.roomId) || tenantModalRooms[0];
    if (!chosenRoom) {
      notify('No vacant bed available in selected PG.');
      return;
    }
    const property = data.properties.find((p) => p.id === chosenRoom.propertyId);
    const occupiedBedNos = getRoomOccupancy(chosenRoom.id).map((t) => Number(t.bedNo));
    let freeBed = 1;
    for (let i = 1; i <= chosenRoom.totalBeds; i++) {
      if (!occupiedBedNos.includes(i)) {
        freeBed = i;
        break;
      }
    }
    try {
      await onAddTenant(
        {
          name: newTenant.name.trim(),
          phone: newTenant.phone.trim(),
          email: newTenant.email.trim(),
          propertyId: chosenRoom.propertyId,
          roomId: chosenRoom.id,
          bedNo: freeBed,
          rent: chosenRoom.rent,
          deposit: chosenRoom.rent * (property?.depositMultiplier || 1),
          checkIn: newTenant.checkIn,
          idType: newTenant.idType,
          idVerified: false,
        },
        selectedMonth
      );
      setShowAddTenant(false);
      setNewTenant((prev) => ({
        ...prev,
        name: '',
        phone: '',
        email: '',
        roomId: '',
        checkIn: getTodayISO(),
      }));
      notify(`Tenant onboarded to Room ${chosenRoom.number} (Bed ${freeBed})`);
    } catch (err) {
      notify(err.message || 'Failed to onboard tenant.');
    }
  };

  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    const existing = (data.foodMenu || []).find((m) => m.day === menuForm.day);
    const dayOrder = DAYS_OF_WEEK.indexOf(menuForm.day) + 1;
    try {
      if (existing) {
        await onUpdateMenuItem(existing.id, { ...menuForm, dayOrder });
        notify(`Updated food menu for ${menuForm.day}`);
      } else {
        await onAddMenuItem({ ...menuForm, dayOrder });
        notify(`Added food menu for ${menuForm.day}`);
      }
      setMenuForm({ day: menuForm.day, breakfast: '', lunch: '', dinner: '' });
    } catch (err) {
      notify(err.message || 'Failed to save menu item.');
    }
  };

  const filteredTenants = useMemo(() => {
    const q = tenantSearch.trim().toLowerCase();
    return data.tenants.filter((t) => {
      if (pgFilter !== 'All' && t.propertyId !== pgFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.phone.toLowerCase().includes(q) ||
        (t.email || '').toLowerCase().includes(q)
      );
    });
  }, [data.tenants, pgFilter, tenantSearch]);

  const filteredPayments = useMemo(() => {
    return stats.monthPayments.filter((p) => {
      if (rentStatusFilter === 'All') return true;
      return p.status === rentStatusFilter;
    });
  }, [stats.monthPayments, rentStatusFilter]);

  return (
    <div className="container">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>Owner Management Dashboard</h1>
          <p>Live SQL management for PGs, rooms, beds, tenants, rent, bookings, complaints &amp; food menu.</p>
        </div>
        <div className="toolbar-group">
          <select
            className="select"
            style={{ width: 'auto', minWidth: 190 }}
            value={pgFilter}
            onChange={(e) => setPgFilter(e.target.value)}
          >
            <option value="All">All Properties ({scopedProperties.length})</option>
            {scopedProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sub Tabs */}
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
          className={`subtab ${tab === 'properties' ? 'active' : ''}`}
          onClick={() => setTab('properties')}
        >
          <Building2 size={15} /> Properties ({scopedProperties.length})
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'rooms' ? 'active' : ''}`}
          onClick={() => setTab('rooms')}
        >
          <BedDouble size={15} /> Rooms &amp; Beds
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'tenants' ? 'active' : ''}`}
          onClick={() => setTab('tenants')}
        >
          <Users size={15} /> Tenants ({stats.activeTenants.length})
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'rent' ? 'active' : ''}`}
          onClick={() => setTab('rent')}
        >
          <Wallet size={15} /> Rent &amp; Receipts
          {stats.unpaidCount > 0 && <span className="badge-dot">{stats.unpaidCount}</span>}
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'bookings' ? 'active' : ''}`}
          onClick={() => setTab('bookings')}
        >
          <CalendarCheck size={15} /> Bookings
          {stats.pendingBookings > 0 && <span className="badge-dot">{stats.pendingBookings}</span>}
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'complaints' ? 'active' : ''}`}
          onClick={() => setTab('complaints')}
        >
          <AlertTriangle size={15} /> Complaints
          {stats.openComplaints > 0 && (
            <span className="badge badge-warning">{stats.openComplaints}</span>
          )}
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
          className={`subtab ${tab === 'leaving' ? 'active' : ''}`}
          onClick={() => setTab('leaving')}
        >
          <UserMinus size={15} /> Leaving Notices
          {(data.leavingRequests || []).filter((r) => r.noticeStatus === 'NOTICE_SUBMITTED').length > 0 && (
            <span className="badge-dot">
              {(data.leavingRequests || []).filter((r) => r.noticeStatus === 'NOTICE_SUBMITTED').length}
            </span>
          )}
        </button>
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Bed Occupancy</div>
                <div className="kpi-value tabular">{stats.occupancyPct}%</div>
                <div className="kpi-sub tabular">
                  {stats.occupiedBeds} of {stats.totalBeds} beds occupied
                </div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                <BedDouble size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Rent Collected ({formatMonthLabel(selectedMonth).split(' ')[0]})</div>
                <div className="kpi-value tabular">{formatINR(stats.collectedRent)}</div>
                <div className="kpi-sub tabular">
                  {stats.collectionPct}% of {formatINR(stats.expectedRent)}
                </div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <Wallet size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Pending Rent Dues</div>
                <div className="kpi-value tabular" style={{ color: stats.pendingRent > 0 ? 'var(--danger)' : 'var(--success)' }}>
                  {formatINR(stats.pendingRent)}
                </div>
                <div className="kpi-sub">{stats.unpaidCount} tenant(s) pending</div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                <AlertTriangle size={20} />
              </div>
            </div>

            <div className="kpi-card">
              <div>
                <div className="kpi-label">Pending Requests</div>
                <div className="kpi-value tabular">{stats.pendingBookings}</div>
                <div className="kpi-sub">{stats.openComplaints} open maintenance ticket(s)</div>
              </div>
              <div className="kpi-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-hover)' }}>
                <CalendarCheck size={20} />
              </div>
            </div>
          </div>

          <div className="dash-grid-2">
            <div className="card card-pad">
              <h3 style={{ fontSize: 16, marginBottom: 16 }}>Occupancy by Property</h3>
              {scopedProperties.length === 0 ? (
                <div style={{ color: 'var(--text-subtle)', fontSize: 13.5 }}>
                  No PG properties added yet. Click <strong>Add PG Property</strong> to start.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 16 }}>
                  {scopedProperties.map((p) => {
                    const pgRooms = data.rooms.filter((r) => r.propertyId === p.id);
                    const beds = pgRooms.reduce((s, r) => s + Number(r.totalBeds || 0), 0);
                    const occ = data.tenants.filter(
                      (t) => t.propertyId === p.id && t.status === 'Active'
                    ).length;
                    const pct = beds ? Math.round((occ / beds) * 100) : 0;
                    return (
                      <div key={p.id}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 13.5,
                            marginBottom: 6,
                          }}
                        >
                          <strong>{p.name}</strong>
                          <span className="tabular" style={{ color: 'var(--text-muted)' }}>
                            {occ}/{beds} beds ({pct}%)
                          </span>
                        </div>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="card card-pad">
              <h3 style={{ fontSize: 16, marginBottom: 14 }}>Quick Actions</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => setShowAddProperty(true)}
                >
                  <span>Add a new PG Property</span>
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between' }}
                  disabled={data.properties.length === 0}
                  onClick={() => setShowAddRoom(true)}
                >
                  <span>Add a new room / floor</span>
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between' }}
                  disabled={data.rooms.length === 0}
                  onClick={() => setShowAddTenant(true)}
                >
                  <span>Onboard a new tenant</span>
                  <Plus size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => setTab('bookings')}
                >
                  <span>Review booking requests</span>
                  <span className="badge badge-accent">{stats.pendingBookings} new</span>
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3 style={{ fontSize: 16 }}>
                Unpaid Rent Alerts — {formatMonthLabel(selectedMonth)}
              </h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTab('rent')}>
                View Full Ledger
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tenant</th>
                    <th>Room</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Quick Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.monthPayments
                    .filter((p) => p.status !== 'Paid')
                    .map((p) => {
                      const t = data.tenants.find((x) => x.id === p.tenantId);
                      const rm = data.rooms.find((x) => x.id === t?.roomId);
                      const pg = data.properties.find((x) => x.id === t?.propertyId);
                      return (
                        <tr key={p.id}>
                          <td>
                            <strong>{t?.name}</strong>
                            <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>{t?.phone}</div>
                          </td>
                          <td>
                            {pg?.name} · Room {rm?.number}
                          </td>
                          <td className="tabular" style={{ fontWeight: 700 }}>
                            {formatINR(p.amount)}
                          </td>
                          <td>
                            <span className={`badge ${p.status === 'Overdue' ? 'badge-danger' : 'badge-warning'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn btn-success-soft btn-sm"
                              onClick={async () => {
                                await onMarkPaid(p.id, 'UPI');
                                notify(`Marked ${t?.name}'s rent as paid (UPI)`);
                              }}
                            >
                              <CheckCircle2 size={13} /> Mark Paid
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  {stats.monthPayments.filter((p) => p.status !== 'Paid').length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 24 }}>
                        No pending rent dues for {formatMonthLabel(selectedMonth)}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* PROPERTIES TAB */}
      {tab === 'properties' && (
        <>
          <div className="toolbar">
            <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              <strong>{scopedProperties.length}</strong> live PG property(s) in SQL database
            </div>
            <div className="toolbar-group">
              {data.properties.length < 50 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    try {
                      const res = await onLoadCatalog50();
                      notify(`Loaded ${res.addedProperties} PGs (${res.addedRooms} rooms) into SQL!`);
                    } catch (err) {
                      notify(err.message || 'Could not load 50 PGs.');
                    }
                  }}
                >
                  <RefreshCw size={14} /> Load 50 PGs into SQL
                </button>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAddProperty(true)}>
                <Plus size={15} /> Add PG Property
              </button>
            </div>
          </div>
          {scopedProperties.length === 0 ? (
            <div className="empty-state card">
              <Building2 size={40} style={{ margin: '0 auto', opacity: 0.4 }} />
              <h3>No PG properties yet</h3>
              <p>Add your first real PG property — it will appear instantly on the Guest View too!</p>
              <button
                type="button"
                className="btn btn-primary"
                style={{ marginTop: 14 }}
                onClick={() => setShowAddProperty(true)}
              >
                <Plus size={15} /> Add First PG
              </button>
            </div>
          ) : (
            <div className="pg-grid">
              {scopedProperties.map((p) => {
                const pgRooms = data.rooms.filter((r) => r.propertyId === p.id);
                const activeCount = data.tenants.filter(
                  (t) => t.propertyId === p.id && t.status === 'Active'
                ).length;
                return (
                  <article key={p.id} className="pg-card">
                    <div className="pg-card-media" style={{ height: 170 }}>
                      <img src={p.image || PROPERTY_IMAGES[0].url} alt={p.name} />
                      <div className="pg-card-top-badges">
                        <span className="glass-badge">{p.gender}</span>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm btn-icon"
                          disabled={activeCount > 0}
                          title={activeCount > 0 ? 'Check out active tenants first' : 'Delete property'}
                          onClick={async () => {
                            try {
                              await onDeleteProperty(p.id);
                              notify(`Deleted ${p.name}`);
                            } catch (err) {
                              notify(err.message);
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="pg-card-body">
                      <div>
                        <h3 className="pg-card-title">{p.name}</h3>
                        <div className="pg-card-loc">{p.area}, {p.city}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="badge badge-neutral">{pgRooms.length} rooms</span>
                        <span className="badge badge-primary">{activeCount} active tenants</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>
                        Deposit: {p.depositMultiplier} mo · Notice: {p.noticePeriodDays} days
                      </div>
                      <div
                        style={{
                          marginTop: 6,
                          paddingTop: 10,
                          borderTop: '1px solid var(--border)',
                          display: 'flex',
                          gap: 6,
                          alignItems: 'center',
                        }}
                      >
                        <input
                          className="input"
                          style={{ padding: '6px 9px', fontSize: 12 }}
                          placeholder="UPI ID (e.g. name@okhdfcbank)"
                          value={upiDraftById[p.id] ?? p.ownerUpiId ?? ''}
                          onChange={(e) =>
                            setUpiDraftById((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={async () => {
                            const value = (upiDraftById[p.id] ?? p.ownerUpiId ?? '').trim();
                            try {
                              await onUpdatePropertyUpi(p.id, value);
                              notify(value ? `UPI ID saved for ${p.name}` : `UPI ID cleared for ${p.name}`);
                            } catch (err) {
                              notify(err.message || 'Invalid UPI ID');
                            }
                          }}
                        >
                          Save UPI
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ROOMS & BEDS TAB */}
      {tab === 'rooms' && (
        <>
          <div className="toolbar">
            <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              Showing <strong>{stats.totalRooms}</strong> rooms ·{' '}
              <strong>{stats.occupiedBeds}</strong> / <strong>{stats.totalBeds}</strong> beds occupied
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={data.properties.length === 0}
              onClick={() => setShowAddRoom(true)}
            >
              <Plus size={15} /> Add Room
            </button>
          </div>
          {data.rooms.filter((r) => pgFilter === 'All' || r.propertyId === pgFilter).length === 0 ? (
            <div className="empty-state card">
              <BedDouble size={40} style={{ margin: '0 auto', opacity: 0.4 }} />
              <h3>No rooms added yet</h3>
              <p>
                {data.properties.length === 0
                  ? 'First create a PG property, then add rooms and beds.'
                  : 'Click "Add Room" to add rooms to your PG.'}
              </p>
            </div>
          ) : (
            <div className="room-grid">
              {data.rooms
                .filter((r) => pgFilter === 'All' || r.propertyId === pgFilter)
                .map((room) => {
                  const pg = data.properties.find((p) => p.id === room.propertyId);
                  const occupants = getRoomOccupancy(room.id);
                  const beds = Array.from({ length: room.totalBeds }, (_, i) => i + 1);
                  return (
                    <div key={room.id} className="room-card">
                      <div className="room-card-head">
                        <div>
                          <div className="room-num">Room {room.number}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-subtle)' }}>
                            {pg?.name} · Floor {room.floor}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon btn-sm"
                          title={occupants.length ? 'Vacate tenants before deleting' : 'Delete room'}
                          disabled={occupants.length > 0}
                          onClick={async () => {
                            try {
                              await onDeleteRoom(room.id);
                              notify(`Deleted Room ${room.number}`);
                            } catch (err) {
                              notify(err.message);
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        <span className="badge badge-neutral">{room.sharing}</span>
                        {room.ac && <span className="badge badge-info">AC</span>}
                        {room.attachedBath && <span className="badge badge-neutral">Attached Bath</span>}
                      </div>

                      <div className="beds-row">
                        {beds.map((bedNo) => {
                          const occupant = occupants.find((t) => Number(t.bedNo) === bedNo);
                          return (
                            <div key={bedNo} className={`bed-slot ${occupant ? 'occupied' : ''}`}>
                              <BedDouble size={14} />
                              <span>Bed {bedNo}</span>
                              <span className="bed-tenant">
                                {occupant ? occupant.name.split(' ')[0] : 'Vacant'}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          marginTop: 'auto',
                          paddingTop: 10,
                          borderTop: '1px solid var(--border)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span className="tabular" style={{ fontWeight: 800, color: 'var(--primary)' }}>
                          {formatINR(room.rent)}
                          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-subtle)' }}>
                            /bed
                          </span>
                        </span>
                        <span
                          className={`badge ${
                            occupants.length < room.totalBeds ? 'badge-success' : 'badge-danger'
                          }`}
                        >
                          {room.totalBeds - occupants.length} free
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </>
      )}

      {/* TENANTS TAB */}
      {tab === 'tenants' && (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search tenant name or phone..."
                value={tenantSearch}
                onChange={(e) => setTenantSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={data.rooms.length === 0}
              onClick={() => setShowAddTenant(true)}
            >
              <Plus size={15} /> Onboard Tenant
            </button>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tenant</th>
                    <th>PG &amp; Room</th>
                    <th>Rent / Deposit</th>
                    <th>ID Proof</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTenants.map((t) => {
                    const pg = data.properties.find((p) => p.id === t.propertyId);
                    const rm = data.rooms.find((r) => r.id === t.roomId);
                    return (
                      <tr key={t.id}>
                        <td>
                          <strong>{t.name}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>{t.phone}</div>
                        </td>
                        <td>
                          {pg?.name}
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                            Room {rm?.number} · Bed {t.bedNo}
                          </div>
                        </td>
                        <td className="tabular">
                          <strong>{formatINR(t.rent)}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                            Dep: {formatINR(t.deposit)}
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`badge ${t.idVerified ? 'badge-success' : 'badge-warning'}`}
                            style={{ border: 'none', cursor: 'pointer' }}
                            onClick={() => onToggleIdVerified(t.id)}
                          >
                            <ShieldCheck size={12} />
                            {t.idType}: {t.idVerified ? 'Verified' : 'Pending'}
                          </button>
                        </td>
                        <td>
                          <span className={`badge ${t.status === 'Active' ? 'badge-success' : 'badge-neutral'}`}>
                            {t.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {t.status === 'Active' ? (
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              onClick={async () => {
                                await onCheckoutTenant(t.id);
                                notify(`${t.name} checked out & bed released.`);
                              }}
                            >
                              <UserMinus size={13} /> Check Out
                            </button>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-subtle)' }}>Vacated</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTenants.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                        No tenants found. Onboard a tenant or approve a booking request.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* RENT & RECEIPTS TAB */}
      {tab === 'rent' && (
        <>
          <div className="toolbar">
            <div className="chip-row">
              {['All', 'Paid', 'Pending', 'Overdue'].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip ${rentStatusFilter === s ? 'active' : ''}`}
                  onClick={() => setRentStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                const count = await onGenerateRent(selectedMonth);
                notify(
                  count > 0
                    ? `Generated ${count} rent entry(s) for ${formatMonthLabel(selectedMonth)}`
                    : `No new entries needed for ${formatMonthLabel(selectedMonth)}`
                );
              }}
            >
              <RefreshCw size={14} /> Generate {formatMonthLabel(selectedMonth).split(' ')[0]} Rent
            </button>
          </div>

          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tenant</th>
                    <th>Room</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Paid On / Mode</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p) => {
                    const t = data.tenants.find((x) => x.id === p.tenantId);
                    const rm = data.rooms.find((x) => x.id === t?.roomId);
                    const pg = data.properties.find((x) => x.id === t?.propertyId);
                    const mode = payModeById[p.id] || 'UPI';
                    return (
                      <tr key={p.id}>
                        <td>
                          <strong>{t?.name || 'Tenant'}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                            Due: {formatDate(p.dueDate)}
                          </div>
                        </td>
                        <td>
                          {pg?.name} · Rm {rm?.number}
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
                        <td>
                          {p.status === 'Paid' ? (
                            <span style={{ fontSize: 12.5 }}>
                              {formatDate(p.paidDate)} · <strong>{p.mode}</strong>
                            </span>
                          ) : (
                            <select
                              className="select"
                              style={{ padding: '4px 8px', fontSize: 12, width: 'auto' }}
                              value={mode}
                              onChange={(e) =>
                                setPayModeById((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                            >
                              <option value="UPI">UPI</option>
                              <option value="Cash">Cash</option>
                              <option value="Bank Transfer">Bank Transfer</option>
                            </select>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            {p.status !== 'Paid' && (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={async () => {
                                  await onMarkPaid(p.id, mode);
                                  notify(`Recorded ${formatINR(p.amount)} from ${t?.name} (${mode})`);
                                }}
                              >
                                Mark Paid
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setReceiptData({ payment: p, tenant: t, property: pg, room: rm })}
                            >
                              <FileText size={13} /> Receipt
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredPayments.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                        No payment records found. Onboard tenants and click &ldquo;Generate Rent&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* BOOKINGS TAB */}
      {tab === 'bookings' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Requested PG / Room</th>
                  <th>Type &amp; Date</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.bookings.map((b) => {
                  const pg = data.properties.find((p) => p.id === b.propertyId);
                  const rm = data.rooms.find((r) => r.id === b.roomId);
                  return (
                    <tr key={b.id}>
                      <td>
                        <strong>{b.applicantName}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>{b.phone}</div>
                        {b.occupation && (
                          <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>
                            {b.occupation}{b.organization ? ` · ${b.organization}` : ''}
                          </div>
                        )}
                      </td>
                      <td>
                        {pg?.name}
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                          Room {rm?.number} · {rm?.sharing} ({formatINR(rm?.rent)})
                        </div>
                        {b.idProofType && (
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                            ID: {b.idProofType}{b.idProofNumber ? ` (${b.idProofNumber})` : ''}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className="badge badge-neutral">{b.type}</span>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginTop: 3 }}>
                          {formatDate(b.moveInDate)}{b.stayDuration ? ` · ${b.stayDuration}` : ''}
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        {b.paymentStatus === 'Paid' ? (
                          <div>
                            <span className="badge badge-success tabular">
                              Paid {formatINR(b.amountPaid)}
                            </span>
                            <div style={{ fontSize: 11, color: 'var(--text-subtle)', marginTop: 2 }}>
                              {b.paymentMethod}
                            </div>
                            {b.transactionId && (
                              <div style={{ fontSize: 10.5, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                {b.transactionId}
                              </div>
                            )}
                          </div>
                        ) : b.paymentStatus === 'Verification Pending' ? (
                          <div style={{ display: 'grid', gap: 4 }}>
                            <span className="badge badge-info tabular">
                              Verify UTR · {formatINR(b.amountPaid)}
                            </span>
                            <div style={{ fontSize: 10.5, fontFamily: 'monospace', color: 'var(--text)' }}>
                              UTR: {b.transactionId}
                            </div>
                            <button
                              type="button"
                              className="btn btn-success-soft btn-sm"
                              style={{ padding: '3px 8px', fontSize: 11, width: 'fit-content' }}
                              onClick={async () => {
                                await onVerifyBookingPayment(b.id);
                                notify(`Verified payment of ${formatINR(b.amountPaid)} from ${b.applicantName}`);
                              }}
                            >
                              <CheckCircle2 size={11} /> Mark Verified
                            </button>
                          </div>
                        ) : (
                          <span className="badge badge-neutral">Pay Later</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            b.status === 'Approved'
                              ? 'badge-success'
                              : b.status === 'Rejected'
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {b.status === 'Pending' ? (
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={async () => {
                                const res = await onApproveBooking(b.id, selectedMonth);
                                notify(res.message);
                              }}
                            >
                              Approve &amp; Onboard
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              onClick={async () => {
                                await onRejectBooking(b.id);
                                notify(`Rejected request from ${b.applicantName}`);
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--text-subtle)' }}>Processed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {data.bookings.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                      No booking or visit requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMPLAINTS TAB */}
      {tab === 'complaints' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Tenant / Room</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Update</th>
                </tr>
              </thead>
              <tbody>
                {data.complaints.map((c) => {
                  const pg = data.properties.find((p) => p.id === c.propertyId);
                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.title}</strong>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 260 }}>
                          {c.description}
                        </div>
                      </td>
                      <td>
                        <strong>{c.tenantName}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                          {pg?.name} · Rm {c.roomNumber}
                        </div>
                      </td>
                      <td><span className="badge badge-neutral">{c.category}</span></td>
                      <td>
                        <span
                          className={`badge ${
                            c.priority === 'High'
                              ? 'badge-danger'
                              : c.priority === 'Medium'
                              ? 'badge-warning'
                              : 'badge-neutral'
                          }`}
                        >
                          {c.priority}
                        </span>
                      </td>
                      <td>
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
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <select
                          className="select"
                          style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                          value={c.status}
                          onChange={async (e) => {
                            await onUpdateComplaintStatus(c.id, e.target.value);
                            notify(`Ticket marked as ${e.target.value}`);
                          }}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
                {data.complaints.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                      No maintenance complaints submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FOOD MENU EDITOR TAB */}
      {tab === 'menu' && (
        <div className="dash-grid-2">
          <form onSubmit={handleMenuSubmit} className="card card-pad" style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
            <h3 style={{ fontSize: 16 }}>Add</h3>
            <div className="form-field">
              <label>Day of Week</label>
              <select
                className="select"
                value={menuForm.day}
                onChange={(e) => {
                  const day = e.target.value;
                  const existing = (data.foodMenu || []).find((m) => m.day === day);
                  setMenuForm({
                    day,
                    breakfast: existing?.breakfast || '',
                    lunch: existing?.lunch || '',
                    dinner: existing?.dinner || '',
                  });
                }}
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Breakfast</label>
              <input
                className="input"
                placeholder="e.g. Poha & Tea"
                value={menuForm.breakfast}
                onChange={(e) => setMenuForm({ ...menuForm, breakfast: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Lunch</label>
              <input
                className="input"
                placeholder="e.g. Dal Tadka, Rice, Roti"
                value={menuForm.lunch}
                onChange={(e) => setMenuForm({ ...menuForm, lunch: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Dinner</label>
              <input
                className="input"
                placeholder="e.g. Paneer Sabzi, Roti"
                value={menuForm.dinner}
                onChange={(e) => setMenuForm({ ...menuForm, dinner: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Save {menuForm.day} Menu
            </button>
          </form>

          <div className="card">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: 16 }}>Live Weekly Food Menu</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Breakfast</th>
                    <th>Lunch</th>
                    <th>Dinner</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {(data.foodMenu || []).map((m) => (
                    <tr key={m.id}>
                      <td><strong>{m.day}</strong></td>
                      <td>{m.breakfast || '—'}</td>
                      <td>{m.lunch || '—'}</td>
                      <td>{m.dinner || '—'}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon btn-sm"
                            title={`Edit ${m.day} menu`}
                            onClick={() => {
                              setEditingMenuId(m.id);
                              setEditingMenuDraft({
                                day: m.day,
                                dayOrder: m.dayOrder,
                                breakfast: m.breakfast || '',
                                lunch: m.lunch || '',
                                dinner: m.dinner || '',
                              });
                            }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon btn-sm"
                            title={`Delete ${m.day} menu`}
                            onClick={async () => {
                              await onDeleteMenuItem(m.id);
                              notify(`Removed ${m.day} menu`);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(data.foodMenu || []).length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: 28 }}>
                        No food menu items yet. Use the form to publish live meals.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LEAVING NOTICES TAB */}
      {tab === 'leaving' && (
        <div className="card">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 16 }}>PG Leaving Notices &amp; 50% Deposit Refund</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tenant / Room</th>
                  <th>Submitted / Leaving</th>
                  <th>Refund Breakdown</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(data.leavingRequests || []).map((lr) => {
                  const pg = data.properties.find((p) => p.id === lr.propertyId);
                  const submitted = new Date(lr.noticeSubmissionDate);
                  const eligible = new Date(submitted);
                  eligible.setMonth(eligible.getMonth() + 1);
                  const waiting = new Date() < eligible;
                  return (
                    <tr key={lr.id}>
                      <td>
                        <strong>{lr.tenantName}</strong>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                          {pg?.name} · Rm {lr.roomNumber}
                        </div>
                        {lr.reason && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{lr.reason}</div>
                        )}
                      </td>
                      <td>
                        <div>Notice: {formatDate(lr.noticeSubmissionDate)}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-subtle)' }}>
                          Leave: {formatDate(lr.proposedLeavingDate)}
                        </div>
                      </td>
                      <td className="tabular" style={{ fontSize: 12.5 }}>
                        <div>Deposit: {formatINR(lr.originalDeposit)}</div>
                        <div>50% Refund: <strong>{formatINR(lr.refundableAmount)}</strong></div>
                        {lr.outstandingRent > 0 && (
                          <div style={{ color: 'var(--danger)' }}>Due: -{formatINR(lr.outstandingRent)}</div>
                        )}
                        <div style={{ color: 'var(--primary)', fontWeight: 700 }}>
                          Final: {formatINR(lr.finalRefundPayable)}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            lr.noticeStatus === 'NOTICE_APPROVED'
                              ? 'badge-success'
                              : lr.noticeStatus === 'NOTICE_REJECTED'
                              ? 'badge-danger'
                              : waiting
                              ? 'badge-warning'
                              : 'badge-info'
                          }`}
                        >
                          {lr.noticeStatus === 'NOTICE_SUBMITTED'
                            ? waiting
                              ? 'WAITING_PERIOD'
                              : 'APPROVAL_AVAILABLE'
                            : lr.noticeStatus}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {lr.noticeStatus === 'NOTICE_SUBMITTED' ? (
                          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            {!waiting && (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={async () => {
                                  try {
                                    await onApproveLeavingNotice(lr.id, 'Approved');
                                    notify(`Approved leaving notice for ${lr.tenantName}`);
                                  } catch (err) {
                                    notify(err.message);
                                  }
                                }}
                              >
                                Approve
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              onClick={async () => {
                                const reason = window.prompt('Enter rejection reason:');
                                if (!reason || !reason.trim()) return;
                                try {
                                  await onRejectLeavingNotice(lr.id, reason.trim());
                                  notify(`Rejected leaving notice for ${lr.tenantName}`);
                                } catch (err) {
                                  notify(err.message);
                                }
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--text-subtle)' }}>
                            {lr.ownerResponse || 'Processed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {(data.leavingRequests || []).length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-subtle)' }}>
                      No PG leaving notices submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD PROPERTY MODAL */}
      {showAddProperty && (
        <div className="modal-backdrop" onClick={() => setShowAddProperty(false)}>
          <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New PG Property</h2>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => setShowAddProperty(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handlePropertySubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field">
                    <label>PG Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="e.g. GreenView PG Residency"
                      value={newProperty.name}
                      onChange={(e) => setNewProperty({ ...newProperty, name: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>PG Type</label>
                    <select
                      className="select"
                      value={newProperty.gender}
                      onChange={(e) => setNewProperty({ ...newProperty, gender: e.target.value })}
                    >
                      <option value="Co-ed">Co-ed</option>
                      <option value="Boys">Boys</option>
                      <option value="Girls">Girls</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>City<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="e.g. Pune"
                      value={newProperty.city}
                      onChange={(e) => setNewProperty({ ...newProperty, city: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Area / Locality<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="e.g. Wakad"
                      value={newProperty.area}
                      onChange={(e) => setNewProperty({ ...newProperty, area: e.target.value })}
                    />
                  </div>
                  <div className="form-field full">
                    <label>Full Address<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="House/Plot no, Street, Landmark, PIN"
                      value={newProperty.address}
                      onChange={(e) => setNewProperty({ ...newProperty, address: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Owner Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      value={newProperty.ownerName}
                      onChange={(e) => setNewProperty({ ...newProperty, ownerName: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Owner Phone<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="+91 XXXXX XXXXX"
                      value={newProperty.ownerPhone}
                      onChange={(e) => setNewProperty({ ...newProperty, ownerPhone: e.target.value })}
                    />
                  </div>
                  <div className="form-field full">
                    <label>Owner UPI ID (for real GPay / PhonePe / Paytm QR payments)</label>
                    <input
                      className="input"
                      placeholder="e.g. yourname@okhdfcbank or 9876543210@ybl"
                      value={newProperty.ownerUpiId || ''}
                      onChange={(e) => setNewProperty({ ...newProperty, ownerUpiId: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Deposit (months of rent)</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      max={6}
                      value={newProperty.depositMultiplier}
                      onChange={(e) => setNewProperty({ ...newProperty, depositMultiplier: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Notice Period (days)</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      max={90}
                      value={newProperty.noticePeriodDays}
                      onChange={(e) => setNewProperty({ ...newProperty, noticePeriodDays: e.target.value })}
                    />
                  </div>
                  <div className="form-field full">
                    <label>Cover Photo</label>
                    <select
                      className="select"
                      value={newProperty.image}
                      onChange={(e) => setNewProperty({ ...newProperty, image: e.target.value })}
                    >
                      {PROPERTY_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>{img.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field full">
                    <label>Amenities</label>
                    <div className="chip-row">
                      {AMENITIES_LIST.map((a) => (
                        <button
                          key={a}
                          type="button"
                          className={`chip ${newProperty.amenities.includes(a) ? 'active' : ''}`}
                          onClick={() => handleToggleAmenity(a)}
                        >
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-field full">
                    <label>Description</label>
                    <textarea
                      className="textarea"
                      placeholder="Short description of the PG, nearby landmarks, vibe..."
                      value={newProperty.description}
                      onChange={(e) => setNewProperty({ ...newProperty, description: e.target.value })}
                    />
                  </div>
                  <div className="form-field full">
                    <label>House Rules (one per line)</label>
                    <textarea
                      className="textarea"
                      value={newProperty.rulesText}
                      onChange={(e) => setNewProperty({ ...newProperty, rulesText: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddProperty(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save PG Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD ROOM MODAL */}
      {showAddRoom && (
        <div className="modal-backdrop" onClick={() => setShowAddRoom(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Room</h2>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => setShowAddRoom(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleRoomSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field full">
                    <label>PG Property</label>
                    <select
                      className="select"
                      value={newRoom.propertyId}
                      onChange={(e) => setNewRoom({ ...newRoom, propertyId: e.target.value })}
                    >
                      {data.properties.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Room Number<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      placeholder="e.g. 101"
                      value={newRoom.number}
                      onChange={(e) => setNewRoom({ ...newRoom, number: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Floor</label>
                    <input
                      className="input"
                      type="number"
                      min={0}
                      max={15}
                      value={newRoom.floor}
                      onChange={(e) => setNewRoom({ ...newRoom, floor: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Sharing Type</label>
                    <select
                      className="select"
                      value={newRoom.sharing}
                      onChange={(e) => {
                        const s = e.target.value;
                        setNewRoom({
                          ...newRoom,
                          sharing: s,
                          totalBeds: s === 'Single' ? 1 : s === 'Double' ? 2 : 3,
                        });
                      }}
                    >
                      <option value="Single">Single</option>
                      <option value="Double">Double</option>
                      <option value="Triple">Triple</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Rent per Bed (₹/month)</label>
                    <input
                      className="input"
                      type="number"
                      min={1000}
                      step={100}
                      value={newRoom.rent}
                      onChange={(e) => setNewRoom({ ...newRoom, rent: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newRoom.ac}
                        onChange={(e) => setNewRoom({ ...newRoom, ac: e.target.checked })}
                      />
                      Air Conditioned (AC)
                    </label>
                  </div>
                  <div className="form-field">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={newRoom.attachedBath}
                        onChange={(e) => setNewRoom({ ...newRoom, attachedBath: e.target.checked })}
                      />
                      Attached Washroom
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddRoom(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD TENANT MODAL */}
      {showAddTenant && (
        <div className="modal-backdrop" onClick={() => setShowAddTenant(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Onboard New Tenant</h2>
              <button type="button" className="btn btn-ghost btn-icon" onClick={() => setShowAddTenant(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleTenantSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-field">
                    <label>Full Name<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      value={newTenant.name}
                      onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Phone Number<span className="required-asterisk" aria-hidden="true">*</span></label>
                    <input
                      className="input"
                      required
                      value={newTenant.phone}
                      onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>Email</label>
                    <input
                      className="input"
                      type="email"
                      value={newTenant.email}
                      onChange={(e) => setNewTenant({ ...newTenant, email: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label>ID Proof Type</label>
                    <select
                      className="select"
                      value={newTenant.idType}
                      onChange={(e) => setNewTenant({ ...newTenant, idType: e.target.value })}
                    >
                      <option>Aadhaar</option>
                      <option>PAN</option>
                      <option>Passport</option>
                      <option>Driving License</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>PG Property</label>
                    <select
                      className="select"
                      value={newTenant.propertyId}
                      onChange={(e) =>
                        setNewTenant({ ...newTenant, propertyId: e.target.value, roomId: '' })
                      }
                    >
                      {data.properties.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Available Room</label>
                    <select
                      className="select"
                      value={newTenant.roomId || tenantModalRooms[0]?.id || ''}
                      onChange={(e) => setNewTenant({ ...newTenant, roomId: e.target.value })}
                    >
                      {tenantModalRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.number} ({r.sharing} — {formatINR(r.rent)}/mo)
                        </option>
                      ))}
                      {tenantModalRooms.length === 0 && (
                        <option value="">No vacant rooms in this PG</option>
                      )}
                    </select>
                  </div>
                  <div className="form-field full">
                    <label>Check-in Date</label>
                    <input
                      className="input"
                      type="date"
                      value={newTenant.checkIn}
                      onChange={(e) => setNewTenant({ ...newTenant, checkIn: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddTenant(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={tenantModalRooms.length === 0}
                >
                  Onboard Tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingMenuId && (
        <div className="modal-backdrop" onClick={() => setEditingMenuId(null)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit {editingMenuDraft.day} Menu</h2>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setEditingMenuId(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await onUpdateMenuItem(editingMenuId, {
                    day: editingMenuDraft.day,
                    dayOrder: editingMenuDraft.dayOrder,
                    breakfast: editingMenuDraft.breakfast.trim(),
                    lunch: editingMenuDraft.lunch.trim(),
                    dinner: editingMenuDraft.dinner.trim(),
                  });
                  notify(`Updated ${editingMenuDraft.day} menu!`);
                  setEditingMenuId(null);
                } catch (err) {
                  notify(err.message || 'Could not update menu.');
                }
              }}
            >
              <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
                <div className="form-field">
                  <label>Day of Week</label>
                  <input className="input" value={editingMenuDraft.day || ''} disabled />
                </div>
                <div className="form-field">
                  <label>Breakfast</label>
                  <input
                    className="input"
                    value={editingMenuDraft.breakfast}
                    onChange={(e) => setEditingMenuDraft((d) => ({ ...d, breakfast: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Lunch</label>
                  <input
                    className="input"
                    value={editingMenuDraft.lunch}
                    onChange={(e) => setEditingMenuDraft((d) => ({ ...d, lunch: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Dinner</label>
                  <input
                    className="input"
                    value={editingMenuDraft.dinner}
                    onChange={(e) => setEditingMenuDraft((d) => ({ ...d, dinner: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingMenuId(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Save size={14} /> Save {editingMenuDraft.day} Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {receiptData && (
        <ReceiptModal
          payment={receiptData.payment}
          tenant={receiptData.tenant}
          property={receiptData.property}
          room={receiptData.room}
          onClose={() => setReceiptData(null)}
        />
      )}
    </div>
  );
}
