import { useState } from 'react';
import * as S from '../lib/score.js';
import { cls, newId } from '../lib/util.js';
import Pick from '../components/Pick.jsx';
import Field from '../components/Field.jsx';
import { useDraft } from '../lib/useDraft.js';

export default function Goals({
  cfg,
  days,
  now,
  money,
  saveSettings,
  resetSettings,
  backup,
  markBackup,
  restore,
  ready,
}) {
  const today = S.key(now.getFullYear(), now.getMonth(), now.getDate());
  const [f, put] = useDraft('goal', { name: '', area: 'mind', per: 'day', target: '8', from: '' });
  const [err, setErr] = useState(''),
    [drop, setDrop] = useState('');
  const add = e => {
    e.preventDefault();
    const t = Math.round(+f.target);
    if (!f.name.trim()) return setErr('Write a name for the goal.');
    if (f.per === 'month' && !(t >= 1 && t <= 28)) return setErr('The monthly target must be from 1 to 28 days.');
    setErr('');
    saveSettings({
      custom: {
        [newId('g')]: {
          name: f.name.trim(),
          area: f.area,
          per: f.per,
          target: f.per === 'month' ? t : null,
          from: f.from || today,
          at: Date.now(),
        },
      },
    });
    put(null);
  };
  const total = cfg.areas.reduce((s, a) => s + a.weight, 0);
  const [msg, setMsg] = useState('');
  const [sure, setSure] = useState(false);
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  const habitCsv = () =>
    save(
      'habits.csv',
      [['Date', ...cfg.habits.map(h => h.name), 'Note'].map(q).join(',')]
        .concat(
          Object.keys(days)
            .sort()
            .map(k => [k, ...cfg.habits.map(h => (S.ticked(days, k, h.id) ? 1 : 0)), q(days[k].n || '')].join(',')),
        )
        .join('\n'),
    );
  const moneyCsv = () =>
    save(
      'money.csv',
      ['Date,Kind,Amount,For']
        .concat(
          Object.keys(money)
            .sort()
            .flatMap(k => (money[k].e || []).map(e => [k, e.k === 'in' ? 'Earned' : 'Spent', e.a, q(e.w)].join(','))),
        )
        .join('\n'),
    );
  const load = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      setMsg('Restoring…');
      const n = await restore(JSON.parse(await file.text()));
      setMsg(`Restored ${n} saved days and settings.`);
    } catch (x) {
      setMsg(
        x && x.stopped ? 'Stopped part way. Choose the file again to finish.' : 'That file is not a tracker backup.',
      );
    }
  };
  const save = async (filename, data) => {
    try {
      const url = URL.createObjectURL(new Blob([data], { type: 'text/plain' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: filename });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setMsg(filename + ' is ready.');
    } catch (e) {
      setMsg('The file was not saved.');
    }
  };
  return (
    <main>
      <div className="band">
        <div className="wrap">
          <h1>Goals and targets</h1>
          <section className="adder">
            <h2>Add a goal</h2>
            <form onSubmit={add}>
              <input
                id="g-name"
                maxLength="40"
                aria-label="Goal"
                placeholder="Read 10 pages, no sugar"
                value={f.name}
                disabled={!ready}
                onChange={e => put({ name: e.target.value })}
              />
              <select
                id="g-area"
                aria-label="Area"
                value={f.area}
                disabled={!ready}
                onChange={e => put({ area: e.target.value })}
              >
                {cfg.areas.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <Pick
                label="How often"
                value={f.per}
                options={[
                  ['day', 'Every day'],
                  ['month', 'Monthly target'],
                ]}
                onPick={v => put({ per: v })}
              />
              {f.per === 'month' && (
                <label className="tgt">
                  <input
                    id="g-target"
                    type="number"
                    min="1"
                    max="28"
                    aria-label="Days a month"
                    value={f.target}
                    disabled={!ready}
                    onChange={e => put({ target: e.target.value })}
                  />
                  days
                </label>
              )}
              <label className="tgt">
                from{' '}
                <input
                  id="g-from"
                  type="date"
                  aria-label="Start date"
                  value={f.from || today}
                  disabled={!ready}
                  onChange={e => put({ from: e.target.value })}
                />
              </label>
              <button className="btn go" disabled={!ready}>
                Add goal
              </button>
            </form>
            {err && (
              <p className="warn" role="alert">
                {err}
              </p>
            )}
            <p className="hint">
              A new goal shares its area's score equally with the others there, from its start date on.
            </p>
          </section>
          <p className="intro">
            Every score recalculates from what you set here, including past months. Switching a habit off keeps its
            ticks. A number of days is how many a month give 100%.
          </p>
          <div className="sets">
            {cfg.areas.map(a => (
              <section key={a.id} className="set">
                <h2 className={a.id}>
                  {a.name}
                  <label>
                    <Field
                      id={'w-' + a.id}
                      type="number"
                      min={0}
                      max={100}
                      value={a.weight}
                      label={a.name + ' share of the total score'}
                      disabled={!ready}
                      onSave={v => saveSettings({ weights: { [a.id]: v } })}
                    />
                    % of score
                  </label>
                </h2>
                {cfg.habits
                  .filter(h => h.area === a.id)
                  .map(h => (
                    <div className={cls('hset', !h.on && 'off')} key={h.id}>
                      <button
                        id={'on-' + h.id}
                        role="switch"
                        aria-checked={h.on}
                        aria-label={'Track ' + h.name}
                        className="switch"
                        disabled={!ready}
                        onClick={() => saveSettings({ habits: { [h.id]: { on: !h.on } } })}
                      >
                        <i />
                      </button>
                      <Field
                        id={'n-' + h.id}
                        value={h.name}
                        label="Habit name"
                        disabled={!ready}
                        onSave={v => saveSettings({ habits: { [h.id]: { name: v } } })}
                      />
                      {h.per === 'day' ? (
                        <span className="tgt">Daily</span>
                      ) : (
                        <label className="tgt">
                          <Field
                            id={'t-' + h.id}
                            type="number"
                            min={1}
                            max={28}
                            value={h.target}
                            label={h.name + ' days a month'}
                            disabled={!ready}
                            onSave={v => saveSettings({ habits: { [h.id]: { target: v } } })}
                          />
                          days
                        </label>
                      )}
                      {h.custom && (
                        <div className="drop">
                          {drop === h.id ? (
                            <>
                              <button
                                className="link"
                                disabled={!ready}
                                onClick={() => {
                                  saveSettings({ custom: { [h.id]: null } });
                                  setDrop('');
                                }}
                              >
                                Yes, delete this goal
                              </button>
                              <button className="link" onClick={() => setDrop('')}>
                                Keep it
                              </button>
                            </>
                          ) : (
                            <>
                              <span>Your goal, from {h.from}</span>
                              <button className="link" onClick={() => setDrop(h.id)}>
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </section>
            ))}
          </div>
          {total !== 100 && (
            <p className="warn">
              The four shares add up to {total}%. Scores are scaled so that everything done still gives 100%.
            </p>
          )}
          <div className="acts">
            <button className="btn" onClick={habitCsv}>
              Habits as CSV
            </button>
            <button className="btn" onClick={moneyCsv}>
              Money as CSV
            </button>
            <button
              className="btn"
              disabled={!ready}
              onClick={() => {
                save('tracker-backup.json', JSON.stringify(backup()));
                markBackup();
              }}
            >
              Download backup
            </button>
            <label className="btn file">
              Restore backup
              <input id="restore" type="file" accept=".json,application/json" disabled={!ready} onChange={load} />
            </label>
            {sure ? (
              <>
                <button
                  className="btn"
                  disabled={!ready}
                  onClick={() => {
                    resetSettings();
                    setSure(false);
                  }}
                >
                  Yes, reset names and targets
                </button>
                <button className="link" onClick={() => setSure(false)}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="btn" disabled={!ready} onClick={() => setSure(true)}>
                Reset names and targets
              </button>
            )}
            <span role="status">{msg}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
