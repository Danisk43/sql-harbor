import { tableContents, transactionPractice } from './mutation-checks.js';

// 30-level SQL Harbor curriculum across 8 chapters.
export const CHAPTERS = [
  { id: 1, title: 'Foundations' },
  { id: 2, title: 'Filtering, Nulls & Dates' },
  { id: 3, title: 'Joins & Sets' },
  { id: 4, title: 'Aggregation' },
  { id: 5, title: 'Subqueries & CTEs' },
  { id: 6, title: 'Window Functions' },
  { id: 7, title: 'DML & Transactions' },
  { id: 8, title: 'Schema & Indexes' }
];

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

const currentStopsTable = {
  name: 'current_stops',
  columns: ['stop_code', 'zone'],
  rows: [
    ['ST-01', 'Central'],
    ['ST-02', 'North'],
    ['ST-04', 'East']
  ]
};

const faresTable = {
  name: 'fares',
  columns: ['route_id', 'island', 'price'],
  types: ['TEXT', 'TEXT', 'INTEGER'],
  rows: [
    ['R1', 'Mainland', 4],
    ['R2', 'Gull Rock', 6],
    ['R4', 'East Cay', 8],
    ['R3', 'Bell Island', 14]
  ]
};

const stopsNullableTable = {
  name: 'stop_directory',
  columns: ['stop_code', 'stop_name', 'address', 'opened_on'],
  nullable: [false, false, true, false],
  rows: [
    ['ST-01', 'North Quay', '1 Harbor Rd', '2020-05-01'],
    ['ST-02', 'Harbor Point', '8 Gull Ln', '2021-06-15'],
    ['ST-04', 'Old Pier', '3 East Way', '2019-03-10'],
    ['ST-09', 'School Steps', null, '1998-09-02']
  ]
};

