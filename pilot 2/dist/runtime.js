// Release 0.5.0 — Shared SQLGames runtime supporting pluggable game packs.
import { GAMES, getGamePack } from './games/registry.js';

export { GAMES, getGamePack };

export function getLevel(id, gameId = 'sql-harbor') {
  const pack = getGamePack(gameId);
  return pack.levels.find(level => level.id === id) || pack.levels[0];
}

export function gradeLevel(levelId, choice, gameId = 'sql-harbor', levelOverride = null) {
  const level = levelOverride || getLevel(levelId, gameId);
  if (level.mode !== 'choice') {
    return { accepted: false, message: 'Use Run & check SQL to grade this level.' };
  }
  if (!choice) return { accepted: false, message: 'Pick an answer first.' };
  if (choice === level.answer) return { accepted: true, message: level.success };
  return {
    accepted: false,
    message: level.feedback?.[choice] || 'Not quite. Run a query to double-check the table.'
  };
}

function serializeRow(row) {
  return JSON.stringify(row.map(value => (value === null ? null : String(value))));
}

export function gradeSqlResult(levelId, rawResult, gameId = 'sql-harbor', levelOverride = null) {
  const level = levelOverride || getLevel(levelId, gameId);
  const result = level.mode === 'mutation' ? rawResult?.verifyResult : rawResult;
  if (!result || !Array.isArray(result.columns)) {
    return { accepted: false, message: 'Run your SQL first.' };
  }

  if (level.expectedPlanIncludes) {
    const details = result.rows.map(r => String(r[r.length - 1] ?? '')).join(' | ');
    if (details.includes(level.expectedPlanIncludes)) {
      return { accepted: true, message: level.success };
    }
    return {
      accepted: false,
      message: 'Query plan did not use ' + level.expectedPlanIncludes + ' (plan: ' + details + ').'
    };
  }

  const actualCols = result.columns.map(col => col.toLowerCase());
  const expectedCols = level.expectedColumns.map(col => col.toLowerCase());
  if (actualCols.length !== expectedCols.length || actualCols.some((col, i) => col !== expectedCols[i])) {
    return {
      accepted: false,
      message: 'Expected columns: ' + level.expectedColumns.join(', ') + ' (got: ' + result.columns.join(', ') + ').'
    };
  }
  if (result.rows.length !== level.expectedRows.length) {
    return {
      accepted: false,
      message: 'Expected ' + level.expectedRows.length + ' row(s), got ' + result.rows.length + '.'
    };
  }
  const actualSerialized = result.rows.map(serializeRow);
  const expectedSerialized = level.expectedRows.map(serializeRow);
  if (level.ordered) {
    for (let i = 0; i < expectedSerialized.length; i++) {
      if (actualSerialized[i] !== expectedSerialized[i]) {
        return { accepted: false, message: 'Rows or row order do not match yet. Check your WHERE and ORDER BY.' };
      }
    }
  } else {
    const aSorted = [...actualSerialized].sort();
    const eSorted = [...expectedSerialized].sort();
    for (let i = 0; i < eSorted.length; i++) {
      if (aSorted[i] !== eSorted[i]) {
        return { accepted: false, message: 'The returned rows do not match the expected result.' };
      }
    }
  }
  return { accepted: true, message: level.success };
}

let active = null;

export function cancelQuery() {
  active?.stop(new Error('Query cancelled. Your query is safe.'));
}

export async function runQuery(sql, levelId = 1, gameId = 'sql-harbor', levelOverride = null) {
  cancelQuery();
  const level = levelOverride || getLevel(levelId, gameId);
  if (typeof sql !== 'string' || !sql.trim()) throw new Error('Write a SQL query first.');
  if (new TextEncoder().encode(sql).length > 8192) throw new Error('Keep queries under 8 KiB.');
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./sql-worker.js?v=5', import.meta.url));
    let timer;
    const job = {
      stop(error, result) {
        clearTimeout(timer);
        worker.terminate();
        if (active === job) active = null;
        if (error) reject(error);
        else resolve(result);
      }
    };
    active = job;
    timer = setTimeout(() => job.stop(new Error('The SQL engine could not load. Check the connection and run again.')), 20000);
    worker.onerror = () => job.stop(new Error('The SQL engine could not start. Reload the page and try again.'));
    worker.onmessage = ({ data }) => {
      if (active !== job) return;
      if (data.ready) {
        clearTimeout(timer);
        timer = setTimeout(() => job.stop(new Error('The query reached its two-second limit. Try a narrower query.')), 2000);
        worker.postMessage({
          sql,
          tables: level.tables,
          setupSql: level.setupSql || null,
          allowMutation: Boolean(level.allowMutation),
          verifySql: level.verifySql || null
        });
      } else if (data.error) {
        job.stop(new Error(data.error));
      } else {
        job.stop(null, data.result);
      }
    };
  });
}

export async function verifyPackSolutions(pack) {
  let checkedCount = 0;
  for (const level of pack?.levels || []) {
    if (typeof level.solutionSql !== 'string' || !level.solutionSql.trim()) continue;
    checkedCount += 1;
    try {
      const result = await runQuery(level.solutionSql, level.id, pack.id, level);
      if (level.mode === 'sql' || level.mode === 'mutation') {
        const verdict = gradeSqlResult(level.id, result, pack.id, level);
        if (!verdict.accepted) {
          return { ok: false, levelId: level.id, message: verdict.message };
        }
      }
    } catch (error) {
      return { ok: false, levelId: level.id, message: error.message || 'Query execution failed.' };
    }
  }
  return { ok: true, checkedCount };
}
