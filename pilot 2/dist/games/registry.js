import { GAME_PACK as SQL_HARBOR } from './sql-harbor.js?v=3';
import { GAME_PACK as SQL_VAULT } from './sql-vault.js?v=3';
import { GAME_PACK as SQL_SIGNAL } from './sql-signal.js?v=3';
import { DEFAULT_LIGHT_THEME, DEFAULT_DARK_THEME } from './template.js';

export const BUILTIN_GAMES = [SQL_SIGNAL, SQL_HARBOR, SQL_VAULT];
export const CUSTOM_STORAGE_KEY = 'sqlgames.custom.v1';
const IDENT_RE = /^[a-z_][a-z0-9_]*$/i;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function loadCustomGames() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAllGames() {
  return [...BUILTIN_GAMES, ...loadCustomGames()];
}

export const GAMES = BUILTIN_GAMES;

export function findGamePack(slug) {
  return getAllGames().find(game => game.id === slug);
}

export function getGamePack(slug) {
  return findGamePack(slug) || BUILTIN_GAMES[0];
}

function validateChapters(chapters) {
  if (!Array.isArray(chapters) || !chapters.length) return { error: '"chapters" must be a non-empty array.' };
  const chapterIds = new Set();
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    if (!isPlainObject(ch)) return { error: 'Chapter #' + (i + 1) + ' must be an object.' };
    if (!Number.isInteger(ch.id) || ch.id < 1) return { error: 'Chapter #' + (i + 1) + ' needs a positive integer "id".' };
    if (chapterIds.has(ch.id)) return { error: 'Duplicate chapter id ' + ch.id + '.' };
    if (!isNonEmptyString(ch.title)) return { error: 'Chapter ' + ch.id + ' needs a non-empty "title".' };
    chapterIds.add(ch.id);
  }
  return { chapterIds };
}

function validateTable(table, levelId) {
  if (!isPlainObject(table)) return 'Every entry in level ' + levelId + ' "tables" must be an object.';
  if (!isNonEmptyString(table.name) || !IDENT_RE.test(table.name.trim())) {
    return 'Level ' + levelId + ' has invalid table name "' + (table.name || '') + '".';
  }
  if (!Array.isArray(table.columns) || !table.columns.length) {
    return 'Table "' + table.name + '" in level ' + levelId + ' needs a non-empty "columns" array.';
  }
  const seenCols = new Set();
  for (const col of table.columns) {
    if (!isNonEmptyString(col) || !IDENT_RE.test(col.trim())) {
      return 'Table "' + table.name + '" in level ' + levelId + ' has invalid column name "' + col + '".';
    }
    const lower = col.trim().toLowerCase();
    if (seenCols.has(lower)) {
      return 'Table "' + table.name + '" in level ' + levelId + ' has duplicate column "' + col + '".';
    }
    seenCols.add(lower);
  }
  if (table.types !== undefined) {
    if (!Array.isArray(table.types) || table.types.length !== table.columns.length || table.types.some(t => !isNonEmptyString(t))) {
      return 'Table "' + table.name + '" in level ' + levelId + ' "types" must match "columns" length with SQL type names.';
    }
  }
  if (table.nullable !== undefined) {
    if (!Array.isArray(table.nullable) || table.nullable.length !== table.columns.length || table.nullable.some(n => typeof n !== 'boolean')) {
      return 'Table "' + table.name + '" in level ' + levelId + ' "nullable" must be a boolean[] matching "columns" length.';
    }
  }
  if (!Array.isArray(table.rows)) {
    return 'Table "' + table.name + '" in level ' + levelId + ' needs a "rows" array.';
  }
  const seenPk = new Set();
  for (let r = 0; r < table.rows.length; r++) {
    const row = table.rows[r];
    if (!Array.isArray(row) || row.length !== table.columns.length) {
      return 'Table "' + table.name + '" row #' + (r + 1) + ' in level ' + levelId + ' must have ' + table.columns.length + ' value(s).';
    }
    if (row[0] === null || row[0] === undefined) {
      return 'Table "' + table.name + '" row #' + (r + 1) + ' in level ' + levelId + ' has a NULL primary key (column 0).';
    }
    const pkKey = String(row[0]);
    if (seenPk.has(pkKey)) {
      return 'Table "' + table.name + '" in level ' + levelId + ' has duplicate primary key "' + row[0] + '".';
    }
    seenPk.add(pkKey);
    for (let c = 1; c < row.length; c++) {
      if (row[c] === null && table.nullable?.[c] !== true) {
        return 'Table "' + table.name + '" in level ' + levelId + ' has NULL in "' + table.columns[c] + '", so nullable[' + c + '] must be true.';
      }
    }
  }
  return null;
}

