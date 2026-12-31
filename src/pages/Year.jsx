import { useMemo } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, YEAR, cls } from '../lib/util.js';
import Hero from '../components/Hero.jsx';
import Bar from '../components/Bar.jsx';
import Arrow from '../components/Arrow.jsx';
import Heatmap from '../components/Heatmap.jsx';

export default function Year({ cfg, days, now, year, setYear, openMonth, openDay }) {
  const score = useMemo(() => S.yearScore(cfg, days, year), [cfg, days, year]);
  const due = S.due(new Date(year, 0, 1), new Date(year, 11, 31), now);
  const areas = cfg.areas.filter(a => score.areas[a.id] != null);
  return (
    <main>
      <Hero title={'Year ' + year} score={score} due={due} cfg={cfg} practice={year < YEAR}>
        <p>The average of all 12 months.</p>
        <div className="steps">
          <button className="nav" aria-label="Year before" onClick={() => setYear(year - 1)}>
            <Arrow back={true} />
          </button>
          <button className="nav" aria-label="Year after" onClick={() => setYear(year + 1)}>
            <Arrow />
          </button>
        </div>
      </Hero>
      <div className="band">
        <div className="wrap">
          <Heatmap cfg={cfg} days={days} now={now} year={year} openDay={openDay} />
        </div>
        <div className="wrap two wide">
          <section>
            <h2>Month by month</h2>
            <table className="months">
              <thead>
                <tr>
                  <th>Month</th>
                  {areas.map(a => (
                    <th key={a.id}>{a.name}</th>
                  ))}
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {score.months.map((s, m) => (
                  <tr key={m} className={cls(now.getFullYear() === year && now.getMonth() === m && 'now')}>
                    <th>
                      <button className="link" onClick={() => openMonth(m)}>
                        <span className="long">{MONTHS[m]}</span>
                        <span className="short">{MONTHS[m].slice(0, 3)}</span>
                      </button>
                    </th>
                    {areas.map(a => (
                      <td key={a.id}>
                        {S.pct(s.areas[a.id])}
                        <Bar value={s.areas[a.id]} area={a.id} />
                      </td>
                    ))}
                    <td className="tot">
                      {S.pct(s.total)}
                      <Bar value={s.total} area="all" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section>
            <h2>Habit by habit</h2>
            {cfg.habits
              .filter(h => h.on && score.habits[h.id].score != null)
              .map(h => (
                <div className="line slim" key={h.id}>
                  <span>
                    <b>{h.name}</b>
                    <small>
                      {score.habits[h.id].done} {score.habits[h.id].done === 1 ? 'day' : 'days'}
                    </small>
                  </span>
                  <Bar value={score.habits[h.id].score} area={h.area} />
                  <strong>{S.pct(score.habits[h.id].score)}</strong>
                </div>
              ))}
          </section>
        </div>
      </div>
    </main>
  );
}
