// 30-level SQL Vault curriculum across 8 chapters (Banking, Transfers & Audit).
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

const accountsTable = {
  name: 'accounts',
  columns: ['account_id', 'holder', 'branch_code', 'tier', 'balance'],
  types: ['TEXT', 'TEXT', 'TEXT', 'TEXT', 'INTEGER'],
  rows: [
    ['AC-101', 'Mira', 'BR-1', 'gold', 4200],
    ['AC-102', 'Tariq', 'BR-2', 'standard', 950],
    ['AC-103', 'Nadia', 'BR-1', 'gold', 7800],
    ['AC-104', 'Omar', 'BR-3', 'standard', 1200],
    ['AC-105', 'Sana', 'BR-1', 'platinum', 15400],
    ['AC-106', 'Zayd', 'BR-2', 'standard', 600]
  ]
};

const transfersTable = {
  name: 'transfers',
  columns: ['tx_id', 'account_id', 'tx_time', 'channel', 'amount', 'status'],
  types: ['TEXT', 'TEXT', 'TEXT', 'TEXT', 'INTEGER', 'TEXT'],
  rows: [
    ['T-201', 'AC-101', '09:05', 'wire', 1500, 'settled'],
    ['T-202', 'AC-105', '09:30', 'wire', 4500, 'settled'],
    ['T-203', 'AC-105', '10:00', 'wire', 2200, 'settled'],
    ['T-204', 'AC-102', '09:15', 'card', 300, 'settled'],
    ['T-205', 'AC-105', '09:45', 'wire', 900, 'reversed'],
    ['T-206', 'AC-103', '09:20', 'atm', 500, 'settled']
  ]
};

const branchesTable = {
  name: 'branches',
  columns: ['branch_code', 'city', 'region'],
  rows: [
    ['BR-1', 'Central', 'North'],
    ['BR-2', 'Harbor', 'East'],
    ['BR-4', 'Highland', 'West']
  ]
};

const legacyBranchesTable = {
  name: 'legacy_branches',
  columns: ['branch_code', 'city', 'opened_on'],
  rows: [
    ['BR-1', 'Central', '2018-01-10'],
    ['BR-2', 'Harbor', '2019-07-22'],
    ['BR-3', 'Old Mint', '2015-04-03']
  ]
};

const clientNotesTable = {
  name: 'client_notes',
  columns: ['account_id', 'holder', 'phone', 'joined_on'],
  nullable: [false, false, true, false],
  rows: [
    ['AC-101', 'Mira', '555-0101', '2020-02-14'],
    ['AC-102', 'Tariq', null, '2021-08-03'],
    ['AC-103', 'Nadia', '555-0103', '2019-11-19'],
    ['AC-104', 'Omar', '555-0104', '2022-05-09']
  ]
};

