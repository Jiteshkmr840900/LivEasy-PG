const API_BASE = '/api';
export const TOKEN_STORAGE_KEY = 'staynest_auth_token_v1';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }

  if (!res.ok) {
    const message =
      (payload && typeof payload === 'object' && payload.message) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return payload;
}

export const pgApi = {
  health: () => request('/health'),
  bootstrap: () => request('/bootstrap'),

  login: (uniqueId, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ uniqueId, password }),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminRegister: (payload) =>
    request('/auth/admin/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminLogin: (adminUniqueId, password) =>
    request('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ adminUniqueId, password }),
    }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getUser: (id) => request(`/auth/users/${id}`),
  updateProfile: (id, payload) =>
    request(`/auth/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Admin APIs
  adminListUsers: () => request('/admin/users'),
  adminFilterProperties: ({ status, location, type } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.set('status', status);
    if (location && location !== 'All') params.set('location', location);
    if (type && type !== 'All') params.set('type', type);
    const qs = params.toString();
    return request(`/admin/properties${qs ? `?${qs}` : ''}`);
  },
  adminToggleUserActive: (id) =>
    request(`/admin/users/${id}/toggle-active`, { method: 'PATCH' }),
  adminGetPropertyDetails: (id) =>
    request(`/admin/properties/${encodeURIComponent(id)}/details`),
  adminSetPropertyApproval: (id, status) =>
    request(`/admin/properties/${id}/approval`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Properties
  createProperty: (property) =>
    request('/properties', { method: 'POST', body: JSON.stringify(property) }),
  loadCatalog50: () =>
    request('/properties/load-catalog', { method: 'POST' }),
  updateProperty: (id, property) =>
    request(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(property) }),
  updatePropertyUpi: (id, ownerUpiId) =>
    request(`/properties/${id}/upi`, {
      method: 'PATCH',
      body: JSON.stringify({ ownerUpiId }),
    }),
  deleteProperty: (id) =>
    request(`/properties/${id}`, { method: 'DELETE' }),

  // Rooms
  createRoom: (room) =>
    request('/rooms', { method: 'POST', body: JSON.stringify(room) }),
  deleteRoom: (id) => request(`/rooms/${id}`, { method: 'DELETE' }),

  // Tenants
  createTenant: (tenant, month) =>
    request(`/tenants?month=${encodeURIComponent(month)}`, {
      method: 'POST',
      body: JSON.stringify(tenant),
    }),
  checkoutTenant: (id) =>
    request(`/tenants/${id}/checkout`, { method: 'PATCH' }),
  toggleVerifyId: (id) =>
    request(`/tenants/${id}/verify-id`, { method: 'PATCH' }),

  // Payments
  markPaymentPaid: (id, mode = 'UPI') =>
    request(`/payments/${id}/pay`, {
      method: 'PATCH',
      body: JSON.stringify({ mode }),
    }),
  generateMonthlyRent: (month) =>
    request(`/payments/generate?month=${encodeURIComponent(month)}`, {
      method: 'POST',
    }),

  // Bookings
  createBooking: (booking) =>
    request('/bookings', { method: 'POST', body: JSON.stringify(booking) }),
  approveBooking: (id, month) =>
    request(`/bookings/${id}/approve?month=${encodeURIComponent(month)}`, {
      method: 'POST',
    }),
  rejectBooking: (id) =>
    request(`/bookings/${id}/reject`, { method: 'PATCH' }),
  cancelBooking: (id) =>
    request(`/bookings/${id}/cancel`, { method: 'POST' }),
  verifyBookingPayment: (id) =>
    request(`/bookings/${id}/verify-payment`, { method: 'PATCH' }),

  // Complaints
  createComplaint: (complaint) =>
    request('/complaints', { method: 'POST', body: JSON.stringify(complaint) }),
  updateComplaintStatus: (id, status) =>
    request(`/complaints/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Food Menu
  createMenuItem: (item) =>
    request('/menu', { method: 'POST', body: JSON.stringify(item) }),
  updateMenuItem: (id, item) =>
    request(`/menu/${id}`, { method: 'PUT', body: JSON.stringify(item) }),
  deleteMenuItem: (id) =>
    request(`/menu/${id}`, { method: 'DELETE' }),

  // Leaving Notices & 50% Deposit Refund
  submitLeavingNotice: (payload) =>
    request('/leaving-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  approveLeavingNotice: (id, response = '') =>
    request(`/leaving-requests/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ response }),
    }),
  rejectLeavingNotice: (id, reason) =>
    request(`/leaving-requests/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    }),
};
