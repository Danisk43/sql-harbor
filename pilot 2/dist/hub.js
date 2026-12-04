import { BUILTIN_GAMES, loadCustomGames, getGamePack, validateGamePack, saveCustomGame, removeCustomGame } from './games/registry.js?v=10';
import { buildGameTemplate, buildExamplePack, DEFAULT_LIGHT_THEME, DEFAULT_DARK_THEME } from './games/template.js';
import { runQuery, verifyPackSolutions } from './runtime.js?v=10';
import { PREVIEW_KEY, playUrl, readProgress, resumeLevel } from './progress.js';

const prebuiltGrid = document.getElementById('prebuilt-grid');
const communityGrid = document.getElementById('community-grid');
const totalEl = document.getElementById('hub-total');
const VOTES_KEY = 'sqlgames.votes.v1';
const statusEl = document.getElementById('hub-status');
const downloadBtn = document.getElementById('download-template');
const exampleBtn = document.getElementById('download-example');
const uploadInput = document.getElementById('upload-template');
const uploadOpen = document.getElementById('upload-open');
const creatorOpen = document.getElementById('creator-open');
const undoRemove = document.getElementById('undo-remove');
uploadOpen.addEventListener('click', () => uploadInput.click());
const copyPromptBtn = document.getElementById('copy-llm-prompt');
const promptBox = document.getElementById('llm-prompt-box');

copyPromptBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptBox?.textContent || '');
    copyPromptBtn.textContent = 'Copied!';
    setTimeout(() => { copyPromptBtn.textContent = 'Copy prompt'; }, 1800);
  } catch {
    copyPromptBtn.textContent = 'Select & copy manually';
  }
});

const uploadDialog = document.getElementById('upload-dialog');
const uploadForm = document.getElementById('upload-form');
const uploadCancel = document.getElementById('upload-cancel');
const customThemeBox = document.getElementById('custom-theme-box');
const customImageBox = document.getElementById('custom-image-box');
const customImageUrl = document.getElementById('custom-image-url');
const customImageFile = document.getElementById('custom-image-file');

let pendingPack = null;
let removedGame = null;
let uploadedImageFile = null;

function showStatus(message, tone = 'ok') {
  statusEl.textContent = message;
  statusEl.dataset.tone = tone;
  statusEl.hidden = false;
}

function gameProgress(game) {
  let progress;
  try { progress = readProgress(game); }
  catch { progress = {}; }
  return {
    solvedCount: game.levels.filter(level => progress.solved?.[level.id]).length,
    currentLevel: resumeLevel(game, progress),
    hasStarted: game.levels.some(level => progress.solved?.[level.id] || progress.drafts?.[level.id] ||
      (level.id !== game.levels[0].id && level.id === progress.currentLevel))
  };
}


function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function readVotes() {
  try {
    const raw = localStorage.getItem(VOTES_KEY);
    const votes = raw ? JSON.parse(raw) : null;
    return votes && typeof votes === 'object' && !Array.isArray(votes) ? votes : {};
  } catch {
    return {};
  }
}

function voteFor(votes, id) {
  return Object.hasOwn(votes, id) ? votes[id] : { count: 0, voted: false };
}

function toggleVote(gameId) {
  const votes = readVotes();
  const entry = voteFor(votes, gameId);
  const nextVoted = !entry.voted;
  votes[gameId] = {
    count: Math.max(0, entry.count + (nextVoted ? 1 : -1)),
    voted: nextVoted
  };
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  } catch {
    showStatus('Your browser could not save this vote. Free up space or enable local storage.', 'error');
    return;
  }
  renderGrid();
  cardFor(gameId)?.querySelector('.upvote-btn').focus();
}

function cardFor(id) {
  return [...communityGrid.children].find(card => card.dataset.game === id);
}

undoRemove.addEventListener('click', () => {
  if (!removedGame) return;
  if (loadCustomGames().some(game => game.id === removedGame.id)) {
    showStatus('A game with that ID is already in the library. The import was kept.', 'error');
    return;
  }
  try {
    const game = saveCustomGame(removedGame);
    removedGame = null;
    undoRemove.hidden = true;
    renderGrid();
    showStatus('Restored “' + game.title + '”.');
    cardFor(game.id)?.querySelector('.game-cta').focus();
  } catch {
    showStatus('Your browser could not restore the game. Free up space and try again.', 'error');
  }
});

