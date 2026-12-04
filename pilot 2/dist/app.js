import { gradeLevel, gradeSqlResult, runQuery, cancelQuery } from './runtime.js?v=12';
import { findGamePack, validateGamePack } from './games/registry.js?v=12';
import { PREVIEW_KEY, progressKey, readProgress, resumeLevel, playUrl } from './progress.js?v=12';
import { createSqlEditor } from './vendor/codemirror-sql.js';
import { isCloudEnabled, fetchCommunityGameById } from './backend.js';

const byId = id => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const preview = params.get('preview') === '1';
const gameId = params.get('game') || 'sql-harbor';
const published = params.get('source') === 'community';
let pack = preview ? readPreview() : published ? null : findGamePack(gameId);

function readPreview() {
  try {
    const data = JSON.parse(sessionStorage.getItem(PREVIEW_KEY));
    return validateGamePack(data) ? null : data;
  } catch {
    return null;
  }
}

async function boot() {
  if (!pack && !preview && isCloudEnabled()) {
    try { pack = await fetchCommunityGameById(gameId); } catch { /* ignore */ }
  }
  if (!pack) {
    window.location.replace('./index.html?unavailable=' + encodeURIComponent(gameId));
  } else {
    initializeGame();
  }
}
boot();

function initializeGame() {
  // Apply per-game theme & metadata
  document.title = pack.title + ' · SQLGames';
  document.body.dataset.game = pack.id;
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
  byId('game-description').textContent = pack.tagline;
  byId('builtin-overview').hidden = preview || pack.isCustom;
  if (pack.heroImage) {
    const art = byId('game-art');
    art.alt = pack.heroAlt || '';
    art.addEventListener('error', () => { art.hidden = true; }, { once: true });
    art.src = pack.heroImage;
    art.hidden = false;
  }
  if (preview) {
    document.body.dataset.preview = 'true';
    byId('save-status').textContent = 'Preview only';
  }
  if (pack.theme?.paper) document.querySelector('meta[name="theme-color"]').content = pack.theme.paper;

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
  if (!preview) {
    try {
      state = { ...state, ...readProgress(pack) };
    } catch {
      unreadable = true;
    }
  }

  let lastResult = null;
  let editor = null;
  let queryVersion = 0;

  function save(changes = {}) {
    state = { ...state, ...changes };
    if (preview) return;
    try {
      if (unreadable) throw new Error('Saved progress could not be read.');
      localStorage.setItem(progressKey(pack), JSON.stringify(state));
      byId('save-status').textContent = 'Saved on device';
    } catch {
      byId('save-status').textContent = 'Save unavailable';
    }
  }

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function mobilePanel(name, focus = true) {
    const tab = document.querySelector('[data-panel="' + name + '"]');
    if (tab?.offsetWidth) {
      tab.click();
      if (focus) tab.focus();
    }
  }

  function activeLevel() {
    return pack.levels.find(level => level.id === state.currentLevel) || pack.levels[0];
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
    byId('current-chapter').textContent = pack.chapters.find(ch => ch.id === current.chapter)?.title || 'Levels';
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
      btn.addEventListener('click', () => {
        chapterBar.closest('details').open = false;
        openLevel(chLevels[0].id);
      });
      chapterBar.append(btn);
    }

    for (const level of pack.levels.filter(l => l.chapter === current.chapter)) {
      const isSolved = Boolean(state.solved[level.id]);
      const btn = el('button', String(level.id), 'level-pill');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Level ' + level.id + ': ' + level.title + (isSolved ? ' (solved)' : ''));
      btn.title = level.title + (isSolved ? ' (solved)' : '');
      if (level.id === current.id) btn.setAttribute('aria-current', 'step');
      if (isSolved) btn.dataset.solved = 'true';
      btn.addEventListener('click', () => openLevel(level.id));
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
  let blockCategories = [];

  function shuffleBlocks(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    if (shuffled.length > 1 && shuffled.every((item, index) => item === items[index])) {
      const other = shuffled.findIndex(item => item !== shuffled[0]);
      if (other > 0) [shuffled[0], shuffled[other]] = [shuffled[other], shuffled[0]];
    }
    return shuffled;
  }
  const CLAUSE_RE = /^(?:SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|JOIN|LEFT JOIN|RIGHT JOIN|FULL OUTER JOIN|ON|LIMIT|OFFSET|ASC|DESC|CASE|WHEN|THEN|ELSE|END|WITH|WITH RECURSIVE|UNION|UNION ALL|EXCEPT|INTERSECT|INSERT|UPDATE|DELETE|BEGIN|COMMIT|ROLLBACK|CREATE|ALTER|EXPLAIN|PRIMARY KEY|NOT NULL|UNIQUE|DEFAULT|CHECK)\b/i;

  function preparePieces(level) {
    const blocks = level.blocks || [];
    blockCategories = [
      { name: 'All', items: shuffleBlocks(blocks) },
      { name: 'Clauses', items: shuffleBlocks(blocks.filter(token => CLAUSE_RE.test(token.trim()))) },
      { name: 'Columns & Values', items: shuffleBlocks(blocks.filter(token => !CLAUSE_RE.test(token.trim()))) }
    ].filter(category => category.name === 'All' || category.items.length > 0);
    activeBlockTab = 'All';
  }

  function renderPieces() {
    const tabsEl = byId('pieces-tabs');
    const container = byId('pieces');
    tabsEl.replaceChildren();
    container.replaceChildren();
    const categories = blockCategories;
    if (!categories.some(c => c.name === activeBlockTab)) activeBlockTab = 'All';

    if (categories.length > 1) {
      for (const cat of categories) {
        const tab = el('button', cat.name);
        tab.type = 'button';
        tab.setAttribute('aria-pressed', String(cat.name === activeBlockTab));
        tab.dataset.category = cat.name;
        tab.addEventListener('click', () => {
          activeBlockTab = cat.name;
          renderPieces();
          [...tabsEl.children].find(button => button.dataset.category === activeBlockTab)?.focus();
        });
        tabsEl.append(tab);
      }
    }

    const visible = categories.find(c => c.name === activeBlockTab)?.items || [];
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
    target.removeAttribute('tabindex');
    target.removeAttribute('role');
    target.removeAttribute('aria-label');
    if (!lastResult) return;
    if (!lastResult.columns.length) {
      byId('query-status').textContent = 'No result table was returned.';
      return;
    }
    target.tabIndex = 0;
    target.setAttribute('role', 'region');
    target.setAttribute('aria-label', 'Query results');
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
    const isChoice = level.mode === 'choice';
    const isSolved = Boolean(state.solved[level.id]);
    const question = byId('answer-question');
    const choices = byId('choices');
    const note = byId('sql-check-note');
    const submit = byId('submit-answer');

    byId('panel-finding').hidden = !isChoice;
    document.querySelector('[data-panel="finding"]').hidden = !isChoice;
    byId('workspace').classList.toggle('graded-level', !isChoice);
    byId('run-label').textContent = isChoice ? 'Run query' : 'Run & check';
    byId('practice-note').hidden = level.mode !== 'mutation';
    question.textContent = isChoice ? level.question : '';
    choices.replaceChildren();
    note.hidden = isChoice;
    if (!isChoice) {
      const target = level.expectedPlanIncludes;
      note.replaceChildren(
        el('p', target ? 'Expected query plan' : 'Expected columns'),
        el('code', target || level.expectedColumns.join(', '))
      );
    }

    if (isChoice) {
      const selected = state.answers[level.id] || '';
      for (const choice of level.choices || []) {
        const label = el('label', '', 'choice-item');
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'level-answer';
        input.value = choice.value;
        input.checked = selected === choice.value;
        input.disabled = isSolved;
        input.addEventListener('change', () => {
          save({ answers: { ...state.answers, [level.id]: choice.value } });
          setFindingStatus('', '');
        });
        label.append(input, document.createTextNode(' ' + choice.label));
        choices.append(label);
      }
    }
    submit.disabled = isSolved;
    setFindingStatus(isChoice && isSolved ? level.success : '', isSolved ? 'ok' : '');
    renderCompletion(level);
  }

  function setFindingStatus(message, tone) {
    const status = byId('finding-status');
    status.textContent = message;
    status.dataset.tone = tone;
  }

  function renderCompletion(level) {
    const panel = level.mode === 'choice' ? byId('panel-finding') : byId('panel-records');
    const nextBox = byId('next-box');
    const completeBox = byId('complete-box');
    if (nextBox.parentElement !== panel) panel.append(nextBox, completeBox);

    const solved = Boolean(state.solved[level.id]);
    const next = pack.levels.find(item => item.id > level.id && !state.solved[item.id]);
    const remaining = pack.levels.some(item => !state.solved[item.id]);
    nextBox.hidden = !solved || !next;
    completeBox.hidden = !solved || Boolean(next);
    byId('next-level').textContent = next?.id === level.id + 1 ? 'Next level' : 'Next unsolved level';
    byId('continue-unsolved').hidden = !remaining;
    byId('completion-message').textContent = remaining
      ? 'You solved Level ' + level.id + '. Earlier levels are still open.'
      : pack.levels.length === 1
        ? 'You solved the puzzle in ' + pack.title + '.'
        : 'You solved all ' + pack.levels.length + ' levels in ' + pack.title + '.';
    byId('answer-from-results').hidden = level.mode !== 'choice' || !lastResult || solved;
  }

  function switchLevel(levelId) {
    queryVersion += 1;
    cancelQuery();
    save({ currentLevel: levelId });
    const level = activeLevel();
    if (!preview) history.replaceState(null, '', playUrl(pack, level.id) + location.hash);

    byId('level-skill').textContent = level.skill || 'SQL';
    byId('level-heading').textContent = level.title;
    byId('level-counter').textContent = 'Level ' + level.id + ' of ' + pack.levels.length;

    lastResult = null;
    renderResults();
    renderPrompt(level);
    hideResultBanner();
    byId('query-status').textContent = 'Run a query to see the results.';
    delete byId('query-status').dataset.tone;
    byId('run').disabled = false;
    byId('cancel').hidden = true;

    renderNavigation(level);
    renderSchema(level);
    mountEditor(level);
    preparePieces(level);
    renderPieces();
    renderHint(level);
    renderAnswerPanel(level);
  }

  function openLevel(levelId) {
    switchLevel(levelId);
    mobilePanel('query', false);
    byId('level-heading').focus();
  }

  function markSolved(level) {
    if (!state.solved[level.id]) {
      save({ solved: { ...state.solved, [level.id]: true } });
      renderNavigation(level);
    }
    renderAnswerPanel(level);
  }

  byId('answer-from-results').onclick = () => {
    mobilePanel('finding', false);
    byId('answer-heading').focus();
  };

  byId('submit-answer').onclick = () => {
    const level = activeLevel();
    const verdict = gradeLevel(level.id, state.answers[level.id] || '', pack.id, level);
    if (verdict.accepted) {
      markSolved(level);
      const next = !byId('next-box').hidden ? byId('next-level')
        : !byId('continue-unsolved').hidden ? byId('continue-unsolved')
          : preview ? byId('completion-message') : byId('complete-box').querySelector('a');
      next?.focus();
    } else {
      setFindingStatus(verdict.message, 'error');
    }
  };

  byId('next-level').onclick = () => {
    const next = pack.levels.find(item => item.id > state.currentLevel && !state.solved[item.id]);
    if (next) openLevel(next.id);
  };

  byId('continue-unsolved').onclick = () => openLevel(resumeLevel(pack, state));

  const resetDialog = byId('reset-dialog');
  byId('restart-all').onclick = () => {
    resetDialog.returnValue = '';
    resetDialog.showModal();
  };
  resetDialog.addEventListener('close', () => {
    if (resetDialog.returnValue !== 'reset') return;
    if (!preview) {
      try {
        localStorage.removeItem(progressKey(pack));
        unreadable = false;
      } catch {
        byId('save-status').textContent = 'Reset unavailable';
        return;
      }
    }
    state = defaultState();
    openLevel(pack.levels[0].id);
  });

  byId('cancel').onclick = cancelQuery;
  byId('run').onclick = async () => {
    if (byId('run').disabled) return;
    const level = activeLevel();
    const version = ++queryVersion;
    byId('run').disabled = true;
    byId('cancel').hidden = false;
    byId('answer-from-results').hidden = true;
    hideResultBanner();
    byId('query-status').textContent = 'Running SQL…';
    delete byId('query-status').dataset.tone;
    try {
      const result = await runQuery(editor?.getValue() || '', level.id, pack.id, level);
      if (version !== queryVersion) return;
      lastResult = result;
      renderResults();
      if (level.mode !== 'choice') {
        const verdict = gradeSqlResult(level.id, result, pack.id, level);
        if (verdict.accepted) markSolved(level);
        showResultBanner(verdict.message, verdict.accepted ? 'ok' : 'error');
      }
      renderCompletion(level);
    } catch (error) {
      if (version !== queryVersion) return;
      lastResult = null;
      renderResults();
      byId('query-status').textContent = error.message;
      byId('query-status').dataset.tone = 'error';
    } finally {
      if (version === queryVersion) {
        byId('run').disabled = false;
        byId('cancel').hidden = true;
        mobilePanel('records');
      }
    }
  };

  const requested = Number(params.get('level'));
  switchLevel(pack.levels.some(level => level.id === requested) ? requested : resumeLevel(pack, state));
  if (unreadable) byId('save-status').textContent = 'Save unavailable';
}
