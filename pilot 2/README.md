# SQLGames

Choose from three 30-level investigations. Use the schema and hints, build a query with SQL blocks or type it yourself, and check the results.

- **SQL Harbor** follows a missing ferry through port records.
- **SQL Vault** traces transfers and audits bank ledgers.
- **SQL Signal** reconstructs a missing mountain weather report from station logs and backup readings.

## Run locally

On a Mac with Python 3 installed, double-click **Play SQL Harbor.command**.

Alternatively, from this directory, run `python3 -m http.server 8741 --bind 127.0.0.1 --directory dist` and open [the SQLGames hub](http://127.0.0.1:8741/) or [SQL Signal](http://127.0.0.1:8741/play.html?game=sql-signal).

Guest progress and SQL drafts are saved in the browser. Use the same browser profile and URL origin to resume.

## Runtime checks

The static `dist` directory serves the artwork, editor and SQLite engine locally. Built-in games run as a guest in a disposable SQLite web worker.

Run `node --test tests/runtime.cjs` to check the game registry, database and grading.
