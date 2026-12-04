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

test('SQLGames: 90 levels across SQL Harbor, SQL Vault and SQL Signal', async t => {
  const original = globalThis.Worker;
  globalThis.Worker = TestWorker;
  t.after(() => { globalThis.Worker = original; });
  const api = await import(pathToFileURL(join(dist, 'runtime.js')));
  const query = async (sql, levelId, gameId) => structuredClone(await api.runQuery(sql, levelId, gameId));

  assert.deepEqual(api.GAMES.map(game => game.id), ['sql-harbor', 'sql-vault', 'sql-signal']);

  // SQL Harbor (30 levels)
  const harbor = api.getGamePack('sql-harbor');
  assert.equal(harbor.levels.length, 30);
  assert.equal(api.gradeLevel(1, 'BERTH_3', 'sql-harbor').accepted, true);
  assert.equal(api.gradeSqlResult(6, await query('SELECT COUNT(DISTINCT berth) AS unique_berths FROM arrivals', 6, 'sql-harbor'), 'sql-harbor').accepted, true);
  assert.equal(api.gradeSqlResult(22, await query('SELECT berth, vessel, ROW_NUMBER() OVER (PARTITION BY berth ORDER BY arrived_at) AS seq FROM arrivals ORDER BY berth, arrived_at', 22, 'sql-harbor'), 'sql-harbor').accepted, true);
  assert.equal(api.gradeSqlResult(30, await query("CREATE INDEX idx_arrivals_batch ON arrivals(ticket_batch); EXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17';", 30, 'sql-harbor'), 'sql-harbor').accepted, true);
  assert.equal(api.gradeSqlResult(30, await query("CREATE INDEX IDX_ARRIVALS_BATCH ON arrivals(ticket_batch); EXPLAIN QUERY PLAN SELECT ticket_batch FROM arrivals WHERE ticket_batch = 'B17';", 30, 'sql-harbor'), 'sql-harbor').accepted, true);

  // SQL Vault (30 levels)
  const vault = api.getGamePack('sql-vault');
  assert.equal(vault.levels.length, 30);
  assert.equal(api.gradeLevel(1, 'Sana', 'sql-vault').accepted, true);
  assert.equal(api.gradeLevel(2, 'T-202', 'sql-vault').accepted, true);
  assert.equal(api.gradeLevel(3, 'Zayd', 'sql-vault').accepted, true);
  assert.equal(api.gradeLevel(4, 'BR-1', 'sql-vault').accepted, true);
  assert.equal(api.gradeLevel(5, 'Harbor', 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(6, await query('SELECT COUNT(DISTINCT channel) AS unique_channels FROM transfers', 6, 'sql-vault'), 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(9, await query("SELECT holder, COALESCE(phone, 'Missing') AS contact FROM client_notes WHERE phone IS NULL", 9, 'sql-vault'), 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(13, await query('SELECT l.city AS old_city, b.city AS new_city FROM legacy_branches l FULL OUTER JOIN branches b ON l.branch_code = b.branch_code ORDER BY COALESCE(l.branch_code, b.branch_code)', 13, 'sql-vault'), 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(16, await query('SELECT SUM(balance) AS total_bal, AVG(balance) AS avg_bal, MIN(balance) AS min_bal, MAX(balance) AS max_bal FROM accounts', 16, 'sql-vault'), 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(22, await query('SELECT branch_code, holder, ROW_NUMBER() OVER (PARTITION BY branch_code ORDER BY balance DESC) AS rnk FROM accounts ORDER BY branch_code, balance DESC', 22, 'sql-vault'), 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(27, await query("BEGIN; UPDATE accounts SET balance = balance + 500 WHERE account_id = 'AC-101'; COMMIT; BEGIN; UPDATE accounts SET balance = 0 WHERE account_id = 'AC-102'; ROLLBACK;", 27, 'sql-vault'), 'sql-vault').accepted, true);
  assert.equal(api.gradeSqlResult(30, await query("CREATE INDEX idx_transfers_acc ON transfers(account_id); EXPLAIN QUERY PLAN SELECT * FROM transfers WHERE account_id = 'AC-105';", 30, 'sql-vault'), 'sql-vault').accepted, true);

  const incomplete = [
    ['sql-harbor', 26, "DELETE FROM sailings WHERE sailing_id = 'S101'; UPDATE current_stops SET zone = 'Downtown' WHERE stop_code = 'ST-01'", /keep every scheduled/],
    ['sql-harbor', 26, "DELETE FROM sailings WHERE status = 'cancelled'; UPDATE current_stops SET zone = 'Downtown' WHERE stop_code = 'ST-01'", /ON CONFLICT/],
    ['sql-vault', 25, "INSERT INTO accounts VALUES ('AC-107','Lina','BR-1','standard',1); UPDATE accounts SET balance=1100 WHERE account_id='AC-106'", /all five fields/],
    ['sql-vault', 27, "UPDATE accounts SET balance=4700 WHERE account_id='AC-101'", /Begin the first transaction/],
    ['sql-vault', 27, "BEGIN; UPDATE accounts SET balance=4700 WHERE account_id='AC-101'; COMMIT; BEGIN; ROLLBACK;", /Apply the trial update/],
    ['sql-vault', 28, "CREATE TABLE audit_log (log_id INTEGER PRIMARY KEY, account_id TEXT NOT NULL, code TEXT, status TEXT DEFAULT 'open', amount INTEGER CHECK(amount >= 0)); INSERT INTO audit_log (log_id, account_id, code, amount) VALUES (1,'AC-101','A-1',100)", /Make code unique/],
    ['sql-vault', 28, "CREATE TABLE audit_log (log_id INTEGER PRIMARY KEY, account_id TEXT NOT NULL, code TEXT UNIQUE, status TEXT DEFAULT 'open', amount INTEGER); INSERT INTO audit_log (log_id, account_id, code, amount) VALUES (1,'AC-101','A-1',100)", /rejects negative amounts/],
    ['sql-vault', 29, 'CREATE VIEW vip_accounts AS SELECT holder, balance FROM accounts WHERE balance >= 7000', /Add verified/],
    ['sql-harbor', 30, 'CREATE INDEX idx_arrivals_batch ON arrivals(ticket_batch)', /Run EXPLAIN QUERY PLAN/],
    ['sql-harbor', 30, "CREATE INDEX idx_arrivals_batch_other ON arrivals(ticket_batch); EXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17';", /uses your index/]
  ];
  for (const [gameId, levelId, sql, message] of incomplete) {
    const verdict = api.gradeSqlResult(levelId, await query(sql, levelId, gameId), gameId);
    assert.equal(verdict.accepted, false, gameId + ' level ' + levelId);
    assert.match(verdict.message, message);
  }
  for (const game of api.GAMES) {
    for (const level of game.levels.filter(level => level.mode !== 'choice')) {
      const result = await query(level.starterSql, level.id, game.id);
      assert.equal(api.gradeSqlResult(level.id, result, game.id).accepted, false,
        game.id + ' level ' + level.id + ' should require edits to starter SQL');
    }
  }

  // Read-only enforcement
  await assert.rejects(query('DELETE FROM accounts', 1, 'sql-vault'));

  // Custom game template & example validation
  const { buildGameTemplate, buildExamplePack } = await import(pathToFileURL(join(dist, 'games/template.js')));
  const { validateGamePack, saveCustomGame, removeCustomGame } = await import(pathToFileURL(join(dist, 'games/registry.js')));
  const signal = api.getGamePack('sql-signal');
  assert.equal(signal.levels.length, 30);
  assert.equal(signal.chapters.length, 8);
  assert.equal(validateGamePack(buildExamplePack(signal)), null);
  assert.match(validateGamePack(signal), /reserved for a built-in game/);
  assert.deepEqual(await api.verifyPackSolutions(signal), { ok: true, checkedCount: 30 });
  for (const level of signal.levels.filter(level => level.mode === 'choice')) {
    const correct = level.choices.find(choice => choice.value === level.answer);
    assert.deepEqual((await query(level.solutionSql, level.id, signal.id)).rows, [[correct.label]]);
    for (const choice of level.choices) {
      assert.equal(api.gradeLevel(level.id, choice.value, signal.id).accepted, choice.value === level.answer);
    }
  }
  const windRanking = api.getLevel(23, signal.id);
  const rankWithGap = windRanking.solutionSql.replace('DENSE_RANK()', 'RANK()');
  assert.equal(api.gradeSqlResult(23, await query(rankWithGap, 23, signal.id), signal.id).accepted, false);
  const archiveIndex = api.getLevel(30, signal.id);
  const singleColumnIndex = archiveIndex.solutionSql.replace('ON reports(station_code, observed_at)', 'ON reports(station_code)');
  assert.match(api.gradeSqlResult(30, await query(singleColumnIndex, 30, signal.id), signal.id).message, /Index station_code first and observed_at second/);

  const tmpl = buildGameTemplate();
  assert.equal(tmpl.id, '');
  assert.deepEqual(Object.keys(tmpl._themePresets), ['light', 'dark']);
  assert.ok(tmpl.theme.sea && tmpl.theme.ochre && tmpl.theme.red && tmpl.theme.paper);
  assert.deepEqual(tmpl.levels.map(l => l.mode), ['choice', 'sql', 'mutation']);
  assert.equal('setupSql' in tmpl.levels[0] && 'solutionSql' in tmpl.levels[0], true);
  assert.notEqual(validateGamePack(tmpl), null); // empty skeleton must fail until populated

  const example = buildExamplePack(harbor);
  assert.equal(validateGamePack(example), null);
  assert.equal(example.theme.dark, false);
  assert.ok(example.levels.every(l => 'setupSql' in l && typeof l.solutionSql === 'string' && l.solutionSql.length > 0));
  assert.ok(example.levels.every(l => l.tables.every(tbl => Array.isArray(tbl.types) && tbl.types.length === tbl.columns.length && Array.isArray(tbl.nullable) && tbl.nullable.length === tbl.columns.length)));
  const harborCheck = await api.verifyPackSolutions(example);
  assert.deepEqual(harborCheck, { ok: true, checkedCount: 30 });
  assert.equal(validateGamePack(buildExamplePack(vault)), null);
  assert.notEqual(validateGamePack({ ...example, id: 'sql-harbor' }), null);
  assert.notEqual(validateGamePack({ ...example, levels: [] }), null);
  assert.notEqual(validateGamePack({ ...example, chapters: [...example.chapters, { id: 9, title: 'Empty' }] }), null);

  // Build a valid 3-mode universal custom pack and test hardened validation & solutionSql check
  const samplePack = {
    _instructions: ['ignored'],
    _themePresets: tmpl._themePresets,
    id: 'sql-test-universal',
    title: 'Universal Test',
    tagline: 'Test pack',
    badge: 'Test',
    heroImage: '',
    heroAlt: '',
    theme: { dark: true, sea: '#2c4a6b', ochre: '#e5b869', red: '#fb7185', paper: '#101828' },
    chapters: [{ id: 1, title: 'Basics' }],
    levels: [
      {
        id: 1, chapter: 1, mode: 'choice', title: 'Choice', prompt: 'Pick one',
        starterSql: 'SELECT * FROM items', solutionSql: 'SELECT * FROM items WHERE id = 1',
        tables: [{ name: 'items', columns: ['id', 'note'], types: ['INTEGER', 'TEXT'], nullable: [false, true], rows: [[1, null], [2, 'ok']] }],
        question: 'Which id has NULL note?', choices: [{ value: '1', label: '1' }, { value: '2', label: '2' }],
        answer: '1', success: 'Done'
      },
      {
        id: 2, chapter: 1, mode: 'sql', title: 'Setup View', prompt: 'Query active_items',
        starterSql: 'SELECT id FROM active_items',
        setupSql: 'CREATE VIEW active_items AS SELECT id FROM items WHERE note IS NOT NULL;',
        solutionSql: 'SELECT id FROM active_items',
        tables: [{ name: 'items', columns: ['id', 'note'], types: ['INTEGER', 'TEXT'], nullable: [false, true], rows: [[1, null], [2, 'ok']] }],
        expectedColumns: ['id'], expectedRows: [[2]], ordered: false, success: 'SQL ok'
      },
      {
        id: 3, chapter: 1, mode: 'mutation', allowMutation: true, title: 'Insert Row', prompt: 'Insert 3',
        starterSql: 'INSERT INTO items VALUES (3, \'new\')',
        solutionSql: "INSERT INTO items VALUES (3, 'new');",
        verifySql: 'SELECT id FROM items WHERE id = 3',
        tables: [{ name: 'items', columns: ['id', 'note'], types: ['INTEGER', 'TEXT'], nullable: [false, true], rows: [[1, null]] }],
        expectedColumns: ['id'], expectedRows: [[3]], ordered: false, success: 'Mutation ok'
      }
    ]
  };

  assert.equal(validateGamePack(samplePack), null);
  assert.equal((await api.verifyPackSolutions(samplePack)).ok, true);
  assert.equal((await api.verifyPackSolutions(samplePack)).checkedCount, 3);

  // Invalid packs must be caught by validateGamePack
  assert.match(validateGamePack({ ...samplePack, levels: [samplePack.levels[0], { ...samplePack.levels[1], id: 4 }] }), /sequential id/);
  assert.match(validateGamePack({ ...samplePack, levels: [{ ...samplePack.levels[0], answer: '999' }, samplePack.levels[1], samplePack.levels[2]] }), /does not match/);
  assert.match(validateGamePack({ ...samplePack, levels: [samplePack.levels[0], { ...samplePack.levels[1], allowMutation: true }, samplePack.levels[2]] }), /allowMutation/);
  assert.match(validateGamePack({ ...samplePack, levels: [samplePack.levels[0], samplePack.levels[1], { ...samplePack.levels[2], verifySql: '' }] }), /verifySql/);
  assert.match(validateGamePack({
    ...samplePack,
    levels: [{ ...samplePack.levels[0], tables: [{ name: 'items', columns: ['id', 'note'], nullable: [false, false], rows: [[1, null]] }] }, samplePack.levels[1], samplePack.levels[2]]
  }), /nullable\[1\]/);
  assert.match(validateGamePack({
    ...samplePack,
    levels: [{ ...samplePack.levels[0], tables: [{ name: 'items', columns: ['id', 'note'], nullable: [false, true], rows: [[1, 'a'], [1, 'b']] }] }, samplePack.levels[1], samplePack.levels[2]]
  }), /duplicate primary key/);

  // Broken solutionSql must fail verifyPackSolutions
  const brokenPack = { ...samplePack, levels: [samplePack.levels[0], { ...samplePack.levels[1], expectedRows: [[99]] }, samplePack.levels[2]] };
  const badCheck = await api.verifyPackSolutions(brokenPack);
  assert.equal(badCheck.ok, false);
  assert.equal(badCheck.levelId, 2);

  // saveCustomGame normalizes defaults & strips template/solution metadata
  const store = new Map();
  const prevLS = globalThis.localStorage;
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  t.after(() => { globalThis.localStorage = prevLS; });
  const saved = saveCustomGame(samplePack);
  assert.equal(saved.heroImage, './games/default-banner.svg');
  assert.equal('_instructions' in saved, false);
  assert.equal('solutionSql' in saved.levels[0], false);
  assert.deepEqual(saved.levels[0].blocks, []);
  assert.deepEqual(saved.levels[0].hints, []);
  removeCustomGame(samplePack.id);
});
