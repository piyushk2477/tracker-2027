import { useMemo } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, DAYS, YEAR, cls, sameDay, partsOf, shift } from '../lib/util.js';
import Hero from '../components/Hero.jsx';
import Note from '../components/Note.jsx';
import DayMoney from '../components/DayMoney.jsx';
import Arrow from '../components/Arrow.jsx';
import HabitIcon from '../components/HabitIcon.jsx';

function status(h, days, score, sel) {
  const s = score.habits[h.id];
  if (h.per === 'day') {
    return `${s.done} of ${s.target} this month`;
  }
  const w = S.weekOf(sel.d),
    [a, b] = S.weekRange(sel.y, sel.m, w);
  const wk = S.count(days, h.id, sel.y, sel.m, a, b),
    t = Math.round((h.target / 4) * 10) / 10;
  return (w < 4 ? `${wk} of ${t} this week, ` : 'Catch-up days, ') + `${s.done} of ${h.target} this month`;
}

export default function Today({ cfg, stale, days, now, sel, setSel, toggle, saveNote, ready, rewards, purse }) {
  const today = partsOf(now),
    isToday = sameDay(sel, today);
  const score = useMemo(() => S.monthScore(cfg, days, sel.y, sel.m), [cfg, days, sel.y, sel.m]);
  const n = S.daysIn(sel.y, sel.m),
    w = S.weekOf(sel.d),
    [a, b] = S.weekRange(sel.y, sel.m, w);
  const due = S.due(new Date(sel.y, sel.m, 1), new Date(sel.y, sel.m, n), now);
  const week = S.weekScore(cfg, days, sel.y, sel.m, w);
  const k = S.key(sel.y, sel.m, sel.d);
  const open = h => h.on && (!h.from || h.from <= k);
  const daily = cfg.habits.filter(h => open(h) && h.per === 'day');
  const next = rewards.filter(r => r.per !== 'year' && !(r.c || {})[k.slice(0, 7)]).sort((x, y) => x.at - y.at)[0];
  const future = p => new Date(p.y, p.m, p.d) > now;
  const pre = new Date(YEAR, 0, 1) - new Date(today.y, today.m, today.d);
  const group = id => {
    const area = cfg.areas.find(x => x.id === id),
      hs = cfg.habits.filter(h => h.area === id && open(h));
    return (
      hs.length > 0 && (
        <section className="group" key={id}>
          <h2>
            <i className={id} />
            {area.name}
            <span>{S.pct(score.areas[id])}</span>
          </h2>
          {hs.map(h => {
            const on = S.ticked(days, k, h.id),
              st = h.per === 'day' ? S.streak(days, h.id, now) : 0;
            return (
              <button
                key={h.id}
                id={'tick-' + h.id}
                className={cls('row', on && 'on')}
                aria-pressed={on}
                disabled={!ready}
                onClick={() => toggle(k, h.id)}
              >
                <span className={cls('box', id)}>
                  <HabitIcon id={h.id} on={on} />
                </span>
                <span className="what">
                  <b>{h.name}</b>
                  <small>{status(h, days, score, sel)}</small>
                </span>
                {st > 1 && <span className="streak">{st} days in a row</span>}
              </button>
            );
          })}
        </section>
      )
    );
  };
  return (
    <main>
      <Hero
        title={MONTHS[sel.m] + (sel.y === YEAR ? '' : ' ' + sel.y)}
        score={score}
        due={due}
        cfg={cfg}
        practice={sel.y < YEAR}
      >
        <p>
          Week {w + 1} is at <b>{S.pct(week.total)}</b>
        </p>
        {sel.y >= YEAR && next && (
          <p>
            <a href="#rewards">
              {score.total >= next.at / 100 ? 'Reward unlocked: ' : `${next.at}% reward: `}
              {next.name || 'choose yours'}
            </a>
          </p>
        )}
        {today.y < YEAR && (
          <p>
            2027 starts in {Math.round(pre / 864e5)} {Math.round(pre / 864e5) === 1 ? 'day' : 'days'}. Ticks before then
            are practice and stay out of your 2027 score.
          </p>
        )}
      </Hero>
      <div className="band">
        <div className="wrap">
          <div className="daybar">
            <button className="nav" aria-label="Day before" onClick={() => setSel(shift(sel, -1))}>
              <Arrow back={true} />
            </button>
            <h2>
              {isToday ? 'Today, ' : ''}
              {DAYS[new Date(sel.y, sel.m, sel.d).getDay()]} {sel.d} {MONTHS[sel.m]}
            </h2>
            <button
              className="nav"
              aria-label="Day after"
              disabled={future(shift(sel, 1))}
              onClick={() => setSel(shift(sel, 1))}
            >
              <Arrow />
            </button>
            {!isToday && (
              <button className="link" onClick={() => setSel(today)}>
                Back to today
              </button>
            )}
            <p className="tally">
              <b>{daily.filter(h => S.ticked(days, k, h.id)).length}</b> of {daily.length} daily habits done
            </p>
          </div>
          <div className="strip" role="group" aria-label={'Week ' + (w + 1)}>
            {Array.from({ length: b - a + 1 }, (_, i) => {
              const d = a + i,
                p = { y: sel.y, m: sel.m, d },
                dk = S.key(p.y, p.m, d);
              const c = daily.filter(h => S.ticked(days, dk, h.id)).length;
              return (
                <button
                  key={d}
                  className={cls(d === sel.d && 'sel')}
                  aria-pressed={d === sel.d}
                  disabled={future(p)}
                  onClick={() => setSel(p)}
                  aria-label={`${d} ${MONTHS[sel.m]}, ${c} of ${daily.length} daily habits`}
                >
                  <span>{DAYS[new Date(p.y, p.m, d).getDay()]}</span>
                  <b>{d}</b>
                  <em>
                    <i style={{ width: (daily.length ? c / daily.length : 0) * 100 + '%' }} />
                  </em>
                </button>
              );
            })}
          </div>
          <div className="groups">
            <div>
              {group('mind')}
              {group('body')}
            </div>
            <div>
              {group('career')}
              {group('ai')}
            </div>
          </div>
          <div className="two pair">
            <section className="note">
              <h2>
                Note for {sel.d} {MONTHS[sel.m]}
              </h2>
              <Note
                key={k}
                id={'note-' + k}
                label="Daily note"
                hint="What happened today? Writing here ticks Daily note for you."
                text={(days[k] && days[k].n) || ''}
                disabled={!ready}
                onSave={v => saveNote(k, v)}
              />
            </section>
            <DayMoney k={k} {...purse} ready={ready} />
          </div>
          {stale && (
            <p className="stale">
              {stale} <a href="#habits">Download a backup</a>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
