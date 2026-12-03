import { runQuery, cancelQuery, resolveArrival, gradeFinding } from './runtime.js';

const byId = id => document.getElementById(id);
const key = 'harbor-ledger.arrival.v1';
const leadNotes = {
  'Ticket office': 'The clerk turns the fare book around. Bell Island schoolchildren bought the same crossing every weekday. Beside the last entry someone has pencilled “School Steps”.',
  'Newspaper archive': 'The archivist finds a photograph of the Lark. On its back, in faded ink, a caption reads “School Steps, Bell Island”. The old island landing had a name after all.'
};
let state = { draft: '', pin: null, berth: '', solved: false, hint: 0, lead: '', result: null };
let unreadable = false;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const saved = JSON.parse(raw);
    if (!saved || typeof saved.draft !== 'string') throw Error();
    Object.assign(state, saved);
  }
} catch {
  unreadable = true;
}
const draft = byId('draft');
const history = [];
function commit(changes, durable = false) {
  const next = { ...state, ...changes };
  try {
    if (unreadable) throw Error();
    localStorage.setItem(key, JSON.stringify(next));
    byId('save-status').textContent = 'Saved on this device';
  } catch {
    byId('save-status').textContent = 'Device save unavailable';
    if (durable) return false;
  }
  state = next;
  return true;
}
function el(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}
function action(label, callback) {
  const node = el('button', label);
  node.type = 'button';
  node.addEventListener('click', callback);
  return node;
}
function mobilePanel(name) {
  const tab = document.querySelector('[data-panel="' + name + '"]');
  if (tab?.offsetWidth) { tab.click(); tab.focus(); }
}
function edit(text, cursor = text.length) {
  remember();
  draft.value = text;
  draft.setSelectionRange(cursor, cursor);
  commit({ draft: text });
}
function remember() {
  if (history.at(-1) !== draft.value) history.push(draft.value);
  if (history.length > 100) history.shift();
}
draft.value = state.draft;
draft.addEventListener('beforeinput', remember);
draft.addEventListener('input', () => commit({ draft: draft.value }));
draft.addEventListener('keydown', event => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault(); byId('run').click();
  }
});
for (const token of ['SELECT', '*', 'FROM', 'arrivals', 'WHERE', 'ticket_batch', '=', "'B17'"]) {
  byId('pieces').append(action(token, () => {
    const left = draft.value.slice(0, draft.selectionStart);
    const right = draft.value.slice(draft.selectionEnd);
    const insert = (left && !/\s$/.test(left) ? ' ' : '') + token;
    edit(left + insert + (right && !/^\s/.test(right) ? ' ' : '') + right, left.length + insert.length);
  }));
}
byId('clear').onclick = () => edit('');
byId('undo').onclick = () => {
  if (!history.length) return;
  draft.value = history.pop();
  commit({ draft: draft.value });
};
const hints = [
  'Look at the full batch code: B170 is different from B17.',
  'Run SELECT * FROM arrivals to see every row, then click Pin on the B17 row.'
];
function showHint() {
  byId('hint-text').textContent = hints[state.hint - 1] || '';
  byId('hint').disabled = state.hint >= hints.length;
}
byId('hint').onclick = () => { commit({ hint: state.hint + 1 }); showHint(); };
function drawRecords() {
  const target = byId('results');
  target.replaceChildren();
  const result = state.result;
  if (!result) return;
  const table = el('table', '');
  const head = table.createTHead().insertRow();
  for (const name of [...result.columns, 'Evidence']) {
    const cell = el('th', name);
    cell.scope = 'col'; head.append(cell);
  }
  const body = table.createTBody();
  result.rows.forEach((row, index) => {
    const tr = body.insertRow();
    for (const value of row) tr.insertCell().textContent = value ?? 'NULL';
    const cell = tr.insertCell();
    const id = result.evidenceIds[index];
    if (resolveArrival(id)) {
      const pin = action(id === state.pin ? 'Pinned' : 'Pin ' + id, () => {
        commit({ pin: id }); byId('finding-status').textContent = 'Row pinned.';
        drawFile(); drawRecords(); mobilePanel('finding');
      });
      pin.disabled = state.solved || state.pin === id;
      cell.append(pin);
    } else cell.textContent = 'Add arrival_id to pin';
  });
  target.append(table);
  byId('query-status').textContent = result.rows.length + (result.rows.length === 1 ? ' row returned.' : ' rows returned.') + (result.truncated ? ' Showing a limited result.' : '');
}
function drawFile() {
  const pins = byId('pins');
  const record = resolveArrival(state.pin);
  pins.replaceChildren();
  if (record) {
    pins.append(el('p', record.arrival_id + ' · ' + record.vessel + ' · ' + record.ticket_batch + ' · ' + record.berth.replace('_', ' ').toLowerCase()));
    if (!state.solved) pins.append(action('Remove pin', () => { commit({ pin: null }); drawFile(); drawRecords(); }));
  } else pins.textContent = 'Click Pin on a row in the results.';
  byId('berth').value = state.berth;
  byId('berth').disabled = state.solved;
  byId('file').disabled = state.solved;
  if (!state.solved) return;
  byId('finding-status').textContent = 'Correct! The Lark docked at Berth 3.';
  const leads = byId('leads');
  leads.hidden = false;
  leads.replaceChildren(el('h4', 'Next clues'));
  for (const name of Object.keys(leadNotes)) leads.append(action(name, () => { commit({ lead: name }); drawFile(); }));
  if (leadNotes[state.lead]) leads.append(el('p', leadNotes[state.lead]));
  const link = el('a', 'Go to Case 02: Morning sailings');
  link.href = './dispatch.html';
  leads.append(link);
}
byId('berth').onchange = event => commit({ berth: event.target.value });
byId('file').onclick = () => {
  const verdict = gradeFinding(state.pin ? [state.pin] : [], 'BERTH_' + state.berth);
  if (verdict.accepted && !commit({ solved: true }, true)) {
    byId('finding-status').textContent = 'Could not save this finding. Allow browser storage or free some space, then file again.';
    return;
  }
  byId('finding-status').textContent = verdict.message;
  drawFile(); drawRecords();
};
byId('cancel').onclick = cancelQuery;
byId('run').onclick = async () => {
  byId('run').disabled = true;
  byId('cancel').hidden = false;
  byId('query-status').textContent = 'Running query…';
  delete byId('query-status').dataset.tone;
  try {
    const result = await runQuery(draft.value);
    commit({ result }); drawRecords(); mobilePanel('records');
  } catch (error) {
    commit({ result: null }); drawRecords();
    byId('query-status').textContent = error.message;
    byId('query-status').dataset.tone = 'error';
    mobilePanel('records');
  } finally {
    byId('run').disabled = false; byId('cancel').hidden = true;
  }
};
drawFile(); drawRecords(); showHint();
if (unreadable) byId('save-status').textContent = 'Device save unavailable';
else if (state.solved || state.draft) byId('save-status').textContent = 'Saved on this device';
