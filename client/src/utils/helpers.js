export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatTime = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${displayH}:${String(m).padStart(2,'0')} ${period}`;
};

export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0);

export const truncate = (str, maxLength = 100) =>
  str && str.length > maxLength ? `${str.substring(0, maxLength)}...` : str;

export const getStatusColor = (status) => {
  const map = {
    pending: 'badge-warning', confirmed: 'badge-primary',
    completed: 'badge-success', cancelled: 'badge-danger',
    approved: 'badge-success', rejected: 'badge-danger',
    no_show: 'badge-gray',
  };
  return map[status] || 'badge-gray';
};

export const getRoleLabel = (role) => {
  const map = {
    user: 'Patient', doctor: 'Doctor', hospital_manager: 'Hospital Manager',
    pharmacy_owner: 'Pharmacy Owner', admin: 'Admin',
  };
  return map[role] || role;
};

export const debounce = (fn, delay) => {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
};

export const getInitials = (name) =>
  name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

export const buildGoogleMapsUrl = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export const buildDirectionsUrl = (lat, lng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
