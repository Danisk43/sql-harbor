# Harbor Ledger · Free Pilot 0.1.0

Open the investigation desk to play The Ferry to Nowhere. Assemble SQL pieces or type a query, pin a record, and file the ferry’s berth. The finding unlocks two short narrative leads and a second playable investigation, Cover the Morning Sailings.

## Run locally

On a Mac with Python 3 installed, double-click **Play Harbor Ledger.command**.

Alternatively, from this directory, run `python3 -m http.server 8741 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8741. Reuse the same origin and browser profile to resume a guest case. Clearing site data removes the saves.

## Release contents

The static dist directory includes the original quay artwork and sql.js 1.13.0 with its license. Queries execute in a disposable SQLite web worker. Every asset is served locally. No account, API key, CDN or paid service is required by the game.

Run `node --test tests/runtime.cjs` for the database and grading checks. Browser verification used Chromium at desktop and 390 × 844 viewport sizes. Physical-phone performance and observed sessions with first-time SQL learners remain to be measured.
