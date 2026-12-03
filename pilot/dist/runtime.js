// Release 0.1.0, bell-island-arrival-data revision 1.
const arrivals = [
  { arrival_id: 'A015', vessel: 'Heron', arrived_at: '08:30', berth: 'BERTH_3', ticket_batch: 'B16' },
  { arrival_id: 'A016', vessel: 'Swift', arrived_at: '08:36', berth: 'BERTH_1', ticket_batch: 'B170' },
  { arrival_id: 'A017', vessel: 'Lark', arrived_at: '08:40', berth: 'BERTH_3', ticket_batch: 'B17' }
];

const sailings = [
  ['S101', 'H-17', '08:00', 'North Quay', 'scheduled'],
  ['S102', 'H-17', '09:40', 'North Quay', 'scheduled'],
  ['S103', 'H-17', '10:00', 'North Quay', 'scheduled'],
  ['S104', 'H-22', '08:30', 'North Quay', 'scheduled'],
  ['S105', 'H-17', '08:50', 'North Quay', 'cancelled'],
  ['S106', 'H-17', '09:20', 'South Quay', 'scheduled']
].map(([sailing_id, vessel_id, departs_at, origin, status]) => ({
  sailing_id, vessel_id, departure_date: '2031-05-12', departs_at, origin, status
}));

export function resolveSailing(id) {
  const record = sailings.find(record => record.sailing_id === id);
  return record ? { ...record } : null;
}

export function gradeDispatch(ids, conclusion) {
  const pins = new Set(ids);
  const nearMisses = [
    ['S103', 'The outage ends at 10:00. Sailings at that time can depart.'],
    ['S104', 'Check the vessel assignment. Only H-17 needs relief.'],
    ['S105', 'A cancelled sailing needs no replacement.'],
    ['S106', 'Check the origin. The dispatch covers North Quay.']
  ];
  for (const [id, message] of nearMisses) {
    if (pins.has(id)) return { accepted: false, message };
  }
  if (pins.size !== 2 || !pins.has('S101') || !pins.has('S102')) {
    return { accepted: false, message: 'Attach every scheduled sailing affected by this outage.' };
  }
  if (conclusion !== 'COVER_REQUIRED') return { accepted: false, message: 'Your sailings are correct. Choose the dispatch that gives them replacement cover.' };
  return { accepted: true, message: 'Dispatch filed. Relief cover is assigned to S101 and S102.' };
}

export function resolveArrival(id) {
  const record = arrivals.find(record => record.arrival_id === id);
  return record ? { ...record } : null;
}

export function gradeFinding(ids, berth) {
  const pins = new Set(ids);
  if (pins.size === 0) return { accepted: false, message: 'Pin an arrival from the ledger first.' };
  if (pins.size !== 1 || !pins.has('A017')) {
    return { accepted: false, message: 'Check the whole ticket batch. Attach only the arrival that matches the passenger’s ticket.' };
  }
  if (berth !== 'BERTH_3') return { accepted: false, message: 'Your evidence matches the ticket. Check the berth on that arrival.' };
  return { accepted: true, message: 'Finding filed. The Lark docked at berth 3.' };
}

let active = null;

export function cancelQuery() {
  active?.stop(new Error('Query cancelled. Your draft and evidence are safe.'));
}

export async function runQuery(sql, mission = 'arrival') {
  cancelQuery();
  if (typeof sql !== 'string' || !sql.trim()) throw new Error('Enter a SELECT query first.');
  if (new TextEncoder().encode(sql).length > 8192) throw new Error('Keep queries under 8 KiB.');
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./sql-worker.js', import.meta.url));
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
        worker.postMessage({ sql, mission, records: mission === 'dispatch' ? sailings : arrivals });
      } else if (data.error) {
        job.stop(new Error(data.error));
      } else {
        job.stop(null, data.result);
      }
    };
  });
}
