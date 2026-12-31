export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const VIEWS = [
  ['today', 'Today'],
  ['month', 'Month'],
  ['year', 'Year'],
  ['money', 'Money'],
  ['rewards', 'Rewards'],
  ['habits', 'Goals'],
];
export const YEAR = 2027;
export const CURRENCIES = ['₹', '$', '€', '£', 'AED ', 'A$', 'C$', 'S$'];
export const cls = (...a) => a.filter(Boolean).join(' ');
export const sameDay = (a, b) => a.y === b.y && a.m === b.m && a.d === b.d;
export const partsOf = d => ({ y: d.getFullYear(), m: d.getMonth(), d: d.getDate() });
export const shift = (p, n) => partsOf(new Date(p.y, p.m, p.d + n));
export const viewFromHash = () => (VIEWS.find(v => '#' + v[0] === location.hash) || VIEWS[0])[0];
export const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const cash = (n, cur) =>
  (n < 0 ? '−' : '') +
  cur +
  Math.abs(n).toLocaleString(cur === '₹' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: n % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });
