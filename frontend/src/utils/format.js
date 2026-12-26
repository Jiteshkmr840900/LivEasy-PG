export const AUTH_STORAGE_KEY = 'staynest_current_user_v2';

export const AMENITIES_LIST = [
  'WiFi',
  'Food Included',
  'AC',
  'Laundry',
  'Power Backup',
  'Parking',
  'Housekeeping',
  'CCTV',
];

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const PROPERTY_IMAGES = [
  { label: 'Double Studio Room', url: '/images/pg-koramangala.jpg' },
  { label: 'Executive Single AC Room', url: '/images/pg-hinjewadi.jpg' },
  { label: 'Bright Twin Room', url: '/images/pg-noida.jpg' },
  { label: 'Common Lounge & Dining', url: '/images/pg-pune-common.jpg' },
];

export function getCurrentMonth() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function getMonthOptions(pastCount = 3, futureCount = 2) {
  const now = new Date();
  const list = [];
  for (let i = -pastCount; i <= futureCount; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    list.push(`${y}-${m}`);
  }
  return list;
}

export function formatMonthLabel(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || '—';
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
