import { useState } from 'react';
import * as S from '../lib/score.js';
import { MONTHS, newId, cash } from '../lib/util.js';
import Note from '../components/Note.jsx';
import Pick from '../components/Pick.jsx';
import { useDraft } from '../lib/useDraft.js';

// One day's spending and income, with its own note.
export default function DayMoney({ k, money, cur, words, saveMoney, ready, heading }) {
  const [f, put] = useDraft('money', { k: 'out', a: '', w: '' });
  const [err, setErr] = useState(''),
    [gone, setGone] = useState(null);
  const day = money[k] || {},
    list = day.e || [],
    t = S.moneyDay(day);
  const add = e => {
    e.preventDefault();
    const a = S.amount(f.a);
    if (a == null) return setErr('Type an amount above zero, such as 250 or 99.50.');
    setErr('');
    setGone(null);
    saveMoney(k, { e: [...list, { id: newId('e'), k: f.k, a, w: f.w.trim() || (f.k === 'in' ? 'Income' : 'Other') }] });
    put({ a: '', w: '' });
    document.getElementById('m-amount').focus();
  };
  const [y, m, d] = k.split('-');
  return (
    <section className="money">
      <h2>
        {heading || `Money on ${+d} ${MONTHS[m - 1]}`}
        <span>
          {cash(t.spent, cur)} spent{t.earned > 0 && `, ${cash(t.earned, cur)} in`}
        </span>
      </h2>
      <form onSubmit={add}>
        <Pick
          label="Kind"
          value={f.k}
          options={[
            ['out', 'Spent'],
            ['in', 'Earned'],
          ]}
          onPick={v => put({ k: v })}
        />
        <label className="amt">
          <span>{cur.trim()}</span>
          <input
            id="m-amount"
            inputMode="decimal"
            autoComplete="off"
            aria-label="Amount"
            placeholder="0"
            value={f.a}
            disabled={!ready}
            onChange={e => put({ a: e.target.value })}
          />
        </label>
        <input
          id="m-what"
          list="m-words"
          maxLength="40"
          aria-label="What for"
          placeholder={f.k === 'in' ? 'Salary' : 'Food, travel'}
          value={f.w}
          disabled={!ready}
          onChange={e => put({ w: e.target.value })}
        />
        <datalist id="m-words">
          {words.map(w => (
            <option key={w} value={w} />
          ))}
        </datalist>
        <button className="btn go" disabled={!ready}>
          Add
        </button>
      </form>
      {err && (
        <p className="warn" role="alert">
          {err}
        </p>
      )}
      <ul>
        {list.map(e => (
          <li key={e.id}>
            <span>{e.w}</span>
            <b className={e.k}>
              {e.k === 'in' ? '+' : ''}
              {cash(e.a, cur)}
            </b>
            <button
              className="x"
              aria-label={`Remove ${e.w} ${cash(e.a, cur)}`}
              disabled={!ready}
              onClick={() => {
                saveMoney(k, { e: list.filter(x => x.id !== e.id) });
                setGone({ k, e });
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      {gone && gone.k === k && (
        <p className="hint" role="status">
          Removed {gone.e.w}.{' '}
          <button
            className="link"
            onClick={() => {
              saveMoney(k, { e: [...list, gone.e] });
              setGone(null);
            }}
          >
            Undo
          </button>
        </p>
      )}
      <Note
        key={k}
        id={'mnote-' + k}
        label="Money note"
        hint="Money note for this day"
        text={day.n || ''}
        disabled={!ready}
        onSave={n => saveMoney(k, { n: n.trim() ? n : '' })}
      />
    </section>
  );
}