export const LEVELS = [
  // Chapter 1: Foundations (Choice)
  {
    id: 1, chapter: 1, mode: 'choice', skill: 'SELECT & WHERE', title: 'The Platinum Account',
    prompt: 'An audit flagged the only platinum account in the vault. Who holds it?',
    starterSql: 'SELECT * FROM accounts',
    blocks: ['SELECT', '*', 'FROM', 'accounts', 'WHERE', 'tier', '=', "'platinum'"],
    tables: [accountsTable],
    hints: ["Filter with WHERE tier = 'platinum'.", 'Check the holder column on the matching row.'],
    question: 'Who holds the platinum account?',
    choices: [{ value: 'Mira', label: 'Mira' }, { value: 'Nadia', label: 'Nadia' }, { value: 'Sana', label: 'Sana' }],
    answer: 'Sana',
    feedback: { Mira: 'Mira is gold tier.', Nadia: 'Nadia is gold tier.' },
    success: 'Correct! Sana (AC-105) holds the platinum account.'
  },
  {
    id: 2, chapter: 1, mode: 'choice', skill: 'AND & Ranges', title: 'Morning Wire Audit',
    prompt: 'Which settled wire transfers for AC-105 happened between 09:00 and 09:59 (before 10:00)?',
    starterSql: 'SELECT * FROM transfers ORDER BY tx_time',
    blocks: ['SELECT', '*', 'FROM', 'transfers', 'WHERE', "account_id = 'AC-105'", 'AND', "channel = 'wire'", "status = 'settled'", "tx_time >= '09:00'", "tx_time < '10:00'"],
    tables: [transfersTable],
    hints: ["Filter for account_id = 'AC-105', channel = 'wire', and status = 'settled'.", "Exclude 10:00 (tx_time < '10:00')."],
    question: 'Which wire transfer(s) match?',
    choices: [{ value: 'T-202', label: 'T-202 only' }, { value: 'T-202_T-203', label: 'T-202 and T-203' }, { value: 'T-202_T-205', label: 'T-202 and T-205' }],
    answer: 'T-202',
    feedback: { 'T-202_T-203': 'T-203 is at 10:00 (outside 09:00–09:59).', 'T-202_T-205': 'T-205 is reversed, not settled.' },
    success: 'Correct! Only T-202 ($4,500 at 09:30) matches.'
  },
  {
    id: 3, chapter: 1, mode: 'choice', skill: 'ORDER BY & LIMIT', title: 'Lowest Balance',
    prompt: 'Which account holder has the smallest balance in accounts?',
    starterSql: 'SELECT holder, balance FROM accounts',
    blocks: ['SELECT', 'holder, balance', 'FROM', 'accounts', 'ORDER BY', 'balance', 'ASC', 'LIMIT 1'],
    tables: [accountsTable],
    hints: ['Sort by balance ASC and use LIMIT 1.'],
    question: 'Who has the lowest balance?',
    choices: [{ value: 'Tariq', label: 'Tariq' }, { value: 'Omar', label: 'Omar' }, { value: 'Zayd', label: 'Zayd' }],
    answer: 'Zayd', feedback: {},
    success: 'Correct! Zayd has the lowest balance ($600).'
  },
  {
    id: 4, chapter: 1, mode: 'choice', skill: 'COUNT & GROUP BY', title: 'Busiest Branch',
    prompt: 'Which branch_code has the most accounts?',
    starterSql: 'SELECT branch_code, COUNT(*) AS total FROM accounts GROUP BY branch_code',
    blocks: ['ORDER BY COUNT(*) DESC'],
    tables: [accountsTable],
    hints: ['Group by branch_code and order by COUNT(*) DESC.'],
    question: 'Which branch has the most accounts?',
    choices: [{ value: 'BR-1', label: 'BR-1' }, { value: 'BR-2', label: 'BR-2' }, { value: 'BR-3', label: 'BR-3' }],
    answer: 'BR-1', feedback: {},
    success: 'Correct! BR-1 has 3 accounts.'
  },
  {
    id: 5, chapter: 1, mode: 'choice', skill: 'INNER JOIN', title: 'City of Account AC-102',
    prompt: 'Join accounts and branches on branch_code to find which city Tariq (AC-102) banks in.',
    starterSql: 'SELECT a.holder, b.city FROM accounts a JOIN branches b ON a.branch_code = b.branch_code',
    blocks: ["WHERE a.account_id = 'AC-102'"],
    tables: [accountsTable, branchesTable],
    hints: ["Add WHERE a.account_id = 'AC-102'."],
    question: 'Which city does AC-102 bank in?',
    choices: [{ value: 'Central', label: 'Central' }, { value: 'Harbor', label: 'Harbor' }, { value: 'Highland', label: 'Highland' }],
    answer: 'Harbor', feedback: {},
    success: 'Correct! Tariq (AC-102) banks in Harbor (BR-2).'
  },

  // Chapter 2: Filtering, Nulls, Strings & Dates
  {
    id: 6, chapter: 2, mode: 'sql', skill: 'DISTINCT & COUNT(DISTINCT)', title: 'Unique Channels',
    prompt: 'Return a single column named unique_channels with the count of distinct channels in transfers.',
    starterSql: 'SELECT channel FROM transfers',
    blocks: ['SELECT COUNT(DISTINCT channel) AS unique_channels FROM transfers'],
    tables: [transfersTable],
    hints: ['Use COUNT(DISTINCT channel) AS unique_channels.'],
    expectedColumns: ['unique_channels'], expectedRows: [[3]], ordered: false,
    success: 'SQL verified! 3 distinct channels (wire, card, atm).'
  },
  {
    id: 7, chapter: 2, mode: 'sql', skill: 'IN & BETWEEN', title: 'Mid-Tier Balances',
    prompt: "Return holder from accounts where balance is BETWEEN 1000 AND 8000 and tier IN ('gold', 'standard'), ordered by balance ASC.",
    starterSql: 'SELECT holder\nFROM accounts',
    blocks: ['WHERE balance BETWEEN 1000 AND 8000', "AND tier IN ('gold', 'standard')", 'ORDER BY balance ASC'],
    tables: [accountsTable],
    hints: ['Filter balance BETWEEN 1000 AND 8000 and tier IN (\'gold\', \'standard\').'],
    expectedColumns: ['holder'], expectedRows: [['Omar'], ['Mira'], ['Nadia']], ordered: true,
    success: 'SQL verified! Omar, Mira, and Nadia match.'
  },
  {
    id: 8, chapter: 2, mode: 'sql', skill: 'LIKE & Pattern Matching', title: 'N-Names Audit',
    prompt: "Return account_id and holder from accounts where holder LIKE '%a' (ends with 'a'), ordered by account_id.",
    starterSql: 'SELECT account_id, holder\nFROM accounts',
    blocks: ["WHERE holder LIKE '%a'", 'ORDER BY account_id'],
    tables: [accountsTable],
    hints: ["Use LIKE '%a' to match names ending in 'a'."],
    expectedColumns: ['account_id', 'holder'], expectedRows: [['AC-101', 'Mira'], ['AC-103', 'Nadia'], ['AC-105', 'Sana']], ordered: true,
    success: 'SQL verified! Mira, Nadia, and Sana end with a.'
  },
  {
    id: 9, chapter: 2, mode: 'sql', skill: 'NULL & COALESCE', title: 'Missing Phone Numbers',
    prompt: "Return holder and COALESCE(phone, 'Missing') AS contact from client_notes where phone IS NULL.",
    starterSql: 'SELECT holder, phone\nFROM client_notes',
    blocks: ["SELECT holder, COALESCE(phone, 'Missing') AS contact", 'FROM client_notes', 'WHERE phone IS NULL'],
    tables: [clientNotesTable],
    hints: ['Use WHERE phone IS NULL and COALESCE(phone, \'Missing\') AS contact.'],
    expectedColumns: ['holder', 'contact'], expectedRows: [['Tariq', 'Missing']], ordered: false,
    success: 'SQL verified! Tariq has a NULL phone number.'
  },
  {
    id: 10, chapter: 2, mode: 'sql', skill: 'Strings, Dates & OFFSET', title: 'Client Join Years',
    prompt: "From client_notes, return UPPER(holder) || ' (' || STRFTIME('%Y', joined_on) || ')' AS label, ordered by joined_on ASC, LIMIT 2 OFFSET 1.",
    starterSql: 'SELECT holder, joined_on\nFROM client_notes\nORDER BY joined_on ASC',
    blocks: ["SELECT UPPER(holder) || ' (' || STRFTIME('%Y', joined_on) || ')' AS label", 'LIMIT 2 OFFSET 1'],
    tables: [clientNotesTable],
    hints: ["Use STRFTIME('%Y', joined_on) and LIMIT 2 OFFSET 1."],
    expectedColumns: ['label'], expectedRows: [['MIRA (2020)'], ['TARIQ (2021)']], ordered: true,
    success: 'SQL verified! String formatting, date year, and OFFSET work.'
  },

  // Chapter 3: Joins & Set Operations
  {
    id: 11, chapter: 3, mode: 'sql', skill: 'LEFT JOIN & IS NULL', title: 'Closed Legacy Branch',
    prompt: 'Return city from legacy_branches that has no matching branch_code in branches.',
    starterSql: 'SELECT l.city\nFROM legacy_branches l\nLEFT JOIN branches b ON l.branch_code = b.branch_code',
    blocks: ['WHERE b.branch_code IS NULL'],
    tables: [legacyBranchesTable, branchesTable],
    hints: ['Add WHERE b.branch_code IS NULL.'],
    expectedColumns: ['city'], expectedRows: [['Old Mint']], ordered: false,
    success: 'SQL verified! Old Mint (BR-3) is no longer in branches.'
  },
  {
    id: 12, chapter: 3, mode: 'sql', skill: 'Self-Join', title: 'Same-Branch Pairs',
    prompt: "Join accounts to itself to return (holder_a, holder_b) at branch 'BR-1' with a.account_id < b.account_id, ordered by holder_a, holder_b.",
    starterSql: "SELECT a.holder AS holder_a, b.holder AS holder_b\nFROM accounts a\nJOIN accounts b ON a.branch_code = b.branch_code",
    blocks: ['AND a.account_id < b.account_id', "WHERE a.branch_code = 'BR-1'", 'ORDER BY holder_a, holder_b'],
    tables: [accountsTable],
    hints: ["Use a.account_id < b.account_id and WHERE a.branch_code = 'BR-1'."],
    expectedColumns: ['holder_a', 'holder_b'], expectedRows: [['Mira', 'Nadia'], ['Mira', 'Sana'], ['Nadia', 'Sana']], ordered: true,
    success: 'SQL verified! All 3 pairs at BR-1 found.'
  },
  {
    id: 13, chapter: 3, mode: 'sql', skill: 'FULL OUTER JOIN', title: 'Branch Code Audit',
    prompt: 'Use FULL OUTER JOIN between legacy_branches l and branches b on branch_code, returning l.city AS old_city and b.city AS new_city, ordered by COALESCE(l.branch_code, b.branch_code).',
    starterSql: 'SELECT l.city AS old_city, b.city AS new_city\nFROM legacy_branches l\nFULL OUTER JOIN branches b ON l.branch_code = b.branch_code',
    blocks: ['ORDER BY COALESCE(l.branch_code, b.branch_code)'],
    tables: [legacyBranchesTable, branchesTable],
    hints: ['Order by COALESCE(l.branch_code, b.branch_code).'],
    expectedColumns: ['old_city', 'new_city'],
    expectedRows: [['Central', 'Central'], ['Harbor', 'Harbor'], ['Old Mint', null], [null, 'Highland']],
    ordered: true,
    success: 'SQL verified! FULL OUTER JOIN shows both Old Mint and Highland.'
  },
  {
    id: 14, chapter: 3, mode: 'sql', skill: 'EXCEPT & Set Ops', title: 'Unlisted Branch Codes',
    prompt: 'Use EXCEPT to return branch_code values in legacy_branches that are not in branches.',
    starterSql: 'SELECT branch_code FROM legacy_branches\nEXCEPT\nSELECT branch_code FROM branches',
    blocks: ['EXCEPT', 'UNION', 'INTERSECT'],
    tables: [legacyBranchesTable, branchesTable],
    hints: ['The starter query uses EXCEPT—click Run & check SQL!'],
    expectedColumns: ['branch_code'], expectedRows: [['BR-3']], ordered: false,
    success: 'SQL verified! BR-3 is the unlisted branch code.'
  },

  // Chapter 4: Aggregation & Analytics
  {
    id: 15, chapter: 4, mode: 'sql', skill: 'HAVING', title: 'High-Volume Accounts',
    prompt: 'From transfers, return account_id and COUNT(*) AS tx_count for accounts with 2 or more transfers, ordered by tx_count DESC.',
    starterSql: 'SELECT account_id, COUNT(*) AS tx_count\nFROM transfers\nGROUP BY account_id',
    blocks: ['HAVING COUNT(*) >= 2', 'ORDER BY tx_count DESC'],
    tables: [transfersTable],
    hints: ['Add HAVING COUNT(*) >= 2 ORDER BY tx_count DESC.'],
    expectedColumns: ['account_id', 'tx_count'], expectedRows: [['AC-105', 3]], ordered: true,
    success: 'SQL verified! AC-105 has 3 transfers.'
  },
  {
    id: 16, chapter: 4, mode: 'sql', skill: 'SUM, AVG, MIN, MAX', title: 'Vault Totals',
    prompt: 'From accounts, return total_bal (SUM), avg_bal (AVG), min_bal (MIN), and max_bal (MAX) in one row.',
    starterSql: 'SELECT SUM(balance) AS total_bal\nFROM accounts',
    blocks: ['AVG(balance) AS avg_bal,', 'MIN(balance) AS min_bal,', 'MAX(balance) AS max_bal'],
    tables: [accountsTable],
    hints: ['Select SUM, AVG, MIN, MAX of balance with the exact aliases.'],
    expectedColumns: ['total_bal', 'avg_bal', 'min_bal', 'max_bal'], expectedRows: [[30150, 5025, 600, 15400]], ordered: false,
    success: 'SQL verified! Total vault balance is $30,150.'
  },
  {
    id: 17, chapter: 4, mode: 'sql', skill: 'Conditional Aggregation', title: 'Settled vs Reversed',
    prompt: "From transfers, return settled_amt and reversed_amt (SUM of amount per status) in one row.",
    starterSql: "SELECT\n  SUM(CASE WHEN status = 'settled' THEN amount ELSE 0 END) AS settled_amt\nFROM transfers",
    blocks: ["SUM(CASE WHEN status = 'reversed' THEN amount ELSE 0 END) AS reversed_amt"],
    tables: [transfersTable],
    hints: ["Add SUM(CASE WHEN status = 'reversed' THEN amount ELSE 0 END) AS reversed_amt."],
    expectedColumns: ['settled_amt', 'reversed_amt'], expectedRows: [[9000, 900]], ordered: false,
    success: 'SQL verified! $9,000 settled and $900 reversed.'
  },

  // Chapter 5: Subqueries & CTEs
  {
    id: 18, chapter: 5, mode: 'sql', skill: 'Scalar Subquery', title: 'Above-Average Balances',
    prompt: 'Use a subquery to return holder and balance for accounts with balance > (SELECT AVG(balance) FROM accounts), ordered by balance DESC.',
    starterSql: 'SELECT holder, balance\nFROM accounts',
    blocks: ['WHERE balance > (SELECT AVG(balance) FROM accounts)', 'ORDER BY balance DESC'],
    tables: [accountsTable],
    hints: ['Filter WHERE balance > (SELECT AVG(balance) FROM accounts) ORDER BY balance DESC.'],
    expectedColumns: ['holder', 'balance'], expectedRows: [['Sana', 15400], ['Nadia', 7800]], ordered: true,
    success: 'SQL verified! Sana and Nadia are above the $5,025 average.'
  },
  {
    id: 19, chapter: 5, mode: 'sql', skill: 'EXISTS & Correlated Subquery', title: 'Accounts with Wire Transfers',
    prompt: "Return holder from accounts a where EXISTS a transfer in transfers t with t.account_id = a.account_id AND t.channel = 'wire', ordered by holder.",
    starterSql: 'SELECT a.holder\nFROM accounts a\nORDER BY a.holder',
    blocks: ["WHERE EXISTS (SELECT 1 FROM transfers t WHERE t.account_id = a.account_id AND t.channel = 'wire')"],
    tables: [accountsTable, transfersTable],
    hints: ["Put WHERE EXISTS (...) before ORDER BY a.holder."],
    expectedColumns: ['holder'], expectedRows: [['Mira'], ['Sana']], ordered: true,
    success: 'SQL verified! Mira and Sana have wire transfers.'
  },
  {
    id: 20, chapter: 5, mode: 'sql', skill: 'CASE', title: 'Risk Banding',
    prompt: "From transfers, return tx_id and risk ('High' if amount >= 2000, else 'Normal'), ordered by tx_id.",
    starterSql: 'SELECT tx_id\nFROM transfers\nORDER BY tx_id',
    blocks: ["CASE WHEN amount >= 2000 THEN 'High' ELSE 'Normal' END AS risk"],
    tables: [transfersTable],
    hints: ["Add CASE WHEN amount >= 2000 THEN 'High' ELSE 'Normal' END AS risk."],
    expectedColumns: ['tx_id', 'risk'],
    expectedRows: [['T-201', 'Normal'], ['T-202', 'High'], ['T-203', 'High'], ['T-204', 'Normal'], ['T-205', 'Normal'], ['T-206', 'Normal']],
    ordered: true,
    success: 'SQL verified! Transfers labeled by risk tier.'
  },
  {
    id: 21, chapter: 5, mode: 'sql', skill: 'Recursive CTE', title: 'Compound Growth Steps',
    prompt: 'Use WITH RECURSIVE to generate step (1, 2, 3) starting at 1 and adding 1 while step < 3.',
    starterSql: 'WITH RECURSIVE steps(step) AS (\n  SELECT 1\n  UNION ALL\n  SELECT step + 1 FROM steps WHERE step < 3\n)\nSELECT step FROM steps',
    blocks: ['WITH RECURSIVE', 'UNION ALL'],
    tables: [accountsTable],
    hints: ['The starter recursive CTE generates 1, 2, 3—click Run & check SQL!'],
    expectedColumns: ['step'], expectedRows: [[1], [2], [3]], ordered: true,
    success: 'SQL verified! Recursive CTE generated steps 1–3.'
  },

  // Chapter 6: Window Functions
  {
    id: 22, chapter: 6, mode: 'sql', skill: 'ROW_NUMBER & PARTITION BY', title: 'Rank per Branch',
    prompt: 'Return branch_code, holder, and ROW_NUMBER() OVER (PARTITION BY branch_code ORDER BY balance DESC) AS rnk from accounts, ordered by branch_code, rnk.',
    starterSql: 'SELECT branch_code, holder\nFROM accounts\nORDER BY branch_code, balance DESC',
    blocks: ['ROW_NUMBER() OVER (PARTITION BY branch_code ORDER BY balance DESC) AS rnk'],
    tables: [accountsTable],
    hints: ['Add ROW_NUMBER() OVER (PARTITION BY branch_code ORDER BY balance DESC) AS rnk.'],
    expectedColumns: ['branch_code', 'holder', 'rnk'],
    expectedRows: [['BR-1', 'Sana', 1], ['BR-1', 'Nadia', 2], ['BR-1', 'Mira', 3], ['BR-2', 'Tariq', 1], ['BR-2', 'Zayd', 2], ['BR-3', 'Omar', 1]],
    ordered: true,
    success: 'SQL verified! Accounts ranked by balance within each branch.'
  },
  {
    id: 23, chapter: 6, mode: 'sql', skill: 'LAG & LEAD', title: 'Previous Transfer Amount',
    prompt: 'Return tx_id, amount, and LAG(amount) OVER (ORDER BY tx_id) AS prev_amt from transfers, ordered by tx_id.',
    starterSql: 'SELECT tx_id, amount\nFROM transfers\nORDER BY tx_id',
    blocks: ['LAG(amount) OVER (ORDER BY tx_id) AS prev_amt'],
    tables: [transfersTable],
    hints: ['Use LAG(amount) OVER (ORDER BY tx_id) AS prev_amt.'],
    expectedColumns: ['tx_id', 'amount', 'prev_amt'],
    expectedRows: [['T-201', 1500, null], ['T-202', 4500, 1500], ['T-203', 2200, 4500], ['T-204', 300, 2200], ['T-205', 900, 300], ['T-206', 500, 900]],
    ordered: true,
    success: 'SQL verified! LAG compares each transfer to the previous one.'
  },
  {
    id: 24, chapter: 6, mode: 'sql', skill: 'Running Total', title: 'Cumulative Wire Volume',
    prompt: "For settled transfers, return tx_id, amount, and SUM(amount) OVER (ORDER BY tx_id) AS running_total, ordered by tx_id.",
    starterSql: "SELECT tx_id, amount\nFROM transfers\nWHERE status = 'settled'\nORDER BY tx_id",
    blocks: ['SUM(amount) OVER (ORDER BY tx_id) AS running_total'],
    tables: [transfersTable],
    hints: ['Add SUM(amount) OVER (ORDER BY tx_id) AS running_total.'],
    expectedColumns: ['tx_id', 'amount', 'running_total'],
    expectedRows: [['T-201', 1500, 1500], ['T-202', 4500, 6000], ['T-203', 2200, 8200], ['T-204', 300, 8500], ['T-206', 500, 9000]],
    ordered: true,
    success: 'SQL verified! Running total accumulates to $9,000.'
  },

  // Chapter 7: DML & Transactions (Writable Sandbox)
  {
    id: 25, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'INSERT & UPDATE', title: 'Open Account & Deposit',
    prompt: "Insert ('AC-107', 'Lina', 'BR-2', 'gold', 3000) into accounts, and update AC-106 balance to 1100.",
    starterSql: "INSERT INTO accounts (account_id, holder, branch_code, tier, balance) VALUES ('AC-107', 'Lina', 'BR-2', 'gold', 3000);\nUPDATE accounts SET balance = 1100 WHERE account_id = 'AC-106';",
    blocks: ['INSERT INTO', 'UPDATE ... SET ... WHERE'],
    tables: [accountsTable],
    hints: ['Run both INSERT and UPDATE statements.'],
    verifySql: "SELECT (SELECT holder FROM accounts WHERE account_id = 'AC-107') AS new_holder, (SELECT balance FROM accounts WHERE account_id = 'AC-106') AS zayd_bal",
    expectedColumns: ['new_holder', 'zayd_bal'], expectedRows: [['Lina', 1100]], ordered: false,
    success: 'Mutation verified! Lina added and AC-106 updated.'
  },
  {
    id: 26, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'DELETE & UPSERT', title: 'Purge Reversed & Upsert Branch',
    prompt: "Delete reversed transfers from transfers, and upsert ('BR-1', 'Central Hub', 'North') into branches using ON CONFLICT(branch_code) DO UPDATE SET city = excluded.city.",
    starterSql: "DELETE FROM transfers WHERE status = 'reversed';\nINSERT INTO branches (branch_code, city, region) VALUES ('BR-1', 'Central Hub', 'North')\nON CONFLICT(branch_code) DO UPDATE SET city = excluded.city;",
    blocks: ['DELETE FROM ... WHERE', 'ON CONFLICT(branch_code) DO UPDATE SET'],
    tables: [transfersTable, branchesTable],
    hints: ['Delete reversed transfers and upsert BR-1.'],
    verifySql: "SELECT (SELECT COUNT(*) FROM transfers) AS tx_left, (SELECT city FROM branches WHERE branch_code = 'BR-1') AS city",
    expectedColumns: ['tx_left', 'city'], expectedRows: [[5, 'Central Hub']], ordered: false,
    success: 'Mutation verified! Reversed transfer purged and BR-1 upserted.'
  },
  {
    id: 27, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'Transactions', title: 'BEGIN, COMMIT & ROLLBACK',
    prompt: "Commit a +500 balance update on AC-101, then start another transaction setting AC-102 balance to 0 and ROLLBACK so AC-102 stays 950.",
    starterSql: "BEGIN;\nUPDATE accounts SET balance = balance + 500 WHERE account_id = 'AC-101';\nCOMMIT;\n\nBEGIN;\nUPDATE accounts SET balance = 0 WHERE account_id = 'AC-102';\nROLLBACK;",
    blocks: ['BEGIN;', 'COMMIT;', 'ROLLBACK;'],
    tables: [accountsTable],
    hints: ['COMMIT persists AC-101 at 4700; ROLLBACK restores AC-102 to 950.'],
    verifySql: "SELECT account_id, balance FROM accounts WHERE account_id IN ('AC-101', 'AC-102') ORDER BY account_id",
    expectedColumns: ['account_id', 'balance'], expectedRows: [['AC-101', 4700], ['AC-102', 950]], ordered: true,
    success: 'Transaction verified! AC-101 committed and AC-102 rolled back.'
  },

  // Chapter 8: Schema Design & Performance (Writable Sandbox)
  {
    id: 28, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'CREATE TABLE & Constraints', title: 'Design Audit Log Table',
    prompt: "Create table audit_log (log_id INTEGER PRIMARY KEY, account_id TEXT NOT NULL, code TEXT UNIQUE, status TEXT DEFAULT 'open', amount INTEGER CHECK(amount >= 0)) and insert (1, 'AC-101', 'A-1', 100).",
    starterSql: "CREATE TABLE audit_log (\n  log_id INTEGER PRIMARY KEY,\n  account_id TEXT NOT NULL,\n  code TEXT UNIQUE,\n  status TEXT DEFAULT 'open',\n  amount INTEGER DEFAULT 0 CHECK (amount >= 0)\n);\nINSERT INTO audit_log (log_id, account_id, code, amount) VALUES (1, 'AC-101', 'A-1', 100);",
    blocks: ['PRIMARY KEY', 'NOT NULL', 'UNIQUE', 'DEFAULT', 'CHECK'],
    tables: [],
    hints: ['Include all 5 columns and insert row 1.'],
    verifySql: "SELECT log_id, account_id, status, amount FROM audit_log",
    expectedColumns: ['log_id', 'account_id', 'status', 'amount'], expectedRows: [[1, 'AC-101', 'open', 100]], ordered: false,
    success: 'Schema verified! audit_log table and constraints created.'
  },
  {
    id: 29, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'ALTER TABLE & CREATE VIEW', title: 'Add Flag & VIP View',
    prompt: "Alter accounts to ADD COLUMN verified INTEGER DEFAULT 1, and create view vip_accounts returning holder and balance where balance >= 7000.",
    starterSql: "ALTER TABLE accounts ADD COLUMN verified INTEGER DEFAULT 1;\nCREATE VIEW vip_accounts AS\nSELECT holder, balance FROM accounts WHERE balance >= 7000 ORDER BY balance DESC;",
    blocks: ['ALTER TABLE ... ADD COLUMN', 'CREATE VIEW ... AS'],
    tables: [accountsTable],
    hints: ['Run ALTER TABLE accounts ADD COLUMN verified INTEGER DEFAULT 1 and CREATE VIEW vip_accounts AS ...'],
    verifySql: "SELECT holder, balance FROM vip_accounts ORDER BY balance DESC",
    expectedColumns: ['holder', 'balance'], expectedRows: [['Sana', 15400], ['Nadia', 7800]], ordered: true,
    success: 'DDL verified! Column added and vip_accounts view works.'
  },
  {
    id: 30, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'CREATE INDEX & EXPLAIN', title: 'Index Account Lookups',
    prompt: "Create an index named idx_transfers_acc on transfers(account_id) and verify with EXPLAIN QUERY PLAN.",
    starterSql: "CREATE INDEX idx_transfers_acc ON transfers(account_id);\nEXPLAIN QUERY PLAN SELECT * FROM transfers WHERE account_id = 'AC-105';",
    blocks: ['CREATE INDEX idx_transfers_acc ON transfers(account_id);', 'EXPLAIN QUERY PLAN'],
    tables: [transfersTable],
    hints: ['Creating idx_transfers_acc turns SCAN transfers into SEARCH transfers USING INDEX idx_transfers_acc.'],
    verifySql: "EXPLAIN QUERY PLAN SELECT * FROM transfers WHERE account_id = 'AC-105'",
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    expectedPlanIncludes: 'USING INDEX idx_transfers_acc',
    success: 'Vault complete! You built an index and verified the query plan across all 30 SQL Vault levels.'
  }
];

export const GAME_PACK = {
  id: 'sql-vault',
  title: 'SQL Vault',
  tagline: 'Audit ledgers, trace wire transfers, and investigate fraud flags.',
  difficulty: 'Beginner to Advanced',
  badge: 'Banking & Audit',
  heroImage: './games/vault-cover.webp',
  heroAlt: 'An open ledger in front of a steel bank vault',
  theme: { dark: true, sea: '#2c4a6b', ochre: '#e5b869', red: '#ffa0a8', paper: '#141926' },
  topics: ['SELECT & JOIN', 'Window Functions', 'CTEs', 'Transactions', 'Indexes'],
  chapters: CHAPTERS,
  levels: LEVELS
};
