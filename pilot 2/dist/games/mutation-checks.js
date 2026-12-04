export function tableContents(table, expected, message) {
  return {
    sql: 'SELECT ' + table.columns.join(', ') + ' FROM ' + table.name,
    expected,
    message
  };
}

export function transactionPractice(table, firstRow, secondRow, updateColumn, committedValue, trialValue) {
  const updated = (rows, key, value) => rows.map(row => row[0] === key
    ? row.map((cell, column) => column === updateColumn ? value : cell)
    : row);
  const initial = table.rows;
  const committed = updated(initial, firstRow, committedValue);
  const trial = updated(committed, secondRow, trialValue);
  const final = tableContents(table, committed, 'Keep the first update, undo the second, and leave other records unchanged.');
  return {
    rows: [final],
    transactions: {
      sql: final.sql,
      steps: [
        { action: 'begin', before: initial, message: 'Begin the first transaction before changing any rows.' },
        { action: 'commit', before: committed, message: 'Apply the first update inside the transaction, then commit it.' },
        { action: 'begin', before: committed, message: 'Begin the second transaction after committing the first update.' },
        { action: 'rollback', before: trial, message: 'Apply the trial update inside the second transaction, then roll it back.' }
      ]
    }
  };
}
