import { useEffect, useMemo, useRef, useState } from 'react';
import * as S from './lib/score.js';
import { VIEWS, YEAR, CURRENCIES, cls, sameDay, partsOf, viewFromHash } from './lib/util.js';
import TabBar from './components/TabBar.jsx';
import ThemeButton from './components/ThemeButton.jsx';
import Celebrate from './components/Celebrate.jsx';
import Today from './pages/Today.jsx';
import Month from './pages/Month.jsx';
import Year from './pages/Year.jsx';
import Money from './pages/Money.jsx';
import Rewards from './pages/Rewards.jsx';
import Goals from './pages/Goals.jsx';
import { createStore, lastBackup, rememberBackup } from './lib/store.js';
import { useTheme } from './lib/useTheme.js';

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [data, setData] = useState({ docs: {}, mode: 'loading', problem: '', saving: false });
  const [view, setView] = useState(viewFromHash);
  const [sel, setSel] = useState(() => partsOf(now));
  const [ym, setYm] = useState(() => ({ y: now.getFullYear(), m: now.getMonth() }));
  const [year, setYear] = useState(() => Math.max(YEAR, now.getFullYear()));
  const store = useRef(null),
    docs = useRef({});
  const [theme, setTheme] = useTheme();
  const [backedUp, setBackedUp] = useState(lastBackup);

  useEffect(() => {
    store.current = createStore(d => {
      docs.current = d.docs;
      setData(d);
    });
    return () => store.current.close();
  }, []);
  useEffect(() => {
    const go = () => {
      setView(viewFromHash());
      scrollTo(0, 0);
    };
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  useEffect(() => {
    // roll over at midnight, and when the page is opened again next morning
    let was = partsOf(new Date());
    const tick = () => {
      const d = new Date(),
        t = partsOf(d);
      if (sameDay(t, was)) return;
      const old = was;
      was = t;
      setNow(d);
      setSel(s => (sameDay(s, old) ? t : s));
    };
    const id = setInterval(tick, 20000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  const days = useMemo(() => {
    const o = {};
    for (const id in data.docs) if (id.startsWith('d-') && data.docs[id]) o[id.slice(2)] = data.docs[id];
    return o;
  }, [data.docs]);
  const money = useMemo(() => {
    const o = {};
    for (const id in data.docs) if (id.startsWith('m-') && data.docs[id]) o[id.slice(2)] = data.docs[id];
    return o;
  }, [data.docs]);
  // The 95% and 98% rewards are there from the start; the rest are the person's own.
  const rewards = useMemo(() => {
    const o = { 'r-95': { at: 95, per: 'month', made: 0 }, 'r-98': { at: 98, per: 'month', made: 0 } };
    for (const id in data.docs) if (id.startsWith('r-') && data.docs[id]) o[id] = { ...o[id], ...data.docs[id] };
    return Object.keys(o)
      .filter(id => !o[id].off && o[id].at > 0)
      .map(id => ({ ...o[id], id }))
      .sort((a, b) => a.at - b.at || a.made - b.made);
  }, [data.docs]);
  const words = useMemo(
    () => [
      ...new Set(
        Object.values(money)
          .flatMap(d => (d.e || []).map(e => e.w))
          .concat(
            'Food',
            'Travel',
            'Groceries',
            'Bills',
            'Rent',
            'Gym',
            'Shopping',
            'Fun',
            'Health',
            'Learning',
            'Salary',
          ),
      ),
    ],
    [money],
  );
  const set = data.docs.settings || {},
    cur = CURRENCIES.includes(set.cur) ? set.cur : '₹',
    budget = set.budget > 0 ? set.budget : 0;
  const cfg = useMemo(() => S.configure(data.docs.settings), [data.docs.settings]);
  const ready = data.mode === 'ready';
  const dayDoc = k => docs.current['d-' + k] || {};
  const write = (id, body) => {
    docs.current = { ...docs.current, [id]: body };
    store.current.save(id, body);
  };
  const toggle = (k, id) => {
    const d = dayDoc(k),
      t = { ...d.t };
    if (t[id]) delete t[id];
    else t[id] = 1;
    write('d-' + k, { t, n: d.n || '' });
  };
  const saveNote = (k, n) => {
    const d = dayDoc(k),
      t = { ...d.t },
      had = !!(d.n || '').trim(),
      has = !!n.trim();
    if (n === (d.n || '')) return;
    if (has && !had) t.note = 1;
    if (!has && had) delete t.note;
    write('d-' + k, { t, n: has ? n : '' });
  };
  const saveSettings = p => {
    const s = docs.current.settings || {},
      habits = { ...s.habits };
    for (const id in p.habits || {}) habits[id] = { ...habits[id], ...p.habits[id] };
    const custom = { ...s.custom, ...p.custom };
    for (const id in custom) if (!custom[id]) delete custom[id];
    write('settings', { ...s, ...p, weights: { ...s.weights, ...p.weights }, habits, custom });
  };
  const saveMoney = (k, p) => {
    const d = docs.current['m-' + k] || {};
    write('m-' + k, { e: d.e || [], n: d.n || '', ...p });
  };
  const saveReward = (id, p) => {
    const r = rewards.find(x => x.id === id) || {},
      { id: _, ...old } = r;
    write(id, { ...old, ...docs.current[id], ...p });
  };
  const backup = () => ({ tracker: 1, docs: docs.current });
  const restore = async b => {
    if (!b || b.tracker !== 1 || !b.docs || typeof b.docs !== 'object') throw new Error('not a backup');
    const good = Object.entries(b.docs).filter(
      ([id, v]) =>
        /^(settings|[dm]-\d{4}-\d\d-\d\d|r-[a-z0-9]+)$/.test(id) &&
        v &&
        typeof v === 'object' &&
        !Array.isArray(v) &&
        (id[0] !== 'm' ||
          v.e == null ||
          (Array.isArray(v.e) && v.e.every(e => e && typeof e.a === 'number' && typeof e.w === 'string'))),
    );
    if (!(await store.current.restore(Object.fromEntries(good)))) throw { stopped: true };
    return good.length;
  };
  const purse = { money, cur, words, saveMoney };
  const go = v => {
    location.hash = v;
    setView(v);
  };
  const openDay = p => {
    setSel(p);
    go('today');
  };
  const note = data.problem || (ready ? 'Saved on this device' : 'Loading');
  const age = backedUp ? Math.floor((now - backedUp) / 864e5) : null;
  const stale =
    Object.keys(days).length >= 14 && (age == null || age >= 14)
      ? age == null
        ? 'Your data lives only on this device and has no backup yet.'
        : `Your last backup was ${age} days ago.`
      : '';
  const markBackup = () => {
    const t = Date.now();
    rememberBackup(t);
    setBackedUp(t);
  };
  const shared = { cfg, days, now, ready, toggle, rewards };
  return (
    <div>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="#today">
            2027 tracker
          </a>
          <nav aria-label="Pages">
            {VIEWS.map(([id, name]) => (
              <a key={id} href={'#' + id} aria-current={view === id ? 'page' : undefined}>
                {name}
              </a>
            ))}
          </nav>
          <p className={cls('state', data.problem && 'bad')} role="status">
            {note}
          </p>
          <ThemeButton theme={theme} setTheme={setTheme} />
        </div>
      </header>
      {view === 'today' && (
        <Today {...shared} sel={sel} setSel={setSel} saveNote={saveNote} purse={purse} stale={stale} />
      )}
      {view === 'month' && <Month {...shared} ym={ym} setYm={setYm} openDay={openDay} />}
      {view === 'year' && (
        <Year
          {...shared}
          year={year}
          setYear={setYear}
          openDay={openDay}
          openMonth={m => {
            setYm({ y: year, m });
            go('month');
          }}
        />
      )}
      {view === 'money' && (
        <Money now={now} ready={ready} {...purse} budget={budget} saveSettings={saveSettings} ym={ym} setYm={setYm} />
      )}
      {view === 'rewards' && <Rewards {...shared} saveReward={saveReward} />}
      {view === 'habits' && (
        <Goals
          {...shared}
          money={money}
          backup={backup}
          markBackup={markBackup}
          restore={restore}
          saveSettings={saveSettings}
          resetSettings={() => write('settings', { ...docs.current.settings, weights: {}, habits: {} })}
        />
      )}
      <TabBar view={view} />
      <Celebrate ready={ready} cfg={cfg} days={days} rewards={rewards} now={now} />
    </div>
  );
}
