// SQL Signal: reconstruct a missing weather report from the station archives.
import { tableContents, transactionPractice } from './mutation-checks.js';

const chapters = [
  { id: 1, title: 'First Watch' },
  { id: 2, title: 'Field Records' },
  { id: 3, title: 'The Missing Slot' },
  { id: 4, title: 'Storm Totals' },
  { id: 5, title: 'Reconstruction' },
  { id: 6, title: 'The Timeline' },
  { id: 7, title: 'Archive Repairs' },
  { id: 8, title: 'Shift Handover' }
];

const stations = {
  name: 'stations',
  columns: ['station_code', 'name', 'sector', 'elevation_m', 'status'],
  types: ['TEXT', 'TEXT', 'TEXT', 'INTEGER', 'TEXT'],
  rows: [
    ['S-01', 'Aster Ridge', 'North', 2840, 'active'],
    ['S-02', 'Kestrel Pass', 'North', 2470, 'active'],
    ['S-03', 'Moraine Creek', 'South', 1180, 'active'],
    ['S-04', 'Juniper Basin', 'South', 1610, 'active'],
    ['S-05', 'Beacon Spur', 'North', 3100, 'standby'],
    ['S-06', 'Alder Meadow', 'South', 1610, 'active']
  ]
};

const reports = {
  name: 'reports',
  columns: ['report_id', 'station_code', 'observed_at', 'wind_kph', 'rain_mm', 'quality'],
  types: ['TEXT', 'TEXT', 'TEXT', 'INTEGER', 'INTEGER', 'TEXT'],
  nullable: [false, false, false, true, false, false],
  rows: [
    ['P01', 'S-01', '2026-04-08 05:30', 17, 1, 'verified'],
    ['P02', 'S-02', '2026-04-08 05:30', 34, 2, 'verified'],
    ['P03', 'S-03', '2026-04-08 05:30', 17, 4, 'verified'],
    ['P04', 'S-04', '2026-04-08 05:30', 19, 3, 'verified'],
    ['P05', 'S-06', '2026-04-08 05:30', 11, 2, 'verified'],
    ['P06', 'S-01', '2026-04-08 06:00', 26, 3, 'verified'],
    ['P07', 'S-04', '2026-04-08 06:00', 29, 6, 'verified'],
    ['P08', 'S-02', '2026-04-08 06:05', null, 7, 'provisional'],
    ['P09', 'S-03', '2026-04-08 06:00', 18, 8, 'verified'],
    ['P10', 'S-06', '2026-04-08 06:00', 18, 4, 'verified'],
    ['P11', 'S-01', '2026-04-08 06:30', 38, 5, 'verified'],
    ['P12', 'S-02', '2026-04-08 06:30', 43, 9, 'verified'],
    ['P13', 'S-04', '2026-04-08 06:30', 32, 5, 'verified'],
    ['P14', 'S-03', '2026-04-08 06:30', 22, 6, 'verified'],
    ['P15', 'S-06', '2026-04-08 06:30', 16, 4, 'verified'],
    ['P16', 'S-02', '2026-04-08 07:00', 42, 10, 'verified'],
    ['P17', 'S-01', '2026-04-09 00:00', 15, 1, 'verified']
  ]
};

const slots = {
  name: 'scheduled_slots',
  columns: ['slot_id', 'station_code', 'scheduled_at'],
  rows: [
    ['T01', 'S-01', '2026-04-08 06:00'],
    ['T02', 'S-02', '2026-04-08 06:00'],
    ['T03', 'S-03', '2026-04-08 06:00'],
    ['T04', 'S-04', '2026-04-08 06:00'],
    ['T05', 'S-06', '2026-04-08 06:00'],
    ['T06', 'S-02', '2026-04-08 06:30']
  ]
};

const service = {
  name: 'service_log',
  columns: ['service_id', 'station_code', 'logged_at', 'action'],
  rows: [
    ['C01', 'S-01', '2026-04-07 16:30', 'routine check'],
    ['C02', 'S-02', '2026-04-08 06:20', 'deiced mast'],
    ['C03', 'S-03', '2026-04-08 00:00', 'replaced battery'],
    ['C04', 'S-04', '2026-04-08 12:30', 'cleaned gauge'],
    ['C05', 'S-05', '2026-04-09 00:00', 'bench test'],
    ['C06', 'S-06', '2026-04-08 07:10', 'checked clock']
  ]
};

const backup = {
  name: 'backup_reports',
  columns: ['backup_id', 'station_code', 'observed_at', 'wind_kph', 'rain_mm', 'status'],
  types: ['TEXT', 'TEXT', 'TEXT', 'INTEGER', 'INTEGER', 'TEXT'],
  rows: [
    ['B01', 'S-01', '2026-04-08 06:00', 26, 3, 'recorded'],
    ['B02', 'S-02', '2026-04-08 06:00', 36, 7, 'recorded'],
    ['B03', 'S-03', '2026-04-08 06:00', 18, 8, 'recorded'],
    ['B04', 'S-02', '2026-04-08 05:30', 33, 2, 'recorded'],
    ['B05', 'S-05', '2026-04-08 06:00', 0, 0, 'test'],
    ['B06', 'S-02', '2026-04-08 06:00', 99, 0, 'test']
  ]
};

const stationStatus = {
  name: 'station_status',
  columns: ['station_code', 'status', 'follow_up'],
  types: ['TEXT', 'TEXT', 'INTEGER'],
  rows: [
    ['S-01', 'online', 0],
    ['S-02', 'needs_review', 1],
    ['S-03', 'online', 0],
    ['S-04', 'online', 0],
    ['S-05', 'standby', 0],
    ['S-06', 'online', 0]
  ]
};

const restoredReports = {
  ...reports,
  rows: [
    ...reports.rows.map(row => row[0] === 'P08' ? [...row.slice(0, 5), 'superseded'] : row),
    ['P18', 'S-02', '2026-04-08 06:00', 36, 7, 'verified']
  ]
};

const onlineStatus = {
  ...stationStatus,
  rows: stationStatus.rows.map(row => row[0] === 'S-02' ? ['S-02', 'online', 1] : row)
};

