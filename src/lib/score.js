// Every target and scoring rule. Plain functions over plain data: no React, no storage.
// days: { "2027-01-05": { t: { walk: 1, gym: 1 }, n: "note text" } }
export const AREAS = [
  { id: 'mind', name: 'Mind', weight: 20 },
  { id: 'body', name: 'Body', weight: 20 },
  { id: 'career', name: 'Career', weight: 50 },
  { id: 'ai', name: 'AI', weight: 10 },
];
// per 'day': every day of the month is the target.
// per 'month': `target` ticks a month is 100%, a quarter of it in each of weeks 1 to 4.
export const HABITS = [
  { id: 'walk', area: 'mind', name: '20-minute walk', per: 'day' },
  { id: 'meditation', area: 'mind', name: 'Meditation', per: 'day' },
  { id: 'note', area: 'mind', name: 'Daily note', per: 'day' },
  { id: 'gym', area: 'body', name: 'Gym', per: 'month', target: 24 },
  { id: 'banana', area: 'body', name: 'Banana', per: 'day' },
  { id: 'revision', area: 'career', name: 'Revision', per: 'day' },
  { id: 'development', area: 'career', name: 'Development', per: 'day' },
  { id: 'dsa', area: 'career', name: 'DSA', per: 'day' },
  { id: 'script', area: 'career', name: 'Script writing', per: 'month', target: 4 },
  { id: 'ai', area: 'ai', name: 'AI session', per: 'month', target: 4 },
];