function buildGameCard(game, votes) {
  const { solvedCount, currentLevel, hasStarted } = gameProgress(game);
  const card = el('article', '', 'game-card');
  card.dataset.game = game.id;

  const media = el('div', '', 'game-card-media');
  const img = document.createElement('img');
  img.src = game.heroImage || './games/default-banner.svg';
  img.alt = game.heroAlt || game.title;
  media.append(img);

  const body = el('div', '', 'game-card-body');
  const titleRow = el('div', '', 'card-title-row');
  titleRow.append(el('h3', game.title));

  if (game.isCustom) {
    const actions = el('div', '', 'card-meta-actions');
    const voteState = voteFor(votes, game.id);
    const upvoteBtn = el('button', '▲ ' + voteState.count, 'upvote-btn');
    upvoteBtn.type = 'button';
    upvoteBtn.setAttribute('aria-pressed', String(voteState.voted));
    upvoteBtn.setAttribute('aria-label', 'Upvote ' + game.title + ' (' + voteState.count + ' votes)');
    upvoteBtn.addEventListener('click', () => toggleVote(game.id));

    const del = el('button', 'Remove', 'plain card-remove');
    del.type = 'button';
    del.setAttribute('aria-label', 'Remove ' + game.title);
    del.addEventListener('click', () => {
      try {
        removeCustomGame(game.id);
        removedGame = game;
        undoRemove.hidden = false;
        renderGrid();
        showStatus('Removed “' + game.title + '”.');
        undoRemove.focus();
      } catch {
        showStatus('Your browser could not remove this game. Try again.', 'error');
      }
    });
    const exportButton = el('button', 'Export', 'plain');
    exportButton.type = 'button';
    exportButton.setAttribute('aria-label', 'Export ' + game.title);
    exportButton.addEventListener('click', () => {
      const { isCustom, ...exportPack } = game;
      downloadJson(game.id + '.json', exportPack);
    });
    actions.append(upvoteBtn, exportButton, del);
    titleRow.append(actions);
  }

  const tagline = el('p', game.tagline || '', 'game-tagline');
  const genre = el('p', game.badge || 'SQL game', 'game-genre');
  const pct = Math.round((solvedCount / game.levels.length) * 100);
  const progWrap = el('div', '', 'progress-wrap');
  const progLabel = el('div', '', 'progress-label');
  progLabel.textContent = solvedCount + ' of ' + game.levels.length + ' solved';
  const track = el('div', '', 'progress-track');
  const fill = el('div', '', 'progress-fill');
  fill.style.width = pct + '%';
  track.append(fill);
  progWrap.append(progLabel, track);

  const action = solvedCount === game.levels.length ? 'Review' : 'Continue';
  const cta = el('a', hasStarted ? action + ' (Level ' + currentLevel + ')' : 'Play ' + game.title, 'primary game-cta');
  if (hasStarted) cta.setAttribute('aria-label', action + ' ' + game.title + ', level ' + currentLevel);
  cta.href = playUrl(game, currentLevel);

  const actions = el('div', '', 'game-card-footer');
  actions.append(cta, progWrap);
  body.append(titleRow, genre, tagline, actions);
  card.append(media, body);
  return { card, solvedCount, totalCount: game.levels.length };
}

function renderGrid() {
  const prebuilt = BUILTIN_GAMES;
  const votes = readVotes();
  const custom = loadCustomGames().sort((a, b) => {
    const va = voteFor(votes, a.id).count;
    const vb = voteFor(votes, b.id).count;
    return vb - va || a.title.localeCompare(b.title);
  });

  prebuiltGrid.replaceChildren();
  communityGrid.replaceChildren();

  let totalSolved = 0;
  let totalLevels = 0;

  for (const game of prebuilt) {
    const { card, solvedCount, totalCount } = buildGameCard(game, votes);
    totalSolved += solvedCount;
    totalLevels += totalCount;
    prebuiltGrid.append(card);
  }

  if (!custom.length) {
    const empty = el('p', 'No imported games yet.', 'empty-community');
    communityGrid.append(empty);
  } else {
    for (const game of custom) {
      const { card, solvedCount, totalCount } = buildGameCard(game, votes);
      totalSolved += solvedCount;
      totalLevels += totalCount;
      communityGrid.append(card);
    }
  }

  totalEl.textContent = totalSolved + ' / ' + totalLevels + ' levels solved';
}

function downloadJson(filename, data) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

downloadBtn?.addEventListener('click', () => {
  downloadJson('sqlgames-template.json', buildGameTemplate());
  showStatus('Downloaded empty sqlgames-template.json. Check "Template guide" if you need help filling it out!', 'ok');
});

exampleBtn?.addEventListener('click', () => {
  downloadJson('sql-harbor-example.json', buildExamplePack(getGamePack('sql-harbor')));
  showStatus('Downloaded sql-harbor-example.json (full 30-level reference pack).', 'ok');
});

