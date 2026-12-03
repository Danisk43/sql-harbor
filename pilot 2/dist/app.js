import { LEVELS, getLevel, gradeLevel, runQuery, cancelQuery } from './runtime.js';

const byId = id => document.getElementById(id);
const STORAGE_KEY = 'sql-harbor.v2';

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

const history = {};
let lastResult = null;
const draft = byId('draft');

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

function levelHistory(id) {
  if (!history[id]) history[id] = [];
  return history[id];
}

function remember() {
  const stack = levelHistory(state.currentLevel);
  if (stack.at(-1) !== draft.value) stack.push(draft.value);
  if (stack.length > 100) stack.shift();
}

function setDraft(text, cursor = text.length) {
  remember();
  draft.value = text;
  draft.setSelectionRange(cursor, cursor);
  save({ drafts: { ...state.drafts, [state.currentLevel]: text } });
}

draft.addEventListener('beforeinput', remember);
draft.addEventListener('input', () => {
  save({ drafts: { ...state.drafts, [state.currentLevel]: draft.value } });
});
draft.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    byId('run').click();
  }
});

byId('clear').onclick = () => setDraft('');
byId('reset-sql').onclick = () => setDraft(activeLevel().starterSql);
byId('undo').onclick = () => {
  const stack = levelHistory(state.currentLevel);
  if (!stack.length) return;
  draft.value = stack.pop();
  save({ drafts: { ...state.drafts, [state.currentLevel]: draft.value } });
};

function renderLevelBar() {
  const bar = byId('level-bar');
  bar.replaceChildren();
  let solvedCount = 0;
  for (const level of LEVELS) {
    const isSolved = Boolean(state.solved[level.id]);
    if (isSolved) solvedCount += 1;
    const btn = el('button', (isSolved ? '✓ ' : '') + level.id + '. ' + level.title, 'level-pill');
    btn.type = 'button';
    if (level.id === state.currentLevel) btn.setAttribute('aria-current', 'step');
    if (isSolved) btn.dataset.solved = 'true';
    btn.addEventListener('click', () => switchLevel(level.id));
    bar.append(btn);
  }
  byId('progress-badge').textContent = solvedCount + ' / ' + LEVELS.length + ' solved';
}

function renderSchema(level) {
  const bar = byId('schema-bar');
  bar.replaceChildren();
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
    btn.addEventListener('click', () => {
      const left = draft.value.slice(0, draft.selectionStart);
      const right = draft.value.slice(draft.selectionEnd);
      const insert = (left && !/\s$/.test(left) ? ' ' : '') + token;
      setDraft(left + insert + (right && !/^\s/.test(right) ? ' ' : '') + right, left.length + insert.length);
    });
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
  byId('answer-question').innerHTML = '';
  byId('answer-question').append(el('strong', level.question));

  const container = byId('choices');
  container.replaceChildren();
  const isSolved = Boolean(state.solved[level.id]);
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
    container.append(label);
  }

  byId('submit-answer').disabled = isSolved;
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
      ? '<strong>All 5 levels solved!</strong> You solved the mystery of Bell Island and School Steps.'
      : '<strong>Level 5 solved!</strong> You can finish the remaining levels in the bar above.';
  }
}

function switchLevel(levelId) {
  cancelQuery();
  save({ currentLevel: levelId });
  const level = activeLevel();

  byId('level-eyebrow').textContent = 'Level ' + level.id + ' · ' + level.skill;
  byId('level-heading').textContent = level.title;
  byId('level-counter').textContent = 'Level ' + level.id + ' of ' + LEVELS.length;
  byId('level-prompt').textContent = level.prompt;

  draft.value = state.drafts[level.id] ?? level.starterSql;
  lastResult = null;
  byId('results').replaceChildren();
  byId('query-status').textContent = 'Click Run query to see the table.';
  delete byId('query-status').dataset.tone;

  renderLevelBar();
  renderSchema(level);
  renderPieces(level);
  renderHint(level);
  renderAnswerPanel(level);
}

byId('submit-answer').onclick = () => {
  const level = activeLevel();
  const choice = state.answers[level.id] || '';
  const verdict = gradeLevel(level.id, choice);
  const status = byId('finding-status');
  status.textContent = verdict.message;
  if (verdict.accepted) {
    status.dataset.tone = 'ok';
    save({ solved: { ...state.solved, [level.id]: true } });
    renderLevelBar();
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
  const level = activeLevel();
  byId('run').disabled = true;
  byId('cancel').hidden = false;
  byId('query-status').textContent = 'Running query…';
  delete byId('query-status').dataset.tone;
  try {
    lastResult = await runQuery(draft.value, level.id);
    renderResults();
    mobilePanel('records');
  } catch (error) {
    lastResult = null;
    renderResults();
    byId('query-status').textContent = error.message;
    byId('query-status').dataset.tone = 'error';
    mobilePanel('records');
  } finally {
    byId('run').disabled = false;
    byId('cancel').hidden = true;
  }
};

switchLevel(state.currentLevel);
if (unreadable) byId('save-status').textContent = 'Save unavailable';
