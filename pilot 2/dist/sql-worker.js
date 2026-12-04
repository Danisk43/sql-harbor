// Dedicated classic worker for the pinned sql.js 1.13.0 (SQLite 3.49.1) distribution.
importScripts('./vendor/sql-wasm.js');

const textEncoder = new TextEncoder();

function seedTables(db, tables) {
  for (const table of tables || []) {
    const definitions = table.columns.map((name, index) => {
      const colType = table.types?.[index] || 'TEXT';
      const nullable = table.nullable?.[index] ? '' : ' NOT NULL';
      return name + ' ' + colType + (index === 0 ? ' PRIMARY KEY' : nullable);
    });
    db.run('CREATE TABLE ' + table.name + ' (' + definitions.join(', ') + ')');
    const placeholders = table.columns.map(() => '?').join(', ');
    for (const row of table.rows) {
      db.run('INSERT INTO ' + table.name + ' VALUES (' + placeholders + ')', row);
    }
  }
}

function readStatement(statement) {
  const columns = statement.getColumnNames();
  const rows = [];
  let bytes = textEncoder.encode(JSON.stringify(columns)).length;
  let truncated = false;
  while (statement.step()) {
    if (rows.length === 100) { truncated = true; break; }
    const row = statement.get().map(value => value instanceof Uint8Array ? '[binary]' : value);
    bytes += textEncoder.encode(JSON.stringify(row)).length;
    if (bytes > 32768) { truncated = true; break; }
    rows.push(row);
  }
  return { columns, rows, truncated };
}

function comparableSql(sql) {
  return sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`|\[[^\]]*\]/g, ' ').trim();
}

function transactionAction(sql) {
  if (/^BEGIN\b/i.test(sql)) return 'begin';
  if (/^(?:COMMIT|END)\b/i.test(sql)) return 'commit';
  if (/^ROLLBACK(?:\s+TRANSACTION)?\s*;?\s*$/i.test(sql)) return 'rollback';
  return null;
}

function queryRows(db, sql) {
  return db.exec(sql)[0]?.values || [];
}

function sameRows(actual, expected) {
  const sortRows = rows => rows.map(row => JSON.stringify(row)).sort();
  return JSON.stringify(sortRows(actual)) === JSON.stringify(sortRows(expected));
}

function checkProbe(db, probe) {
  db.run('SAVEPOINT lesson_check');
  try {
    let error = '';
    try { db.run(probe.sql); }
    catch (issue) { error = issue.message; }
    if (probe.constraint) return error.startsWith(probe.constraint + ' constraint failed');
    return !error && sameRows(queryRows(db, probe.readSql), probe.rows);
  } finally {
    db.run('ROLLBACK TO lesson_check; RELEASE lesson_check');
  }
}

function checkMutation(db, checks, evidence) {
  for (const check of checks.rows || []) {
    if (!sameRows(queryRows(db, check.sql), check.expected)) return check.message;
  }
  if (checks.upsert && !evidence.upsert) return 'Use INSERT … ON CONFLICT … DO UPDATE to change the requested record.';
  if (checks.plan && !evidence.plan) return 'Run EXPLAIN QUERY PLAN on the requested lookup and check that it uses your index.';
  if (checks.transactions) {
    const steps = checks.transactions.steps;
    for (const [index, step] of steps.entries()) {
      const actual = evidence.transactions[index];
      if (actual?.action !== step.action || !sameRows(actual.rows, step.before)) return step.message;
    }
    if (evidence.transactions.length !== steps.length) return 'Use the two transactions described in the task.';
  }
  for (const probe of checks.probes || []) {
    if (!checkProbe(db, probe)) return probe.message;
  }
  return '';
}

function execute(SQL, payload) {
  const { sql, tables, setupSql, allowMutation, verifySql, mutationChecks } = payload;
  const db = new SQL.Database();
  try {
    db.run('PRAGMA foreign_keys = ON');
    seedTables(db, tables);
    if (setupSql) db.run(setupSql);

    if (allowMutation) {
      const iterator = db.iterateStatements(sql);
      let count = 0;
      let lastOutput = null;
      const evidence = { transactions: [], upsert: false, plan: false };
      for (const statement of iterator) {
        count += 1;
        const source = mutationChecks ? comparableSql(statement.getSQL()) : '';
        if (mutationChecks?.transactions) {
          const action = transactionAction(source);
          if (action) evidence.transactions.push({ action, rows: queryRows(db, mutationChecks.transactions.sql) });
        }
        const upsert = mutationChecks?.upsert;
        const canApplyUpsert = upsert &&
          /\bINSERT\b[\s\S]*\bON\s+CONFLICT\b[\s\S]*\bDO\s+UPDATE\b/i.test(source) &&
          sameRows(queryRows(db, upsert.sql), upsert.before);
        const cols = statement.getColumnNames();
        if (cols.length) lastOutput = readStatement(statement);
        else while (statement.step()) { /* execute DML/DDL */ }
        if (canApplyUpsert && sameRows(queryRows(db, upsert.sql), upsert.after)) evidence.upsert = true;
        if (mutationChecks?.plan && /^EXPLAIN\s+QUERY\s+PLAN\b/i.test(source)) {
          evidence.plan ||= lastOutput.rows.some(row => {
            const index = /\bUSING (?:COVERING )?INDEX ([^\s(]+)/i.exec(String(row[row.length - 1]))?.[1];
            return index?.toLowerCase() === mutationChecks.plan.toLowerCase();
          });
        }
      }
      if (count === 0) throw new Error('Write a SQL statement first.');

      const checkError = mutationChecks ? checkMutation(db, mutationChecks, evidence) : '';
      let verifyResult = null;
      if (verifySql && !checkError) {
        const vIter = db.iterateStatements(verifySql);
        const first = vIter.next();
        if (!first.done) verifyResult = readStatement(first.value);
      }
      const display = lastOutput || verifyResult || { columns: [], rows: [], truncated: false };
      return { ...display, verifyResult, checkError };
    }

    db.run('PRAGMA query_only = ON');
    const iterator = db.iterateStatements(sql);
    const first = iterator.next();
    if (first.done) throw new Error('Write a SELECT query first.');
    const statement = first.value;
    const start = statement.getSQL().replace(/^(?:\s|;|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
    if (!/^(?:SELECT|WITH|EXPLAIN)\b/i.test(start)) {
      throw new Error('Only SELECT queries are allowed on this level.');
    }
    const columns = statement.getColumnNames();
    if (!columns.length) throw new Error('Your query needs to return at least one column.');
    const result = readStatement(statement);
    if (!iterator.next().done) throw new Error('Run one SELECT query at a time.');
    return result;
  } finally {
    db.close();
  }
}

initSqlJs({ locateFile: name => new URL('./vendor/' + name, self.location.href).href }).then(SQL => {
  self.onmessage = ({ data }) => {
    try { self.postMessage({ result: execute(SQL, data) }); }
    catch (error) { self.postMessage({ error: error.message || 'The query could not be run.' }); }
  };
  self.postMessage({ ready: true });
}).catch(() => self.postMessage({ error: 'The database engine failed to load. Run again to retry.' }));
