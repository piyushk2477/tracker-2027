import { useEffect, useMemo, useRef } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, partsOf, sameDay } from '../lib/util.js';

// One square a day, one column a week. Darker means more of that day's daily habits were done.
export default function Heatmap({ cfg, days, now, year, openDay }) {
  const box = useRef(null);
  const { weeks, best, active } = useMemo(() => {
    const weeks = [],
      start = new Date(year, 0, 1);
    let col = Array(start.getDay()).fill(null),
      best = 0,
      active = 0;
    for (const d = start; d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
      const p = partsOf(d),
        k = S.key(p.y, p.m, p.d);
      const open = cfg.habits.filter(h => h.on && h.per === 'day' && (!h.from || h.from <= k));
      const done = open.filter(h => S.ticked(days, k, h.id)).length;
      if (done) active++;
      if (open.length && done === open.length) best++;
      col.push({ ...p, done, of: open.length, future: d > now });
      if (col.length === 7) {
        weeks.push(col);
        col = [];
      }
    }
    if (col.length) weeks.push(col);
    return { weeks, best, active };
  }, [cfg, days, now, year]);
  const today = partsOf(now);
  useEffect(() => {
    const el = box.current,
      t = el.querySelector('.now');
    if (t) el.scrollLeft = t.offsetLeft - el.clientWidth / 2;
  }, [year]);
  const level = c => (!c.done || !c.of ? 0 : c.done === c.of ? 4 : Math.min(3, Math.ceil((c.done / c.of) * 3)));
  return (
    <section className="heat">
      <h2>
        Every day of {year}
        <span>
          <b>{best}</b> perfect {best === 1 ? 'day' : 'days'}, <b>{active}</b> active
        </span>
      </h2>
      <div className="scroll" ref={box}>
        <div className="heatgrid">
          {weeks.map((col, i) => {
            const first = col.find(c => c && c.d === 1);
            return (
              <div key={i}>
                <em>{first ? MONTHS[first.m].slice(0, 3) : ''}</em>
                {col.map((c, j) =>
                  c ? (
                    <button
                      key={j}
                      tabIndex={-1}
                      disabled={c.future}
                      className={`l${level(c)}${sameDay(c, today) ? ' now' : ''}`}
                      title={`${c.d} ${MONTHS[c.m]}: ${c.done} of ${c.of} daily habits`}
                      aria-label={`${c.d} ${MONTHS[c.m]}, ${c.done} of ${c.of} daily habits`}
                      onClick={() => openDay({ y: c.y, m: c.m, d: c.d })}
                    />
                  ) : (
                    <i key={j} />
                  ),
                )}
              </div>
            );
          })}
        </div>
      </div>
      <p className="hint key">
        None done <i className="l0" />
        <i className="l1" />
        <i className="l2" />
        <i className="l3" />
        <i className="l4" /> All done
      </p>
    </section>
  );
}
