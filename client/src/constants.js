export const API_URL = 'http://localhost:5000/api/expenses';

export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];

export const CATEGORY_COLORS = {
  Food: '#d97706',
  Travel: '#0284c7',
  Bills: '#7c3aed',
  Shopping: '#db2777',
  Other: '#64748b',
};

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value) {
  const num = Number(value);
  return currencyFormatter.format(Number.isFinite(num) ? num : 0);
}

export function formatDate(value) {
  if (!value) return '';
  const datePart = String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
  if (!match) return datePart;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function toDateInputValue(value) {
  if (!value) return getTodayInputValue();
  return String(value).slice(0, 10);
}

export function getTodayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return `${data.message ? `${data.message}: ` : ''}${data.errors.join(', ')}`;
    }
    if (data.message) return data.message;
  }
  if (err?.code === 'ERR_NETWORK') {
    return 'Cannot reach the server at http://localhost:5000. Make sure the backend is running.';
  }
  return err?.message || fallback;
}