function validMutationChecks(checks) {
  if (!isPlainObject(checks)) return false;
  const validRows = rows => Array.isArray(rows) && rows.every(Array.isArray);
  const validCheck = row => isPlainObject(row) && isNonEmptyString(row.sql) && isNonEmptyString(row.message);
  if (checks.rows !== undefined && (!Array.isArray(checks.rows) ||
    !checks.rows.every(row => validCheck(row) && validRows(row.expected)))) return false;
  if (checks.upsert !== undefined && (!isPlainObject(checks.upsert) || !isNonEmptyString(checks.upsert.sql) ||
    !validRows(checks.upsert.before) || !validRows(checks.upsert.after))) return false;
  if (checks.plan !== undefined && !isNonEmptyString(checks.plan)) return false;
  if (checks.transactions !== undefined) {
    const tx = checks.transactions;
    if (!isPlainObject(tx) || !isNonEmptyString(tx.sql) || !Array.isArray(tx.steps) || !tx.steps.length ||
      !tx.steps.every(step => isPlainObject(step) && ['begin', 'commit', 'rollback'].includes(step.action) &&
        validRows(step.before) && isNonEmptyString(step.message))) return false;
  }
  if (checks.probes !== undefined && (!Array.isArray(checks.probes) ||
    !checks.probes.every(probe => validCheck(probe) && (probe.constraint === undefined
      ? isNonEmptyString(probe.readSql) && validRows(probe.rows)
      : ['NOT NULL', 'UNIQUE', 'CHECK'].includes(probe.constraint))))) return false;
  return true;
}

function validateLevel(lvl, index, chapterIds) {
  if (!isPlainObject(lvl)) return 'Level #' + (index + 1) + ' must be an object.';
  if (!Number.isInteger(lvl.id) || lvl.id < 1) return 'Level #' + (index + 1) + ' needs a positive integer "id".';
  if (lvl.id !== index + 1) return 'Level #' + (index + 1) + ' must have sequential id ' + (index + 1) + ' (got ' + lvl.id + ').';
  if (!Number.isInteger(lvl.chapter) || !chapterIds.has(lvl.chapter)) {
    return 'Level ' + lvl.id + ' references unknown chapter "' + lvl.chapter + '".';
  }
  if (!isNonEmptyString(lvl.title) || !isNonEmptyString(lvl.prompt)) {
    return 'Level ' + lvl.id + ' needs non-empty "title" and "prompt".';
  }
  if (!isNonEmptyString(lvl.success)) return 'Level ' + lvl.id + ' needs a non-empty "success" message.';
  if (lvl.starterSql !== undefined && typeof lvl.starterSql !== 'string') return 'Level ' + lvl.id + ' "starterSql" must be a string.';
  if (lvl.setupSql !== undefined && typeof lvl.setupSql !== 'string') return 'Level ' + lvl.id + ' "setupSql" must be a string.';
  if (lvl.solutionSql !== undefined && typeof lvl.solutionSql !== 'string') return 'Level ' + lvl.id + ' "solutionSql" must be a string.';
  if (lvl.mutationChecks !== undefined && (lvl.mode !== 'mutation' || !validMutationChecks(lvl.mutationChecks))) {
    return 'Level ' + lvl.id + ' has invalid additional checks for a writable puzzle.';
  }
  if (lvl.blocks !== undefined && (!Array.isArray(lvl.blocks) || lvl.blocks.some(b => typeof b !== 'string'))) {
    return 'Level ' + lvl.id + ' "blocks" must be an array of strings.';
  }
  if (lvl.hints !== undefined && (!Array.isArray(lvl.hints) || lvl.hints.some(h => typeof h !== 'string'))) {
    return 'Level ' + lvl.id + ' "hints" must be an array of strings.';
  }
  if (!Array.isArray(lvl.tables)) return 'Level ' + lvl.id + ' needs a "tables" array (can be []).';
  for (const table of lvl.tables) {
    const tableErr = validateTable(table, lvl.id);
    if (tableErr) return tableErr;
  }

  if (lvl.mode === 'choice') {
    if (!isNonEmptyString(lvl.question)) return 'Choice level ' + lvl.id + ' needs a non-empty "question".';
    if (!Array.isArray(lvl.choices) || !lvl.choices.length) return 'Choice level ' + lvl.id + ' needs a non-empty "choices" array.';
    for (const ch of lvl.choices) {
      if (!isPlainObject(ch) || !isNonEmptyString(ch.value) || !isNonEmptyString(ch.label)) {
        return 'Choice level ' + lvl.id + ' items in "choices" must have non-empty "value" and "label".';
      }
    }
    if (!isNonEmptyString(lvl.answer)) return 'Choice level ' + lvl.id + ' needs an "answer".';
    if (!lvl.choices.some(ch => ch.value === lvl.answer)) {
      return 'Choice level ' + lvl.id + ' answer "' + lvl.answer + '" does not match any choice value.';
    }
    if (lvl.feedback !== undefined && !isPlainObject(lvl.feedback)) {
      return 'Choice level ' + lvl.id + ' "feedback" must be an object.';
    }
  } else if (lvl.mode === 'sql' || lvl.mode === 'mutation') {
    if (lvl.mode === 'sql' && lvl.allowMutation === true) {
      return 'Level ' + lvl.id + ' uses mode "sql" so "allowMutation" cannot be true (use mode "mutation").';
    }
    if (lvl.mode === 'mutation') {
      if (lvl.allowMutation !== true) return 'Mutation level ' + lvl.id + ' must set "allowMutation": true.';
      if (!isNonEmptyString(lvl.verifySql)) return 'Mutation level ' + lvl.id + ' needs a non-empty "verifySql" query.';
    }
    if (lvl.expectedPlanIncludes !== undefined && lvl.expectedPlanIncludes !== '') {
      if (!isNonEmptyString(lvl.expectedPlanIncludes)) return 'Level ' + lvl.id + ' "expectedPlanIncludes" must be a non-empty string.';
    } else {
      if (!Array.isArray(lvl.expectedColumns) || !lvl.expectedColumns.length || lvl.expectedColumns.some(c => !isNonEmptyString(c))) {
        return 'SQL level ' + lvl.id + ' needs a non-empty "expectedColumns" array.';
      }
      if (!Array.isArray(lvl.expectedRows)) {
        return 'SQL level ' + lvl.id + ' needs an "expectedRows" 2D array.';
      }
      for (let r = 0; r < lvl.expectedRows.length; r++) {
        const row = lvl.expectedRows[r];
        if (!Array.isArray(row) || row.length !== lvl.expectedColumns.length) {
          return 'Level ' + lvl.id + ' expectedRows[' + r + '] must have ' + lvl.expectedColumns.length + ' value(s).';
        }
      }
    }
    if (lvl.ordered !== undefined && typeof lvl.ordered !== 'boolean') {
      return 'Level ' + lvl.id + ' "ordered" must be a boolean.';
    }
  } else {
    return 'Level ' + lvl.id + ' has unknown mode "' + lvl.mode + '" (use "choice", "sql", or "mutation").';
  }
  return null;
}

