// Dedicated classic worker for the pinned sql.js 1.13.0 distribution.
importScripts('./vendor/sql-wasm.js');

const textEncoder = new TextEncoder();

function seedTables(db, tables) {
  for (const table of tables) {
    const definitions = table.columns.map((name, index) => name + (index === 0 ? ' TEXT PRIMARY KEY' : ' TEXT NOT NULL'));
    db.run('CREATE TABLE ' + table.name + ' (' + definitions.join(', ') + ')');
    const placeholders = table.columns.map(() => '?').join(', ');
    for (const row of table.rows) {
      db.run('INSERT INTO ' + table.name + ' VALUES (' + placeholders + ')', row);
    }
  }
}

function execute(SQL, sql, tables) {
  const db = new SQL.Database();
  try {
    seedTables(db, tables);
    db.run('PRAGMA query_only = ON');
    const iterator = db.iterateStatements(sql);
    const first = iterator.next();
    if (first.done) throw new Error('Write a SELECT query first.');
    const statement = first.value;
    const start = statement.getSQL().replace(/^(?:\s|;|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
    if (!/^(?:SELECT|WITH)\b/i.test(start)) throw new Error('Only SELECT queries are allowed here.');
    const columns = statement.getColumnNames();
    if (!columns.length) throw new Error('Your query needs to return at least one column.');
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
    if (!iterator.next().done) throw new Error('Run one SELECT query at a time.');
    return { columns, rows, truncated };
  } finally {
    db.close();
  }
}

initSqlJs({ locateFile: name => new URL('./vendor/' + name, self.location.href).href }).then(SQL => {
  self.onmessage = ({ data }) => {
    try { self.postMessage({ result: execute(SQL, data.sql, data.tables) }); }
    catch (error) { self.postMessage({ error: error.message || 'The query could not be run.' }); }
  };
  self.postMessage({ ready: true });
}).catch(() => self.postMessage({ error: 'The database engine failed to load. Run again to retry.' }));
