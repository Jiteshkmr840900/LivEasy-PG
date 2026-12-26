import { useEffect, useState, useCallback, useRef } from 'react';
import { AUTH_STORAGE_KEY, getCurrentMonth } from '../utils/format';
import { pgApi, setStoredToken } from '../api/pgApi';

const EMPTY_DATA = {
  properties: [],
  rooms: [],
  tenants: [],
  payments: [],
  bookings: [],
  complaints: [],
  foodMenu: [],
  leavingRequests: [],
  users: [],
};

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function useAppStore() {
  const [data, setData] = useState(EMPTY_DATA);
  const [currentUser, setCurrentUser] = useState(loadSavedUser);
  const [backendStatus, setBackendStatus] = useState('connecting');
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  const refreshFromBackend = useCallback(async () => {
    try {
      const snapshot = await pgApi.bootstrap();
      if (snapshot && Array.isArray(snapshot.properties)) {
        const sortedProperties = [...(snapshot.properties || [])].sort((a, b) =>
          (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
        );
        setData({
          properties: sortedProperties,
          rooms: snapshot.rooms || [],
          tenants: snapshot.tenants || [],
          payments: snapshot.payments || [],
          bookings: snapshot.bookings || [],
          complaints: snapshot.complaints || [],
          foodMenu: snapshot.foodMenu || [],
          leavingRequests: snapshot.leavingRequests || [],
          users: snapshot.users || [],
        });
        setBackendStatus('connected');
        setLastSyncedAt(new Date());

        if (currentUserRef.current?.id) {
          try {
            const freshUser = await pgApi.getUser(currentUserRef.current.id);
            if (freshUser) setCurrentUser(freshUser);
          } catch {
            // ignore if user deleted
          }
        }
        return true;
      }
      return false;
    } catch {
      setBackendStatus('offline');
      setRealtimeConnected(false);
      return false;
    }
  }, []);

  useEffect(() => {
    refreshFromBackend();
  }, [refreshFromBackend]);

  useEffect(() => {
    let source = null;
    let reconnectTimer = null;
    let cancelled = false;

    const connect = () => {
      if (cancelled) return;
      try {
        source = new EventSource('/api/stream');
        source.addEventListener('connected', () => {
          setRealtimeConnected(true);
          setBackendStatus('connected');
        });
        source.addEventListener('update', () => {
          refreshFromBackend();
        });
        source.onerror = () => {
          setRealtimeConnected(false);
          if (source) {
            source.close();
            source = null;
          }
          if (!cancelled) {
            reconnectTimer = window.setTimeout(connect, 4000);
          }
        };
      } catch {
        setRealtimeConnected(false);
      }
    };

    connect();
    return () => {
      cancelled = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (source) source.close();
    };
  }, [refreshFromBackend]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  const ensureConnected = () => {
    if (backendStatus !== 'connected') {
      throw new Error('Backend SQL API is offline. Start Spring Boot on port 8080 first.');
    }
  };

  // ---------- AUTH ----------
  const login = useCallback(async (uniqueId, password) => {
    ensureConnected();
    const res = await pgApi.login(uniqueId.trim(), password);
    const user = res?.user || res;
    if (res?.token) setStoredToken(res.token);
    setCurrentUser(user);
    await refreshFromBackend();
    return user;
  }, [backendStatus, refreshFromBackend]);

  const register = useCallback(async ({ name, email, phone, password, confirmPassword, role = 'USER' }) => {
    ensureConnected();
    const res = await pgApi.register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      confirmPassword: confirmPassword ?? password,
      role,
    });
    const user = res?.user || res;
    const uniqueId = res?.uniqueId || user?.uniqueId || user?.adminUniqueId || '';
    return { user, uniqueId };
  }, [backendStatus]);

  const logout = useCallback(async () => {
    try {
      await pgApi.logout();
    } catch {
      // ignore
    }
    setStoredToken('');
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(async ({ name, phone }) => {
    ensureConnected();
    if (!currentUser) return null;
    const updated = await pgApi.updateProfile(currentUser.id, { name, phone });
    setCurrentUser(updated);
    return updated;
  }, [backendStatus, currentUser]);

  // ---------- ADMIN ----------
  const adminToggleUserActive = useCallback(async (userId) => {
    ensureConnected();
    const updated = await pgApi.adminToggleUserActive(userId);
    await refreshFromBackend();
    return updated;
  }, [backendStatus, refreshFromBackend]);

  const adminSetPropertyApproval = useCallback(async (propertyId, status) => {
    ensureConnected();
    const updated = await pgApi.adminSetPropertyApproval(propertyId, status);
    await refreshFromBackend();
    return updated;
  }, [backendStatus, refreshFromBackend]);

  // ---------- PROPERTIES ----------
  const addProperty = useCallback(async (property) => {
    ensureConnected();
    const saved = await pgApi.createProperty(property);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const deleteProperty = useCallback(async (propertyId) => {
    ensureConnected();
    await pgApi.deleteProperty(propertyId);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  const loadCatalog50 = useCallback(async () => {
    ensureConnected();
    const res = await pgApi.loadCatalog50();
    await refreshFromBackend();
    return res;
  }, [backendStatus, refreshFromBackend]);

  const updatePropertyUpi = useCallback(async (propertyId, ownerUpiId) => {
    ensureConnected();
    const saved = await pgApi.updatePropertyUpi(propertyId, ownerUpiId);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  // ---------- ROOMS ----------
  const addRoom = useCallback(async (room) => {
    ensureConnected();
    const saved = await pgApi.createRoom(room);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const deleteRoom = useCallback(async (roomId) => {
    ensureConnected();
    await pgApi.deleteRoom(roomId);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  // ---------- TENANTS ----------
  const addTenant = useCallback(async (tenant, month = getCurrentMonth()) => {
    ensureConnected();
    const res = await pgApi.createTenant(tenant, month);
    await refreshFromBackend();
    return res.tenant;
  }, [backendStatus, refreshFromBackend]);

  const checkoutTenant = useCallback(async (tenantId) => {
    ensureConnected();
    await pgApi.checkoutTenant(tenantId);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  const toggleIdVerified = useCallback(async (tenantId) => {
    ensureConnected();
    await pgApi.toggleVerifyId(tenantId);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  // ---------- PAYMENTS ----------
  const markPaymentPaid = useCallback(async (paymentId, mode = 'UPI') => {
    ensureConnected();
    await pgApi.markPaymentPaid(paymentId, mode);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  const generateMonthlyRent = useCallback(async (month = getCurrentMonth()) => {
    ensureConnected();
    const res = await pgApi.generateMonthlyRent(month);
    await refreshFromBackend();
    return res.addedCount || 0;
  }, [backendStatus, refreshFromBackend]);

  // ---------- BOOKINGS ----------
  const addBooking = useCallback(async (booking) => {
    ensureConnected();
    if (!currentUser) {
      throw new Error('Login is mandatory to book a room or schedule a visit.');
    }
    const saved = await pgApi.createBooking({ ...booking, userId: currentUser.id });
    await refreshFromBackend();
    return saved;
  }, [backendStatus, currentUser, refreshFromBackend]);

  const updateBookingStatus = useCallback(async (bookingId, status) => {
    ensureConnected();
    if (status === 'Rejected') {
      await pgApi.rejectBooking(bookingId);
      await refreshFromBackend();
    }
  }, [backendStatus, refreshFromBackend]);

  const cancelBooking = useCallback(async (bookingId) => {
    ensureConnected();
    const updated = await pgApi.cancelBooking(bookingId);
    await refreshFromBackend();
    return updated;
  }, [backendStatus, refreshFromBackend]);

  const approveBookingToTenant = useCallback(async (bookingId, month = getCurrentMonth()) => {
    ensureConnected();
    try {
      const res = await pgApi.approveBooking(bookingId, month);
      await refreshFromBackend();
      return { ok: true, message: res.message };
    } catch (err) {
      return { ok: false, message: err.message || 'Unable to approve booking' };
    }
  }, [backendStatus, refreshFromBackend]);

  const verifyBookingPayment = useCallback(async (bookingId) => {
    ensureConnected();
    await pgApi.verifyBookingPayment(bookingId);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  // ---------- COMPLAINTS ----------
  const addComplaint = useCallback(async (complaint) => {
    ensureConnected();
    const saved = await pgApi.createComplaint(complaint);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const updateComplaintStatus = useCallback(async (complaintId, status) => {
    ensureConnected();
    await pgApi.updateComplaintStatus(complaintId, status);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  // ---------- FOOD MENU ----------
  const addMenuItem = useCallback(async (item) => {
    ensureConnected();
    const saved = await pgApi.createMenuItem(item);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const updateMenuItem = useCallback(async (id, item) => {
    ensureConnected();
    const saved = await pgApi.updateMenuItem(id, item);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const deleteMenuItem = useCallback(async (id) => {
    ensureConnected();
    await pgApi.deleteMenuItem(id);
    await refreshFromBackend();
  }, [backendStatus, refreshFromBackend]);

  // ---------- LEAVING NOTICES ----------
  const submitLeavingNotice = useCallback(async (payload) => {
    ensureConnected();
    const saved = await pgApi.submitLeavingNotice(payload);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const approveLeavingNotice = useCallback(async (id, response = '') => {
    ensureConnected();
    const saved = await pgApi.approveLeavingNotice(id, response);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  const rejectLeavingNotice = useCallback(async (id, reason) => {
    ensureConnected();
    const saved = await pgApi.rejectLeavingNotice(id, reason);
    await refreshFromBackend();
    return saved;
  }, [backendStatus, refreshFromBackend]);

  return {
    data,
    currentUser,
    backendStatus,
    realtimeConnected,
    lastSyncedAt,
    refreshFromBackend,
    login,
    register,
    logout,
    updateProfile,
    adminToggleUserActive,
    adminSetPropertyApproval,
    addProperty,
    deleteProperty,
    updatePropertyUpi,
    loadCatalog50,
    addRoom,
    deleteRoom,
    addTenant,
    checkoutTenant,
    toggleIdVerified,
    markPaymentPaid,
    generateMonthlyRent,
    addBooking,
    updateBookingStatus,
    cancelBooking,
    approveBookingToTenant,
    verifyBookingPayment,
    addComplaint,
    updateComplaintStatus,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    submitLeavingNotice,
    approveLeavingNotice,
    rejectLeavingNotice,
  };
}
