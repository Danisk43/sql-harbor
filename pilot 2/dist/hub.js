import { getAllGames, getGamePack, validateGamePack, saveCustomGame, removeCustomGame } from './games/registry.js';
import { buildGameTemplate, buildExamplePack, DEFAULT_LIGHT_THEME, DEFAULT_DARK_THEME } from './games/template.js';
import { verifyPackSolutions } from './runtime.js';

const gridEl = document.getElementById('games-grid');
const totalEl = document.getElementById('hub-total');
const statusEl = document.getElementById('hub-status');
const downloadBtn = document.getElementById('download-template');
const exampleBtn = document.getElementById('download-example');
const uploadInput = document.getElementById('upload-template');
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
let uploadedImageDataUrl = '';

function showStatus(message, tone = 'ok') {
  statusEl.textContent = message;
  statusEl.dataset.tone = tone;
  statusEl.hidden = false;
}

function readProgress(game) {
  try {
    const raw = localStorage.getItem('sqlgames.' + game.id + '.v1');
    if (!raw) return { solvedCount: 0, currentLevel: 1 };
    const parsed = JSON.parse(raw);
    const solvedCount = game.levels.filter(l => parsed.solved?.[l.id]).length;
    const nextUnsolved = game.levels.find(l => !parsed.solved?.[l.id])?.id;
    const resumeLevel = parsed.solved?.[parsed.currentLevel] && nextUnsolved ? nextUnsolved : (parsed.currentLevel || 1);
    return { solvedCount, currentLevel: resumeLevel };
  } catch {
    return { solvedCount: 0, currentLevel: 1 };
  }
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderGrid() {
  const games = getAllGames();
  gridEl.replaceChildren();
  let totalSolved = 0;
  let totalLevels = 0;

  for (const game of games) {
    const { solvedCount, currentLevel } = readProgress(game);
    totalSolved += solvedCount;
    totalLevels += game.levels.length;

    const card = el('article', '', 'game-card');
    card.style.setProperty('--card-accent', game.theme?.sea || '#2563eb');

    const media = el('div', '', 'game-card-media');
    const img = document.createElement('img');
    img.src = game.heroImage || './games/default-banner.svg';
    img.alt = game.heroAlt || game.title;
    const badge = el('span', game.badge || 'SQL Game', 'game-badge');
    media.append(img, badge);

    const body = el('div', '', 'game-card-body');
    const titleRow = el('div', '', 'card-title-row');
    titleRow.append(el('h3', game.title));
    if (game.isCustom) {
      const del = el('button', 'Remove', 'plain card-remove');
      del.type = 'button';
      del.addEventListener('click', () => {
        removeCustomGame(game.id);
        renderGrid();
        showStatus('Removed custom game "' + game.title + '".', 'ok');
      });
      titleRow.append(del);
    }

    const tagline = el('p', game.tagline || '', 'game-tagline');

    const pct = Math.round((solvedCount / game.levels.length) * 100);
    const progWrap = el('div', '', 'progress-wrap');
    const progLabel = el('div', '', 'progress-label');
    progLabel.append(
      el('span', solvedCount + ' / ' + game.levels.length + ' levels solved'),
      el('span', pct + '%')
    );
    const track = el('div', '', 'progress-track');
    const fill = el('div', '', 'progress-fill');
    fill.style.width = pct + '%';
    track.append(fill);
    progWrap.append(progLabel, track);

    const cta = el('a', solvedCount > 0 ? 'Continue (Level ' + currentLevel + ')' : 'Play ' + game.title, 'primary full-btn game-cta');
    cta.href = './play.html?game=' + encodeURIComponent(game.id);

    body.append(titleRow, tagline, progWrap, cta);
    card.append(media, body);
    gridEl.append(card);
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
  URL.revokeObjectURL(url);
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
  uploadedImageDataUrl = '';
  document.getElementById('upload-game-title').textContent = pack.title + ' (' + pack.levels.length + ' levels)';
  uploadForm.reset();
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

customImageFile?.addEventListener('change', event => {
  const file = event.target.files?.[0];
  if (!file) { uploadedImageDataUrl = ''; return; }
  const reader = new FileReader();
  reader.onload = () => { uploadedImageDataUrl = String(reader.result || ''); };
  reader.readAsDataURL(file);
});

uploadCancel?.addEventListener('click', () => {
  pendingPack = null;
  uploadDialog.close();
});

uploadForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!pendingPack) return;

  const themeMode = uploadForm.elements['theme-mode'].value;
  let chosenTheme = pendingPack.theme || DEFAULT_LIGHT_THEME;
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
  let chosenImage = pendingPack.heroImage || './games/default-banner.svg';
  if (imageMode === 'default') chosenImage = './games/default-banner.svg';
  else if (imageMode === 'custom') {
    chosenImage = uploadedImageDataUrl || customImageUrl.value.trim() || chosenImage;
  }

  const saved = saveCustomGame({ ...pendingPack, theme: chosenTheme, heroImage: chosenImage });
  pendingPack = null;
  uploadDialog.close();
  renderGrid();
  showStatus('Added "' + saved.title + '" (' + saved.levels.length + ' levels)! Click Play to start.', 'ok');
});

uploadInput?.addEventListener('change', async event => {
  const file = event.target.files?.[0];
  uploadInput.value = '';
  if (!file) return;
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
  }
});

renderGrid();
