import { useMemo, useState } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, YEAR, cls, newId } from '../lib/util.js';
import Hero from '../components/Hero.jsx';
import Bar from '../components/Bar.jsx';
import Pick from '../components/Pick.jsx';
import Field from '../components/Field.jsx';
import { useDraft } from '../lib/useDraft.js';

export default function Rewards({ cfg, days, now, rewards, saveReward, ready }) {
  const year = Math.max(YEAR, now.getFullYear());
  const [m, setM] = useState(now.getFullYear() === year ? now.getMonth() : 0);
  const [f, put] = useDraft('reward', { name: '', at: '95', per: 'month' });
  const [err, setErr] = useState('');
  const [sure, setSure] = useState('');
  const score = useMemo(() => S.yearScore(cfg, days, year), [cfg, days, year]);
  const s = score.months[m],
    due = S.due(new Date(year, m, 1), new Date(year, m + 1, 0), now);
  const add = e => {
    e.preventDefault();
    const at = Math.round(+f.at);
    if (!f.name.trim()) return setErr('Write what the reward is.');
    if (!(at >= 1 && at <= 100)) return setErr('The score must be from 1 to 100.');
    setErr('');
    saveReward(newId('r-'), { name: f.name.trim(), at, per: f.per, made: Date.now(), c: {} });
    put(null);
  };
  const ticket = r => {
    const total = r.per === 'year' ? score.total : s.total,
      k = r.per === 'year' ? String(year) : S.key(year, m, 1).slice(0, 7);
    const open = total >= r.at / 100,
      got = !!(r.c || {})[k];
    return (
      <article key={r.id} className={cls('ticket', open && 'open', got && 'got')}>
        <div className="stub">
          <b>{r.at}%</b>
          <span>{r.per === 'year' ? 'year' : 'month'}</span>
        </div>
        <div className="face">
          <Field
            id={'name-' + r.id}
            value={r.name || ''}
            hint="Write your reward"
            label={`Reward for ${r.at}%`}
            max={60}
            disabled={!ready}
            onSave={v => saveReward(r.id, { name: v })}
          />
          <Bar value={Math.min(1, total / (r.at / 100))} area="all" />
          <p>
            {got
              ? 'Claimed. You earned it.'
              : open
                ? 'Unlocked. Go and enjoy it.'
                : `${Math.max(1, Math.ceil(r.at - total * 100 - 1e-9))}% to go, now at ${S.pct(total)}`}
          </p>
          <div className="acts">
            {(open || got) && (
              <button
                className="btn go"
                disabled={!ready}
                onClick={() => {
                  const c = { ...r.c };
                  if (got) delete c[k];
                  else c[k] = 1;
                  saveReward(r.id, { c });
                }}
              >
                {got ? 'Undo claim' : 'Claim'}
              </button>
            )}
            {sure === r.id ? (
              <>
                <button
                  className="link"
                  disabled={!ready}
                  onClick={() => {
                    saveReward(r.id, { off: true });
                    setSure('');
                  }}
                >
                  Yes, remove
                </button>
                <button className="link" onClick={() => setSure('')}>
                  Keep
                </button>
              </>
            ) : (
              <button className="link" onClick={() => setSure(r.id)}>
                Remove
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };
  const monthly = rewards.filter(r => r.per !== 'year'),
    yearly = rewards.filter(r => r.per === 'year');
  return (
    <main>
      <Hero title={`Rewards, ${MONTHS[m]}`} score={s} due={due} cfg={cfg}>
        <p>
          {monthly.length
            ? `${monthly.filter(r => s.total >= r.at / 100).length} of ${monthly.length} monthly rewards unlocked`
            : 'No monthly rewards yet'}
        </p>
      </Hero>
      <div className="band">
        <div className="wrap">
          <div className="pips" role="group" aria-label="Month">
            {score.months.map((x, i) => {
              const won = monthly.filter(r => x.total >= r.at / 100).length;
              return (
                <button
                  key={i}
                  aria-pressed={i === m}
                  className={cls(won && 'won')}
                  onClick={() => setM(i)}
                  aria-label={`${MONTHS[i]}, ${S.pct(x.total)}, ${won} unlocked`}
                >
                  <b>{MONTHS[i].slice(0, 3)}</b>
                  <span>{S.pct(x.total)}</span>
                </button>
              );
            })}
          </div>
          <div className="tickets">
            {monthly.map(ticket)}
            {yearly.map(ticket)}
          </div>
          <section className="adder">
            <h2>Add a reward</h2>
            <form onSubmit={add}>
              <input
                id="r-name"
                maxLength="60"
                aria-label="Reward"
                placeholder="New shoes, a day off"
                value={f.name}
                disabled={!ready}
                onChange={e => put({ name: e.target.value })}
              />
              <label className="tgt">
                at{' '}
                <input
                  id="r-at"
                  type="number"
                  min="1"
                  max="100"
                  aria-label="Score needed"
                  value={f.at}
                  disabled={!ready}
                  onChange={e => put({ at: e.target.value })}
                />
                %
              </label>
              <Pick
                label="Period"
                value={f.per}
                options={[
                  ['month', 'Every month'],
                  ['year', 'Year'],
                ]}
                onPick={v => put({ per: v })}
              />
              <button className="btn go" disabled={!ready}>
                Add reward
              </button>
            </form>
            {err && (
              <p className="warn" role="alert">
                {err}
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
