import { useMemo, useState } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, DAYS, CURRENCIES, cls, partsOf, cash } from '../lib/util.js';
import Bar from '../components/Bar.jsx';
import DayMoney from '../components/DayMoney.jsx';
import Field from '../components/Field.jsx';
import Arrow from '../components/Arrow.jsx';

export default function Money({ now, money, cur, budget, words, saveMoney, saveSettings, ym, setYm, ready }) {
  const [sel, setSel] = useState(() => partsOf(now)); // its own day, so browsing here never moves Today
  const { y, m } = ym,
    n = S.daysIn(y, m),
    today = partsOf(now),
    here = today.y === y && today.m === m;
  const t = useMemo(() => S.moneyMonth(money, y, m), [money, y, m]);
  const year = useMemo(() => MONTHS.map((_, i) => S.moneyMonth(money, y, i)), [money, y]);
  const step = by => {
    const d = new Date(y, m + by, 1),
      p = partsOf(d);
    setYm({ y: p.y, m: p.m });
    setSel(p.y === today.y && p.m === today.m ? today : p);
  };
  const day = sel.y === y && sel.m === m ? sel.d : here ? today.d : 1;
  const top = Math.max(1, ...t.perDay.map(d => d.spent)),
    left = budget - t.spent;
  const ends = here ? n - today.d + 1 : 0;
  const sum = f => year.reduce((p, x) => Math.round((p + x[f]) * 100) / 100, 0);
  const notes = Array.from({ length: n }, (_, i) => n - i).filter(d => (money[S.key(y, m, d)] || {}).n);
  return (
    <main>
      <section className="hero band">
        <div className="wrap split">
          <div className="lead wideish">
            <h1>
              {MONTHS[m]} {y}
            </h1>
            <p className="big cash">{cash(t.spent, cur)}</p>
            <p className="grade none">Spent this month</p>
            <div className="extra">
              <p>
                Earned <b>{cash(t.earned, cur)}</b>, {t.left < 0 ? 'short by' : 'left over'}{' '}
                <b>{cash(Math.abs(t.left), cur)}</b>
              </p>
              <div className="steps">
                <button className="nav" aria-label="Month before" onClick={() => step(-1)}>
                  <Arrow back={true} />
                </button>
                <button className="nav" aria-label="Month after" onClick={() => step(1)}>
                  <Arrow />
                </button>
              </div>
            </div>
          </div>
          <figure className="cols">
            <div className="spend">
              {t.perDay.map((d, i) => {
                const p = { y, m, d: i + 1 },
                  late = new Date(y, m, i + 1) > now;
                return (
                  <button
                    key={i}
                    className={cls(i + 1 === day && 'sel')}
                    disabled={late}
                    aria-pressed={i + 1 === day}
                    onClick={() => setSel(p)}
                    title={`${i + 1} ${MONTHS[m]}: ${cash(d.spent, cur)} spent`}
                    aria-label={`${i + 1} ${MONTHS[m]}, ${cash(d.spent, cur)} spent`}
                  >
                    <i style={{ height: (d.spent / top) * 100 + '%' }} />
                  </button>
                );
              })}
            </div>
            <div className="axis" aria-hidden="true">
              <span>1</span>
              <span>{t.spent > 0 ? `Highest day ${cash(top, cur)}` : 'Spending by day'}</span>
              <span>{n}</span>
            </div>
          </figure>
        </div>
      </section>
      <div className="band">
        <div className="wrap two wide flush">
          <div>
            <div className="daybar">
              <button
                className="nav"
                aria-label="Day before"
                disabled={day === 1}
                onClick={() => setSel({ y, m, d: day - 1 })}
              >
                <Arrow back={true} />
              </button>
              <h2>
                {here && day === today.d ? 'Today, ' : ''}
                {DAYS[new Date(y, m, day).getDay()]} {day} {MONTHS[m]}
              </h2>
              <button
                className="nav"
                aria-label="Day after"
                disabled={day === n || new Date(y, m, day + 1) > now}
                onClick={() => setSel({ y, m, d: day + 1 })}
              >
                <Arrow />
              </button>
            </div>
            <DayMoney
              k={S.key(y, m, day)}
              heading="Money this day"
              {...{ money, cur, words, saveMoney }}
              ready={ready && new Date(y, m, day) <= now}
            />
          </div>
          <div>
            <section className="set">
              <h2 className="plain">Monthly limit</h2>
              <div className="limit">
                <select
                  id="cur"
                  aria-label="Currency"
                  value={cur}
                  disabled={!ready}
                  onChange={e => saveSettings({ cur: e.target.value })}
                >
                  {CURRENCIES.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <Field
                  id="budget"
                  type="number"
                  min={0}
                  max={999999999}
                  value={budget || ''}
                  label="Monthly spending limit"
                  hint="No limit set"
                  disabled={!ready}
                  onSave={v => saveSettings({ budget: v })}
                />
              </div>
              {budget > 0 && (
                <>
                  <Bar value={Math.min(1, t.spent / budget)} area={left < 0 ? 'over' : 'all'} />
                  <p className="hint">
                    {left < 0
                      ? `${cash(-left, cur)} over the limit.`
                      : `${cash(left, cur)} still to spend${ends ? `, about ${cash(Math.floor(left / ends), cur)} a day until month end` : ''}.`}
                  </p>
                </>
              )}
            </section>
            <section className="gap">
              <h2>Where it went</h2>
              {t.cats.length ? (
                t.cats.slice(0, 8).map(([w, a]) => (
                  <div className="line cat" key={w}>
                    <b>{w}</b>
                    <Bar value={a / t.cats[0][1]} area="all" />
                    <strong>{cash(a, cur)}</strong>
                  </div>
                ))
              ) : (
                <p className="hint">Spending you add is grouped here by what it was for.</p>
              )}
            </section>
          </div>
        </div>
        <div className="wrap two wide">
          <section>
            <h2>{y}, month by month</h2>
            <table className="months sums">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Spent</th>
                  <th>Earned</th>
                  <th>Left</th>
                </tr>
              </thead>
              <tbody>
                {year.map((x, i) => (
                  <tr key={i} className={cls(i === m && 'now')}>
                    <th>
                      <button
                        className="link"
                        onClick={() => {
                          setYm({ y, m: i });
                        }}
                      >
                        <span className="long">{MONTHS[i]}</span>
                        <span className="short">{MONTHS[i].slice(0, 3)}</span>
                      </button>
                    </th>
                    <td>{cash(x.spent, cur)}</td>
                    <td>{cash(x.earned, cur)}</td>
                    <td>{cash(x.left, cur)}</td>
                  </tr>
                ))}
                <tr className="all-year">
                  <th>Year</th>
                  <td>{cash(sum('spent'), cur)}</td>
                  <td>{cash(sum('earned'), cur)}</td>
                  <td>{cash(sum('left'), cur)}</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section>
            <h2>Money notes</h2>
            {notes.length ? (
              <div className="notes">
                {notes.map(d => (
                  <button key={d} onClick={() => setSel({ y, m, d })}>
                    <b>
                      {d} {MONTHS[m]}
                    </b>
                    <span>{money[S.key(y, m, d)].n}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="hint">Notes you write beside a day's money collect here.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
