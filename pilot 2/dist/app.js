import { getGamePack, getLevel, gradeLevel, gradeSqlResult, runQuery, cancelQuery } from './runtime.js';
import { createSqlEditor } from './vendor/codemirror-sql.js';

const byId = id => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const pack = getGamePack(params.get('game') || 'sql-harbor');
const STORAGE_KEY = 'sqlgames.' + pack.id + '.v1';

// Apply per-game theme & metadata
document.title = pack.title + ' · SQLGames';
if (pack.theme) {
  const root = document.documentElement.style;
  const bodyStyle = document.body.style;
  if (pack.theme.dark) document.body.dataset.theme = 'dark';
  for (const [key, prop] of [['sea', '--sea'], ['ochre', '--ochre'], ['red', '--red'], ['paper', '--paper']]) {
    if (pack.theme[key]) {
      root.setProperty(prop, pack.theme[key]);
      bodyStyle.setProperty(prop, pack.theme[key]);
    }
  }
}
byId('brand-title').textContent = pack.title;
byId('footer-title').textContent = pack.title;
byId('case-title').innerHTML = '';
byId('case-title').append(document.createTextNode(pack.title), el('span', '.'));
byId('hero-badge').innerHTML = '<span class="rule"></span>' + pack.badge + ' · ' + pack.levels.length + ' Levels';
byId('hero-tagline').textContent = pack.tagline;
byId('hero-img').src = pack.heroImage;
byId('hero-img').alt = pack.heroAlt;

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
  return getLevel(state.currentLevel, pack.id);
}

function mountEditor(level) {
  const host = byId('editor-host');
  if (editor) editor.destroy();
  const schema = {};
  for (const table of level.tables) schema[table.name] = table.columns;
  const doc = state.drafts[level.id] ?? (level.starterSql || '');
  editor = createSqlEditor({
    parent: host,
    doc,
    schema,
    onChange: text => save({ drafts: { ...state.drafts, [level.id]: text } }),
    onRun: () => byId('run').click()
  });
}

byId('clear').onclick = () => { editor?.setValue(''); editor?.focus(); };
byId('reset-sql').onclick = () => { editor?.setValue(activeLevel().starterSql || ''); editor?.focus(); };
byId('undo').onclick = () => editor?.undo();

