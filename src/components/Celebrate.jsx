import { useEffect, useMemo, useRef, useState } from 'react';
import * as S from '../lib/score.js';
import { partsOf, YEAR } from '../lib/util.js';

const COLOURS = ['var(--mind)', 'var(--body)', 'var(--career)', 'var(--ai)'];

// A short burst when today's daily habits are all done, or when a monthly reward unlocks.
export default function Celebrate({ ready, cfg, days, rewards, now }) {
  const { y, m, d } = partsOf(now);
  const state = useMemo(() => {
    const k = S.key(y, m, d),
      open = cfg.habits.filter(h => h.on && h.per === 'day' && (!h.from || h.from <= k));
    const total = S.monthScore(cfg, days, y, m).total;
    return {
      all: open.length > 0 && open.every(h => S.ticked(days, k, h.id)),
      won: y < YEAR ? [] : rewards.filter(r => r.per !== 'year' && total >= r.at / 100),
    };
  }, [cfg, days, rewards, y, m, d]);
  const before = useRef(null);
  const [show, setShow] = useState(null);
  useEffect(() => {
    if (!ready) return;
    const was = before.current;
    before.current = state;
    if (!was) return; // the first look after opening is not news
    const fresh = state.won.find(r => !was.won.some(w => w.id === r.id));
    if (fresh)
      setShow({ n: Date.now(), text: `${fresh.at}% reached. Reward unlocked${fresh.name ? ': ' + fresh.name : ''}.` });
    else if (state.all && !was.all) setShow({ n: Date.now(), text: 'All daily habits done today.' });
  }, [ready, state]);
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setShow(null), 4200);
    return () => clearTimeout(t);
  }, [show]);
  return (
    <div className="party" role="status">
      {show && (
        <div key={show.n}>
          <p>{show.text}</p>
          <div aria-hidden="true">
            {Array.from({ length: 36 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 37) % 100}%`,
                  background: COLOURS[i % 4],
                  animationDelay: `${(i % 9) * 0.07}s`,
                  '--turn': `${(i % 2 ? 1 : -1) * (240 + i * 13)}deg`,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