const levels = [
  {
    id: 1, chapter: 1, mode: 'choice', title: 'The Standby Station', skill: 'SELECT & WHERE',
    prompt: 'A storm rolled through the mountain weather network overnight. A quiet station could be a failure or simply off duty.\n\nFind the station marked standby in the station roster.',
    tables: [stations],
    starterSql: 'SELECT * FROM stations',
    blocks: ['SELECT', '*', 'FROM stations', "WHERE status = 'standby'"],
    hints: ['The status column distinguishes active stations from standby stations.', "Add WHERE status = 'standby' to the starter query."],
    question: 'Which station is on standby?',
    choices: [
      { value: 'aster', label: 'Aster Ridge' },
      { value: 'beacon', label: 'Beacon Spur' },
      { value: 'kestrel', label: 'Kestrel Pass' }
    ],
    answer: 'beacon',
    feedback: { aster: 'Aster Ridge is active.', kestrel: 'Kestrel Pass is active and should be reporting.' },
    solutionSql: "SELECT name FROM stations WHERE status = 'standby'",
    success: 'Beacon Spur was on standby. Kestrel Pass was on duty.'
  },
  {
    id: 2, chapter: 1, mode: 'choice', title: 'Before the Gap', skill: 'AND & Time Boundaries',
    prompt: 'The overnight handover flags Kestrel Pass (S-02). Find its verified report on April 8 from 05:30 inclusive to 06:30 exclusive.',
    tables: [reports],
    starterSql: "SELECT * FROM reports WHERE station_code = 'S-02'",
    blocks: ["AND quality = 'verified'", "AND observed_at >= '2026-04-08 05:30'", "AND observed_at < '2026-04-08 06:30'"],
    hints: ['Combine the station, quality, start time and end time with AND.', 'Use >= at 05:30 and < at 06:30.'],
    question: 'Which report meets every condition?',
    choices: [{ value: 'P02', label: 'P02' }, { value: 'P08', label: 'P08' }, { value: 'P12', label: 'P12' }],
    answer: 'P02',
    feedback: { P08: 'P08 is provisional.', P12: 'P12 is at the excluded 06:30 boundary.' },
    solutionSql: "SELECT report_id FROM reports WHERE station_code = 'S-02' AND quality = 'verified' AND observed_at >= '2026-04-08 05:30' AND observed_at < '2026-04-08 06:30'",
    success: 'P02 confirms that Kestrel Pass was reporting at 05:30.'
  },
  {
    id: 3, chapter: 1, mode: 'choice', title: 'Highest in Service', skill: 'ORDER BY & LIMIT',
    prompt: 'Find the highest active station. Sort by elevation in descending order and inspect the first match.',
    tables: [stations],
    starterSql: "SELECT name, elevation_m FROM stations WHERE status = 'active'",
    blocks: ['ORDER BY elevation_m DESC', 'LIMIT 1'],
    hints: ['DESC puts the greatest elevation first. LIMIT 1 keeps just that row.'],
    question: 'Which active station is highest?',
    choices: [
      { value: 'aster', label: 'Aster Ridge' },
      { value: 'beacon', label: 'Beacon Spur' },
      { value: 'kestrel', label: 'Kestrel Pass' }
    ],
    answer: 'aster',
    feedback: { beacon: 'Beacon Spur is higher and on standby.', kestrel: 'Kestrel Pass is 370 m lower than Aster Ridge.' },
    solutionSql: "SELECT name FROM stations WHERE status = 'active' ORDER BY elevation_m DESC LIMIT 1",
    success: 'Aster Ridge is the highest active station at 2,840 m.'
  },
  {
    id: 4, chapter: 1, mode: 'choice', title: 'The Coverage Map', skill: 'COUNT & GROUP BY',
    prompt: 'Count the active stations by sector so the shift lead knows how many stations to expect on each side of the ridge.',
    tables: [stations],
    starterSql: "SELECT sector, COUNT(*) AS station_count FROM stations WHERE status = 'active' GROUP BY sector",
    blocks: ['ORDER BY station_count DESC', 'LIMIT 1'],
    hints: ['Filter the active rows first. GROUP BY sector then gives COUNT(*) one group per sector.'],
    question: 'Which sector has more active stations?',
    choices: [{ value: 'north', label: 'North' }, { value: 'south', label: 'South' }, { value: 'equal', label: 'Both have the same count' }],
    answer: 'south',
    feedback: { north: 'The North roster includes a standby station. Count active rows only.', equal: 'There are two active stations in the North and three in the South.' },
    solutionSql: "SELECT sector FROM stations WHERE status = 'active' GROUP BY sector ORDER BY COUNT(*) DESC, sector LIMIT 1",
    success: 'The South has three active stations. The North has two.'
  },
  {
    id: 5, chapter: 1, mode: 'choice', title: 'Identify Report P07', skill: 'INNER JOIN',
    prompt: 'The storm report names packets by ID. Join reports to stations by station_code and find the station name for P07.',
    tables: [reports, stations],
    starterSql: 'SELECT r.report_id, s.name FROM reports r JOIN stations s ON r.station_code = s.station_code',
    blocks: ["WHERE r.report_id = 'P07'"],
    hints: ['The join maps each report’s station code to the roster.', "Add WHERE r.report_id = 'P07'."],
    question: 'Which station filed P07?',
    choices: [
      { value: 'juniper', label: 'Juniper Basin' },
      { value: 'moraine', label: 'Moraine Creek' },
      { value: 'alder', label: 'Alder Meadow' }
    ],
    answer: 'juniper',
    feedback: { moraine: 'Moraine Creek is station S-03.', alder: 'Alder Meadow is station S-06.' },
    solutionSql: "SELECT s.name FROM reports r JOIN stations s ON r.station_code = s.station_code WHERE r.report_id = 'P07'",
    success: 'P07 came from Juniper Basin, one of the reporting stations at 06:00.'
  },
  {
    id: 6, chapter: 2, mode: 'sql', title: 'Report Quality Labels', skill: 'COUNT(DISTINCT)',
    prompt: 'Find how many different quality labels appear in reports. Return one column named quality_count.',
    tables: [reports],
    starterSql: 'SELECT quality FROM reports',
    blocks: ['SELECT COUNT(DISTINCT quality) AS quality_count', 'FROM reports'],
    hints: ['Each label should count only once.', 'Put DISTINCT inside COUNT and use AS quality_count.'],
    solutionSql: 'SELECT COUNT(DISTINCT quality) AS quality_count FROM reports',
    expectedColumns: ['quality_count'], expectedRows: [[2]],
    success: 'Two labels appear in the archive. A provisional report still needs review.'
  },
  {
    id: 7, chapter: 2, mode: 'sql', title: 'Compare Mid-Elevation Stations', skill: 'BETWEEN & Tie-Breaks',
    prompt: 'Return station_code and elevation_m for active stations from 1,200 through 2,470 m, inclusive. Order by elevation_m from low to high and break ties by station_code.',
    tables: [stations],
    starterSql: "SELECT station_code, elevation_m FROM stations WHERE status = 'active'",
    blocks: ['AND elevation_m BETWEEN 1200 AND 2470', 'ORDER BY elevation_m, station_code'],
    hints: ['BETWEEN includes both endpoints.', 'Use two expressions in ORDER BY to sort stations with equal elevations.'],
    solutionSql: "SELECT station_code, elevation_m FROM stations WHERE status = 'active' AND elevation_m BETWEEN 1200 AND 2470 ORDER BY elevation_m, station_code",
    expectedColumns: ['station_code', 'elevation_m'], expectedRows: [['S-04', 1610], ['S-06', 1610], ['S-02', 2470]], ordered: true,
    success: 'Juniper Basin and Alder Meadow are tied at 1,610 m. Kestrel Pass is at the upper limit.'
  },
  {
    id: 8, chapter: 2, mode: 'sql', title: 'Find the A Stations', skill: 'LIKE',
    prompt: 'The paper roster files stations by name. Return station_code and name for names starting with A, ordered by name.',
    tables: [stations],
    starterSql: 'SELECT station_code, name FROM stations',
    blocks: ["WHERE name LIKE 'A%'", 'ORDER BY name'],
    hints: ['The % wildcard matches any number of characters after A.'],
    solutionSql: "SELECT station_code, name FROM stations WHERE name LIKE 'A%' ORDER BY name",
    expectedColumns: ['station_code', 'name'], expectedRows: [['S-06', 'Alder Meadow'], ['S-01', 'Aster Ridge']], ordered: true,
    success: 'Alder Meadow and Aster Ridge match the roster prefix.'
  },
  {
    id: 9, chapter: 2, mode: 'sql', title: 'Blank Wind Reading', skill: 'IS NULL & COALESCE',
    prompt: 'Find reports where wind_kph is NULL. Return report_id and a wind_status column that displays Missing for the blank value.',
    tables: [reports],
    starterSql: 'SELECT report_id, wind_kph FROM reports',
    blocks: ["SELECT report_id, COALESCE(wind_kph, 'Missing') AS wind_status", 'FROM reports', 'WHERE wind_kph IS NULL'],
    hints: ['Use IS NULL to find missing values.', 'Use COALESCE with the original field first and the label second.'],
    solutionSql: "SELECT report_id, COALESCE(wind_kph, 'Missing') AS wind_status FROM reports WHERE wind_kph IS NULL",
    expectedColumns: ['report_id', 'wind_status'], expectedRows: [['P08', 'Missing']],
    success: 'P08 contains a rain reading. Its wind reading is missing.'
  },
  {
    id: 10, chapter: 2, mode: 'sql', title: 'The Storm-Day Work Log', skill: 'Half-Open Date Ranges',
    prompt: 'Pull service entries recorded on April 8, 2026. Return service_id and station_code ordered by logged_at from earliest to latest.',
    tables: [service],
    starterSql: 'SELECT service_id, station_code FROM service_log',
    blocks: ["WHERE logged_at >= '2026-04-08 00:00'", "AND logged_at < '2026-04-09 00:00'", 'ORDER BY logged_at'],
    hints: ['Start at midnight on April 8 and stop before midnight on April 9.', 'Use >= for the start and < for the end.'],
    solutionSql: "SELECT service_id, station_code FROM service_log WHERE logged_at >= '2026-04-08 00:00' AND logged_at < '2026-04-09 00:00' ORDER BY logged_at",
    expectedColumns: ['service_id', 'station_code'], expectedRows: [['C03', 'S-03'], ['C02', 'S-02'], ['C06', 'S-06'], ['C04', 'S-04']], ordered: true,
    success: 'Four entries fall on the storm day, including work at Kestrel Pass.'
  },
  {
    id: 11, chapter: 3, mode: 'sql', title: 'Who Filed at Six?', skill: 'JOIN & Filters',
    prompt: 'Build the 06:00 roster for April 8. Join reports to stations and return name and wind_kph for verified reports at exactly 06:00, ordered by the station name.',
    tables: [reports, stations],
    starterSql: 'SELECT r.wind_kph\nFROM reports r',
    blocks: ['JOIN stations s ON s.station_code = r.station_code', "WHERE r.observed_at = '2026-04-08 06:00'", "AND r.quality = 'verified'", 'ORDER BY s.name'],
    hints: ['Match the station codes first, then filter the reports by observed_at and quality.'],
    solutionSql: "SELECT s.name, r.wind_kph FROM reports r JOIN stations s ON s.station_code = r.station_code WHERE r.observed_at = '2026-04-08 06:00' AND r.quality = 'verified' ORDER BY s.name",
    expectedColumns: ['name', 'wind_kph'], expectedRows: [['Alder Meadow', 18], ['Aster Ridge', 26], ['Juniper Basin', 29], ['Moraine Creek', 18]], ordered: true,
    success: 'Four stations filed verified reports at 06:00.'
  },
  {
    id: 12, chapter: 3, mode: 'sql', title: 'The Empty Slot', skill: 'LEFT JOIN & Missing Matches',
    prompt: 'Compare scheduled_slots to reports. A match must share the station code and exact timestamp, with quality verified. Return slot_id and station_code for every scheduled slot with no match.',
    tables: [slots, reports],
    starterSql: 'SELECT s.slot_id, s.station_code\nFROM scheduled_slots s',
    blocks: ['LEFT JOIN reports r', 'ON r.station_code = s.station_code', 'AND r.observed_at = s.scheduled_at', "AND r.quality = 'verified'", 'WHERE r.report_id IS NULL'],
    hints: ['Keep every scheduled slot on the left side of the join.', 'Put all three match conditions inside ON, then filter unmatched report IDs with IS NULL.'],
    solutionSql: "SELECT s.slot_id, s.station_code FROM scheduled_slots s LEFT JOIN reports r ON r.station_code = s.station_code AND r.observed_at = s.scheduled_at AND r.quality = 'verified' WHERE r.report_id IS NULL",
    expectedColumns: ['slot_id', 'station_code'], expectedRows: [['T02', 'S-02']],
    success: 'Kestrel Pass missed its scheduled 06:00 report. Its verified 06:30 report is present.'
  },
  {
    id: 13, chapter: 3, mode: 'sql', title: 'Two Copies of the Storm', skill: 'UNION & Duplicates',
    prompt: 'Build a combined list of wind readings for April 8 at 06:00. Use verified rows from reports and recorded rows from backup_reports. Return station_code and wind_kph, with duplicate pairs removed, ordered by station_code and wind_kph.',
    tables: [reports, backup],
    starterSql: "SELECT station_code, wind_kph FROM reports\nWHERE observed_at = '2026-04-08 06:00' AND quality = 'verified'",
    blocks: ['UNION', 'SELECT station_code, wind_kph FROM backup_reports', "WHERE observed_at = '2026-04-08 06:00' AND status = 'recorded'", 'ORDER BY station_code, wind_kph'],
    hints: ['Project the same columns from both sources and filter each source separately.', 'UNION removes duplicates, while UNION ALL keeps them.'],
    solutionSql: "SELECT station_code, wind_kph FROM reports WHERE observed_at = '2026-04-08 06:00' AND quality = 'verified' UNION SELECT station_code, wind_kph FROM backup_reports WHERE observed_at = '2026-04-08 06:00' AND status = 'recorded' ORDER BY station_code, wind_kph",
    expectedColumns: ['station_code', 'wind_kph'], expectedRows: [['S-01', 26], ['S-02', 36], ['S-03', 18], ['S-04', 29], ['S-06', 18]], ordered: true,
    success: 'The backup recorder captured Kestrel Pass at 36 km/h at 06:00.'
  },
  {
    id: 14, chapter: 3, mode: 'sql', title: 'The Iced Mast', skill: 'EXISTS',
    prompt: 'Find each station with a service entry whose action is deiced mast. Return station_code and name once per station.',
    tables: [stations, service],
    starterSql: 'SELECT s.station_code, s.name FROM stations s',
    blocks: ['WHERE EXISTS (SELECT 1 FROM service_log l', 'WHERE l.station_code = s.station_code', "AND l.action = 'deiced mast')"],
    hints: ['Ask whether a matching log entry exists for each station.', 'The subquery compares the log’s station code to the station in the outer query.'],
    solutionSql: "SELECT s.station_code, s.name FROM stations s WHERE EXISTS (SELECT 1 FROM service_log l WHERE l.station_code = s.station_code AND l.action = 'deiced mast')",
    expectedColumns: ['station_code', 'name'], expectedRows: [['S-02', 'Kestrel Pass']],
    success: 'The service log records mast de-icing at Kestrel Pass between the gap and the next verified transmission.'
  },
  {
    id: 15, chapter: 4, mode: 'sql', title: 'Count the Silence', skill: 'COUNT(column) & Zero Matches',
    prompt: 'For every active station, count its verified reports at exactly 06:00 on April 8. Include stations with zero. Return station_code and report_count, ordered by station_code.',
    tables: [stations, reports],
    starterSql: 'SELECT s.station_code FROM stations s',
    blocks: ['COUNT(r.report_id) AS report_count', 'LEFT JOIN reports r ON r.station_code = s.station_code', "AND r.observed_at = '2026-04-08 06:00' AND r.quality = 'verified'", "WHERE s.status = 'active'", 'GROUP BY s.station_code', 'ORDER BY s.station_code'],
    hints: ['Place the report filters in ON to preserve stations with no match.', 'COUNT(r.report_id) ignores NULL on an unmatched row. COUNT(*) counts that row.'],
    solutionSql: "SELECT s.station_code, COUNT(r.report_id) AS report_count FROM stations s LEFT JOIN reports r ON r.station_code = s.station_code AND r.observed_at = '2026-04-08 06:00' AND r.quality = 'verified' WHERE s.status = 'active' GROUP BY s.station_code ORDER BY s.station_code",
    expectedColumns: ['station_code', 'report_count'], expectedRows: [['S-01', 1], ['S-02', 0], ['S-03', 1], ['S-04', 1], ['S-06', 1]], ordered: true,
    success: 'Kestrel Pass is the only active station with zero verified reports at 06:00.'
  },
  {
    id: 16, chapter: 4, mode: 'sql', title: 'Rain Across the Divide', skill: 'SUM, AVG & GROUP BY',
    prompt: 'Compare verified 06:30 rainfall readings from April 8 by sector. Return sector, total_rain and average_rain in that order. Sort by sector.',
    tables: [stations, reports],
    starterSql: "SELECT s.sector, r.rain_mm FROM reports r JOIN stations s ON s.station_code = r.station_code\nWHERE r.observed_at = '2026-04-08 06:30' AND r.quality = 'verified'",
    blocks: ['SUM(r.rain_mm) AS total_rain', 'AVG(r.rain_mm) AS average_rain', 'GROUP BY s.sector', 'ORDER BY s.sector'],
    hints: ['Group by s.sector so both aggregates operate once for each sector.'],
    solutionSql: "SELECT s.sector, SUM(r.rain_mm) AS total_rain, AVG(r.rain_mm) AS average_rain FROM reports r JOIN stations s ON s.station_code = r.station_code WHERE r.observed_at = '2026-04-08 06:30' AND r.quality = 'verified' GROUP BY s.sector ORDER BY s.sector",
    expectedColumns: ['sector', 'total_rain', 'average_rain'], expectedRows: [['North', 14, 7], ['South', 15, 5]], ordered: true,
    success: 'The South logged 15 mm across three stations. The North logged 14 mm across two.'
  },
  {
    id: 17, chapter: 4, mode: 'sql', title: 'Rainfall Follow-Up', skill: 'HAVING',
    prompt: 'Using verified reports from April 8 between 05:30 and 06:30, inclusive, find stations whose recorded rainfall adds up to at least 14 mm. Return station_code and rain_total, highest rain_total first, then station_code.',
    tables: [reports],
    starterSql: "SELECT station_code, rain_mm FROM reports\nWHERE quality = 'verified' AND observed_at BETWEEN '2026-04-08 05:30' AND '2026-04-08 06:30'",
    blocks: ['SUM(rain_mm) AS rain_total', 'GROUP BY station_code', 'HAVING SUM(rain_mm) >= 14', 'ORDER BY rain_total DESC, station_code'],
    hints: ['Use WHERE for individual reports and HAVING for the grouped sum.'],
    solutionSql: "SELECT station_code, SUM(rain_mm) AS rain_total FROM reports WHERE quality = 'verified' AND observed_at BETWEEN '2026-04-08 05:30' AND '2026-04-08 06:30' GROUP BY station_code HAVING SUM(rain_mm) >= 14 ORDER BY rain_total DESC, station_code",
    expectedColumns: ['station_code', 'rain_total'], expectedRows: [['S-03', 18], ['S-04', 14]], ordered: true,
    success: 'Moraine Creek recorded 18 mm. Juniper Basin reached the 14 mm threshold.'
  },
  {
    id: 18, chapter: 4, mode: 'sql', title: 'One-Line Quality Summary', skill: 'CASE & Conditional Counts',
    prompt: 'Make a one-row quality summary for April 8. Return verified_count followed by provisional_count. Include the whole day, ending before April 9 at 00:00.',
    tables: [reports],
    starterSql: "SELECT quality FROM reports\nWHERE observed_at >= '2026-04-08 00:00' AND observed_at < '2026-04-09 00:00'",
    blocks: ["SUM(CASE WHEN quality = 'verified' THEN 1 ELSE 0 END) AS verified_count", ',', "SUM(CASE WHEN quality = 'provisional' THEN 1 ELSE 0 END) AS provisional_count"],
    hints: ['Use a separate CASE for each label.', 'Turn matching rows into 1 and the other rows into 0, then SUM each result.'],
    solutionSql: "SELECT SUM(CASE WHEN quality = 'verified' THEN 1 ELSE 0 END) AS verified_count, SUM(CASE WHEN quality = 'provisional' THEN 1 ELSE 0 END) AS provisional_count FROM reports WHERE observed_at >= '2026-04-08 00:00' AND observed_at < '2026-04-09 00:00'",
    expectedColumns: ['verified_count', 'provisional_count'], expectedRows: [[15, 1]],
    success: 'The storm-day archive contains 15 verified reports and one provisional report.'
  },
  {
    id: 19, chapter: 5, mode: 'sql', title: 'Above the Watch Average', skill: 'Scalar Subqueries',
    prompt: 'For the verified reports at 06:30 on April 8, find readings above the average wind speed of that same group. Return station_code and wind_kph, highest wind first, then station_code.',
    tables: [reports],
    starterSql: "SELECT station_code, wind_kph FROM reports\nWHERE observed_at = '2026-04-08 06:30' AND quality = 'verified'",
    blocks: ['AND wind_kph > (SELECT AVG(wind_kph) FROM reports', "WHERE observed_at = '2026-04-08 06:30' AND quality = 'verified')", 'ORDER BY wind_kph DESC, station_code'],
    hints: ['The average belongs to the same verified time slot as the outer rows.', 'Calculate AVG in a subquery and compare each wind_kph to it.'],
    solutionSql: "SELECT station_code, wind_kph FROM reports WHERE observed_at = '2026-04-08 06:30' AND quality = 'verified' AND wind_kph > (SELECT AVG(wind_kph) FROM reports WHERE observed_at = '2026-04-08 06:30' AND quality = 'verified') ORDER BY wind_kph DESC, station_code",
    expectedColumns: ['station_code', 'wind_kph'], expectedRows: [['S-02', 43], ['S-01', 38], ['S-04', 32]], ordered: true,
    success: 'Kestrel Pass, Aster Ridge and Juniper Basin were above the 30.2 km/h average.'
  },
  {
    id: 20, chapter: 5, mode: 'sql', title: 'Half an Hour of Change', skill: 'CTEs & Paired Observations',
    prompt: 'Compare verified wind readings at 06:00 and 06:30 on April 8. Keep stations with a report at both times. Return station_code and wind_change, calculated as later minus earlier, with the largest change first and ties by station_code.',
    tables: [reports],
    starterSql: "SELECT station_code, observed_at, wind_kph FROM reports\nWHERE quality = 'verified' AND observed_at IN ('2026-04-08 06:00', '2026-04-08 06:30')",
    blocks: ['WITH early AS (', '), late AS (', 'SELECT e.station_code, l.wind_kph - e.wind_kph AS wind_change', 'FROM early e JOIN late l ON l.station_code = e.station_code', 'ORDER BY wind_change DESC, e.station_code'],
    hints: ['Build one CTE for each timestamp and filter each to verified reports.', 'Join the two CTEs by station code. The inner join keeps only stations with readings in both slots.'],
    solutionSql: `WITH early AS (
  SELECT station_code, wind_kph FROM reports
  WHERE observed_at = '2026-04-08 06:00' AND quality = 'verified'
), late AS (
  SELECT station_code, wind_kph FROM reports
  WHERE observed_at = '2026-04-08 06:30' AND quality = 'verified'
)
SELECT e.station_code, l.wind_kph - e.wind_kph AS wind_change
FROM early e JOIN late l ON l.station_code = e.station_code
ORDER BY wind_change DESC, e.station_code`,
    expectedColumns: ['station_code', 'wind_change'], expectedRows: [['S-01', 12], ['S-03', 4], ['S-04', 3], ['S-06', -2]], ordered: true,
    success: 'Aster Ridge had the largest verified rise. Kestrel Pass is absent from this comparison because the 06:00 archive entry is missing.'
  },
  {
    id: 21, chapter: 5, mode: 'sql', title: 'Fill the Gap from Backup', skill: 'NOT EXISTS & UNION ALL',
    prompt: 'Rebuild the 06:00 wind roster for April 8. Use verified reports first. Add recorded backup readings only for stations without a verified report in that slot. Return station_code, wind_kph and source, using primary or backup as the source label. Sort by station_code.',
    tables: [reports, backup],
    starterSql: "SELECT station_code, wind_kph, 'primary' AS source FROM reports\nWHERE observed_at = '2026-04-08 06:00' AND quality = 'verified'",
    blocks: ['WITH verified AS (', 'UNION ALL', "SELECT b.station_code, b.wind_kph, 'backup' AS source FROM backup_reports b", "AND NOT EXISTS (SELECT 1 FROM verified v WHERE v.station_code = b.station_code)", 'ORDER BY station_code'],
    hints: ['A CTE can hold the verified reports for the fixed slot.', 'In the recorded-backup branch, use NOT EXISTS to exclude any station already in that CTE.'],
    solutionSql: `WITH verified AS (
  SELECT station_code, wind_kph FROM reports
  WHERE observed_at = '2026-04-08 06:00' AND quality = 'verified'
)
SELECT station_code, wind_kph, 'primary' AS source FROM verified
UNION ALL
SELECT b.station_code, b.wind_kph, 'backup' AS source FROM backup_reports b
WHERE b.observed_at = '2026-04-08 06:00' AND b.status = 'recorded'
  AND NOT EXISTS (SELECT 1 FROM verified v WHERE v.station_code = b.station_code)
ORDER BY station_code`,
    expectedColumns: ['station_code', 'wind_kph', 'source'],
    expectedRows: [['S-01', 26, 'primary'], ['S-02', 36, 'backup'], ['S-03', 18, 'primary'], ['S-04', 29, 'primary'], ['S-06', 18, 'primary']], ordered: true,
    success: 'The roster is complete. Kestrel Pass is the only station supplied by the backup recorder.'
  },
  {
    id: 22, chapter: 6, mode: 'sql', title: 'Number the Watch', skill: 'ROW_NUMBER & PARTITION BY',
    prompt: 'Number the verified reports from Aster Ridge (S-01) and Kestrel Pass (S-02) on April 8 from 05:30 through 06:30, inclusive. Restart at 1 for each station and number from earliest to latest. Return station_code, report_id and watch_number, ordered by station_code then watch_number.',
    tables: [reports],
    starterSql: "SELECT station_code, report_id FROM reports\nWHERE station_code IN ('S-01', 'S-02') AND quality = 'verified'\nAND observed_at BETWEEN '2026-04-08 05:30' AND '2026-04-08 06:30'",
    blocks: ['ROW_NUMBER() OVER (PARTITION BY station_code ORDER BY observed_at) AS watch_number', 'ORDER BY station_code, watch_number'],
    hints: ['PARTITION BY sets where the numbering restarts.', 'Order inside OVER by observed_at and sort the final result separately.'],
    solutionSql: "SELECT station_code, report_id, ROW_NUMBER() OVER (PARTITION BY station_code ORDER BY observed_at) AS watch_number FROM reports WHERE station_code IN ('S-01', 'S-02') AND quality = 'verified' AND observed_at BETWEEN '2026-04-08 05:30' AND '2026-04-08 06:30' ORDER BY station_code, watch_number",
    expectedColumns: ['station_code', 'report_id', 'watch_number'],
    expectedRows: [['S-01', 'P01', 1], ['S-01', 'P06', 2], ['S-01', 'P11', 3], ['S-02', 'P02', 1], ['S-02', 'P12', 2]], ordered: true,
    success: 'Aster Ridge has three verified reports in the window. Kestrel Pass has two.'
  },
  {
    id: 23, chapter: 6, mode: 'sql', title: 'Rank the First Watch', skill: 'DENSE_RANK & Ties',
    prompt: 'Rank verified wind readings from 05:30 on April 8, with the strongest wind ranked 1. Give tied speeds the same rank and leave no gaps between distinct ranks. Return station_code, wind_kph and wind_rank, ordered by wind_rank then station_code.',
    tables: [reports],
    starterSql: "SELECT station_code, wind_kph FROM reports\nWHERE observed_at = '2026-04-08 05:30' AND quality = 'verified'",
    blocks: ['DENSE_RANK() OVER (ORDER BY wind_kph DESC) AS wind_rank', 'ORDER BY wind_rank, station_code'],
    hints: ['Rank by wind speed alone inside OVER so ties share a rank.', 'Use the station code to break ties only when sorting the final display.'],
    solutionSql: "SELECT station_code, wind_kph, DENSE_RANK() OVER (ORDER BY wind_kph DESC) AS wind_rank FROM reports WHERE observed_at = '2026-04-08 05:30' AND quality = 'verified' ORDER BY wind_rank, station_code",
    expectedColumns: ['station_code', 'wind_kph', 'wind_rank'], expectedRows: [['S-02', 34, 1], ['S-04', 19, 2], ['S-01', 17, 3], ['S-03', 17, 3], ['S-06', 11, 4]], ordered: true,
    success: 'Aster Ridge and Moraine Creek share third. Alder Meadow follows in fourth.'
  },
  {
    id: 24, chapter: 6, mode: 'sql', title: 'Kestrel’s Recovered Timeline', skill: 'LAG & Time Series',
    prompt: 'The recovered_kestrel view contains three reconciled readings. Return observed_at, wind_kph and wind_change from the previous reading, in chronological order. Leave the first change NULL.',
    tables: [restoredReports],
    setupSql: "CREATE VIEW recovered_kestrel AS SELECT observed_at, wind_kph FROM reports WHERE station_code = 'S-02' AND quality = 'verified' AND observed_at BETWEEN '2026-04-08 05:30' AND '2026-04-08 06:30';",
    starterSql: 'SELECT * FROM recovered_kestrel',
    blocks: ['wind_kph - LAG(wind_kph) OVER (ORDER BY observed_at) AS wind_change', 'ORDER BY observed_at'],
    hints: ['LAG reads the preceding row in a window.', 'Subtract LAG(wind_kph) from wind_kph, with both the window and output ordered by observed_at.'],
    solutionSql: 'SELECT observed_at, wind_kph, wind_kph - LAG(wind_kph) OVER (ORDER BY observed_at) AS wind_change FROM recovered_kestrel ORDER BY observed_at',
    expectedColumns: ['observed_at', 'wind_kph', 'wind_change'],
    expectedRows: [['2026-04-08 05:30', 34, null], ['2026-04-08 06:00', 36, 2], ['2026-04-08 06:30', 43, 7]], ordered: true,
    success: 'Kestrel’s wind rose from 34 to 36 to 43 km/h. The recovered reading fills the half-hour gap.'
  },
  {
    id: 25, chapter: 7, mode: 'mutation', allowMutation: true, title: 'Restore Report P18', skill: 'INSERT & UPDATE',
    prompt: 'Repair the original archive. Insert P18 for S-02 at 2026-04-08 06:00 with 36 km/h wind, 7 mm rain and quality verified. Set P08’s quality to superseded. Keep every other field and report as it is.',
    tables: [reports],
    starterSql: "SELECT * FROM reports WHERE station_code = 'S-02';",
    blocks: ['INSERT INTO reports (report_id, station_code, observed_at, wind_kph, rain_mm, quality)', 'VALUES', "UPDATE reports SET quality = 'superseded'", "WHERE report_id = 'P08'"],
    hints: ['Use INSERT for P18 and list all six fields.', 'Use UPDATE with a WHERE clause that limits the change to P08.'],
    solutionSql: "INSERT INTO reports VALUES ('P18', 'S-02', '2026-04-08 06:00', 36, 7, 'verified'); UPDATE reports SET quality = 'superseded' WHERE report_id = 'P08';",
    mutationChecks: {
      rows: [tableContents(reports, restoredReports.rows, 'Check all six P18 fields, mark P08 superseded, and keep the other report data.')]
    },
    verifySql: "SELECT report_id, quality FROM reports WHERE report_id IN ('P08', 'P18') ORDER BY report_id",
    expectedColumns: ['report_id', 'quality'], expectedRows: [['P08', 'superseded'], ['P18', 'verified']], ordered: true,
    success: 'P18 is in the archive. P08 remains available with its superseded label.'
  },
  {
    id: 26, chapter: 7, mode: 'mutation', allowMutation: true, title: 'Clean the Import Queue', skill: 'DELETE & UPSERT',
    prompt: 'Remove only test rows from backup_reports. Use INSERT … ON CONFLICT(station_code) DO UPDATE to set S-02 in station_status to online with follow_up set to 1. Keep the other entries as they are.',
    tables: [backup, stationStatus],
    starterSql: 'SELECT backup_id, status FROM backup_reports;',
    blocks: ['DELETE FROM backup_reports', "WHERE status = 'test'", 'INSERT INTO station_status', 'ON CONFLICT(station_code) DO UPDATE SET'],
    hints: ['Keep the recorded backup rows by deleting only status test.', 'S-02 already exists, so supply all three insert values and update the existing row on conflict.'],
    solutionSql: "DELETE FROM backup_reports WHERE status = 'test'; INSERT INTO station_status VALUES ('S-02', 'online', 1) ON CONFLICT(station_code) DO UPDATE SET status = excluded.status, follow_up = excluded.follow_up;",
    mutationChecks: {
      upsert: { sql: "SELECT status FROM station_status WHERE station_code = 'S-02'", before: [['needs_review']], after: [['online']] },
      rows: [
        tableContents(backup, backup.rows.filter(row => row[5] === 'recorded'), 'Remove only test rows and keep every recorded backup packet.'),
        tableContents(stationStatus, onlineStatus.rows, 'Set S-02 online with follow_up at 1 and preserve the other status rows.')
      ]
    },
    verifySql: "SELECT status, follow_up FROM station_status WHERE station_code = 'S-02'",
    expectedColumns: ['status', 'follow_up'], expectedRows: [['online', 1]],
    success: 'The import queue holds recorded packets only. Kestrel Pass is online and flagged for follow-up.'
  },
  {
    id: 27, chapter: 7, mode: 'mutation', allowMutation: true, title: 'Commit the Review', skill: 'BEGIN, COMMIT & ROLLBACK',
    prompt: 'In one transaction, clear Kestrel’s follow_up flag by setting it to 0 for S-02, then commit. In a second transaction, temporarily set Aster’s flag to 1 for S-01, then roll it back.',
    tables: [onlineStatus],
    starterSql: "SELECT station_code, follow_up FROM station_status WHERE station_code IN ('S-01', 'S-02');",
    blocks: ['BEGIN;', 'UPDATE station_status SET follow_up =', 'COMMIT;', 'ROLLBACK;'],
    hints: ['Start each change with its own BEGIN and target the station code in WHERE.', 'End the first transaction with COMMIT and the second with ROLLBACK.'],
    solutionSql: "BEGIN; UPDATE station_status SET follow_up = 0 WHERE station_code = 'S-02'; COMMIT; BEGIN; UPDATE station_status SET follow_up = 1 WHERE station_code = 'S-01'; ROLLBACK;",
    mutationChecks: transactionPractice(onlineStatus, 'S-02', 'S-01', 2, 0, 1),
    verifySql: "SELECT station_code, follow_up FROM station_status WHERE station_code IN ('S-01', 'S-02') ORDER BY station_code",
    expectedColumns: ['station_code', 'follow_up'], expectedRows: [['S-01', 0], ['S-02', 0]], ordered: true,
    success: 'Kestrel’s completed review was committed. Aster’s trial change was rolled back.'
  },
  {
    id: 28, chapter: 8, mode: 'mutation', allowMutation: true, title: 'Create the Incident Register', skill: 'CREATE TABLE & Constraints',
    prompt: 'Create incident_log with log_id as INTEGER PRIMARY KEY, station_code as TEXT NOT NULL, ref as unique TEXT, status as TEXT defaulting to filed, and review_minutes as an INTEGER that rejects negative values. Insert log_id 1, station_code S-02, ref STORM-1 and review_minutes 30. Let the default fill status.',
    tables: [],
    starterSql: 'CREATE TABLE incident_log (\n  log_id INTEGER PRIMARY KEY\n);',
    blocks: ['station_code TEXT NOT NULL', 'ref TEXT UNIQUE', "status TEXT DEFAULT 'filed'", 'review_minutes INTEGER CHECK (review_minutes >= 0)', 'INSERT INTO incident_log'],
    hints: ['Separate the column definitions with commas and use CHECK to reject negative minutes.', 'Leave status out of the INSERT column list so its default takes effect.'],
    solutionSql: `CREATE TABLE incident_log (
  log_id INTEGER PRIMARY KEY,
  station_code TEXT NOT NULL,
  ref TEXT UNIQUE,
  status TEXT DEFAULT 'filed',
  review_minutes INTEGER CHECK (review_minutes >= 0)
);
INSERT INTO incident_log (log_id, station_code, ref, review_minutes) VALUES (1, 'S-02', 'STORM-1', 30);`,
    mutationChecks: {
      rows: [{
        sql: "SELECT lower(name), upper(type), pk FROM pragma_table_info('incident_log')",
        expected: [['log_id', 'INTEGER', 1], ['station_code', 'TEXT', 0], ['ref', 'TEXT', 0], ['status', 'TEXT', 0], ['review_minutes', 'INTEGER', 0]],
        message: 'Create the requested columns with their given types and use log_id as the primary key.'
      }],
      probes: [
        { sql: "INSERT INTO incident_log (log_id, station_code, ref, review_minutes) VALUES (2, NULL, 'STORM-2', 0)", constraint: 'NOT NULL', message: 'Require station_code with NOT NULL.' },
        { sql: "INSERT INTO incident_log (log_id, station_code, ref, review_minutes) VALUES (2, 'S-02', 'STORM-1', 0)", constraint: 'UNIQUE', message: 'Make ref unique.' },
        { sql: "INSERT INTO incident_log (log_id, station_code, ref, review_minutes) VALUES (2, 'S-02', 'STORM-2', -1)", constraint: 'CHECK', message: 'Add a CHECK constraint that rejects negative review minutes.' },
        { sql: "INSERT INTO incident_log (log_id, station_code, ref, review_minutes) VALUES (2, 'S-02', 'STORM-2', 0)", readSql: 'SELECT status FROM incident_log WHERE log_id = 2', rows: [['filed']], message: 'Use filed as the default status.' }
      ]
    },
    verifySql: 'SELECT log_id, station_code, ref, status, review_minutes FROM incident_log',
    expectedColumns: ['log_id', 'station_code', 'ref', 'status', 'review_minutes'], expectedRows: [[1, 'S-02', 'STORM-1', 'filed', 30]],
    success: 'The incident register accepts valid entries and has filed STORM-1 for Kestrel Pass.'
  },
  {
    id: 29, chapter: 8, mode: 'mutation', allowMutation: true, title: 'Build the Wind Watch View', skill: 'ALTER TABLE & CREATE VIEW',
    prompt: 'Add reviewed to reports as INTEGER DEFAULT 0. Then create a view named high_wind_reports with report_id, station_code and wind_kph for verified readings of at least 35 km/h. Keep the original report values.',
    tables: [restoredReports],
    starterSql: 'SELECT report_id, station_code, wind_kph FROM reports;',
    blocks: ['ALTER TABLE reports ADD COLUMN reviewed INTEGER DEFAULT 0;', 'CREATE VIEW high_wind_reports AS', 'SELECT report_id, station_code, wind_kph FROM reports', "WHERE quality = 'verified' AND wind_kph >= 35"],
    hints: ['Use ALTER TABLE for the column and its default.', 'The view’s SELECT needs both the quality condition and the inclusive wind threshold.'],
    solutionSql: "ALTER TABLE reports ADD COLUMN reviewed INTEGER DEFAULT 0; CREATE VIEW high_wind_reports AS SELECT report_id, station_code, wind_kph FROM reports WHERE quality = 'verified' AND wind_kph >= 35;",
    mutationChecks: { rows: [
      { sql: "SELECT upper(type), trim(dflt_value, '() ') FROM pragma_table_info('reports') WHERE lower(name) = 'reviewed'", expected: [['INTEGER', '0']], message: 'Add reviewed to reports as INTEGER DEFAULT 0.' },
      { sql: 'SELECT report_id, station_code, observed_at, wind_kph, rain_mm, quality, reviewed FROM reports', expected: restoredReports.rows.map(row => [...row, 0]), message: 'Preserve the original reports and leave reviewed at the default of 0.' },
      { sql: "SELECT type FROM sqlite_schema WHERE lower(name) = 'high_wind_reports'", expected: [['view']], message: 'Create high_wind_reports as a view.' }
    ] },
    verifySql: 'SELECT * FROM high_wind_reports ORDER BY report_id',
    expectedColumns: ['report_id', 'station_code', 'wind_kph'],
    expectedRows: [['P11', 'S-01', 38], ['P12', 'S-02', 43], ['P16', 'S-02', 42], ['P18', 'S-02', 36]], ordered: true,
    success: 'The watch view includes four verified reports, including the recovered reading.'
  },
  {
    id: 30, chapter: 8, mode: 'mutation', allowMutation: true, title: 'Hand Over the Archive', skill: 'Composite Index & Query Plan',
    prompt: 'Create idx_reports_station_time on reports with station_code first and observed_at second. Then use EXPLAIN QUERY PLAN for a station-and-time lookup of Kestrel Pass (S-02) at or after 2026-04-08 06:00.',
    tables: [restoredReports],
    starterSql: "EXPLAIN QUERY PLAN SELECT * FROM reports WHERE station_code = 'S-02' AND observed_at >= '2026-04-08 06:00';",
    blocks: ['CREATE INDEX idx_reports_station_time', 'ON reports(station_code, observed_at);', 'EXPLAIN QUERY PLAN SELECT * FROM reports', "WHERE station_code = 'S-02' AND observed_at >= '2026-04-08 06:00';"],
    hints: ['Run the starter query to see the scan before creating the index.', 'Create the index first, then run the EXPLAIN QUERY PLAN statement in the same submission.'],
    solutionSql: "CREATE INDEX idx_reports_station_time ON reports(station_code, observed_at); EXPLAIN QUERY PLAN SELECT * FROM reports WHERE station_code = 'S-02' AND observed_at >= '2026-04-08 06:00';",
    mutationChecks: {
      plan: 'idx_reports_station_time',
      rows: [{
        sql: "SELECT seqno, lower(name) FROM pragma_index_info('idx_reports_station_time')",
        expected: [[0, 'station_code'], [1, 'observed_at']],
        message: 'Index station_code first and observed_at second.'
      }]
    },
    verifySql: "EXPLAIN QUERY PLAN SELECT * FROM reports WHERE station_code = 'S-02' AND observed_at >= '2026-04-08 06:00'",
    expectedPlanIncludes: 'USING INDEX idx_reports_station_time',
    success: 'Case closed. Kestrel’s missing reading is back in the archive, and the next shift can find it by station and time.'
  }
];

export const GAME_PACK = {
  id: 'sql-signal',
  title: 'SQL Signal',
  tagline: 'Track a missing storm report across a mountain weather network.',
  difficulty: 'Beginner to Advanced',
  badge: 'Weather & Field Logs',
  heroImage: './games/signal-cover.webp?v=3',
  heroAlt: 'A lantern-lit weather station and instrument mast on a snowy mountain ridge',
  theme: { dark: true, sea: '#286064', ochre: '#ffd28e', red: '#ffaaa2', paper: '#0d1b21' },
  topics: ['SELECT & JOIN', 'CTEs', 'Window Functions', 'Transactions', 'Indexes'],
  chapters,
  levels
};
