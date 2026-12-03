// Release 0.2.0 — 5-level SQL Harbor progression.
const arrivalsTable = {
  name: 'arrivals',
  columns: ['arrival_id', 'vessel', 'arrived_at', 'berth', 'ticket_batch'],
  rows: [
    ['A013', 'Kestrel', '07:15', 'BERTH_3', 'B12'],
    ['A014', 'Puffin', '07:50', 'BERTH_1', 'B14'],
    ['A015', 'Heron', '08:30', 'BERTH_3', 'B16'],
    ['A016', 'Swift', '08:36', 'BERTH_1', 'B170'],
    ['A017', 'Lark', '08:40', 'BERTH_3', 'B17'],
    ['A018', 'Gannet', '09:10', 'BERTH_2', 'B19']
  ]
};

const sailingsTable = {
  name: 'sailings',
  columns: ['sailing_id', 'vessel_id', 'vessel', 'departs_at', 'origin', 'status'],
  rows: [
    ['S101', 'H-17', 'Lark', '08:00', 'North Quay', 'scheduled'],
    ['S102', 'H-17', 'Lark', '09:40', 'North Quay', 'scheduled'],
    ['S103', 'H-17', 'Lark', '10:00', 'North Quay', 'scheduled'],
    ['S104', 'H-22', 'Heron', '08:30', 'North Quay', 'scheduled'],
    ['S105', 'H-17', 'Lark', '08:50', 'North Quay', 'cancelled'],
    ['S106', 'H-17', 'Lark', '09:20', 'South Quay', 'scheduled']
  ]
};

const routesTable = {
  name: 'routes',
  columns: ['route_id', 'vessel', 'stop_code'],
  rows: [
    ['R1', 'Kestrel', 'ST-01'],
    ['R2', 'Heron', 'ST-02'],
    ['R3', 'Lark', 'ST-09'],
    ['R4', 'Swift', 'ST-04']
  ]
};

const oldStopsTable = {
  name: 'old_stops',
  columns: ['stop_code', 'stop_name', 'island'],
  rows: [
    ['ST-01', 'North Quay', 'Mainland'],
    ['ST-02', 'Harbor Point', 'Gull Rock'],
    ['ST-04', 'Old Pier', 'East Cay'],
    ['ST-09', 'School Steps', 'Bell Island']
  ]
};