export function validateGamePack(pack) {
  if (!isPlainObject(pack)) return 'Template must be a JSON object.';
  if (!isNonEmptyString(pack.id)) return 'Missing string field: "id".';
  if (!/^[a-z0-9-]+$/i.test(pack.id)) return '"id" must use only letters, numbers, and hyphens.';
  if (BUILTIN_GAMES.some(g => g.id === pack.id)) return 'Game id "' + pack.id + '" is reserved for a built-in game.';
  if (!isNonEmptyString(pack.title)) return 'Missing string field: "title".';

  const { error: chapterErr, chapterIds } = validateChapters(pack.chapters);
  if (chapterErr) return chapterErr;
  if (!Array.isArray(pack.levels) || !pack.levels.length) return '"levels" must be a non-empty array.';

  const usedChapters = new Set();
  for (let i = 0; i < pack.levels.length; i++) {
    const err = validateLevel(pack.levels[i], i, chapterIds);
    if (err) return err;
    usedChapters.add(pack.levels[i].chapter);
  }

  for (const ch of pack.chapters) {
    if (!usedChapters.has(ch.id)) return 'Chapter ' + ch.id + ' ("' + ch.title + '") has no levels.';
  }
  return null;
}

export function saveCustomGame(pack) {
  const { _instructions, _themePresets, _note, isCloud, ownerId, authorName, voteCount, ...cleanPack } = pack;
  const baseTheme = cleanPack.theme?.dark ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME;
  const theme = {
    dark: Boolean(cleanPack.theme?.dark),
    sea: isNonEmptyString(cleanPack.theme?.sea) ? cleanPack.theme.sea.trim() : baseTheme.sea,
    ochre: isNonEmptyString(cleanPack.theme?.ochre) ? cleanPack.theme.ochre.trim() : baseTheme.ochre,
    red: isNonEmptyString(cleanPack.theme?.red) ? cleanPack.theme.red.trim() : baseTheme.red,
    paper: isNonEmptyString(cleanPack.theme?.paper) ? cleanPack.theme.paper.trim() : baseTheme.paper
  };
  const levels = (cleanPack.levels || []).map(lvl => {
    const { solutionSql, ...levelData } = lvl;
    return {
      skill: 'SQL',
      ...(lvl.mode === 'choice' ? { feedback: {} } : { ordered: false }),
      ...levelData,
      starterSql: typeof lvl.starterSql === 'string' ? lvl.starterSql : '',
      blocks: Array.isArray(lvl.blocks) ? lvl.blocks : [],
      hints: Array.isArray(lvl.hints) ? lvl.hints : []
    };
  });
  const normalized = {
    ...cleanPack,
    heroImage: isNonEmptyString(cleanPack.heroImage) ? cleanPack.heroImage.trim() : './games/default-banner.svg',
    heroAlt: isNonEmptyString(cleanPack.heroAlt) ? cleanPack.heroAlt.trim() : (cleanPack.title + ' banner'),
    badge: isNonEmptyString(cleanPack.badge) ? cleanPack.badge.trim() : 'Custom Game',
    tagline: isNonEmptyString(cleanPack.tagline) ? cleanPack.tagline.trim() : 'Custom SQL game',
    theme,
    levels,
    isCustom: true
  };
  const existing = loadCustomGames().filter(g => g.id !== normalized.id);
  existing.push(normalized);
  localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(existing));
  return normalized;
}

export function removeCustomGame(slug) {
  const remaining = loadCustomGames().filter(g => g.id !== slug);
  localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(remaining));
}