const pad = n => String(n).padStart(2, '0');
export const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`; // m is 0 to 11
export const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
export const weekOf = d => Math.min(4, Math.floor((d - 1) / 7)); // 0 to 4; the 29th on is week 5
export const weekRange = (y, m, w) => [w * 7 + 1, w === 4 ? daysIn(y, m) : w * 7 + 7];
export const weeksIn = (y, m) => (daysIn(y, m) > 28 ? 5 : 4);

// Goals the person added: { id: { name, area, per, target, from: "2027-01-05" } }.
// They count from their start date, so adding one never lowers an earlier score.
export function customs(saved) {
  return Object.entries(saved || {})
    .filter(([, g]) => g && g.name && AREAS.some(a => a.id === g.area))
    .sort((a, b) => (a[1].at || 0) - (b[1].at || 0))
    .map(([id, g]) => ({
      id,
      area: g.area,
      name: String(g.name),
      per: g.per === 'month' ? 'month' : 'day',
      target: g.per === 'month' ? g.target || 4 : undefined,
      from: g.from || '',
      custom: true,
    }));
}

export function configure(saved) {
  const s = saved || {};
  const num = (v, lo, hi, or) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or);
  return {
    areas: AREAS.map(a => ({ ...a, weight: num((s.weights || {})[a.id], 0, 100, a.weight) })),
    habits: [...HABITS, ...customs(s.custom)].map(h => {
      const o = (s.habits || {})[h.id] || {};
      const out = { ...h, name: typeof o.name === 'string' && o.name.trim() ? o.name : h.name, on: o.on !== false };
      if (h.per === 'month') out.target = num(o.target, 1, 28, h.target);
      return out;
    }),
  };
}

export const ticked = (days, k, id) => !!(days[k] && days[k].t && days[k].t[id]);
export function count(days, id, y, m, from, to) {
  let c = 0;
  for (let d = from; d <= to; d++) if (ticked(days, key(y, m, d), id)) c++;
  return c;
}

// First day from `from` to `to` on which the habit counts, or 0 if none.
export function firstOpen(h, y, m, from, to) {
  if (!h.from || h.from <= key(y, m, from)) return from;
  return h.from > key(y, m, to) ? 0 : +h.from.slice(8);
}
const span = (days, y, m, a, b, full) => [
  h => {
    const f = firstOpen(h, y, m, a, b);
    return !f ? 0 : h.per === 'day' ? b - f + 1 : full(h);
  },
  h => count(days, h.id, y, m, firstOpen(h, y, m, a, b), b),
];

// Score a set of habits, given how to find each one's target and count.
export function combine(cfg, targetOf, countOf) {
  const habits = {},
    areas = {};
  let sum = 0,
    weights = 0;
  for (const a of cfg.areas) {
    const parts = [];
    for (const h of cfg.habits) {
      if (h.area !== a.id || !h.on) continue;
      const target = targetOf(h);
      if (!target) continue;
      const done = countOf(h);
      const score = Math.min(1, done / target);
      habits[h.id] = { done, target, score };
      parts.push(score);
    }
    areas[a.id] = parts.length ? parts.reduce((x, y) => x + y, 0) / parts.length : null;
    if (parts.length) {
      sum += a.weight * areas[a.id];
      weights += a.weight;
    }
  }
  // Rounding away float dust, so that everything done is exactly 1.
  return { habits, areas, total: weights ? Math.round((sum / weights) * 1e9) / 1e9 : 0 };
}

export function monthScore(cfg, days, y, m) {
  const n = daysIn(y, m);
  return combine(cfg, ...span(days, y, m, 1, n, h => h.target));
}
export function weekScore(cfg, days, y, m, w) {
  const [a, b] = weekRange(y, m, w);
  return combine(cfg, ...span(days, y, m, a, b, h => (w < 4 ? h.target / 4 : 0)));
}
export function yearScore(cfg, days, y) {
  const months = Array.from({ length: 12 }, (_, m) => monthScore(cfg, days, y, m));
  const avg = f => {
    const v = months.map(f).filter(x => x != null);
    return v.length ? v.reduce((p, c) => p + c, 0) / v.length : null;
  };
  const areas = {},
    habits = {};
  for (const a of cfg.areas) areas[a.id] = avg(s => s.areas[a.id]);
  for (const h of cfg.habits)
    if (h.on)
      habits[h.id] = {
        score: avg(s => s.habits[h.id] && s.habits[h.id].score),
        done: months.reduce((p, s) => p + (s.habits[h.id] ? s.habits[h.id].done : 0), 0),
      };
  return { months, areas, habits, total: avg(s => s.total) || 0 };
}

// Money. money: { "2027-01-05": { e: [{ id, k: "out" | "in", a: 250, w: "Food" }], n: "note" } }
export const cents = x => Math.round(x * 100) / 100;
export function moneyDay(d) {
  let spent = 0,
    earned = 0;
  for (const e of (d && d.e) || [])
    if (e.k === 'in') earned += e.a;
    else spent += e.a;
  return { spent: cents(spent), earned: cents(earned) };
}
export function moneyMonth(money, y, m) {
  const perDay = [],
    cats = {};
  let spent = 0,
    earned = 0;
  for (let d = 1; d <= daysIn(y, m); d++) {
    const day = money[key(y, m, d)],
      t = moneyDay(day);
    perDay.push(t);
    spent += t.spent;
    earned += t.earned;
    for (const e of (day && day.e) || []) if (e.k !== 'in') cats[e.w] = cents((cats[e.w] || 0) + e.a);
  }
  return {
    perDay,
    spent: cents(spent),
    earned: cents(earned),
    left: cents(earned - spent),
    cats: Object.entries(cats).sort((a, b) => b[1] - a[1]),
  };
}
// "1,250.50" gives 1250.5; anything that is not a positive amount gives null.
export function amount(text) {
  const t = String(text).replace(/[,\s]/g, '');
  return /^\d{1,9}(\.\d{1,2})?$/.test(t) && +t > 0 ? +t : null;
}

// Share of a run of days that is already over before today: what should be done by now.
export function due(from, to, now) {
  const day = 864e5,
    t = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.min(1, Math.max(0, (t(now) - t(from)) / (t(to) - t(from) + day)));
}
export function grade(score, dueShare) {
  if (score >= 1) return { id: 'done', label: 'Target achieved' };
  if (score >= 0.75) return { id: 'strong', label: 'Strong' };
  if (!score && !dueShare) return { id: 'none', label: 'Not started' };
  if (score >= dueShare / 2) return { id: 'track', label: 'On track' };
  return { id: 'behind', label: 'You need to work hard' };
}
// 100% is only ever shown when it is really reached.
export const pct = x => (x == null ? '–' : x >= 1 ? '100%' : Math.min(99, Math.round(x * 100)) + '%');

export function streak(days, id, now) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const k = () => key(d.getFullYear(), d.getMonth(), d.getDate());
  if (!ticked(days, k(), id)) d.setDate(d.getDate() - 1); // today is still open
  let c = 0;
  while (ticked(days, k(), id)) {
    c++;
    d.setDate(d.getDate() - 1);
  }
  return c;
}
