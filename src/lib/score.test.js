import assert from 'node:assert';
import { test } from 'vitest';
import * as S from './score.js';

test('scoring and money rules', () => {
  const cfg = S.configure();
  const fill = (y, m, f) => {
    const o = {};
    for (let d = 1; d <= S.daysIn(y, m); d++) o[S.key(y, m, d)] = { t: f(d) };
    return o;
  };
  const daily = { walk: 1, meditation: 1, note: 1, banana: 1, revision: 1, development: 1, dsa: 1 };
  for (let m = 0; m < 12; m++) {
    const full = fill(2027, m, d => ({
      ...daily,
      gym: d <= 28 && d % 7 ? 1 : 0,
      script: d <= 28 && d % 7 === 0 ? 1 : 0,
      ai: d <= 28 && d % 7 === 1 ? 1 : 0,
    }));
    const s = S.monthScore(cfg, full, 2027, m);
    assert.strictEqual(s.habits.gym.done, 24);
    assert.strictEqual(s.total, 1);
    for (let w = 0; w < S.weeksIn(2027, m); w++)
      assert.strictEqual(S.weekScore(cfg, full, 2027, m, w).total, 1, `m${m} w${w}`);
  }
  // Each one on its own: 12 gym days = half of gym = a quarter of Body = 5% of the total.
  let s = S.monthScore(
    cfg,
    fill(2027, 0, d => (d <= 12 ? { gym: 1 } : {})),
    2027,
    0,
  );
  assert.strictEqual(s.areas.body, 0.25);
  assert.strictEqual(s.total, 0.05);
  // One script = a quarter of script = 1/16 of Career.
  s = S.monthScore(cfg, { '2027-01-03': { t: { script: 1 } } }, 2027, 0);
  assert.strictEqual(s.habits.script.score, 0.25);
  assert.strictEqual(s.areas.career, 1 / 16);
  // One AI session a week, four times = 100% of AI = 10%.
  s = S.monthScore(
    cfg,
    fill(2027, 1, d => (d % 7 === 0 ? { ai: 1 } : {})),
    2027,
    1,
  );
  assert.strictEqual(s.areas.ai, 1);
  assert.strictEqual(s.total, 0.1);
  // Extra gym days never push past 100%.
  s = S.monthScore(
    cfg,
    fill(2027, 0, () => ({ gym: 1 })),
    2027,
    0,
  );
  assert.strictEqual(s.habits.gym.score, 1);
  // Year is the average of 12 months.
  assert.ok(
    Math.abs(
      S.yearScore(
        cfg,
        fill(2027, 0, () => ({ ...daily, gym: 1, script: 1, ai: 1 })),
        2027,
      ).total -
        1 / 12,
    ) < 1e-9,
  );
  // Grades.
  const jan = [new Date(2027, 0, 1), new Date(2027, 0, 31)];
  assert.strictEqual(S.grade(0, S.due(...jan, new Date(2027, 0, 1))).id, 'none');
  assert.strictEqual(S.grade(0.1, S.due(...jan, new Date(2027, 0, 20))).id, 'behind');
  assert.strictEqual(S.grade(0.4, S.due(...jan, new Date(2027, 0, 20))).id, 'track');
  assert.strictEqual(S.pct(0.999), '99%');
  assert.strictEqual(
    S.streak({ '2027-01-31': { t: { walk: 1 } }, '2027-02-01': { t: { walk: 1 } } }, 'walk', new Date(2027, 1, 2)),
    2,
  );
  // A habit switched off leaves the score to the others.
  const off = S.configure({ habits: { banana: { on: false } } });
  assert.strictEqual(
    S.monthScore(
      off,
      fill(2027, 0, d => (d <= 24 ? { gym: 1 } : {})),
      2027,
      0,
    ).areas.body,
    1,
  );
  // An added daily goal counts from its start date and leaves earlier months alone.
  const plus = S.configure({
    custom: {
      g1: { name: 'Read', area: 'ai', per: 'day', from: '2027-02-15' },
      g2: { name: 'Blog', area: 'mind', per: 'month', target: 8, from: '2027-02-01' },
    },
  });
  assert.strictEqual(S.monthScore(plus, {}, 2027, 0).habits.g1, undefined);
  assert.strictEqual(S.monthScore(plus, {}, 2027, 1).habits.g1.target, 14);
  assert.strictEqual(S.weekScore(plus, {}, 2027, 1, 1).habits.g1, undefined);
  assert.strictEqual(S.weekScore(plus, {}, 2027, 1, 2).habits.g2.target, 2);
  assert.strictEqual(
    S.monthScore(
      plus,
      fill(2027, 1, () => ({ g1: 1 })),
      2027,
      1,
    ).habits.g1.score,
    1,
  );
  S.yearScore(plus, {}, 2027);
  // Money.
  const mm = S.moneyMonth(
    {
      '2027-01-01': {
        e: [
          { k: 'out', a: 0.1, w: 'Food' },
          { k: 'out', a: 0.2, w: 'Food' },
          { k: 'in', a: 100, w: 'Pay' },
        ],
      },
      '2027-02-01': { e: [{ k: 'out', a: 5, w: 'Food' }] },
    },
    2027,
    0,
  );
  assert.deepStrictEqual([mm.spent, mm.earned, mm.left, mm.cats], [0.3, 100, 99.7, [['Food', 0.3]]]);
  assert.deepStrictEqual(['1,250.50', '0', '-5', 'abc', '12.345', '40'].map(S.amount), [
    1250.5,
    null,
    null,
    null,
    null,
    40,
  ]);
});
