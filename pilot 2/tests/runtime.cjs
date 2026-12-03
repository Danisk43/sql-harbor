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

test('5-level SQL Harbor contracts and grading', async t => {
  const original = globalThis.Worker;
  globalThis.Worker = TestWorker;
  t.after(() => { globalThis.Worker = original; });
  const api = await import(pathToFileURL(join(dist, 'runtime.js')));
  const query = async (sql, levelId) => structuredClone(await api.runQuery(sql, levelId));

  assert.equal(api.LEVELS.length, 5);

  // Level 1: SELECT & WHERE
  const l1 = await query("SELECT berth FROM arrivals WHERE ticket_batch = 'B17'", 1);
  assert.deepEqual(l1.rows, [['BERTH_3']]);
  assert.equal(api.gradeLevel(1, '').accepted, false);
  assert.equal(api.gradeLevel(1, 'BERTH_1').accepted, false);
  assert.equal(api.gradeLevel(1, 'BERTH_3').accepted, true);

  // Level 2: AND & Ranges
  const l2 = await query("SELECT sailing_id FROM sailings WHERE vessel_id='H-17' AND origin='North Quay' AND status='scheduled' AND departs_at>='08:00' AND departs_at<'10:00' ORDER BY departs_at", 2);
  assert.deepEqual(l2.rows, [['S101'], ['S102']]);
  assert.equal(api.gradeLevel(2, 'S101_S102_S103').accepted, false);
  assert.equal(api.gradeLevel(2, 'S101_S102').accepted, true);

  // Level 3: ORDER BY & LIMIT
  const l3 = await query('SELECT vessel FROM arrivals ORDER BY arrived_at ASC LIMIT 1', 3);
  assert.deepEqual(l3.rows, [['Kestrel']]);
  assert.equal(api.gradeLevel(3, 'Kestrel').accepted, true);

  // Level 4: COUNT & GROUP BY
  const l4 = await query('SELECT berth, COUNT(*) AS total FROM arrivals GROUP BY berth ORDER BY total DESC LIMIT 1', 4);
  assert.deepEqual(l4.rows, [['BERTH_3', 3]]);
  assert.equal(api.gradeLevel(4, 'BERTH_3').accepted, true);

  // Level 5: JOIN
  const l5 = await query("SELECT o.stop_name FROM routes r JOIN old_stops o ON r.stop_code = o.stop_code WHERE r.vessel = 'Lark'", 5);
  assert.deepEqual(l5.rows, [['School Steps']]);
  assert.equal(api.gradeLevel(5, 'School Steps').accepted, true);

  // Sandbox & limits
  const many = await query('WITH RECURSIVE n(x) AS (VALUES (1) UNION ALL SELECT x+1 FROM n WHERE x<101) SELECT x FROM n', 1);
  assert.equal(many.rows.length, 100);
  assert.equal(many.truncated, true);
  for (const sql of ['DELETE FROM arrivals', 'SELECT 1; SELECT 2', 'SELECT FROM arrivals']) {
    await assert.rejects(query(sql, 1));
  }

  const pending = api.runQuery('SELECT * FROM arrivals', 1);
  api.cancelQuery();
  await assert.rejects(pending, /cancelled/);
});
