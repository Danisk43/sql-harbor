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

function execute(SQL, payload) {
  const { sql, tables, setupSql, allowMutation, verifySql } = payload;
  const db = new SQL.Database();
  try {
    db.run('PRAGMA foreign_keys = ON');
    seedTables(db, tables);
    if (setupSql) db.run(setupSql);

    if (allowMutation) {
      const iterator = db.iterateStatements(sql);
      let count = 0;
      let lastOutput = null;
      for (const statement of iterator) {
        count += 1;
        const cols = statement.getColumnNames();
        if (cols.length) lastOutput = readStatement(statement);
        else while (statement.step()) { /* execute DML/DDL */ }
      }
      if (count === 0) throw new Error('Write a SQL statement first.');

      let verifyResult = null;
      if (verifySql) {
        const vIter = db.iterateStatements(verifySql);
        const first = vIter.next();
        if (!first.done) verifyResult = readStatement(first.value);
      }
      const display = lastOutput || verifyResult || { columns: ['status'], rows: [['OK']], truncated: false };
      return { ...display, verifyResult };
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
