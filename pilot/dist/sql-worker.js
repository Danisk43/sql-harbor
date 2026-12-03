// Dedicated classic worker for the pinned sql.js 1.13.0 distribution.
importScripts('./vendor/sql-wasm.js');

const textEncoder = new TextEncoder();
function seedLedger(db, records, dispatch) {
  const fields = Object.keys(records[0]);
  const table = dispatch ? 'sailings' : 'arrivals';
  const definitions = fields.map((name, index) => name + (index === 0 ? ' TEXT PRIMARY KEY' : ' TEXT NOT NULL'));
  db.run('CREATE TABLE ' + table + ' (' + definitions.join(', ') + ')');
  const placeholders = fields.map(() => '?').join(', ');
  for (const record of records) {
    db.run('INSERT INTO ' + table + ' VALUES (' + placeholders + ')', fields.map(field => record[field]));
  }
  if (dispatch) {
    db.run("CREATE TABLE vessels (vessel_id TEXT PRIMARY KEY, name TEXT NOT NULL); INSERT INTO vessels VALUES ('H-17','Lark'),('H-22','Heron')");
    db.run("CREATE TABLE outages (vessel_id TEXT NOT NULL, outage_date TEXT NOT NULL, starts_at TEXT NOT NULL, ends_at TEXT NOT NULL); INSERT INTO outages VALUES ('H-17','2031-05-12','08:00','10:00')");
  }
  return fields;
}

function execute(SQL, sql, records, mission) {
  const db = new SQL.Database();
  try {
    const fields = seedLedger(db, records, mission === 'dispatch');
    const key = fields[0];
    db.run('PRAGMA query_only = ON');
    const iterator = db.iterateStatements(sql);
    const first = iterator.next();
    if (first.done) throw new Error('Enter a SELECT query first.');
    const statement = first.value;
    const start = statement.getSQL().replace(/^(?:\s|;|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
    if (!/^(?:SELECT|WITH)\b/i.test(start)) throw new Error('Use a read-only SELECT query on the case ledger.');
    const columns = statement.getColumnNames();
    if (!columns.length) throw new Error('Use a query that returns columns.');
    const keyIndex = columns.indexOf(key);
    const rows = [];
    const evidenceIds = [];
    let bytes = textEncoder.encode(JSON.stringify(columns)).length;
    let truncated = false;
    while (statement.step()) {
      if (rows.length === 100) { truncated = true; break; }
      const row = statement.get().map(value => value instanceof Uint8Array ? '[binary]' : value);
      bytes += textEncoder.encode(JSON.stringify(row)).length;
      if (bytes > 32768) { truncated = true; break; }
      rows.push(row);
      const record = records.find(item => item[key] === row[keyIndex]);
      const consistent = record && columns.lastIndexOf(key) === keyIndex &&
        columns.every((column, i) => !fields.includes(column) || row[i] === record[column]);
      evidenceIds.push(consistent ? record[key] : null);
    }
    if (!iterator.next().done) throw new Error('Run one SELECT statement at a time.');
    return { columns, rows, evidenceIds, truncated };
  } finally {
    db.close();
  }
}

initSqlJs({ locateFile: name => new URL('./vendor/' + name, self.location.href).href }).then(SQL => {
  self.onmessage = ({ data }) => {
    try { self.postMessage({ result: execute(SQL, data.sql, data.records, data.mission) }); }
    catch (error) { self.postMessage({ error: error.message || 'The query could not be run.' }); }
  };
  self.postMessage({ ready: true });
}).catch(() => self.postMessage({ error: 'The database engine failed to load. Run again to retry.' }));