function openCustomizeDialog(pack) {
  pendingPack = pack;
  uploadedImageFile = null;
  document.getElementById('upload-game-title').textContent = pack.title + ' (' + pack.levels.length + ' levels)';
  uploadForm.reset();
  document.getElementById('import-error').hidden = true;
  document.getElementById('import-conflict').hidden = !loadCustomGames().some(game => game.id === pack.id);
  customThemeBox.hidden = true;
  customImageBox.hidden = true;

  if (pack.theme) {
    document.getElementById('custom-dark').checked = Boolean(pack.theme.dark);
    if (pack.theme.paper) document.getElementById('color-paper').value = pack.theme.paper;
    if (pack.theme.sea) document.getElementById('color-sea').value = pack.theme.sea;
    if (pack.theme.ochre) document.getElementById('color-ochre').value = pack.theme.ochre;
    if (pack.theme.red) document.getElementById('color-red').value = pack.theme.red;
  }
  uploadDialog.showModal();
}

uploadForm?.addEventListener('change', event => {
  if (event.target.name === 'theme-mode') {
    customThemeBox.hidden = event.target.value !== 'custom';
  }
  if (event.target.name === 'image-mode') {
    customImageBox.hidden = event.target.value !== 'custom';
  }
});

customImageFile.addEventListener('change', () => {
  uploadedImageFile = customImageFile.files?.[0] || null;
});

uploadCancel.addEventListener('click', () => uploadDialog.close());
uploadDialog.addEventListener('close', () => {
  if (!uploadDialog.open) pendingPack = null;
});

function readDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function uniqueGameId(base) {
  const used = new Set([...BUILTIN_GAMES, ...loadCustomGames()].map(game => game.id));
  let id = base;
  for (let i = 2; used.has(id); i++) id = base + '-' + i;
  return id;
}

uploadForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!pendingPack) return;
  const pack = pendingPack;
  const submit = uploadForm.querySelector('[type="submit"]');
  if (submit.disabled) return;
  const error = document.getElementById('import-error');
  error.hidden = true;
  const themeMode = uploadForm.elements['theme-mode'].value;
  let chosenTheme = pack.theme || DEFAULT_LIGHT_THEME;
  if (themeMode === 'light') chosenTheme = DEFAULT_LIGHT_THEME;
  else if (themeMode === 'dark') chosenTheme = DEFAULT_DARK_THEME;
  else if (themeMode === 'custom') {
    chosenTheme = {
      dark: document.getElementById('custom-dark').checked,
      paper: document.getElementById('color-paper').value,
      sea: document.getElementById('color-sea').value,
      ochre: document.getElementById('color-ochre').value,
      red: document.getElementById('color-red').value
    };
  }

  const imageMode = uploadForm.elements['image-mode'].value;
  let chosenImage = pack.heroImage || './games/default-banner.svg';
  const file = uploadedImageFile;
  const imageUrl = customImageUrl.value.trim();
  const wantsCopy = uploadForm.elements['import-mode'].value === 'copy';
  submit.disabled = true;
  try {
    if (imageMode === 'default') chosenImage = './games/default-banner.svg';
    if (imageMode === 'custom' && file) {
      if (file.size > 1024 * 1024) throw new Error('Choose a banner image under 1 MB.');
      if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
      chosenImage = await readDataUrl(file);
    } else if (imageMode === 'custom' && imageUrl) {
      if (!/^https?:\/\//i.test(imageUrl)) throw new Error('Enter an http or https image URL.');
      chosenImage = imageUrl;
    }
    if (pendingPack !== pack) return;

    const existing = loadCustomGames().some(game => game.id === pack.id);
    const id = existing && wantsCopy ? uniqueGameId(pack.id) : pack.id;
    const title = id === pack.id ? pack.title : pack.title + ' (copy)';
    let saved;
    try {
      saved = saveCustomGame({ ...pack, id, title, theme: chosenTheme, heroImage: chosenImage });
    } catch {
      throw new Error('Your browser could not save this game. Free up storage or choose a smaller image.');
    }
    uploadDialog.close();
    renderGrid();
    showStatus((existing && !wantsCopy ? 'Replaced ' : 'Added ') + '“' + saved.title + '”.');
    cardFor(saved.id)?.querySelector('.game-cta').focus();
  } catch (issue) {
    if (pendingPack !== pack) return;
    error.textContent = issue.message || 'Could not read the selected image.';
    error.hidden = false;
  } finally {
    submit.disabled = false;
  }
});

uploadInput?.addEventListener('change', async event => {
  const file = event.target.files?.[0];
  uploadInput.value = '';
  if (!file) return;
  uploadOpen.disabled = true;
  creatorOpen.disabled = true;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const error = validateGamePack(parsed);
    if (error) {
      showStatus('Invalid template: ' + error, 'error');
      return;
    }
    if (parsed.levels.some(l => typeof l.solutionSql === 'string' && l.solutionSql.trim())) {
      showStatus('Verifying level solutionSql queries…', 'ok');
      const check = await verifyPackSolutions(parsed);
      if (!check.ok) {
        showStatus('Invalid solutionSql on Level ' + check.levelId + ': ' + check.message, 'error');
        return;
      }
      statusEl.hidden = true;
    }
    openCustomizeDialog(parsed);
  } catch {
    showStatus('Could not read file. Make sure it is valid JSON.', 'error');
  } finally {
    uploadOpen.disabled = false;
    creatorOpen.disabled = false;
  }
});

