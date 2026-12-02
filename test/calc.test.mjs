import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, applySpread, spreadCost, stats } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('100 CAD at 0.72 with a 2.5% spread gives 70.20 USD', () => {
  // 0.72 x (1 - 0.025) = 0.702; 100 x 0.702 = 70.20
  near(convert(100, applySpread(0.72, 2.5)), 70.2);
});

test('the same spread costs 1.80 USD on 100 CAD', () => {
  // mid-market 72.00 less bank 70.20 = 1.80
  near(spreadCost(100, 0.72, 2.5), 1.8);
});

test('a realistic transfer: 2,000 CAD at 0.7215 with a 2% spread costs 28.86 USD', () => {
  // 2,000 x 0.7215 = 1,443.00 at mid-market; 0.7215 x 0.98 = 0.70707; 2,000 x 0.70707 = 1,414.14; difference 28.86
  near(spreadCost(2000, 0.7215, 2), 28.86);
});

test('zero spread changes nothing, and out-of-range spreads are clamped', () => {
  assert.equal(applySpread(0.72, 0), 0.72);
  assert.equal(spreadCost(100, 0.72, 0), 0);
  assert.equal(applySpread(0.72, -5), 0.72);
  assert.equal(applySpread(0.72, 150), 0);
  assert.equal(applySpread(0.72, 'abc'), 0.72);
});

test('stats finds the low, high and change, whatever order the data came in', () => {
  // Sorted by date: 0.71, 0.73, 0.70, 0.72. Low 0.70 on Nov 3, high 0.73 on Nov 2.
  // Change 0.72 - 0.71 = 0.01; relative to 0.71 that is 1.41%.
  const s = stats([
    { date: '2026-11-04', rate: 0.72 },
    { date: '2026-11-02', rate: 0.73 },
    { date: '2026-11-01', rate: 0.71 },
    { date: '2026-11-03', rate: 0.7 },
  ]);
  assert.equal(s.count, 4);
  assert.equal(s.min, 0.7);
  assert.equal(s.minDate, '2026-11-03');
  assert.equal(s.max, 0.73);
  assert.equal(s.maxDate, '2026-11-02');
  near(s.change, 0.01, 1e-9);
  near(s.changePct, 0.0141, 0.0001);
});

test('empty history gives no prices and no NaN', () => {
  const s = stats([]);
  assert.equal(s.count, 0);
  assert.equal(s.min, null);
  assert.equal(s.changePct, 0);
  assert.equal(stats(undefined).count, 0);
});