function renderNavigation(current) {
  const chapterBar = byId('chapter-bar');
  const levelBar = byId('level-bar');
  chapterBar.replaceChildren();
  levelBar.replaceChildren();

  const totalSolved = pack.levels.filter(l => state.solved[l.id]).length;
  byId('progress-badge').textContent = totalSolved + ' / ' + pack.levels.length + ' solved';

  for (const ch of pack.chapters) {
    const chLevels = pack.levels.filter(l => l.chapter === ch.id);
    if (!chLevels.length) continue;
    const chSolved = chLevels.filter(l => state.solved[l.id]).length;
    const btn = el('button', ch.id + '. ' + ch.title + ' (' + chSolved + '/' + chLevels.length + ')', 'chapter-pill');
    btn.type = 'button';
    if (ch.id === current.chapter) btn.setAttribute('aria-current', 'true');
    if (chSolved === chLevels.length) btn.dataset.solved = 'true';
    btn.addEventListener('click', () => switchLevel(chLevels[0].id));
    chapterBar.append(btn);
  }

  for (const level of pack.levels.filter(l => l.chapter === current.chapter)) {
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

function renderPrompt(level) {
  const target = byId('level-prompt');
  target.replaceChildren();
  const tableNames = new Set(level.tables.map(t => t.name));
  const colNames = new Set(level.tables.flatMap(t => t.columns));
  const tokens = [...tableNames, ...colNames].sort((a, b) => b.length - a.length);
  if (!tokens.length) {
    target.textContent = level.prompt;
    return;
  }
  const escaped = tokens.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp('\\b(' + escaped.join('|') + ')\\b', 'g');
  let lastIndex = 0;
  for (const match of level.prompt.matchAll(regex)) {
    if (match.index > lastIndex) {
      target.append(document.createTextNode(level.prompt.slice(lastIndex, match.index)));
    }
    const word = match[1];
    const cls = tableNames.has(word) ? 'pill-table' : 'pill-col';
    target.append(el('span', word, cls));
    lastIndex = match.index + word.length;
  }
  if (lastIndex < level.prompt.length) {
    target.append(document.createTextNode(level.prompt.slice(lastIndex)));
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
    const tblBtn = el('button', table.name, 'schema-token is-table');
    tblBtn.type = 'button';
    tblBtn.title = 'Insert table ' + table.name;
    tblBtn.addEventListener('click', () => editor?.insertToken(table.name));
    chip.append(tblBtn, document.createTextNode(':'));
    for (const col of table.columns) {
      const colBtn = el('button', col, 'schema-token');
      colBtn.type = 'button';
      colBtn.title = 'Insert column ' + col;
      colBtn.addEventListener('click', () => editor?.insertToken(col));
      chip.append(colBtn);
    }
    bar.append(chip);
  }
}

let activeBlockTab = 'All';
const CLAUSE_RE = /^(?:SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|JOIN|LEFT JOIN|RIGHT JOIN|FULL OUTER JOIN|ON|LIMIT|OFFSET|ASC|DESC|CASE|WHEN|THEN|ELSE|END|WITH|WITH RECURSIVE|UNION|UNION ALL|EXCEPT|INTERSECT|INSERT|UPDATE|DELETE|BEGIN|COMMIT|ROLLBACK|CREATE|ALTER|EXPLAIN|PRIMARY KEY|NOT NULL|UNIQUE|DEFAULT|CHECK)\b/i;

function renderPieces(level) {
  const tabsEl = byId('pieces-tabs');
  const container = byId('pieces');
  tabsEl.replaceChildren();
  container.replaceChildren();

  const blocks = level.blocks || [];
  const clauses = blocks.filter(t => CLAUSE_RE.test(t.trim()));
  const values = blocks.filter(t => !CLAUSE_RE.test(t.trim()));
  const categories = [
    { name: 'All', items: blocks },
    { name: 'Clauses', items: clauses },
    { name: 'Columns & Values', items: values }
  ].filter(cat => cat.name === 'All' || cat.items.length > 0);

  if (!categories.some(c => c.name === activeBlockTab)) activeBlockTab = 'All';

  if (categories.length > 1) {
    for (const cat of categories) {
      const tab = el('button', cat.name);
      tab.type = 'button';
      tab.role = 'tab';
      tab.setAttribute('aria-selected', String(cat.name === activeBlockTab));
      tab.addEventListener('click', () => {
        activeBlockTab = cat.name;
        renderPieces(level);
      });
      tabsEl.append(tab);
    }
  }

  const visible = categories.find(c => c.name === activeBlockTab)?.items || blocks;
  for (const token of visible) {
    const btn = el('button', token);
    btn.type = 'button';
    btn.addEventListener('click', () => editor?.insertToken(token));
    container.append(btn);
  }
}

function showResultBanner(message, tone) {
  const banner = byId('result-banner');
  if (!banner) return;
  banner.textContent = message;
  banner.dataset.tone = tone;
  banner.hidden = false;
}

function hideResultBanner() {
  const banner = byId('result-banner');
  if (!banner) return;
  banner.hidden = true;
  banner.textContent = '';
  delete banner.dataset.tone;
}

function renderHint(level) {
  const hints = level.hints || [];
  const count = state.hints[level.id] || 0;
  byId('hint-text').textContent = count > 0 ? (hints[count - 1] || '') : '';
  byId('hint').disabled = count >= hints.length;
}

byId('hint').onclick = () => {
  const level = activeLevel();
  const hints = level.hints || [];
  const next = Math.min((state.hints[level.id] || 0) + 1, hints.length);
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
    for (const choice of (level.choices || [])) {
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

  const allSolved = pack.levels.every(item => state.solved[item.id]);
  const levelIdx = pack.levels.findIndex(item => item.id === level.id);
  const hasNext = levelIdx >= 0 && levelIdx < pack.levels.length - 1;
  byId('next-box').hidden = !(isSolved && hasNext);
  byId('complete-box').hidden = !(isSolved && !hasNext);
  if (isSolved && !hasNext) {
    byId('complete-box').querySelector('p').innerHTML = allSolved
      ? '<strong>All ' + pack.levels.length + ' levels solved!</strong> You completed ' + pack.title + '.'
      : '<strong>Level ' + level.id + ' solved!</strong> You can finish the remaining levels in the chapters above.';
  }
}

function switchLevel(levelId) {
  cancelQuery();
  save({ currentLevel: levelId });
  const level = activeLevel();

  const modeTag = level.mode === 'mutation' ? ' · Writable Sandbox' : (level.mode === 'sql' ? ' · SQL-Verified' : '');
  byId('level-eyebrow').textContent = 'Level ' + level.id + ' · ' + level.skill + modeTag;
  byId('level-heading').textContent = level.title;
  byId('level-counter').textContent = 'Level ' + level.id + ' of ' + pack.levels.length;
  renderPrompt(level);
  byId('start').textContent = level.id === 1 ? 'Play Level 1' : 'Continue Level ' + level.id;

  lastResult = null;
  byId('results').replaceChildren();
  hideResultBanner();
  byId('query-status').textContent = 'Click Run query to see the table.';
  delete byId('query-status').dataset.tone;

  renderNavigation(level);
  renderSchema(level);
  mountEditor(level);
  activeBlockTab = 'All';
  renderPieces(level);
  renderHint(level);
  renderAnswerPanel(level);
}

async function executeCurrentQuery() {
  const level = activeLevel();
  const sqlText = editor ? editor.getValue() : '';
  byId('run').disabled = true;
  byId('cancel').hidden = false;
  hideResultBanner();
  byId('query-status').textContent = 'Running SQL…';
  delete byId('query-status').dataset.tone;
  try {
    lastResult = await runQuery(sqlText, level.id, pack.id);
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
      const errMsg = byId('query-status').textContent;
      status.textContent = errMsg;
      status.dataset.tone = 'error';
      showResultBanner(errMsg, 'error');
      return;
    }
    const verdict = gradeSqlResult(level.id, result, pack.id);
    status.textContent = verdict.message;
    if (verdict.accepted) {
      status.dataset.tone = 'ok';
      showResultBanner(verdict.message, 'ok');
      save({ solved: { ...state.solved, [level.id]: true } });
      renderNavigation(level);
      renderAnswerPanel(level);
    } else {
      status.dataset.tone = 'error';
      showResultBanner(verdict.message, 'error');
    }
    return;
  }

  const choice = state.answers[level.id] || '';
  const verdict = gradeLevel(level.id, choice, pack.id);
  status.textContent = verdict.message;
  if (verdict.accepted) {
    status.dataset.tone = 'ok';
    showResultBanner(verdict.message, 'ok');
    save({ solved: { ...state.solved, [level.id]: true } });
    renderNavigation(level);
    renderAnswerPanel(level);
  } else {
    status.dataset.tone = 'error';
    showResultBanner(verdict.message, 'error');
  }
};

byId('next-level').onclick = () => {
  const idx = pack.levels.findIndex(item => item.id === state.currentLevel);
  const nextLevel = idx >= 0 ? pack.levels[idx + 1] : null;
  const nextId = nextLevel ? nextLevel.id : state.currentLevel;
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
