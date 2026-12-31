export const formatCTC = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const num = Number(value);
  return `₹${Number.isInteger(num) ? num : num.toFixed(1)} LPA`;
};

export const formatYears = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const num = Number(value);
  if (num === 0) return 'Fresher';
  if (num < 1) {
    const months = Math.max(1, Math.round(num * 12));
    return `${months} ${months === 1 ? 'mo' : 'mos'}`;
  }
  const formatted = Number.isInteger(num) ? num : Number(num.toFixed(1));
  return `${formatted} ${formatted === 1 ? 'yr' : 'yrs'}`;
};

export const formatDate = (dateValue, options = {}) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options
  });
};

export const formatDateShort = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short'
  });
};

export const formatTime12h = (timeStr) => {
  if (!timeStr) return '—';
  const [hoursRaw, minutesRaw] = String(timeStr).split(':');
  const hours = Number(hoursRaw);
  const minutes = String(minutesRaw || '00').padStart(2, '0');
  if (Number.isNaN(hours)) return timeStr;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${minutes} ${period}`;
};

export const formatRelativeTime = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDateShort(dateValue);
};

export const getInitials = (name = '') => {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
};

const AVATAR_PALETTE = [
  'bg-[#E6F4EF] text-[#0F5E4B]',
  'bg-[#EEF4F8] text-[#315B7C]',
  'bg-[#FCF5E6] text-[#8F6319]',
  'bg-[#FBECEC] text-[#992F2C]',
  'bg-[#E8F1F3] text-[#1E5663]',
  'bg-[#EFECE6] text-[#4A433A]',
  'bg-[#E3F3EA] text-[#115E3C]',
  'bg-[#EAEFED] text-[#2F4742]'
];

export const getAvatarTone = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTodayInputValue = () => toDateInputValue(new Date());

export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const cn = (...classes) => classes.filter(Boolean).join(' ');
