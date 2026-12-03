import { runQuery, cancelQuery, resolveSailing, gradeDispatch } from './runtime.js';

const get = id => document.getElementById(id);
const key = 'harbor-ledger.dispatch.v1';
const initialQuery = 'SELECT *\nFROM sailings\nORDER BY departs_at;';
const receiptId = 'H01:cover-morning-sailings';
let state = { draft: initialQuery, pins: [], conclusion: '', receipt: null };
let result = null;
let busy = false;

function readSave() {
  const value = localStorage.getItem(key);
  return value ? JSON.parse(value) : null;
}

function restore(saved) {
  if (!saved || typeof saved !== 'object') return;
  state.draft = typeof saved.draft === 'string' ? saved.draft : initialQuery;
  state.pins = Array.isArray(saved.pins) ? [...new Set(saved.pins.filter(id => resolveSailing(id)))] : [];
  state.conclusion = ['COVER_REQUIRED', 'NO_COVER'].includes(saved.conclusion) ? saved.conclusion : '';
  state.receipt = saved.receipt?.id === receiptId && gradeDispatch(state.pins, state.conclusion).accepted
    ? saved.receipt : null;
}

function writeSave(next = state) {
  try {
    const prior = readSave();
    if (prior?.receipt?.id === receiptId && gradeDispatch(prior.pins || [], prior.conclusion).accepted) {
      restore(prior);
      renderFile();
    } else {
      localStorage.setItem(key, JSON.stringify(next));
      state = next;
    }
    get('save-status').textContent = 'Saved on this device';
    return true;
  } catch {
    get('save-status').textContent = 'Save unavailable';
    return false;
  }
}

function button(label, handler) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'plain';
  element.textContent = label;
  element.addEventListener('click', handler);
  return element;
}

function openPanel(name) {
  const tab = document.querySelector('[data-panel="' + name + '"]');
  if (!tab.offsetWidth) return;
  tab.click();
  tab.focus();
}

function updatePin(id, add) {
  if (state.receipt) return;
  if (add) state.pins = [...new Set([...state.pins, id])];
  else state.pins = state.pins.filter(pin => pin !== id);
  get('finding-status').textContent = '';
  writeSave();
  renderFile();
  renderResults();
  if (add && !state.receipt) {
    get('query-status').textContent = id + ' pinned. Check your pinned rows in Your answer.';
    const action = document.querySelector('[data-evidence="' + id + '"]');
    action?.focus();
  }
  if (!add) get('conclusion').focus();
}

function renderFile() {
  const pins = get('pins');
  pins.replaceChildren();
  if (!state.pins.length) pins.textContent = 'Click Pin on the trips that need a backup boat.';
  for (const id of state.pins) {
    const row = resolveSailing(id);
    const line = document.createElement('div');
    line.className = 'pin-line';
    const label = document.createElement('span');
    label.textContent = row.sailing_id + ' · ' + row.departs_at + ' · ' + row.origin;
    line.append(label);
    if (!state.receipt) {
      const remove = button('Remove', () => updatePin(id, false));
      remove.setAttribute('aria-label', 'Remove ' + id);
      line.append(remove);
    }
    pins.append(line);
  }
  get('conclusion').value = state.conclusion;
  get('conclusion').disabled = Boolean(state.receipt);
  get('file').hidden = Boolean(state.receipt);
  get('receipt').hidden = !state.receipt;
}

function renderResults() {
  const container = get('results');
  container.replaceChildren();
  if (!result || !result.rows.length) return;
  const table = document.createElement('table');
  table.setAttribute('aria-label', 'Dispatch query results');
  const head = table.createTHead().insertRow();
  for (const column of ['Evidence', ...result.columns]) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = column;
    head.append(th);
  }
  const body = table.createTBody();
  result.rows.forEach((values, i) => {
    const row = body.insertRow();
    const cell = row.insertCell();
    const id = result.evidenceIds[i];
    if (id) {
      const pinned = state.pins.includes(id);
      if (state.receipt) cell.textContent = pinned ? 'Filed' : '—';
      else {
        const pin = button(pinned ? 'Unpin' : 'Pin', () => updatePin(id, !pinned));
        pin.dataset.evidence = id;
        pin.setAttribute('aria-label', (pinned ? 'Unpin ' : 'Pin ') + id);
        cell.append(pin);
      }
    } else cell.textContent = '—';
    for (const value of values) row.insertCell().textContent = value === null ? 'NULL' : String(value);
  });
  container.append(table);
}

async function execute() {
  if (busy) { cancelQuery(); return; }
  busy = true;
  get('run').textContent = 'Stop';
  get('query-status').textContent = 'Running query…';
  delete get('query-status').dataset.tone;
  try {
    result = await runQuery(state.draft, 'dispatch');
    renderResults();
    const count = result.rows.length;
    get('query-status').textContent = (result.truncated ? 'Showing the first ' : '') +
      count + (count === 1 ? ' row.' : ' rows.') +
      (count && !result.evidenceIds.some(Boolean) ? ' Add sailing_id to pin a trip.' : '');
    openPanel('records');
  } catch (error) {
    result = null;
    renderResults();
    get('query-status').textContent = error.message;
    get('query-status').dataset.tone = 'error';
    openPanel('records');
  } finally {
    busy = false;
    get('run').textContent = 'Run query';
  }
}

function fileDispatch() {
  if (state.receipt) return;
  const verdict = gradeDispatch(state.pins, state.conclusion);
  get('finding-status').textContent = verdict.message;
  if (!verdict.accepted) return;
  const next = { ...state, receipt: { id: receiptId, sailingIds: [...state.pins].sort() } };
  if (!writeSave(next)) {
    get('finding-status').textContent = 'Your dispatch is correct. Saving failed. Keep this page open and file again to retry.';
    return;
  }
  renderFile();
  renderResults();
  get('receipt').setAttribute('tabindex', '-1');
  get('receipt').focus();
}

function boot() {
  try {
    if (!JSON.parse(localStorage.getItem('harbor-ledger.arrival.v1'))?.solved) {
      get('locked').hidden = false;
      return;
    }
    restore(readSave());
  } catch {
    get('locked').hidden = false;
    get('lock-message').textContent = 'Could not read your saved progress. Go back to Case 01 and check browser storage.';
    return;
  }
  get('workspace').hidden = false;
  get('draft').value = state.draft;
  get('draft').addEventListener('input', event => {
    state.draft = event.target.value;
    writeSave();
  });
  get('draft').addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); execute(); }
  });
  get('example').addEventListener('click', () => {
    state.draft = initialQuery;
    get('draft').value = initialQuery;
    writeSave();
    get('draft').focus();
  });
  get('conclusion').addEventListener('change', event => {
    state.conclusion = event.target.value;
    get('finding-status').textContent = '';
    writeSave();
  });
  get('run').addEventListener('click', execute);
  get('file').addEventListener('click', fileDispatch);
  renderFile();
  if (state.receipt) openPanel('finding');
}
boot();
