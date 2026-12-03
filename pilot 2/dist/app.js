import { CHAPTERS, LEVELS, getLevel, gradeLevel, gradeSqlResult, runQuery, cancelQuery } from './runtime.js';
import { createSqlEditor } from './vendor/codemirror-sql.js';

const byId = id => document.getElementById(id);
const STORAGE_KEY = 'sql-harbor.v4';

function defaultState() {
  return {
    currentLevel: 1,
    drafts: {},
    hints: {},
    answers: {},
    solved: {}
  };
}

let state = defaultState();
let unreadable = false;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      state = { ...defaultState(), ...parsed };
    }
  }
} catch {
  unreadable = true;
}

let lastResult = null;
let editor = null;

function save(changes = {}) {
  const next = { ...state, ...changes };
  try {
    if (unreadable) throw Error();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    byId('save-status').textContent = 'Saved on device';
  } catch {
    byId('save-status').textContent = 'Save unavailable';
  }
  state = next;
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function mobilePanel(name) {
  const tab = document.querySelector('[data-panel="' + name + '"]');
  if (tab?.offsetWidth) {
    tab.click();
    tab.focus();
  }
}

function activeLevel() {
  return getLevel(state.currentLevel);
}

function mountEditor(level) {
  const host = byId('editor-host');
  if (editor) editor.destroy();
  const schema = {};
  for (const table of level.tables) schema[table.name] = table.columns;
  const doc = state.drafts[level.id] ?? level.starterSql;
  editor = createSqlEditor({
    parent: host,
    doc,
    schema,
    onChange: text => save({ drafts: { ...state.drafts, [level.id]: text } }),
    onRun: () => byId('run').click()
  });
}

byId('clear').onclick = () => { editor?.setValue(''); editor?.focus(); };
byId('reset-sql').onclick = () => { editor?.setValue(activeLevel().starterSql); editor?.focus(); };
byId('undo').onclick = () => editor?.undo();

function renderNavigation(current) {
  const chapterBar = byId('chapter-bar');
  const levelBar = byId('level-bar');
  chapterBar.replaceChildren();
  levelBar.replaceChildren();

  const totalSolved = LEVELS.filter(l => state.solved[l.id]).length;
  byId('progress-badge').textContent = totalSolved + ' / ' + LEVELS.length + ' solved';

  for (const ch of CHAPTERS) {
    const chLevels = LEVELS.filter(l => l.chapter === ch.id);
    const chSolved = chLevels.filter(l => state.solved[l.id]).length;
    const btn = el('button', ch.id + '. ' + ch.title + ' (' + chSolved + '/' + chLevels.length + ')', 'chapter-pill');
    btn.type = 'button';
    if (ch.id === current.chapter) btn.setAttribute('aria-current', 'true');
    if (chSolved === chLevels.length) btn.dataset.solved = 'true';
    btn.addEventListener('click', () => switchLevel(chLevels[0].id));
    chapterBar.append(btn);
  }

  for (const level of LEVELS.filter(l => l.chapter === current.chapter)) {
    const isSolved = Boolean(state.solved[level.id]);
    const prefix = isSolved ? '✓ ' : (level.mode === 'mutation' ? 'Write · ' : (level.mode === 'sql' ? 'SQL · ' : ''));
    const btn = el('button', prefix + level.id + '. ' + level.title, 'level-pill');
    btn.type = 'button';
    if (level.id === current.id) btn.setAttribute('aria-current', 'step');
    if (isSolved) btn.dataset.solved = 'true';
    btn.addEventListener('click', () => switchLevel(level.id));
    levelBar.append(btn);
  }
}

function renderSchema(level) {
  const bar = byId('schema-bar');
  bar.replaceChildren();
  if (!level.tables.length) {
    const chip = el('div', '', 'schema-chip');
    chip.append(el('strong', 'Empty database: '), el('code', 'Create your own table below'));
    bar.append(chip);
    return;
  }
  for (const table of level.tables) {
    const chip = el('div', '', 'schema-chip');
    chip.append(el('strong', table.name + ': '));
    chip.append(el('code', table.columns.join(', ')));
    bar.append(chip);
  }
}

function renderPieces(level) {
  const container = byId('pieces');
  container.replaceChildren();
  for (const token of level.blocks) {
    const btn = el('button', token);
    btn.type = 'button';
    btn.addEventListener('click', () => editor?.insertToken(token));
    container.append(btn);
  }
}

function renderHint(level) {
  const count = state.hints[level.id] || 0;
  byId('hint-text').textContent = count > 0 ? (level.hints[count - 1] || '') : '';
  byId('hint').disabled = count >= level.hints.length;
}

byId('hint').onclick = () => {
  const level = activeLevel();
  const next = Math.min((state.hints[level.id] || 0) + 1, level.hints.length);
  save({ hints: { ...state.hints, [level.id]: next } });
  renderHint(level);
};

function renderResults() {
  const target = byId('results');
  target.replaceChildren();
  if (!lastResult) return;
  const table = el('table');
  const head = table.createTHead().insertRow();
  for (const col of lastResult.columns) {
    const th = el('th', col);
    th.scope = 'col';
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of lastResult.rows) {
    const tr = body.insertRow();
    for (const val of row) tr.insertCell().textContent = val ?? 'NULL';
  }
  target.append(table);
  byId('query-status').textContent =
    lastResult.rows.length + (lastResult.rows.length === 1 ? ' row.' : ' rows.') +
    (lastResult.truncated ? ' Showing first 100 rows.' : '');
  delete byId('query-status').dataset.tone;
}

function renderAnswerPanel(level) {
  const isSolved = Boolean(state.solved[level.id]);
  const question = byId('answer-question');
  const choicesEl = byId('choices');
  const noteEl = byId('sql-check-note');
  const submitBtn = byId('submit-answer');

  question.replaceChildren();
  choicesEl.replaceChildren();

  if (level.mode === 'sql' || level.mode === 'mutation') {
    question.append(el('strong', level.mode === 'mutation' ? 'Writable Sandbox (DML / DDL)' : 'SQL-Verified Level'));
    choicesEl.hidden = true;
    noteEl.hidden = false;
    if (level.expectedPlanIncludes) {
      noteEl.replaceChildren(
        el('p', 'Expected query plan: '),
        el('code', level.expectedPlanIncludes)
      );
    } else {
      noteEl.replaceChildren(
        el('p', 'Expected columns: '),
        el('code', level.expectedColumns.join(', '))
      );
    }
    submitBtn.textContent = level.mode === 'mutation' ? 'Run & verify DB' : 'Run & check SQL';
    submitBtn.disabled = false;
  } else {
    question.append(el('strong', level.question));
    choicesEl.hidden = false;
    noteEl.hidden = true;
    const selected = state.answers[level.id] || '';
    for (const choice of level.choices) {
      const label = el('label', '', 'choice-item');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'level-answer';
      input.value = choice.value;
      input.checked = selected === choice.value;
      input.disabled = isSolved;
      input.addEventListener('change', () => {
        save({ answers: { ...state.answers, [level.id]: choice.value } });
        byId('finding-status').textContent = '';
        delete byId('finding-status').dataset.tone;
      });
      label.append(input, document.createTextNode(' ' + choice.label));
      choicesEl.append(label);
    }
    submitBtn.textContent = 'Submit answer';
    submitBtn.disabled = isSolved;
  }

  const status = byId('finding-status');
  if (isSolved) {
    status.textContent = level.success;
    status.dataset.tone = 'ok';
  } else {
    status.textContent = '';
    delete status.dataset.tone;
  }

  const allSolved = LEVELS.every(item => state.solved[item.id]);
  const hasNext = level.id < LEVELS.length;
  byId('next-box').hidden = !(isSolved && hasNext);
  byId('complete-box').hidden = !(isSolved && !hasNext);
  if (isSolved && !hasNext) {
    byId('complete-box').querySelector('p').innerHTML = allSolved
      ? '<strong>All ' + LEVELS.length + ' levels solved!</strong> You completed the full SQL Harbor curriculum.'
      : '<strong>Level ' + LEVELS.length + ' solved!</strong> You can finish the remaining levels in the chapters above.';
  }
}

function switchLevel(levelId) {
  cancelQuery();
  save({ currentLevel: levelId });
  const level = activeLevel();

  const modeTag = level.mode === 'mutation' ? ' · Writable Sandbox' : (level.mode === 'sql' ? ' · SQL-Verified' : '');
  byId('level-eyebrow').textContent = 'Level ' + level.id + ' · ' + level.skill + modeTag;
  byId('level-heading').textContent = level.title;
  byId('level-counter').textContent = 'Level ' + level.id + ' of ' + LEVELS.length;
  byId('level-prompt').textContent = level.prompt;

  lastResult = null;
  byId('results').replaceChildren();
  byId('query-status').textContent = 'Click Run query to see the table.';
  delete byId('query-status').dataset.tone;

  renderNavigation(level);
  renderSchema(level);
  mountEditor(level);
  renderPieces(level);
  renderHint(level);
  renderAnswerPanel(level);
}

async function executeCurrentQuery() {
  const level = activeLevel();
  const sqlText = editor ? editor.getValue() : '';
  byId('run').disabled = true;
  byId('cancel').hidden = false;
  byId('query-status').textContent = 'Running SQL…';
  delete byId('query-status').dataset.tone;
  try {
    lastResult = await runQuery(sqlText, level.id);
    renderResults();
    return lastResult;
  } catch (error) {
    lastResult = null;
    renderResults();
    byId('query-status').textContent = error.message;
    byId('query-status').dataset.tone = 'error';
    return null;
  } finally {
    byId('run').disabled = false;
    byId('cancel').hidden = true;
  }
}

byId('submit-answer').onclick = async () => {
  const level = activeLevel();
  const status = byId('finding-status');

  if (level.mode === 'sql' || level.mode === 'mutation') {
    const result = await executeCurrentQuery();
    if (!result) {
      status.textContent = byId('query-status').textContent;
      status.dataset.tone = 'error';
      return;
    }
    const verdict = gradeSqlResult(level.id, result);
    status.textContent = verdict.message;
    if (verdict.accepted) {
      status.dataset.tone = 'ok';
      save({ solved: { ...state.solved, [level.id]: true } });
      renderNavigation(level);
      renderAnswerPanel(level);
    } else {
      status.dataset.tone = 'error';
    }
    return;
  }

  const choice = state.answers[level.id] || '';
  const verdict = gradeLevel(level.id, choice);
  status.textContent = verdict.message;
  if (verdict.accepted) {
    status.dataset.tone = 'ok';
    save({ solved: { ...state.solved, [level.id]: true } });
    renderNavigation(level);
    renderAnswerPanel(level);
  } else {
    status.dataset.tone = 'error';
  }
};

byId('next-level').onclick = () => {
  const nextId = Math.min(state.currentLevel + 1, LEVELS.length);
  switchLevel(nextId);
  mobilePanel('query');
};

byId('restart-all').onclick = () => {
  save({ currentLevel: 1, solved: {}, answers: {}, hints: {}, drafts: {} });
  switchLevel(1);
  mobilePanel('query');
};

byId('cancel').onclick = cancelQuery;
byId('run').onclick = async () => {
  await executeCurrentQuery();
  mobilePanel('records');
};

switchLevel(state.currentLevel);
if (unreadable) byId('save-status').textContent = 'Save unavailable';