export const LEVELS = [
  // Chapter 1: Foundations (Choice)
  {
    id: 1, chapter: 1, mode: 'choice', skill: 'SELECT & WHERE', title: 'The Mystery Ticket',
    prompt: "A passenger from Bell Island has a ticket from batch B17.\n\nFind that exact batch in arrivals and check the berth, the spot where the ferry docked.",
    starterSql: 'SELECT * FROM arrivals',
    solutionSql: "SELECT * FROM arrivals WHERE ticket_batch = 'B17'",
    blocks: ['SELECT', '*', 'FROM', 'arrivals', 'WHERE', 'ticket_batch', '=', "'B17'"],
    tables: [arrivalsTable],
    hints: ['Look at the full batch code: B170 is a different batch from B17.', "Run SELECT * FROM arrivals WHERE ticket_batch = 'B17' and check the berth column."],
    question: 'Which berth did the B17 ferry use?',
    choices: [{ value: 'BERTH_1', label: 'Berth 1' }, { value: 'BERTH_2', label: 'Berth 2' }, { value: 'BERTH_3', label: 'Berth 3' }],
    answer: 'BERTH_3',
    feedback: { BERTH_1: 'That is B170 (Swift). Look for the exact batch B17.' },
    success: 'The Lark docked at Berth 3 with ticket batch B17.'
  },
  {
    id: 2, chapter: 1, mode: 'choice', skill: 'AND & Ranges', title: 'Morning Sailings',
    prompt: "The Lark (H-17) is under repair. North Quay needs to know which departures need a backup ferry.\n\nCheck scheduled sailings for H-17 from North Quay at or after 08:00 and before 10:00.",
    starterSql: 'SELECT * FROM sailings ORDER BY departs_at',
    solutionSql: "SELECT * FROM sailings WHERE vessel_id = 'H-17' AND origin = 'North Quay' AND status = 'scheduled' AND departs_at >= '08:00' AND departs_at < '10:00' ORDER BY departs_at",
    blocks: ['SELECT', '*', 'FROM', 'sailings', 'WHERE', "vessel_id = 'H-17'", 'AND', "origin = 'North Quay'", "status = 'scheduled'", "departs_at >= '08:00'", "departs_at < '10:00'"],
    tables: [sailingsTable],
    hints: ["Filter for vessel_id = 'H-17', origin = 'North Quay', and status = 'scheduled'.", "Include 08:00 (departs_at >= '08:00') and exclude 10:00 (departs_at < '10:00')."],
    question: 'Which trips need a backup boat?',
    choices: [{ value: 'S101', label: 'S101 only' }, { value: 'S101_S102', label: 'S101 and S102' }, { value: 'S101_S102_S103', label: 'S101, S102, and S103' }, { value: 'S101_S105', label: 'S101 and S105' }],
    answer: 'S101_S102',
    feedback: { S101: 'There is one more scheduled North Quay trip before 10:00.', S101_S102_S103: 'The Lark is back at 10:00, so S103 does not need a backup.', S101_S105: 'S105 is cancelled, so it does not need a backup.' },
    success: 'S101 (08:00) and S102 (09:40) need backup boats.'
  },
  {
    id: 3, chapter: 1, mode: 'choice', skill: 'ORDER BY & LIMIT', title: 'First Boat In',
    prompt: "Harbor control is checking the morning arrival log.\n\nUse arrivals to find the earliest arrival and identify its vessel.",
    starterSql: 'SELECT vessel, arrived_at FROM arrivals',
    solutionSql: 'SELECT vessel, arrived_at FROM arrivals ORDER BY arrived_at ASC LIMIT 1',
    blocks: ['SELECT', 'vessel, arrived_at', 'FROM', 'arrivals', 'ORDER BY', 'arrived_at', 'ASC', 'LIMIT 1'],
    tables: [arrivalsTable],
    hints: ['Sort the arrivals table by arrived_at from earliest to latest (ASC).', 'Run SELECT vessel, arrived_at FROM arrivals ORDER BY arrived_at ASC LIMIT 1.'],
    question: 'Which boat arrived first?',
    choices: [{ value: 'Kestrel', label: 'Kestrel' }, { value: 'Puffin', label: 'Puffin' }, { value: 'Heron', label: 'Heron' }, { value: 'Lark', label: 'Lark' }],
    answer: 'Kestrel', feedback: {},
    success: 'The Kestrel arrived first at 07:15.'
  },
  {
    id: 4, chapter: 1, mode: 'choice', skill: 'COUNT & GROUP BY', title: 'Busiest Berth',
    prompt: "Harbor control is deciding where to send extra crew.\n\nCount the arrivals at each berth and identify the busiest one.",
    starterSql: 'SELECT berth, COUNT(*) AS total FROM arrivals GROUP BY berth',
    solutionSql: 'SELECT berth, COUNT(*) AS total FROM arrivals GROUP BY berth ORDER BY COUNT(*) DESC',
    blocks: ['SELECT', 'berth, COUNT(*)', 'FROM', 'arrivals', 'GROUP BY', 'berth', 'ORDER BY', 'COUNT(*) DESC'],
    tables: [arrivalsTable],
    hints: ['Group rows by berth and use COUNT(*) to count how many arrivals each berth had.', 'Add ORDER BY COUNT(*) DESC to put the busiest berth at the top.'],
    question: 'Which berth had the most arrivals?',
    choices: [{ value: 'BERTH_1', label: 'Berth 1' }, { value: 'BERTH_2', label: 'Berth 2' }, { value: 'BERTH_3', label: 'Berth 3' }],
    answer: 'BERTH_3', feedback: {},
    success: 'Berth 3 had 3 arrivals today.'
  },
  {
    id: 5, chapter: 1, mode: 'choice', skill: 'INNER JOIN', title: 'The Island’s Old Name',
    prompt: "The Lark’s route points to an old stop on Bell Island.\n\nMatch routes to old_stops by stop_code and find the stop_name for the Lark.",
    starterSql: 'SELECT * FROM routes',
    solutionSql: "SELECT r.vessel, o.stop_name FROM routes r JOIN old_stops o ON r.stop_code = o.stop_code WHERE r.vessel = 'Lark'",
    blocks: ['SELECT', 'r.vessel, o.stop_name', 'FROM', 'routes r', 'JOIN', 'old_stops o', 'ON r.stop_code = o.stop_code', "WHERE r.vessel = 'Lark'"],
    tables: [routesTable, oldStopsTable],
    hints: ['Connect routes and old_stops where routes.stop_code = old_stops.stop_code.', "Run SELECT r.vessel, o.stop_name FROM routes r JOIN old_stops o ON r.stop_code = o.stop_code WHERE r.vessel = 'Lark'."],
    question: 'What was Bell Island’s old stop called?',
    choices: [{ value: 'North Quay', label: 'North Quay' }, { value: 'Harbor Point', label: 'Harbor Point' }, { value: 'Old Pier', label: 'Old Pier' }, { value: 'School Steps', label: 'School Steps' }],
    answer: 'School Steps', feedback: {},
    success: 'Bell Island’s old stop was School Steps.'
  },

  // Chapter 2: Filtering, Nulls, Strings & Dates
  {
    id: 6, chapter: 2, mode: 'sql', skill: 'DISTINCT & COUNT(DISTINCT)', title: 'Unique Berths',
    prompt: "The harbor master wants to know how many berths were used today.\n\nReturn one row from arrivals with the number of different berths. Name the column unique_berths.",
    starterSql: 'SELECT berth FROM arrivals',
    solutionSql: 'SELECT COUNT(DISTINCT berth) AS unique_berths FROM arrivals',
    blocks: ['SELECT COUNT(DISTINCT berth) AS unique_berths', 'FROM arrivals'],
    tables: [arrivalsTable],
    hints: ['Use COUNT(DISTINCT berth) to count unique values.', 'Alias the column as unique_berths.'],
    expectedColumns: ['unique_berths'], expectedRows: [[3]], ordered: false,
    success: '3 distinct berths were used today.'
  },
  {
    id: 7, chapter: 2, mode: 'sql', skill: 'IN & BETWEEN', title: 'Mid-Morning Window',
    prompt: "The morning crew needs a list of arrivals in a one-hour window.\n\nReturn vessel for arrivals from 08:00 through 09:00, inclusive, at BERTH_1 or BERTH_3. Sort by arrived_at.",
    starterSql: 'SELECT vessel\nFROM arrivals',
    solutionSql: "SELECT vessel FROM arrivals WHERE arrived_at BETWEEN '08:00' AND '09:00' AND berth IN ('BERTH_1', 'BERTH_3') ORDER BY arrived_at",
    blocks: ['SELECT vessel FROM arrivals', "WHERE arrived_at BETWEEN '08:00' AND '09:00'", "AND berth IN ('BERTH_1', 'BERTH_3')", 'ORDER BY arrived_at'],
    tables: [arrivalsTable],
    hints: ["Use arrived_at BETWEEN '08:00' AND '09:00' and berth IN ('BERTH_1', 'BERTH_3').", 'Order by arrived_at and return only vessel.'],
    expectedColumns: ['vessel'], expectedRows: [['Heron'], ['Swift'], ['Lark']], ordered: true,
    success: 'Heron, Swift, and Lark arrived in that window.'
  },
  {
    id: 8, chapter: 2, mode: 'sql', skill: 'LIKE & Pattern Matching', title: "Ticket Batches Starting with B17",
    prompt: "A ticket clerk is checking batches that start with B17.\n\nReturn ticket_batch and vessel from arrivals for every matching batch, sorted by ticket_batch.",
    starterSql: 'SELECT ticket_batch, vessel\nFROM arrivals',
    solutionSql: "SELECT ticket_batch, vessel FROM arrivals WHERE ticket_batch LIKE 'B17%' ORDER BY ticket_batch",
    blocks: ["WHERE ticket_batch LIKE 'B17%'", 'ORDER BY ticket_batch'],
    tables: [arrivalsTable],
    hints: ["For a prefix search, put the SQL wildcard after the prefix.", "Use LIKE 'B17%' and sort by ticket_batch."],
    expectedColumns: ['ticket_batch', 'vessel'], expectedRows: [['B17', 'Lark'], ['B170', 'Swift']], ordered: true,
    success: 'LIKE matched both B17 and B170.'
  },
  {
    id: 9, chapter: 2, mode: 'sql', skill: 'NULL & COALESCE', title: 'Missing Addresses',
    prompt: "The stop directory has an incomplete address.\n\nReturn stop_name and location from stop_directory for rows with a missing address. Show Unknown in location.",
    starterSql: 'SELECT stop_name, address\nFROM stop_directory',
    solutionSql: "SELECT stop_name, COALESCE(address, 'Unknown') AS location FROM stop_directory WHERE address IS NULL",
    blocks: ["SELECT stop_name, COALESCE(address, 'Unknown') AS location", 'FROM stop_directory', 'WHERE address IS NULL'],
    tables: [stopsNullableTable],
    hints: ['Filter with WHERE address IS NULL (never = NULL).', "Use COALESCE(address, 'Unknown') AS location."],
    expectedColumns: ['stop_name', 'location'], expectedRows: [['School Steps', 'Unknown']], ordered: false,
    success: 'School Steps had a NULL address.'
  },
  {
    id: 10, chapter: 2, mode: 'sql', skill: 'Strings, Dates & OFFSET', title: "Print the Stop Directory",
    prompt: "Prepare two labels for the harbor’s printed stop directory.\n\nReturn one column named label in the format NORTH QUAY (2020). Sort by opened_on from oldest to newest, skip the first stop, and return the next two.",
    starterSql: "SELECT stop_name, opened_on\nFROM stop_directory\nORDER BY opened_on ASC",
    solutionSql: "SELECT UPPER(stop_name) || ' (' || STRFTIME('%Y', opened_on) || ')' AS label FROM stop_directory ORDER BY opened_on ASC LIMIT 2 OFFSET 1",
    blocks: ["SELECT UPPER(stop_name) || ' (' || STRFTIME('%Y', opened_on) || ')' AS label", 'FROM stop_directory', 'ORDER BY opened_on ASC', 'LIMIT 2 OFFSET 1'],
    tables: [stopsNullableTable],
    hints: ["Use UPPER for the stop name and STRFTIME('%Y', opened_on) for the year.", "After sorting by opened_on, skip one row and keep two."],
    expectedColumns: ['label'], expectedRows: [['OLD PIER (2019)'], ['NORTH QUAY (2020)']], ordered: true,
    success: 'String formatting, date extraction, and OFFSET pagination work.'
  },

  // Chapter 3: Joins & Set Operations
  {
    id: 11, chapter: 3, mode: 'sql', skill: 'LEFT JOIN & IS NULL', title: 'Missing from the Map',
    prompt: "An old stop has disappeared from the current harbor map.\n\nCompare old_stops with current_stops by stop_code. Return only stop_name for the old stops with no current match.",
    starterSql: 'SELECT o.stop_name\nFROM old_stops o\nLEFT JOIN current_stops c ON o.stop_code = c.stop_code',
    solutionSql: 'SELECT o.stop_name FROM old_stops o LEFT JOIN current_stops c ON o.stop_code = c.stop_code WHERE c.stop_code IS NULL',
    blocks: ['WHERE c.stop_code IS NULL'],
    tables: [oldStopsTable, currentStopsTable],
    hints: ['LEFT JOIN keeps NULLs on the right side when there is no match.', 'Add WHERE c.stop_code IS NULL.'],
    expectedColumns: ['stop_name'], expectedRows: [['School Steps']], ordered: false,
    success: 'School Steps is missing from current_stops.'
  },
  {
    id: 12, chapter: 3, mode: 'sql', skill: 'Self-Join', title: 'Same-Berth Pairs',
    prompt: "The crew needs to compare the ferries that used the same berth.\n\nReturn one row per pair of arrivals at BERTH_3, with vessel_a and vessel_b. Put the lower arrival_id in the a position and sort by vessel_a, then vessel_b.",
    starterSql: "SELECT a.vessel AS vessel_a, b.vessel AS vessel_b\nFROM arrivals a\nJOIN arrivals b ON a.berth = b.berth",
    solutionSql: "SELECT a.vessel AS vessel_a, b.vessel AS vessel_b FROM arrivals a JOIN arrivals b ON a.berth = b.berth AND a.arrival_id < b.arrival_id WHERE a.berth = 'BERTH_3' ORDER BY vessel_a, vessel_b",
    blocks: ['AND a.arrival_id < b.arrival_id', "WHERE a.berth = 'BERTH_3'", 'ORDER BY vessel_a, vessel_b'],
    tables: [arrivalsTable],
    hints: ['Use a.arrival_id < b.arrival_id so a boat does not pair with itself or duplicate pairs.', "Filter WHERE a.berth = 'BERTH_3' and order by vessel_a, vessel_b."],
    expectedColumns: ['vessel_a', 'vessel_b'],
    expectedRows: [['Heron', 'Lark'], ['Kestrel', 'Heron'], ['Kestrel', 'Lark']],
    ordered: true,
    success: 'Self-join found all 3 pairs at Berth 3.'
  },
  {
    id: 13, chapter: 3, mode: 'sql', skill: 'Multi-Table & FULL JOIN', title: 'Full Harbor Audit',
    prompt: "Audit the routes and stop zones, including entries found on only one list.\n\nMatch routes and current_stops by stop_code. Return vessel and zone, with NULL for missing values. Sort by vessel, then zone.",
    starterSql: 'SELECT r.vessel, c.zone\nFROM routes r\nFULL OUTER JOIN current_stops c ON r.stop_code = c.stop_code',
    solutionSql: 'SELECT r.vessel, c.zone FROM routes r FULL OUTER JOIN current_stops c ON r.stop_code = c.stop_code ORDER BY r.vessel, c.zone',
    blocks: ['ORDER BY r.vessel, c.zone'],
    tables: [routesTable, currentStopsTable],
    hints: ['FULL OUTER JOIN keeps unmatched rows from both tables.', 'Add ORDER BY r.vessel, c.zone.'],
    expectedColumns: ['vessel', 'zone'],
    expectedRows: [['Heron', 'North'], ['Kestrel', 'Central'], ['Lark', null], ['Swift', 'East']],
    ordered: true,
    success: 'Lark has NULL zone because ST-09 is not in current_stops.'
  },
  {
    id: 14, chapter: 3, mode: 'sql', skill: 'EXCEPT & Set Ops', title: 'Dropped Stop Codes',
    prompt: "Find stop codes that disappeared from the current map.\n\nReturn a single stop_code column containing codes in old_stops that are absent from current_stops.",
    starterSql: "SELECT stop_code\nFROM old_stops",
    solutionSql: 'SELECT stop_code FROM old_stops EXCEPT SELECT stop_code FROM current_stops',
    blocks: ["SELECT", "stop_code", "FROM current_stops", "EXCEPT", "UNION", "INTERSECT"],
    tables: [oldStopsTable, currentStopsTable],
    hints: ["Find an operation that returns rows from the first result only.", "Put EXCEPT between the old-stop and current-stop queries."],
    expectedColumns: ['stop_code'], expectedRows: [['ST-09']], ordered: false,
    success: 'ST-09 is the dropped stop code.'
  },

  // Chapter 4: Aggregation & Analytics
  {
    id: 15, chapter: 4, mode: 'sql', skill: 'HAVING', title: 'Extra Crew Needed',
    prompt: "The harbor needs extra crew at berths with at least two arrivals.\n\nReturn berth and the arrival count as total. Show the busiest berths first.",
    starterSql: 'SELECT berth, COUNT(*) AS total\nFROM arrivals\nGROUP BY berth',
    solutionSql: 'SELECT berth, COUNT(*) AS total FROM arrivals GROUP BY berth HAVING COUNT(*) >= 2 ORDER BY total DESC',
    blocks: ['HAVING COUNT(*) >= 2', 'ORDER BY total DESC'],
    tables: [arrivalsTable],
    hints: ['Use HAVING COUNT(*) >= 2 after GROUP BY berth.', 'Order by total DESC.'],
    expectedColumns: ['berth', 'total'], expectedRows: [['BERTH_3', 3], ['BERTH_1', 2]], ordered: true,
    success: 'Berth 3 (3) and Berth 1 (2) need extra crew.'
  },
  {
    id: 16, chapter: 4, mode: 'sql', skill: 'SUM, AVG, MIN, MAX', title: 'Fare Summary',
    prompt: "Prepare a one-row summary of ferry prices.\n\nFrom fares, return the sum, average, lowest, and highest price as total_fares, avg_fare, min_fare, and max_fare, in that order.",
    starterSql: 'SELECT SUM(price) AS total_fares\nFROM fares',
    solutionSql: 'SELECT SUM(price) AS total_fares, AVG(price) AS avg_fare, MIN(price) AS min_fare, MAX(price) AS max_fare FROM fares',
    blocks: ['AVG(price) AS avg_fare,', 'MIN(price) AS min_fare,', 'MAX(price) AS max_fare'],
    tables: [faresTable],
    hints: ['Select SUM(price) AS total_fares, AVG(price) AS avg_fare, MIN(price) AS min_fare, MAX(price) AS max_fare.'],
    expectedColumns: ['total_fares', 'avg_fare', 'min_fare', 'max_fare'], expectedRows: [[32, 8, 4, 14]], ordered: false,
    success: 'Total is 32, average is 8, min is 4, max is 14.'
  },
  {
    id: 17, chapter: 4, mode: 'sql', skill: 'Conditional Aggregation', title: 'Scheduled vs Cancelled',
    prompt: "The dispatch team is comparing scheduled and cancelled sailings.\n\nFrom sailings, return one row with scheduled_count and cancelled_count, in that order.",
    starterSql: "SELECT\n  SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled_count\nFROM sailings",
    solutionSql: "SELECT SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled_count, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count FROM sailings",
    blocks: ["SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count"],
    tables: [sailingsTable],
    hints: ["Add a second expression aliased as cancelled_count for status = 'cancelled'."],
    expectedColumns: ['scheduled_count', 'cancelled_count'], expectedRows: [[5, 1]], ordered: false,
    success: '5 scheduled and 1 cancelled sailing.'
  },

  // Chapter 5: Subqueries & CTEs
  {
    id: 18, chapter: 5, mode: 'sql', skill: 'Scalar Subquery', title: 'High-Priced Route',
    prompt: "Find routes that cost more than a typical ferry ride.\n\nCompare each price with the average price in fares. Return island and price for routes above that average.",
    starterSql: 'SELECT island, price\nFROM fares',
    solutionSql: 'SELECT island, price FROM fares WHERE price > (SELECT AVG(price) FROM fares)',
    blocks: ['WHERE price > (SELECT AVG(price) FROM fares)'],
    tables: [faresTable],
    hints: ['Use WHERE price > (SELECT AVG(price) FROM fares).'],
    expectedColumns: ['island', 'price'], expectedRows: [['Bell Island', 14]], ordered: false,
    success: 'Bell Island ($14) is above the $8 average fare.'
  },
  {
    id: 19, chapter: 5, mode: 'sql', skill: 'EXISTS & Correlated Subquery', title: 'Active Vessels',
    prompt: "The dispatch team wants to flag routes with a sailing still scheduled.\n\nReturn vessel from routes for each vessel with at least one scheduled row in sailings. Sort alphabetically by vessel.",
    starterSql: 'SELECT r.vessel\nFROM routes r\nORDER BY r.vessel',
    solutionSql: "SELECT r.vessel FROM routes r WHERE EXISTS (SELECT 1 FROM sailings s WHERE s.vessel = r.vessel AND s.status = 'scheduled') ORDER BY r.vessel",
    blocks: ["WHERE EXISTS (SELECT 1 FROM sailings s WHERE s.vessel = r.vessel AND s.status = 'scheduled')"],
    tables: [routesTable, sailingsTable],
    hints: ["Place WHERE EXISTS (...) before ORDER BY r.vessel.", "Correlate s.vessel = r.vessel AND s.status = 'scheduled'."],
    expectedColumns: ['vessel'], expectedRows: [['Heron'], ['Lark']], ordered: true,
    success: 'Heron and Lark have scheduled sailings.'
  },
  {
    id: 20, chapter: 5, mode: 'sql', skill: 'CASE', title: 'Label the Trips',
    prompt: "Dispatch needs a backup label for the Lark’s North Quay departures.\n\nReturn sailing_id and need for H-17 sailings from North Quay. Use Backup for scheduled trips at or after 08:00 and before 10:00. Use OK for the rest. Sort by sailing_id.",
    starterSql: "SELECT sailing_id\nFROM sailings\nWHERE vessel_id = 'H-17' AND origin = 'North Quay'\nORDER BY sailing_id",
    solutionSql: "SELECT sailing_id, CASE WHEN status = 'scheduled' AND departs_at >= '08:00' AND departs_at < '10:00' THEN 'Backup' ELSE 'OK' END AS need FROM sailings WHERE vessel_id = 'H-17' AND origin = 'North Quay' ORDER BY sailing_id",
    blocks: ["CASE WHEN status = 'scheduled' AND departs_at >= '08:00' AND departs_at < '10:00' THEN 'Backup' ELSE 'OK' END AS need"],
    tables: [sailingsTable],
    hints: ["Add the CASE ... END AS need expression to the SELECT list."],
    expectedColumns: ['sailing_id', 'need'], expectedRows: [['S101', 'Backup'], ['S102', 'Backup'], ['S103', 'OK'], ['S105', 'OK']], ordered: true,
    success: 'Every H-17 North Quay trip is labeled.'
  },
  {
    id: 21, chapter: 5, mode: 'sql', skill: 'Recursive CTE', title: 'Hourly Timetable Series',
    prompt: "Fill three hourly slots in the morning timetable.\n\nUse a recursive query to return one integer per row in an hour column, starting at 8 and ending at 10. Sort by hour.",
    starterSql: "WITH RECURSIVE hours(hour) AS (\n  SELECT 8\n)\nSELECT hour FROM hours ORDER BY hour",
    solutionSql: 'WITH RECURSIVE hours(hour) AS (SELECT 8 UNION ALL SELECT hour + 1 FROM hours WHERE hour < 10) SELECT hour FROM hours',
    blocks: ["UNION ALL", "SELECT hour + 1", "FROM hours", "WHERE hour < 10"],
    tables: [sailingsTable],
    hints: ["The seed row provides 8. Add a recursive branch that advances by one.", "The branch should add a row only while the current hour is below 10."],
    expectedColumns: ['hour'], expectedRows: [[8], [9], [10]], ordered: true,
    success: 'Recursive CTE generated the 3-hour series.'
  },

  // Chapter 6: Window Functions
  {
    id: 22, chapter: 6, mode: 'sql', skill: 'ROW_NUMBER & PARTITION BY', title: 'Order per Berth',
    prompt: "Number the ferries as they arrive at each berth.\n\nReturn berth, vessel, and a sequence number named seq. Start at 1 within each berth and number by arrived_at. Sort by berth, then seq.",
    starterSql: 'SELECT berth, vessel\nFROM arrivals\nORDER BY berth, arrived_at',
    solutionSql: 'SELECT berth, vessel, ROW_NUMBER() OVER (PARTITION BY berth ORDER BY arrived_at) AS seq FROM arrivals ORDER BY berth, seq',
    blocks: ['ROW_NUMBER() OVER (PARTITION BY berth ORDER BY arrived_at) AS seq'],
    tables: [arrivalsTable],
    hints: ['Add ROW_NUMBER() OVER (PARTITION BY berth ORDER BY arrived_at) AS seq to SELECT.'],
    expectedColumns: ['berth', 'vessel', 'seq'],
    expectedRows: [['BERTH_1', 'Puffin', 1], ['BERTH_1', 'Swift', 2], ['BERTH_2', 'Gannet', 1], ['BERTH_3', 'Kestrel', 1], ['BERTH_3', 'Heron', 2], ['BERTH_3', 'Lark', 3]],
    ordered: true,
    success: 'Every arrival is numbered within its berth.'
  },
  {
    id: 23, chapter: 6, mode: 'sql', skill: "LAG", title: 'Previous Boat Time',
    prompt: "Show when the preceding ferry arrived.\n\nReturn vessel, arrived_at, and the previous arrival time as prev_time. Sort by arrived_at and show NULL when there is no previous arrival.",
    starterSql: 'SELECT vessel, arrived_at\nFROM arrivals\nORDER BY arrived_at',
    solutionSql: 'SELECT vessel, arrived_at, LAG(arrived_at) OVER (ORDER BY arrived_at) AS prev_time FROM arrivals ORDER BY arrived_at',
    blocks: ['LAG(arrived_at) OVER (ORDER BY arrived_at) AS prev_time'],
    tables: [arrivalsTable],
    hints: ['Use LAG(arrived_at) OVER (ORDER BY arrived_at) AS prev_time.'],
    expectedColumns: ['vessel', 'arrived_at', 'prev_time'],
    expectedRows: [['Kestrel', '07:15', null], ['Puffin', '07:50', '07:15'], ['Heron', '08:30', '07:50'], ['Swift', '08:36', '08:30'], ['Lark', '08:40', '08:36'], ['Gannet', '09:10', '08:40']],
    ordered: true,
    success: 'LAG lets you compare each row to the previous arrival.'
  },
  {
    id: 24, chapter: 6, mode: 'sql', skill: 'Running Total', title: 'Cumulative Fares',
    prompt: "The ticket desk needs a running total of route prices.\n\nReturn route_id, price, and running_total from fares. Add each fare in route_id order and return the rows in that order.",
    starterSql: 'SELECT route_id, price\nFROM fares\nORDER BY route_id',
    solutionSql: 'SELECT route_id, price, SUM(price) OVER (ORDER BY route_id) AS running_total FROM fares ORDER BY route_id',
    blocks: ['SUM(price) OVER (ORDER BY route_id) AS running_total'],
    tables: [faresTable],
    hints: ['Add SUM(price) OVER (ORDER BY route_id) AS running_total.'],
    expectedColumns: ['route_id', 'price', 'running_total'],
    expectedRows: [['R1', 4, 4], ['R2', 6, 10], ['R3', 14, 24], ['R4', 8, 32]],
    ordered: true,
    success: 'Running total accumulates across routes R1–R4.'
  },

  // Chapter 7: DML & Transactions (Writable Sandbox)
  {
    id: 25, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'INSERT & UPDATE', title: 'Restore Stop & Update Fare',
    prompt: "Restore Bell Island’s stop and lower the fare for route R3.\n\nInsert ST-09 with zone Bell into current_stops. Update the R3 price in fares to 12. Keep the other records unchanged.",
    starterSql: "SELECT * FROM current_stops;",
    solutionSql: "INSERT INTO current_stops (stop_code, zone) VALUES ('ST-09', 'Bell');\nUPDATE fares SET price = 12 WHERE route_id = 'R3';",
    blocks: ['INSERT INTO', 'UPDATE ... SET ... WHERE'],
    tables: [currentStopsTable, faresTable],
    hints: ["INSERT adds the missing stop. UPDATE changes the fare already in fares.", "Use a WHERE clause so the price changes only for R3."],
    mutationChecks: { rows: [
      tableContents(currentStopsTable, [...currentStopsTable.rows, ['ST-09', 'Bell']], 'Restore ST-09 in zone Bell and leave the other stops unchanged.'),
      tableContents(faresTable, faresTable.rows.map(row => row[0] === 'R3' ? [row[0], row[1], 12] : row),
        'Set the R3 fare to 12 and leave the other fares unchanged.')
    ] },
    verifySql: "SELECT c.zone, f.price FROM current_stops c, fares f WHERE c.stop_code = 'ST-09' AND f.route_id = 'R3'",
    expectedColumns: ['zone', 'price'], expectedRows: [['Bell', 12]], ordered: false,
    success: 'ST-09 was inserted and R3 fare updated to 12.'
  },
  {
    id: 26, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'DELETE & UPSERT', title: 'Clean Sailings & Upsert Stop',
    prompt: "Clear cancelled sailings and rename the zone for stop ST-01.\n\nDelete only cancelled rows from sailings. Use INSERT with ON CONFLICT … DO UPDATE to set ST-01’s zone in current_stops to Downtown.",
    starterSql: "SELECT sailing_id, status FROM sailings;",
    solutionSql: "DELETE FROM sailings WHERE status = 'cancelled';\nINSERT INTO current_stops (stop_code, zone) VALUES ('ST-01', 'Downtown')\nON CONFLICT(stop_code) DO UPDATE SET zone = excluded.zone;",
    blocks: ['DELETE FROM ... WHERE', 'ON CONFLICT(stop_code) DO UPDATE SET'],
    tables: [sailingsTable, currentStopsTable],
    hints: ["Filter by status when deleting. The scheduled trips should still be present.", "For the stop, use ON CONFLICT(stop_code) DO UPDATE to change the zone."],
    mutationChecks: {
      upsert: { sql: "SELECT zone FROM current_stops WHERE stop_code = 'ST-01'", before: [['Central']], after: [['Downtown']] },
      rows: [
        tableContents(sailingsTable, sailingsTable.rows.filter(row => row[5] !== 'cancelled'), 'Remove the cancelled sailing and keep every scheduled sailing.'),
        tableContents(currentStopsTable, currentStopsTable.rows.map(row => row[0] === 'ST-01' ? ['ST-01', 'Downtown'] : row),
          'Change the zone for ST-01 to Downtown and leave the other stops unchanged.')
      ]
    },
    verifySql: "SELECT (SELECT COUNT(*) FROM sailings) AS remaining, (SELECT zone FROM current_stops WHERE stop_code = 'ST-01') AS zone",
    expectedColumns: ['remaining', 'zone'], expectedRows: [[5, 'Downtown']], ordered: false,
    success: 'Cancelled sailing deleted and ST-01 upserted.'
  },
  {
    id: 27, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'Transactions', title: "Commit a Fare and Undo a Trial",
    prompt: "Make one fare change and try out a second change before undoing it.\n\nBegin a transaction, set the R1 price to 5, and commit. Begin a second transaction, set R2 to 99, and roll it back so R2 stays at 6.",
    starterSql: "SELECT route_id, price FROM fares WHERE route_id IN ('R1', 'R2');",
    solutionSql: "BEGIN;\nUPDATE fares SET price = 5 WHERE route_id = 'R1';\nCOMMIT;\n\nBEGIN;\nUPDATE fares SET price = 99 WHERE route_id = 'R2';\nROLLBACK;",
    blocks: ['BEGIN;', 'COMMIT;', 'ROLLBACK;'],
    tables: [faresTable],
    hints: ["Use BEGIN before each update. COMMIT keeps the first change in this practice database.", "Apply the R2 trial change in the second transaction, then end that transaction with ROLLBACK."],
    mutationChecks: transactionPractice(faresTable, 'R1', 'R2', 2, 5, 99),
    verifySql: "SELECT route_id, price FROM fares WHERE route_id IN ('R1', 'R2') ORDER BY route_id",
    expectedColumns: ['route_id', 'price'], expectedRows: [['R1', 5], ['R2', 6]], ordered: true,
    success: 'R1 committed at 5 and R2 rolled back to 6.'
  },

  // Chapter 8: Schema Design & Performance (Writable Sandbox)
  {
    id: 28, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'CREATE TABLE & Constraints', title: 'Design the Crew Table',
    prompt: "Create a crew register that rejects incomplete or inconsistent entries.\n\nCreate crew with crew_id as INTEGER PRIMARY KEY, name as TEXT NOT NULL, badge as unique TEXT, role as TEXT defaulting to deck, and hours as a nonnegative INTEGER. Insert crew_id 1, name Ada, and badge B-01. Let the default set the role.",
    starterSql: "CREATE TABLE crew (\n  crew_id INTEGER PRIMARY KEY\n);",
    solutionSql: "CREATE TABLE crew (\n  crew_id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  badge TEXT UNIQUE,\n  role TEXT DEFAULT 'deck',\n  hours INTEGER DEFAULT 0 CHECK (hours >= 0)\n);\nINSERT INTO crew (crew_id, name, badge) VALUES (1, 'Ada', 'B-01');",
    blocks: ['PRIMARY KEY', 'NOT NULL', 'UNIQUE', 'DEFAULT', 'CHECK'],
    tables: [],
    hints: ["Add the other four columns and their constraints. Use CHECK to reject negative hours.", "Leave role out of the INSERT column list so its default is used."],
    mutationChecks: {
      rows: [{
      sql: "SELECT lower(name), upper(type), pk FROM pragma_table_info('crew')",
        expected: [['crew_id', 'INTEGER', 1], ['name', 'TEXT', 0], ['badge', 'TEXT', 0], ['role', 'TEXT', 0], ['hours', 'INTEGER', 0]],
        message: 'Create the five requested columns with their given types and make crew_id the primary key.'
      }],
      probes: [
        { sql: "INSERT INTO crew (crew_id, name, badge, hours) VALUES (2, NULL, 'B-02', 0)", constraint: 'NOT NULL', message: 'Add NOT NULL to name.' },
        { sql: "INSERT INTO crew (crew_id, name, badge, hours) VALUES (2, 'Test', 'B-01', 0)", constraint: 'UNIQUE', message: 'Make badge unique.' },
        { sql: "INSERT INTO crew (crew_id, name, badge, hours) VALUES (2, 'Test', 'B-02', -1)", constraint: 'CHECK', message: 'Add a CHECK constraint that rejects negative hours.' },
        { sql: "INSERT INTO crew (crew_id, name, badge, hours) VALUES (2, 'Test', 'B-02', 0)", readSql: 'SELECT role FROM crew WHERE crew_id = 2',
          rows: [['deck']], message: 'Use deck as the default role when an insert leaves it out.' }
      ]
    },
    verifySql: "SELECT crew_id, name, badge, role FROM crew",
    expectedColumns: ['crew_id', 'name', 'badge', 'role'], expectedRows: [[1, 'Ada', 'B-01', 'deck']], ordered: false,
    success: 'Table crew and constraints created.'
  },
  {
    id: 29, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'ALTER TABLE & CREATE VIEW', title: "Mark Routes Active and Build a View",
    prompt: "Mark the existing routes active and create a lookup for the Lark.\n\nAdd active to routes as INTEGER DEFAULT 1. Create a view named lark_route with vessel and stop_name by matching routes and old_stops on stop_code for the Lark.",
    starterSql: "SELECT vessel, stop_code FROM routes;",
    solutionSql: "ALTER TABLE routes ADD COLUMN active INTEGER DEFAULT 1;\nCREATE VIEW lark_route AS\nSELECT r.vessel, o.stop_name\nFROM routes r JOIN old_stops o ON r.stop_code = o.stop_code\nWHERE r.vessel = 'Lark';",
    blocks: ['ALTER TABLE ... ADD COLUMN', 'CREATE VIEW ... AS'],
    tables: [routesTable, oldStopsTable],
    hints: ["Use ALTER TABLE to add the new column with its default.", "Define lark_route with CREATE VIEW and a join on stop_code. Filter for the Lark."],
    mutationChecks: { rows: [
      { sql: "SELECT upper(type), trim(dflt_value, '() ') FROM pragma_table_info('routes') WHERE lower(name) = 'active'",
        expected: [['INTEGER', '1']], message: 'Add active to routes as an INTEGER column with a default of 1.' },
      { sql: 'SELECT route_id, vessel, stop_code, active FROM routes', expected: routesTable.rows.map(row => [...row, 1]),
        message: 'Keep the original routes and leave each existing route active.' },
      { sql: "SELECT type FROM sqlite_schema WHERE lower(name) = 'lark_route'", expected: [['view']], message: 'Create lark_route as a view.' }
    ] },
    verifySql: "SELECT vessel, stop_name FROM lark_route",
    expectedColumns: ['vessel', 'stop_name'], expectedRows: [['Lark', 'School Steps']], ordered: false,
    success: 'Column added and view lark_route works.'
  },
  {
    id: 30, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'CREATE INDEX & EXPLAIN', title: 'Index & Query Plan',
    prompt: "Speed up lookups by ticket batch in the arrival log.\n\nCreate idx_arrivals_batch on arrivals(ticket_batch). Run EXPLAIN QUERY PLAN on the B17 lookup and check that SQLite uses the index.",
    starterSql: "EXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17';",
    solutionSql: "CREATE INDEX idx_arrivals_batch ON arrivals(ticket_batch);\nEXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17';",
    blocks: ["CREATE INDEX", "idx_arrivals_batch", "ON arrivals(ticket_batch)", "EXPLAIN QUERY PLAN"],
    tables: [arrivalsTable],
    hints: ["Run the starter query to see the scan before the index exists.", "Put CREATE INDEX before EXPLAIN QUERY PLAN and run the two statements together."],
    mutationChecks: { plan: 'idx_arrivals_batch' },
    verifySql: "EXPLAIN QUERY PLAN SELECT * FROM arrivals WHERE ticket_batch = 'B17'",
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    expectedPlanIncludes: 'USING INDEX idx_arrivals_batch',
    success: "The B17 lookup now uses idx_arrivals_batch."
  }
];

export const GAME_PACK = {
  id: 'sql-harbor',
  title: 'SQL Harbor',
  tagline: 'A ferry arrived from an unscheduled island. Trace its route through the harbor records.',
  difficulty: 'Beginner to Advanced',
  badge: 'Maritime Mystery',
  heroImage: './quay.webp?v=3',
  heroAlt: 'A passenger ferry approaches a misty stone quay at dawn.',
  theme: { dark: false, sea: '#173b3e', ochre: '#efbd73', red: '#a23f26', paper: '#f5f1e7' },
  topics: ['SELECT & JOIN', 'Window Functions', 'CTEs', 'Transactions', 'Indexes'],
  chapters: CHAPTERS,
  levels: LEVELS
};
