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

// Bridge the two worker message endpoints while running the shipped SQLite binary.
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

test('pilot evidence and query contracts', async t => {
  const original = globalThis.Worker;
  globalThis.Worker = TestWorker;
  t.after(() => { globalThis.Worker = original; });
  const api = await import(pathToFileURL(join(dist, 'runtime.js')));
  const query = async (sql, mission) => structuredClone(await api.runQuery(sql, mission));

  assert.deepEqual((await query('SELECT * FROM arrivals')).evidenceIds, ['A015', 'A016', 'A017']);
  assert.deepEqual((await query("SELECT arrival_id FROM arrivals WHERE ticket_batch = 'B17'")).evidenceIds, ['A017']);
  assert.deepEqual((await query('SELECT berth FROM arrivals WHERE 0')).columns, ['berth']);
  assert.deepEqual((await query('SELECT berth FROM arrivals LIMIT 1')).evidenceIds, [null]);
  assert.deepEqual((await query("SELECT arrival_id, 'B17' AS ticket_batch FROM arrivals")).evidenceIds, [null, null, 'A017']);

  const many = await query('WITH RECURSIVE n(x) AS (VALUES (1) UNION ALL SELECT x+1 FROM n WHERE x<101) SELECT x FROM n');
  assert.equal(many.rows.length, 100);
  assert.equal(many.truncated, true);
  for (const sql of ['DELETE FROM arrivals', 'SELECT 1; SELECT 2', 'SELECT FROM arrivals']) {
    await assert.rejects(query(sql));
  }
  assert.equal(api.gradeFinding(['A017'], 'BERTH_3').accepted, true);
  assert.equal(api.gradeFinding(['A017'], 'BERTH_').accepted, false);
  assert.match(api.gradeFinding(['A017'], 'BERTH_').message, /Choose which berth/);
  assert.equal(api.gradeFinding(['A015'], 'BERTH_3').accepted, false);

  const expected = ['S101', 'S102'];
  const direct = await query(`
    SELECT * FROM sailings WHERE vessel_id='H-17' AND departure_date='2031-05-12'
      AND departs_at >= '08:00' AND departs_at < '10:00'
      AND origin='North Quay' AND status='scheduled'`, 'dispatch');
  const joined = await query(`
    SELECT s.* FROM sailings s JOIN outages o
      ON s.vessel_id=o.vessel_id AND s.departure_date=o.outage_date
    WHERE s.departs_at>=o.starts_at AND s.departs_at<o.ends_at
      AND s.origin='North Quay' AND s.status='scheduled'`, 'dispatch');
  assert.deepEqual(direct.evidenceIds, expected);
  assert.deepEqual(joined.evidenceIds, expected);
  assert.equal(api.gradeDispatch(expected, 'COVER_REQUIRED').accepted, true);
  assert.equal(api.gradeDispatch(expected, 'NO_COVER').accepted, false);
  for (const id of ['S103', 'S104', 'S105', 'S106']) {
    assert.equal(api.gradeDispatch([...expected, id], 'COVER_REQUIRED').accepted, false);
  }

  const pending = api.runQuery('SELECT * FROM arrivals');
  api.cancelQuery();
  await assert.rejects(pending, /cancelled/);
  assert.equal((await query('SELECT * FROM arrivals')).rows.length, 3);
});
