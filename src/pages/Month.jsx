import { useEffect, useMemo, useRef } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, DAYS, YEAR, cls, partsOf } from '../lib/util.js';
import Hero from '../components/Hero.jsx';
import Bar from '../components/Bar.jsx';
import Arrow from '../components/Arrow.jsx';

export default function Month({ cfg, days, now, ym, setYm, toggle, openDay, ready }) {
  const { y, m } = ym,
    n = S.daysIn(y, m),
    today = partsOf(now),
    here = today.y === y && today.m === m;
  const score = useMemo(() => S.monthScore(cfg, days, y, m), [cfg, days, y, m]);
  const due = S.due(new Date(y, m, 1), new Date(y, m, n), now);
  const box = useRef(null);
  useEffect(() => {
    // bring today's column into view on narrow screens
    const el = box.current,
      t = el && el.querySelector('th.now');
    if (el) el.scrollLeft = t ? Math.max(0, t.offsetLeft - el.clientWidth / 2) : 0;
  }, [y, m]);
  const step = by => {
    const d = new Date(y, m + by, 1);
    setYm({ y: d.getFullYear(), m: d.getMonth() });
  };
  const nums = Array.from({ length: n }, (_, i) => i + 1);
  const isFuture = d => new Date(y, m, d) > now;
  const daily = cfg.habits.filter(h => score.habits[h.id] && h.per === 'day');
  const pulse = nums.map(d => daily.filter(h => S.ticked(days, S.key(y, m, d), h.id)).length);
  const good = Math.ceil((daily.length * 5) / 7);
  const notes = nums.filter(d => (days[S.key(y, m, d)] || {}).n).reverse();
  const weeks = Array.from({ length: S.weeksIn(y, m) }, (_, w) => w);
  return (
    <main>
      <Hero title={`${MONTHS[m]} ${y}`} score={score} due={due} cfg={cfg} practice={y < YEAR}>
        <div className="steps">
          <button className="nav" aria-label="Month before" onClick={() => step(-1)}>
            <Arrow back={true} />
          </button>
          <button className="nav" aria-label="Month after" onClick={() => step(1)}>
            <Arrow />
          </button>
          {!here && (
            <button className="link" onClick={() => setYm({ y: today.y, m: today.m })}>
              This month
            </button>
          )}
        </div>
      </Hero>
      <div className="band">
        <div className="wrap">
          <div className="scroll" ref={box}>
            <table className="grid">
              <thead>
                <tr className="pulse">
                  <th className="name">Daily pulse</th>
                  {nums.map(d => (
                    <td key={d} title={`${pulse[d - 1]} of ${daily.length} daily habits`}>
                      <i
                        className={cls(daily.length > 0 && pulse[d - 1] >= good && 'good')}
                        style={{ height: (daily.length ? pulse[d - 1] / daily.length : 0) * 44 + 'px' }}
                      />
                    </td>
                  ))}
                  <td />
                </tr>
                <tr>
                  <th className="name">Habit</th>
                  {nums.map(d => (
                    <th key={d} className={cls(here && d === today.d && 'now', d % 7 === 1 && d > 1 && 'wk')}>
                      <button
                        disabled={isFuture(d)}
                        onClick={() => openDay({ y, m, d })}
                        aria-label={`Open ${d} ${MONTHS[m]}`}
                      >
                        <span>{DAYS[new Date(y, m, d).getDay()][0]}</span>
                        {d}
                      </button>
                    </th>
                  ))}
                  <th className="sum">Done</th>
                </tr>
              </thead>
              {cfg.areas.map(a => {
                const hs = cfg.habits.filter(h => h.area === a.id && score.habits[h.id]);
                return (
                  hs.length > 0 && (
                    <tbody key={a.id}>
                      <tr className={'area ' + a.id}>
                        <th className="name">{a.name}</th>
                        <td colSpan={n} />
                        <td className="sum">{S.pct(score.areas[a.id])}</td>
                      </tr>
                      {hs.map(h => (
                        <tr key={h.id}>
                          <th className="name">{h.name}</th>
                          {nums.map(d => {
                            const k = S.key(y, m, d),
                              on = S.ticked(days, k, h.id);
                            return (
                              <td key={d} className={cls(d % 7 === 1 && d > 1 && 'wk')}>
                                <button
                                  className={cls('cell', a.id, on && 'on')}
                                  aria-pressed={on}
                                  aria-label={`${h.name}, ${d} ${MONTHS[m]}`}
                                  disabled={!ready || isFuture(d) || !!(h.from && h.from > k)}
                                  onClick={() => toggle(k, h.id)}
                                >
                                  <i />
                                </button>
                              </td>
                            );
                          })}
                          <td className="sum">
                            {score.habits[h.id].done}/{score.habits[h.id].target}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  )
                );
              })}
            </table>
          </div>
          <p className="hint">Pulse bars turn green on days with {good} or more daily habits.</p>
          <div className="two">
            <section>
              <h2>Week by week</h2>
              {weeks.map(w => {
                const [a, b] = S.weekRange(y, m, w),
                  s = S.weekScore(cfg, days, y, m, w).total,
                  g = S.grade(s, S.due(new Date(y, m, a), new Date(y, m, b), now));
                return (
                  <div className="line" key={w}>
                    <span>
                      <b>Week {w + 1}</b>
                      <small>
                        {a === b ? a : `${a} to ${b}`} {MONTHS[m].slice(0, 3)}
                      </small>
                    </span>
                    <Bar value={s} area="all" />
                    <strong>{S.pct(s)}</strong>
                    {y >= YEAR && <em className={'grade ' + g.id}>{g.label}</em>}
                  </div>
                );
              })}
            </section>
            <section>
              <h2>Notes</h2>
              {notes.length ? (
                <div className="notes">
                  {notes.map(d => (
                    <button key={d} onClick={() => openDay({ y, m, d })}>
                      <b>
                        {d} {MONTHS[m]}
                      </b>
                      <span>{days[S.key(y, m, d)].n}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="hint">Notes you write on the Today page collect here.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