export const LEVELS = [
  {
    id: 1,
    skill: 'SELECT & WHERE',
    title: 'The Mystery Ticket',
    prompt: 'A passenger just got off a boat from Bell Island with ticket batch B17. Which berth (dock) did her ferry use?',
    starterSql: 'SELECT * FROM arrivals',
    blocks: ['SELECT', '*', 'FROM', 'arrivals', 'WHERE', 'ticket_batch', '=', "'B17'"],
    tables: [arrivalsTable],
    hints: [
      'Look at the full batch code: B170 is a different batch from B17.',
      "Run SELECT * FROM arrivals WHERE ticket_batch = 'B17' and check the berth column."
    ],
    question: 'Which berth did the B17 ferry use?',
    choices: [
      { value: 'BERTH_1', label: 'Berth 1' },
      { value: 'BERTH_2', label: 'Berth 2' },
      { value: 'BERTH_3', label: 'Berth 3' }
    ],
    answer: 'BERTH_3',
    feedback: {
      BERTH_1: 'That is B170 (Swift). Look for the exact batch B17.'
    },
    success: 'Correct! The Lark docked at Berth 3 with ticket batch B17.'
  },
  {
    id: 2,
    skill: 'AND & Ranges',
    title: 'Morning Sailings',
    prompt: 'The Lark (H-17) is in repair from 08:00 to 10:00. Which scheduled trips from North Quay need a backup boat? (She is back at 10:00.)',
    starterSql: 'SELECT * FROM sailings ORDER BY departs_at',
    blocks: ['SELECT', '*', 'FROM', 'sailings', 'WHERE', "vessel_id = 'H-17'", 'AND', "origin = 'North Quay'", "status = 'scheduled'", "departs_at >= '08:00'", "departs_at < '10:00'"],
    tables: [sailingsTable],
    hints: [
      "Filter for vessel_id = 'H-17', origin = 'North Quay', and status = 'scheduled'.",
      "Include 08:00 (departs_at >= '08:00') and exclude 10:00 (departs_at < '10:00')."
    ],
    question: 'Which trips need a backup boat?',
    choices: [
      { value: 'S101', label: 'S101 only' },
      { value: 'S101_S102', label: 'S101 and S102' },
      { value: 'S101_S102_S103', label: 'S101, S102, and S103' },
      { value: 'S101_S105', label: 'S101 and S105' }
    ],
    answer: 'S101_S102',
    feedback: {
      S101: 'There is one more scheduled North Quay trip before 10:00.',
      S101_S102_S103: 'The Lark is back at 10:00, so S103 does not need a backup.',
      S101_S105: 'S105 is cancelled, so it does not need a backup.'
    },
    success: 'Correct! S101 (08:00) and S102 (09:40) need backup boats.'
  },
  {
    id: 3,
    skill: 'ORDER BY & LIMIT',
    title: 'First Boat In',
    prompt: 'Before the Lark docked, which ferry was the very first to arrive at the harbor this morning?',
    starterSql: 'SELECT vessel, arrived_at FROM arrivals',
    blocks: ['SELECT', 'vessel, arrived_at', 'FROM', 'arrivals', 'ORDER BY', 'arrived_at', 'ASC', 'LIMIT 1'],
    tables: [arrivalsTable],
    hints: [
      'Sort the arrivals table by arrived_at from earliest to latest (ASC).',
      'Run SELECT vessel, arrived_at FROM arrivals ORDER BY arrived_at ASC LIMIT 1.'
    ],
    question: 'Which boat arrived first?',
    choices: [
      { value: 'Kestrel', label: 'Kestrel' },
      { value: 'Puffin', label: 'Puffin' },
      { value: 'Heron', label: 'Heron' },
      { value: 'Lark', label: 'Lark' }
    ],
    answer: 'Kestrel',
    feedback: {},
    success: 'Correct! The Kestrel arrived first at 07:15.'
  },
  {
    id: 4,
    skill: 'COUNT & GROUP BY',
    title: 'Busiest Berth',
    prompt: 'Harbor control wants to know which berth had the most arrivals today.',
    starterSql: 'SELECT berth, COUNT(*) AS total FROM arrivals GROUP BY berth',
    blocks: ['SELECT', 'berth, COUNT(*)', 'FROM', 'arrivals', 'GROUP BY', 'berth', 'ORDER BY', 'COUNT(*) DESC'],
    tables: [arrivalsTable],
    hints: [
      'Group rows by berth and use COUNT(*) to count how many arrivals each berth had.',
      'Add ORDER BY COUNT(*) DESC to put the busiest berth at the top.'
    ],
    question: 'Which berth had the most arrivals?',
    choices: [
      { value: 'BERTH_1', label: 'Berth 1' },
      { value: 'BERTH_2', label: 'Berth 2' },
      { value: 'BERTH_3', label: 'Berth 3' }
    ],
    answer: 'BERTH_3',
    feedback: {},
    success: 'Correct! Berth 3 had 3 arrivals today.'
  },
  {
    id: 5,
    skill: 'JOIN',
    title: 'The Island’s Old Name',
    prompt: 'Join routes and old_stops using stop_code to find what Bell Island’s old stop was called for the Lark.',
    starterSql: 'SELECT * FROM routes',
    blocks: ['SELECT', 'r.vessel, o.stop_name', 'FROM', 'routes r', 'JOIN', 'old_stops o', 'ON r.stop_code = o.stop_code', "WHERE r.vessel = 'Lark'"],
    tables: [routesTable, oldStopsTable],
    hints: [
      'Connect routes and old_stops where routes.stop_code = old_stops.stop_code.',
      "Run SELECT r.vessel, o.stop_name FROM routes r JOIN old_stops o ON r.stop_code = o.stop_code WHERE r.vessel = 'Lark'."
    ],
    question: 'What was Bell Island’s old stop called?',
    choices: [
      { value: 'North Quay', label: 'North Quay' },
      { value: 'Harbor Point', label: 'Harbor Point' },
      { value: 'Old Pier', label: 'Old Pier' },
      { value: 'School Steps', label: 'School Steps' }
    ],
    answer: 'School Steps',
    feedback: {},
    success: 'Case closed! Bell Island’s missing stop was School Steps.'
  }
];

export function getLevel(id) {
  return LEVELS.find(level => level.id === id) || LEVELS[0];
}

export function gradeLevel(levelId, choice) {
  const level = getLevel(levelId);
  if (!choice) return { accepted: false, message: 'Pick an answer first.' };
  if (choice === level.answer) return { accepted: true, message: level.success };
  return {
    accepted: false,
    message: level.feedback[choice] || 'Not quite. Run a query to double-check the table.'
  };
}

let active = null;

export function cancelQuery() {
  active?.stop(new Error('Query cancelled. Your query is safe.'));
}

export async function runQuery(sql, levelId = 1) {
  cancelQuery();
  const level = getLevel(levelId);
  if (typeof sql !== 'string' || !sql.trim()) throw new Error('Write a SELECT query first.');
  if (new TextEncoder().encode(sql).length > 8192) throw new Error('Keep queries under 8 KiB.');
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./sql-worker.js?v=2', import.meta.url));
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
        worker.postMessage({ sql, tables: level.tables });
      } else if (data.error) {
        job.stop(new Error(data.error));
      } else {
        job.stop(null, data.result);
      }
    };
  });
}
