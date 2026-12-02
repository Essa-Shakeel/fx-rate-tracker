# FX Rate Tracker

Live and historical exchange rates (ECB data via Frankfurter) and what your bank's spread costs you.

**Live demo: [essa-shakeel.github.io/fx-rate-tracker/](https://essa-shakeel.github.io/fx-rate-tracker/)**

[![FX Rate Tracker screenshot](assets/preview.png)](https://essa-shakeel.github.io/fx-rate-tracker/)

[![tests](https://github.com/Essa-Shakeel/fx-rate-tracker/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/fx-rate-tracker/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #99 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Everyday Money.

## Features

- Converts Canadian dollars to USD, EUR or GBP at the latest European Central Bank reference rate
- Shows what your bank's spread takes off the mid-market rate, in dollars
- Charts the CAD to USD rate over 30 days, 1 year or 5 years
- Gives the period low, high, change and change percent
- Saves the last rates in the browser and falls back to labelled sample rates when offline

## How it works

A rate is units of foreign currency per 1 CAD. The bank rate is `rate x (1 - spread / 100)`. The spread cost is `amount x rate - amount x bank rate`. Period change is `last - first`, and change percent is that divided by `first`. Rates come from the Frankfurter API, which republishes European Central Bank data.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/fx-rate-tracker.git
cd fx-rate-tracker
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Exchange rates are fetched from the free Frankfurter API (European Central Bank data). Nothing you type is sent anywhere: no accounts and no tracking.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