const creatorDialog = document.getElementById('creator-dialog');
const creatorForm = document.getElementById('creator-form');
const creatorStatus = document.getElementById('creator-status');
const creatorFrame = document.getElementById('creator-preview');

creatorOpen.addEventListener('click', () => creatorDialog.showModal());
document.getElementById('creator-close').addEventListener('click', () => creatorDialog.close());
creatorDialog.addEventListener('close', () => {
  creatorFrame.hidden = true;
  creatorFrame.removeAttribute('src');
  try { sessionStorage.removeItem(PREVIEW_KEY); } catch { /* Preview storage can be unavailable. */ }
});

async function buildPuzzle(form) {
  const title = form.get('title').trim();
  const prompt = form.get('prompt').trim();
  const solutionSql = form.get('solution').trim();
  const starterSql = form.get('starter').trim();
  if (!title || !prompt || !solutionSql) throw new Error('Enter a title, a challenge, and a solution query.');
  if ([1, 2, 3].some(index => !form.get('item' + index).trim())) throw new Error('Enter a name for each item.');
  const level = {
    id: 1, chapter: 1, title, prompt, starterSql, solutionSql,
    mode: 'sql', skill: 'Read a table', success: 'You returned the expected result.',
    ordered: form.has('ordered'),
    blocks: ['SELECT', 'FROM', 'WHERE', 'records', 'item', 'quantity'],
    tables: [{
      name: 'records',
      columns: ['id', 'item', 'quantity'],
      types: ['INTEGER', 'TEXT', 'INTEGER'],
      rows: [1, 2, 3].map(index => [index, form.get('item' + index).trim(), Number(form.get('quantity' + index))])
    }]
  };
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const id = uniqueGameId('puzzle-' + (slug || 'custom'));
  let result;
  try {
    result = await runQuery(solutionSql, 1, id, level);
  } catch (error) {
    throw new Error('Solution query: ' + error.message);
  }
  if (result.truncated) throw new Error('Use a solution that returns fewer or shorter rows.');
  level.expectedColumns = result.columns;
  level.expectedRows = result.rows;
  const pack = {
    id, title, tagline: prompt, badge: 'Player-created puzzle',
    theme: DEFAULT_LIGHT_THEME,
    chapters: [{ id: 1, title: 'Puzzle' }],
    levels: [level]
  };
  const problem = validateGamePack(pack);
  if (problem) throw new Error(problem);
  return pack;
}

creatorForm.addEventListener('submit', async event => {
  event.preventDefault();
  const buttons = [...creatorForm.querySelectorAll('[type="submit"]')];
  if (buttons.some(button => button.disabled)) return;
  const action = event.submitter?.value || 'preview';
  for (const button of buttons) button.disabled = true;
  creatorStatus.hidden = false;
  creatorStatus.dataset.tone = '';
  creatorStatus.textContent = 'Checking the puzzle…';
  try {
    const pack = await buildPuzzle(new FormData(creatorForm));
    if (!creatorDialog.open) return;
    if (action === 'export') {
      downloadJson(pack.id + '.json', pack);
      creatorStatus.textContent = 'Exported JSON. Another player can import this file into SQLGames.';
    } else if (action === 'save') {
      try { saveCustomGame(pack); }
      catch { throw new Error('Your browser could not save this game. Export it as JSON to keep a copy.'); }
      creatorDialog.close();
      renderGrid();
      showStatus('Added “' + pack.title + '”.');
      cardFor(pack.id)?.querySelector('.game-cta').focus();
    } else {
      try { sessionStorage.setItem(PREVIEW_KEY, JSON.stringify(pack)); }
      catch { throw new Error('Your browser could not start a preview. Export the puzzle to keep a copy.'); }
      creatorFrame.src = './play.html?preview=1&level=1';
      creatorFrame.hidden = false;
      creatorStatus.textContent = 'Preview ready. Solve the puzzle below.';
      creatorFrame.scrollIntoView({ block: 'nearest' });
      creatorFrame.focus();
    }
  } catch (error) {
    creatorStatus.dataset.tone = 'error';
    creatorStatus.textContent = error.message;
  } finally {
    for (const button of buttons) button.disabled = false;
  }
});

renderGrid();
if (new URLSearchParams(location.search).has('unavailable')) {
  showStatus('That game is unavailable in this browser. Choose another game or import its JSON file.', 'error');
  statusEl.focus();
}
