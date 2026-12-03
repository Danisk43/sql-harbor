// Run with node --test tests/runtime.cjs from any directory.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { runInNewContext } = require('node:vm');

const dist = join(__dirname, '../dist');
const workerSource = readFileSync(join(dist, 'sql-worker.js'), 'utf8');
const wasmBinary = readFileSync(join(dist, 'vendor/sql-wasm.wasm'));
const engine = require(join(dist, 'vendor/sql-wasm.js'))({ wasmBinary });

class TestWorker {
  constructor() {
    this.scope = {
      location: { href: 'http://localhost/sql-worker.js' },
      postMessage: data => queueMicrotask(() => this.onmessage?.({ data }))
    };
    runInNewContext(workerSource, {
      self: this.scope, importScripts() {}, initSqlJs: () => engine,
      TextEncoder, Uint8Array, URL
    });
  }

  postMessage(data) { this.scope.onmessage({ data }); }
  terminate() { this.onmessage = null; }
}

test('30-level SQL Harbor curriculum and sandbox', async t => {
  const original = globalThis.Worker;
  globalThis.Worker = TestWorker;
  t.after(() => { globalThis.Worker = original; });
  const api = await import(pathToFileURL(join(dist, 'runtime.js')));
  const query = async (sql, levelId) => structuredClone(await api.runQuery(sql, levelId));

  assert.equal(api.CHAPTERS.length, 8);
  assert.equal(api.LEVELS.length, 30);

  // Chapter 1: Choice (Levels 1-5)
  assert.equal(api.gradeLevel(1, 'BERTH_3').accepted, true);
  assert.equal(api.gradeLevel(2, 'S101_S102').accepted, true);
  assert.equal(api.gradeLevel(3, 'Kestrel').accepted, true);
  assert.equal(api.gradeLevel(4, 'BERTH_3').accepted, true);
  assert.equal(api.gradeLevel(5, 'School Steps').accepted, true);

  // Chapter 2: Filtering, Nulls, Strings & Dates (Levels 6-10)
  assert.equal(api.gradeSqlResult(6, await query('SELECT COUNT(DISTINCT berth) AS unique_berths FROM arrivals', 6)).accepted, true);
  assert.equal(api.gradeSqlResult(7, await query("SELECT vessel FROM arrivals WHERE arrived_at BETWEEN '08:00' AND '09:00' AND berth IN ('BERTH_1', 'BERTH_3') ORDER BY arrived_at", 7)).accepted, true);
  assert.equal(api.gradeSqlResult(8, await query("SELECT ticket_batch, vessel FROM arrivals WHERE ticket_batch LIKE 'B17%' ORDER BY ticket_batch", 8)).accepted, true);
  assert.equal(api.gradeSqlResult(9, await query("SELECT stop_name, COALESCE(address, 'Unknown') AS location FROM stop_directory WHERE address IS NULL", 9)).accepted, true);
  assert.equal(api.gradeSqlResult(10, await query("SELECT UPPER(stop_name) || ' (' || STRFTIME('%Y', opened_on) || ')' AS label FROM stop_directory ORDER BY opened_on ASC LIMIT 2 OFFSET 1", 10)).accepted, true);

  // Chapter 3: Joins & Set Operations (Levels 11-14)
  assert.equal(api.gradeSqlResult(11, await query('SELECT o.stop_name FROM old_stops o LEFT JOIN current_stops c ON o.stop_code = c.stop_code WHERE c.stop_code IS NULL', 11)).accepted, true);
  assert.equal(api.gradeSqlResult(12, await query("SELECT a.vessel AS vessel_a, b.vessel AS vessel_b FROM arrivals a JOIN arrivals b ON a.berth = b.berth AND a.arrival_id < b.arrival_id WHERE a.berth = 'BERTH_3' ORDER BY vessel_a, vessel_b", 12)).accepted, true);
  assert.equal(api.gradeSqlResult(13, await query('SELECT r.vessel, c.zone FROM routes r FULL OUTER JOIN current_stops c ON r.stop_code = c.stop_code ORDER BY r.vessel, c.zone', 13)).accepted, true);
  assert.equal(api.gradeSqlResult(14, await query('SELECT stop_code FROM old_stops EXCEPT SELECT stop_code FROM current_stops', 14)).accepted, true);

  // Chapter 4: Aggregation & Analytics (Levels 15-17)
  assert.equal(api.gradeSqlResult(15, await query('SELECT berth, COUNT(*) AS total FROM arrivals GROUP BY berth HAVING COUNT(*) >= 2 ORDER BY total DESC', 15)).accepted, true);
  assert.equal(api.gradeSqlResult(16, await query('SELECT SUM(price) AS total_fares, AVG(price) AS avg_fare, MIN(price) AS min_fare, MAX(price) AS max_fare FROM fares', 16)).accepted, true);
  assert.equal(api.gradeSqlResult(17, await query("SELECT SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled_count, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count FROM sailings", 17)).accepted, true);

  // Chapter 5: Subqueries & CTEs (Levels 18-21)
  assert.equal(api.gradeSqlResult(18, await query('SELECT island, price FROM fares WHERE price > (SELECT AVG(price) FROM fares)', 18)).accepted, true);
  assert.equal(api.gradeSqlResult(19, await query("SELECT r.vessel FROM routes r WHERE EXISTS (SELECT 1 FROM sailings s WHERE s.vessel = r.vessel AND s.status = 'scheduled') ORDER BY r.vessel", 19)).accepted, true);
  assert.equal(api.gradeSqlResult(20, await query("SELECT sailing_id, CASE WHEN status = 'scheduled' AND departs_at >= '08:00' AND departs_at < '10:00' THEN 'Backup' ELSE 'OK' END AS need FROM sailings WHERE vessel_id = 'H-17' AND origin = 'North Quay' ORDER BY sailing_id", 20)).accepted, true);
  assert.equal(api.gradeSqlResult(21, await query('WITH RECURSIVE hours(hour) AS (SELECT 8 UNION ALL SELECT hour + 1 FROM hours WHERE hour < 10) SELECT hour FROM hours', 21)).accepted, true);

  // Chapter 6: Window Functions (Levels 22-24)
  assert.equal(api.gradeSqlResult(22, await query('SELECT berth, vessel, ROW_NUMBER() OVER (PARTITION BY berth ORDER BY arrived_at) AS seq FROM arrivals ORDER BY berth, arrived_at', 22)).accepted, true);
  assert.equal(api.gradeSqlResult(23, await query('SELECT vessel, arrived_at, LAG(arrived_at) OVER (ORDER BY arrived_at) AS prev_time FROM arrivals ORDER BY arrived_at', 23)).accepted, true);
  assert.equal(api.gradeSqlResult(24, await query('SELECT route_id, price, SUM(price) OVER (ORDER BY route_id) AS running_total FROM fares ORDER BY route_id', 24)).accepted, true);

  // Chapter 7: DML & Transactions (Levels 25-27)
  assert.equal(api.gradeSqlResult(25, await query("INSERT INTO current_stops (stop_code, zone) VALUES ('ST-09', 'Bell'); UPDATE fares SET price = 12 WHERE route_id = 'R3';", 25)).accepted, true);
  assert.equal(api.gradeSqlResult(26, await query("DELETE FROM sailings WHERE status = 'cancelled'; INSERT INTO current_stops (stop_code, zone) VALUES ('ST-01', 'Downtown') ON CONFLICT(stop_code) DO UPDATE SET zone = excluded.zone;", 26)).accepted, true);
  assert.equal(api.gradeSqlResult(27, await query("BEGIN; UPDATE fares SET price = 5 WHERE route_id = 'R1'; COMMIT; BEGIN; UPDATE fares SET price = 99 WHERE route_id = 'R2'; ROLLBACK;", 27)).accepted, true);

  // Chapter 8: Schema Design & Performance (Levels 28-30)
  assert.equal(api.gradeSqlResult(28, await query("CREATE TABLE crew (crew_id INTEGER PRIMARY KEY, name TEXT NOT NULL, badge TEXT UNIQUE, role TEXT DEFAULT 'deck', hours INTEGER DEFAULT 0 CHECK (hours >= 0)); INSERT INTO crew (crew_id, name, badge) VALUES (1, 'Ada', 'B-01');", 28)).accepted, true);
  assert.equal(api.gradeSqlResult(29, await query("ALTER TABLE routes ADD COLUMN active INTEGER DEFAULT 1; CREATE VIEW lark_route AS SELECT r.vessel, o.stop_name FROM routes r JOIN old_stops o ON r.stop_code = o.stop_code WHERE r.vessel = 'Lark';", 29)).accepted, true);
  assert.equal(api.gradeSqlResult(30, await query("CREATE INDEX idx_arrivals_batch ON arrivals(ticket_batch); EXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17';", 30)).accepted, true);
  // Negative check on Level 30 without index
  assert.equal(api.gradeSqlResult(30, await query("EXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17';", 30)).accepted, false);

  // Read-only enforcement on non-mutation levels
  for (const sql of ['DELETE FROM arrivals', 'SELECT 1; SELECT 2', 'SELECT FROM arrivals']) {
    await assert.rejects(query(sql, 1));
  }
});
