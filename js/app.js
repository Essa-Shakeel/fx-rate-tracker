// UI wiring for FX Rate Tracker. Network calls live here; the math is in calc.js.
import { $, money, num, pct, readForm, onInput, kpis, table, store, seg, ready } from './ui.js';
import { lineChart } from './chart.js';
import { convert, applySpread, spreadCost, stats } from './calc.js';
import { addDays, fmtDate, parseDate } from './fin.js';

const API_BASE = 'https://api.frankfurter.dev/v1';
const RANGES = { '30d': 30, '1y': 365, '5y': 1826 };
const RANGE_LABELS = { '30d': '30 days', '1y': '1 year', '5y': '5 years' };

// Sample data for when the service cannot be reached. It is labelled as not live on the page.
const SAMPLE_DATE = '2026-12-01';
const SAMPLE_LATEST = { date: SAMPLE_DATE, rates: { USD: 0.718, EUR: 0.6312, GBP: 0.5436 } };
const SAMPLE = Array.from({ length: 60 }, (_, k) => {
  const i = 59 - k;
  const rate = 0.715 + 0.01 * Math.sin(i / 7) + 0.003 * Math.cos(i / 3);
  return { date: fmtDate(addDays(parseDate(SAMPLE_DATE), -i)), rate: Number(rate.toFixed(4)) };
});

const saved = store('fx-rate-tracker');
const cache = saved.get({});
let range = '30d';
let status = 'checking'; // checking | live | saved | sample

const latestNow = () => cache.latest || SAMPLE_LATEST;
const rateFor = (cur) => latestNow().rates[cur] ?? SAMPLE_LATEST.rates[cur];
const seriesNow = () => (cache.ranges && cache.ranges[range]) || SAMPLE.slice(-Math.min(60, RANGES[range]));

async function getJSON(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function refresh() {
  try {
    const end = fmtDate(new Date());
    const start = fmtDate(addDays(parseDate(end), -RANGES[range]));
    const [latest, hist] = await Promise.all([
      getJSON(`${API_BASE}/latest?base=CAD&symbols=USD,EUR,GBP`),
      getJSON(`${API_BASE}/${start}..${end}?base=CAD&symbols=USD`),
    ]);
    const series = Object.entries(hist.rates)
      .map(([date, r]) => ({ date, rate: r.USD }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    cache.latest = latest;
    cache.ranges = { ...(cache.ranges || {}), [range]: series };
    saved.set(cache);
    status = 'live';
  } catch {
    status = cache.latest ? 'saved' : 'sample';
  }
  render();
}

function render() {
  const v = readForm($('#inputs'));
  const cur = v.cur;
  const rate = rateFor(cur);
  const amount = Math.max(0, v.amount);
  const bank = applySpread(rate, v.spread);
  const cost = spreadCost(amount, rate, v.spread);
  const series = seriesNow();
  const s = stats(series);

  kpis($('#kpis'), [
    { label: 'Mid-market rate, per 1 CAD', value: `${num(rate, 4)} ${cur}`, tone: 'main' },
    { label: 'Your bank rate', value: `${num(bank, 4)} ${cur}` },
    { label: 'You receive', value: money(convert(amount, bank), 2, cur), tone: 'good' },
    { label: 'Spread costs you', value: money(cost, 2, cur), tone: cost > 0 ? 'bad' : '' },
  ]);

  $('#status').textContent = status === 'live' ? `Live rates as of ${latestNow().date}.`
    : status === 'saved' ? `Could not reach the rate service. Showing rates saved on ${latestNow().date}.`
      : status === 'sample' ? 'Could not reach the rate service. Showing sample rates for illustration. They are not live.'
        : 'Loading live rates.';

  $('#verdict').textContent = s.count
    ? `Over this period 1 CAD moved from ${num(s.first, 4)} to ${num(s.last, 4)} USD, ${s.change >= 0 ? 'up' : 'down'} ${pct(Math.abs(s.changePct), 2)}.`
    : 'No history yet.';

  lineChart($('#chart'), {
    labels: series.map((p) => p.date),
    series: [{ name: 'CAD to USD', data: series.map((p) => p.rate) }],
    y: (x) => num(x, 4),
  });

  table($('#table'), ['Measure', 'Value'], s.count ? [
    ['Lowest', `${num(s.min, 4)} on ${s.minDate}`],
    ['Highest', `${num(s.max, 4)} on ${s.maxDate}`],
    ['Change over period', `${s.change >= 0 ? '+' : ''}${num(s.change, 4)} (${pct(s.changePct, 2)})`],
    ['Days with a rate', num(s.count)],
  ] : [['No data', 'n/a']], { num: [1] });
}

onInput($('#inputs'), render);
seg($('#range'), Object.keys(RANGES).map((k) => [k, RANGE_LABELS[k]]), range, (v) => { range = v; render(); refresh(); });
refresh();
render();
ready();
