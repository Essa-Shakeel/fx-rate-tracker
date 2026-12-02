// FX math for FX Rate Tracker. Pure: no DOM, unit-tested in Node.
import { clamp } from './fin.js';

/** Amount in the target currency. rate = units of target currency per 1 CAD (0.72 means 1 CAD buys 0.72 USD). */
export function convert(amount, rate) {
  return amount * rate;
}

/**
 * The rate a bank actually gives you: the mid-market rate less its spread.
 * spreadPct is a percent (2.5 means 2.5%). Clamped to 0-100.
 */
export function applySpread(rate, spreadPct) {
  const s = clamp(Number(spreadPct) || 0, 0, 100) / 100;
  return rate * (1 - s);
}

/** Target currency lost to the spread: value at mid-market minus value at the bank rate. */
export function spreadCost(amount, rate, spreadPct) {
  return convert(amount, rate) - convert(amount, applySpread(rate, spreadPct));
}

/**
 * Summary of a rate history: [{date: 'YYYY-MM-DD', rate}]. Sorted by date first.
 * Empty input gives count 0 and null prices. changePct is the change relative to the first rate.
 */
export function stats(series) {
  const pts = (series || [])
    .filter((p) => p && Number.isFinite(p.rate))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  if (!pts.length) return { count: 0, min: null, max: null, minDate: null, maxDate: null, first: null, last: null, change: 0, changePct: 0 };
  let lo = pts[0], hi = pts[0];
  for (const p of pts) {
    if (p.rate < lo.rate) lo = p;
    if (p.rate > hi.rate) hi = p;
  }
  const first = pts[0].rate, last = pts[pts.length - 1].rate;
  return {
    count: pts.length,
    min: lo.rate, minDate: lo.date,
    max: hi.rate, maxDate: hi.date,
    first, last,
    change: last - first,
    changePct: first ? (last - first) / first : 0,
  };
}
