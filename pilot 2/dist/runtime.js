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
    return { accepted: false, message: 'Use Run & check to grade this level.' };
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
  if (level.mode === 'mutation' && rawResult?.checkError) {
    return { accepted: false, message: rawResult.checkError };
  }
  const result = level.mode === 'mutation' ? rawResult?.verifyResult : rawResult;
  if (!result || !Array.isArray(result.columns)) {
    return { accepted: false, message: 'Run your SQL first.' };
  }

  if (level.expectedPlanIncludes) {
    const details = result.rows.map(r => String(r[r.length - 1] ?? '')).join(' | ');
    if (details.toLowerCase().includes(level.expectedPlanIncludes.toLowerCase())) {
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
      message: 'Expected columns: ' + level.expectedColumns.join(', ') + '. Your columns: ' + result.columns.join(', ') + '. Check aliases and column order.'
    };
  }
  if (result.rows.length !== level.expectedRows.length) {
    return {
      accepted: false,
      message: 'Expected ' + level.expectedRows.length + (level.expectedRows.length === 1 ? ' row' : ' rows') +
        '. Your query returned ' + result.rows.length + '.'
    };
  }
  const actualSerialized = result.rows.map(serializeRow);
  const expectedSerialized = level.expectedRows.map(serializeRow);
  const remaining = new Map();
  for (const row of expectedSerialized) remaining.set(row, (remaining.get(row) || 0) + 1);
  for (const [index, row] of actualSerialized.entries()) {
    const count = remaining.get(row) || 0;
    if (!count) {
      return {
        accepted: false,
        message: 'Row ' + (index + 1) + ' contains unexpected values or appears too many times. Check filters, joins, and duplicates.'
      };
    }
    remaining.set(row, count - 1);
  }
  if (level.ordered) {
    const mismatch = actualSerialized.findIndex((row, index) => row !== expectedSerialized[index]);
    if (mismatch !== -1) {
      return { accepted: false, message: 'The values match, but the order first differs at row ' + (mismatch + 1) + '. Check ORDER BY and how ties are sorted.' };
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
    const worker = new Worker(new URL('./sql-worker.js?v=6', import.meta.url));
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
          verifySql: level.verifySql || null,
          mutationChecks: level.mutationChecks || null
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
