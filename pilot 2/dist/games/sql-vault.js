import { tableContents, transactionPractice } from './mutation-checks.js';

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
    prompt: "The audit flagged the only platinum account.\n\nUse accounts to look for tier platinum and check the holder.",
    starterSql: 'SELECT * FROM accounts',
    blocks: ['SELECT', '*', 'FROM', 'accounts', 'WHERE', 'tier', '=', "'platinum'"],
    tables: [accountsTable],
    hints: ["Filter with WHERE tier = 'platinum'.", 'Check the holder column on the matching row.'],
    question: 'Who holds the platinum account?',
    choices: [{ value: 'Mira', label: 'Mira' }, { value: 'Nadia', label: 'Nadia' }, { value: 'Sana', label: 'Sana' }],
    answer: 'Sana',
    feedback: { Mira: 'Mira is gold tier.', Nadia: 'Nadia is gold tier.' },
    success: 'Sana (AC-105) holds the platinum account.'
  },
  {
    id: 2, chapter: 1, mode: 'choice', skill: 'AND & Ranges', title: 'Morning Wire Audit',
    prompt: "An auditor needs to identify a morning wire transfer for account AC-105.\n\nCheck settled wire transfers for AC-105 at or after 09:00 and before 10:00.",
    starterSql: 'SELECT * FROM transfers ORDER BY tx_time',
    blocks: ['SELECT', '*', 'FROM', 'transfers', 'WHERE', "account_id = 'AC-105'", 'AND', "channel = 'wire'", "status = 'settled'", "tx_time >= '09:00'", "tx_time < '10:00'"],
    tables: [transfersTable],
    hints: ["Filter for account_id = 'AC-105', channel = 'wire', and status = 'settled'.", "Exclude 10:00 (tx_time < '10:00')."],
    question: "Which transfers meet the audit criteria?",
    choices: [{ value: 'T-202', label: 'T-202 only' }, { value: 'T-202_T-203', label: 'T-202 and T-203' }, { value: 'T-202_T-205', label: 'T-202 and T-205' }],
    answer: 'T-202',
    feedback: { 'T-202_T-203': 'T-203 is at 10:00 (outside 09:00–09:59).', 'T-202_T-205': 'T-205 is reversed, not settled.' },
    success: "T-202 is the only match. T-203 is at 10:00, and T-205 was reversed."
  },
  {
    id: 3, chapter: 1, mode: 'choice', skill: 'ORDER BY & LIMIT', title: 'Lowest Balance',
    prompt: "The vault needs to identify the account with the smallest balance.\n\nSort accounts by balance from lowest to highest and check the first holder.",
    starterSql: 'SELECT holder, balance FROM accounts',
    blocks: ['SELECT', 'holder, balance', 'FROM', 'accounts', 'ORDER BY', 'balance', 'ASC', 'LIMIT 1'],
    tables: [accountsTable],
    hints: ['Sort by balance ASC and use LIMIT 1.'],
    question: 'Who has the lowest balance?',
    choices: [{ value: 'Tariq', label: 'Tariq' }, { value: 'Omar', label: 'Omar' }, { value: 'Zayd', label: 'Zayd' }],
    answer: 'Zayd', feedback: {},
    success: 'Zayd has the lowest balance ($600).'
  },
  {
    id: 4, chapter: 1, mode: 'choice', skill: 'COUNT & GROUP BY', title: 'Busiest Branch',
    prompt: "The auditor wants to know which branch has the most accounts.\n\nCount the accounts in each branch_code and identify the largest group.",
    starterSql: 'SELECT branch_code, COUNT(*) AS total FROM accounts GROUP BY branch_code',
    blocks: ['ORDER BY COUNT(*) DESC'],
    tables: [accountsTable],
    hints: ['Group by branch_code and order by COUNT(*) DESC.'],
    question: 'Which branch has the most accounts?',
    choices: [{ value: 'BR-1', label: 'BR-1' }, { value: 'BR-2', label: 'BR-2' }, { value: 'BR-3', label: 'BR-3' }],
    answer: 'BR-1', feedback: {},
    success: 'BR-1 has 3 accounts.'
  },
  {
    id: 5, chapter: 1, mode: 'choice', skill: 'INNER JOIN', title: 'City of Account AC-102',
    prompt: "Tariq’s account record lists a branch code. Find the city that goes with it.\n\nMatch accounts to branches by branch_code and look up the city for account AC-102.",
    starterSql: 'SELECT a.holder, b.city FROM accounts a JOIN branches b ON a.branch_code = b.branch_code',
    blocks: ["WHERE a.account_id = 'AC-102'"],
    tables: [accountsTable, branchesTable],
    hints: ["Add WHERE a.account_id = 'AC-102'."],
    question: 'Which city does AC-102 bank in?',
    choices: [{ value: 'Central', label: 'Central' }, { value: 'Harbor', label: 'Harbor' }, { value: 'Highland', label: 'Highland' }],
    answer: 'Harbor', feedback: {},
    success: 'Tariq (AC-102) banks in Harbor (BR-2).'
  },

  // Chapter 2: Filtering, Nulls, Strings & Dates
  {
    id: 6, chapter: 2, mode: 'sql', skill: 'DISTINCT & COUNT(DISTINCT)', title: 'Unique Channels',
    prompt: "The auditor wants to know how many payment channels were used.\n\nCount the different channel values in transfers. Return one row with the column name unique_channels.",
    starterSql: 'SELECT channel FROM transfers',
    blocks: ["SELECT", "COUNT(DISTINCT channel)", "AS unique_channels", "FROM transfers"],
    tables: [transfersTable],
    hints: ["Count each payment channel once, even if it appears in several transfers.", "Put DISTINCT inside COUNT and name the result unique_channels."],
    expectedColumns: ['unique_channels'], expectedRows: [[3]], ordered: false,
    success: '3 distinct channels (wire, card, atm).'
  },
  {
    id: 7, chapter: 2, mode: 'sql', skill: 'IN & BETWEEN', title: 'Mid-Tier Balances',
    prompt: "The bank is reviewing mid-range gold and standard accounts.\n\nReturn holder for gold or standard accounts with balances from 1,000 through 8,000, inclusive. Sort by balance from lowest to highest.",
    starterSql: 'SELECT holder\nFROM accounts',
    blocks: ['WHERE balance BETWEEN 1000 AND 8000', "AND tier IN ('gold', 'standard')", 'ORDER BY balance ASC'],
    tables: [accountsTable],
    hints: ['Filter balance BETWEEN 1000 AND 8000 and tier IN (\'gold\', \'standard\').'],
    expectedColumns: ['holder'], expectedRows: [['Omar'], ['Mira'], ['Nadia']], ordered: true,
    success: 'Omar, Mira, and Nadia match.'
  },
  {
    id: 8, chapter: 2, mode: 'sql', skill: 'LIKE & Pattern Matching', title: "Names Ending in A",
    prompt: "The auditor is searching for account holders whose names end in a.\n\nReturn account_id and holder from accounts for the matching names. Sort by account_id.",
    starterSql: 'SELECT account_id, holder\nFROM accounts',
    blocks: ["WHERE holder LIKE '%a'", 'ORDER BY account_id'],
    tables: [accountsTable],
    hints: ["Match any prefix before the final a.", "Put the SQL wildcard before a in a LIKE pattern."],
    expectedColumns: ['account_id', 'holder'], expectedRows: [['AC-101', 'Mira'], ['AC-103', 'Nadia'], ['AC-105', 'Sana']], ordered: true,
    success: 'Mira, Nadia, and Sana end with a.'
  },
  {
    id: 9, chapter: 2, mode: 'sql', skill: 'NULL & COALESCE', title: 'Missing Phone Numbers',
    prompt: "The client list is missing some phone numbers.\n\nReturn holder and contact from client_notes for clients with a missing phone number. Show Missing in the contact column.",
    starterSql: 'SELECT holder, phone\nFROM client_notes',
    blocks: ["SELECT holder, COALESCE(phone, 'Missing') AS contact", 'FROM client_notes', 'WHERE phone IS NULL'],
    tables: [clientNotesTable],
    hints: ['Use WHERE phone IS NULL and COALESCE(phone, \'Missing\') AS contact.'],
    expectedColumns: ['holder', 'contact'], expectedRows: [['Tariq', 'Missing']], ordered: false,
    success: 'Tariq has a NULL phone number.'
  },
  {
    id: 10, chapter: 2, mode: 'sql', skill: 'Strings, Dates & OFFSET', title: 'Client Join Years',
    prompt: "Prepare two client labels for the audit report.\n\nReturn one column named label, formatted like MIRA (2020). Sort by joined_on from oldest to newest, skip the first client, and return the next two.",
    starterSql: 'SELECT holder, joined_on\nFROM client_notes\nORDER BY joined_on ASC',
    blocks: ["SELECT UPPER(holder) || ' (' || STRFTIME('%Y', joined_on) || ')' AS label", 'LIMIT 2 OFFSET 1'],
    tables: [clientNotesTable],
    hints: ["Use UPPER for the name and STRFTIME('%Y', joined_on) for the year.", "After sorting by joined_on, skip one row and keep two."],
    expectedColumns: ['label'], expectedRows: [['MIRA (2020)'], ['TARIQ (2021)']], ordered: true,
    success: 'String formatting, date year, and OFFSET work.'
  },

  // Chapter 3: Joins & Set Operations
  {
    id: 11, chapter: 3, mode: 'sql', skill: 'LEFT JOIN & IS NULL', title: 'Closed Legacy Branch',
    prompt: "Find the legacy branch missing from the current register.\n\nCompare legacy_branches with branches by branch_code. Return city for branches found only in the legacy register.",
    starterSql: 'SELECT l.city\nFROM legacy_branches l\nLEFT JOIN branches b ON l.branch_code = b.branch_code',
    blocks: ['WHERE b.branch_code IS NULL'],
    tables: [legacyBranchesTable, branchesTable],
    hints: ['Add WHERE b.branch_code IS NULL.'],
    expectedColumns: ['city'], expectedRows: [['Old Mint']], ordered: false,
    success: 'Old Mint (BR-3) is no longer in branches.'
  },
  {
    id: 12, chapter: 3, mode: 'sql', skill: 'Self-Join', title: 'Same-Branch Pairs',
    prompt: "Identify pairs of account holders who bank at branch BR-1.\n\nReturn holder_a and holder_b for each pair. Use the lower account_id for the a position and sort by holder_a, then holder_b.",
    starterSql: "SELECT a.holder AS holder_a, b.holder AS holder_b\nFROM accounts a\nJOIN accounts b ON a.branch_code = b.branch_code",
    blocks: ['AND a.account_id < b.account_id', "WHERE a.branch_code = 'BR-1'", 'ORDER BY holder_a, holder_b'],
    tables: [accountsTable],
    hints: ["Use a.account_id < b.account_id and WHERE a.branch_code = 'BR-1'."],
    expectedColumns: ['holder_a', 'holder_b'], expectedRows: [['Mira', 'Nadia'], ['Mira', 'Sana'], ['Nadia', 'Sana']], ordered: true,
    success: 'All 3 pairs at BR-1 found.'
  },
  {
    id: 13, chapter: 3, mode: 'sql', skill: 'FULL OUTER JOIN', title: 'Branch Code Audit',
    prompt: "Compare the old and new branch registers, including codes that appear in only one.\n\nMatch legacy_branches and branches by branch_code. Return old_city and new_city, with NULL for a missing city. Sort by the branch code from whichever register has it.",
    starterSql: "SELECT l.city AS old_city, b.city AS new_city\nFROM legacy_branches l\nLEFT JOIN branches b ON l.branch_code = b.branch_code",
    blocks: ["FULL OUTER JOIN", "ORDER BY", "COALESCE(l.branch_code, b.branch_code)"],
    tables: [legacyBranchesTable, branchesTable],
    hints: ["A left join leaves out new-only branches. Switch to a join that keeps unmatched rows on both sides.", "Sort by the old code when present and the new code otherwise."],
    expectedColumns: ['old_city', 'new_city'],
    expectedRows: [['Central', 'Central'], ['Harbor', 'Harbor'], ['Old Mint', null], [null, 'Highland']],
    ordered: true,
    success: 'FULL OUTER JOIN shows both Old Mint and Highland.'
  },
  {
    id: 14, chapter: 3, mode: 'sql', skill: 'EXCEPT & Set Ops', title: 'Unlisted Branch Codes',
    prompt: "Find the codes that were dropped from the branch register.\n\nReturn branch_code values in legacy_branches that are absent from branches.",
    starterSql: "SELECT branch_code\nFROM legacy_branches",
    blocks: ["SELECT", "branch_code", "FROM branches", "EXCEPT", "UNION", "INTERSECT"],
    tables: [legacyBranchesTable, branchesTable],
    hints: ["Find an operation that returns rows from the first result only.", "Put EXCEPT between the two branch-code queries."],
    expectedColumns: ['branch_code'], expectedRows: [['BR-3']], ordered: false,
    success: 'BR-3 is the unlisted branch code.'
  },

  // Chapter 4: Aggregation & Analytics
  {
    id: 15, chapter: 4, mode: 'sql', skill: 'HAVING', title: 'High-Volume Accounts',
    prompt: "The auditor wants to review accounts with two or more transfers.\n\nReturn account_id and the transfer count as tx_count. Count every row in transfers and list the highest counts first.",
    starterSql: 'SELECT account_id, COUNT(*) AS tx_count\nFROM transfers\nGROUP BY account_id',
    blocks: ['HAVING COUNT(*) >= 2', 'ORDER BY tx_count DESC'],
    tables: [transfersTable],
    hints: ['Add HAVING COUNT(*) >= 2 ORDER BY tx_count DESC.'],
    expectedColumns: ['account_id', 'tx_count'], expectedRows: [['AC-105', 3]], ordered: true,
    success: 'AC-105 has 3 transfers.'
  },
  {
    id: 16, chapter: 4, mode: 'sql', skill: 'SUM, AVG, MIN, MAX', title: 'Vault Totals',
    prompt: "Summarize balances across all accounts.\n\nReturn the sum, average, lowest, and highest balance as total_bal, avg_bal, min_bal, and max_bal, in that order.",
    starterSql: 'SELECT SUM(balance) AS total_bal\nFROM accounts',
    blocks: ['AVG(balance) AS avg_bal,', 'MIN(balance) AS min_bal,', 'MAX(balance) AS max_bal'],
    tables: [accountsTable],
    hints: ['Select SUM, AVG, MIN, MAX of balance with the exact aliases.'],
    expectedColumns: ['total_bal', 'avg_bal', 'min_bal', 'max_bal'], expectedRows: [[30150, 5025, 600, 15400]], ordered: false,
    success: 'Total vault balance is $30,150.'
  },
  {
    id: 17, chapter: 4, mode: 'sql', skill: 'Conditional Aggregation', title: 'Settled vs Reversed',
    prompt: "The settlement report needs a total for each transfer status.\n\nReturn one row from transfers with settled_amt and reversed_amt, the total amount for settled and reversed transfers.",
    starterSql: "SELECT\n  SUM(CASE WHEN status = 'settled' THEN amount ELSE 0 END) AS settled_amt\nFROM transfers",
    blocks: ["SUM(CASE WHEN status = 'reversed' THEN amount ELSE 0 END) AS reversed_amt"],
    tables: [transfersTable],
    hints: ["Add SUM(CASE WHEN status = 'reversed' THEN amount ELSE 0 END) AS reversed_amt."],
    expectedColumns: ['settled_amt', 'reversed_amt'], expectedRows: [[9000, 900]], ordered: false,
    success: '$9,000 settled and $900 reversed.'
  },

  // Chapter 5: Subqueries & CTEs
  {
    id: 18, chapter: 5, mode: 'sql', skill: 'Scalar Subquery', title: 'Above-Average Balances',
    prompt: "Find the account holders with balances above the vault average.\n\nReturn holder and balance for accounts above the average balance. Sort from highest to lowest balance.",
    starterSql: 'SELECT holder, balance\nFROM accounts',
    blocks: ['WHERE balance > (SELECT AVG(balance) FROM accounts)', 'ORDER BY balance DESC'],
    tables: [accountsTable],
    hints: ['Filter WHERE balance > (SELECT AVG(balance) FROM accounts) ORDER BY balance DESC.'],
    expectedColumns: ['holder', 'balance'], expectedRows: [['Sana', 15400], ['Nadia', 7800]], ordered: true,
    success: 'Sana and Nadia are above the $5,025 average.'
  },
  {
    id: 19, chapter: 5, mode: 'sql', skill: 'EXISTS & Correlated Subquery', title: 'Accounts with Wire Transfers',
    prompt: "Identify the people who have used wire transfers.\n\nReturn holder from accounts when at least one row in transfers has the same account_id and uses the wire channel. Sort alphabetically by holder.",
    starterSql: 'SELECT a.holder\nFROM accounts a\nORDER BY a.holder',
    blocks: ["WHERE EXISTS (SELECT 1 FROM transfers t WHERE t.account_id = a.account_id AND t.channel = 'wire')"],
    tables: [accountsTable, transfersTable],
    hints: ["Put WHERE EXISTS (...) before ORDER BY a.holder."],
    expectedColumns: ['holder'], expectedRows: [['Mira'], ['Sana']], ordered: true,
    success: 'Mira and Sana have wire transfers.'
  },
  {
    id: 20, chapter: 5, mode: 'sql', skill: 'CASE', title: 'Risk Banding',
    prompt: "The audit will flag transfers of 2,000 or more for review.\n\nReturn tx_id and risk. Use High for amounts of at least 2,000 and Normal for smaller amounts. Sort by tx_id.",
    starterSql: 'SELECT tx_id\nFROM transfers\nORDER BY tx_id',
    blocks: ["CASE WHEN amount >= 2000 THEN 'High' ELSE 'Normal' END AS risk"],
    tables: [transfersTable],
    hints: ["Add CASE WHEN amount >= 2000 THEN 'High' ELSE 'Normal' END AS risk."],
    expectedColumns: ['tx_id', 'risk'],
    expectedRows: [['T-201', 'Normal'], ['T-202', 'High'], ['T-203', 'High'], ['T-204', 'Normal'], ['T-205', 'Normal'], ['T-206', 'Normal']],
    ordered: true,
    success: 'Transfers labeled by risk tier.'
  },
  {
    id: 21, chapter: 5, mode: 'sql', skill: 'Recursive CTE', title: "Generate Three Review Steps",
    prompt: "Generate three numbered steps for an audit checklist.\n\nUse a recursive query to return one integer per row in a step column, starting at 1 and ending at 3. Sort by step.",
    starterSql: "WITH RECURSIVE steps(step) AS (\n  SELECT 1\n)\nSELECT step FROM steps ORDER BY step",
    blocks: ["UNION ALL", "SELECT step + 1", "FROM steps", "WHERE step < 3"],
    tables: [accountsTable],
    hints: ["The seed row provides 1. Add a recursive branch that advances by one.", "The branch should add a row only while the current step is below 3."],
    expectedColumns: ['step'], expectedRows: [[1], [2], [3]], ordered: true,
    success: 'Recursive CTE generated steps 1–3.'
  },

  // Chapter 6: Window Functions
  {
    id: 22, chapter: 6, mode: 'sql', skill: 'ROW_NUMBER & PARTITION BY', title: 'Rank per Branch',
    prompt: "Number the accounts within each branch from highest to lowest balance.\n\nReturn branch_code, holder, and a rank column named rnk. Restart the numbering at 1 for each branch. Sort by branch_code, then rnk.",
    starterSql: 'SELECT branch_code, holder\nFROM accounts\nORDER BY branch_code, balance DESC',
    blocks: ['ROW_NUMBER() OVER (PARTITION BY branch_code ORDER BY balance DESC) AS rnk'],
    tables: [accountsTable],
    hints: ['Add ROW_NUMBER() OVER (PARTITION BY branch_code ORDER BY balance DESC) AS rnk.'],
    expectedColumns: ['branch_code', 'holder', 'rnk'],
    expectedRows: [['BR-1', 'Sana', 1], ['BR-1', 'Nadia', 2], ['BR-1', 'Mira', 3], ['BR-2', 'Tariq', 1], ['BR-2', 'Zayd', 2], ['BR-3', 'Omar', 1]],
    ordered: true,
    success: 'Accounts ranked by balance within each branch.'
  },
  {
    id: 23, chapter: 6, mode: 'sql', skill: "LAG", title: 'Previous Transfer Amount',
    prompt: "Compare each transfer amount with the amount on the preceding record.\n\nReturn tx_id, amount, and the previous amount as prev_amt. Use tx_id order for the comparison and for the output. Show NULL on the first row.",
    starterSql: 'SELECT tx_id, amount\nFROM transfers\nORDER BY tx_id',
    blocks: ['LAG(amount) OVER (ORDER BY tx_id) AS prev_amt'],
    tables: [transfersTable],
    hints: ['Use LAG(amount) OVER (ORDER BY tx_id) AS prev_amt.'],
    expectedColumns: ['tx_id', 'amount', 'prev_amt'],
    expectedRows: [['T-201', 1500, null], ['T-202', 4500, 1500], ['T-203', 2200, 4500], ['T-204', 300, 2200], ['T-205', 900, 300], ['T-206', 500, 900]],
    ordered: true,
    success: 'LAG compares each transfer to the previous one.'
  },
  {
    id: 24, chapter: 6, mode: 'sql', skill: 'Running Total', title: "Running Total of Settled Transfers",
    prompt: "Report the running total across all settled transfers.\n\nInclude every payment channel and exclude reversed transfers. Return tx_id, amount, and running_total. Add the amounts in tx_id order and return the rows in that order.",
    starterSql: "SELECT tx_id, amount\nFROM transfers\nWHERE status = 'settled'\nORDER BY tx_id",
    blocks: ['SUM(amount) OVER (ORDER BY tx_id) AS running_total'],
    tables: [transfersTable],
    hints: ['Add SUM(amount) OVER (ORDER BY tx_id) AS running_total.'],
    expectedColumns: ['tx_id', 'amount', 'running_total'],
    expectedRows: [['T-201', 1500, 1500], ['T-202', 4500, 6000], ['T-203', 2200, 8200], ['T-204', 300, 8500], ['T-206', 500, 9000]],
    ordered: true,
    success: "Settled card, ATM, and wire transfers total $9,000."
  },

  // Chapter 7: DML & Transactions (Writable Sandbox)
  {
    id: 25, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'INSERT & UPDATE', title: 'Open Account & Deposit',
    prompt: "Open Lina’s account and update Zayd’s balance.\n\nAdd AC-107 for Lina at BR-2 with gold tier and a starting balance of 3,000. Set the balance for AC-106 to 1,100. Keep all other account details unchanged.",
    starterSql: "SELECT * FROM accounts;",
    blocks: ['INSERT INTO', 'UPDATE ... SET ... WHERE'],
    tables: [accountsTable],
    hints: ["Use INSERT to add Lina with all five fields.", "Use UPDATE with a WHERE clause that matches only account AC-106."],
    mutationChecks: { rows: [
      tableContents(accountsTable, [
        ...accountsTable.rows.map(row => row[0] === 'AC-106' ? [...row.slice(0, 4), 1100] : row),
        ['AC-107', 'Lina', 'BR-2', 'gold', 3000]
      ], 'Check all five fields on Lina’s new account and update only the balance for AC-106.')
    ] },
    verifySql: "SELECT (SELECT holder FROM accounts WHERE account_id = 'AC-107') AS new_holder, (SELECT balance FROM accounts WHERE account_id = 'AC-106') AS zayd_bal",
    expectedColumns: ['new_holder', 'zayd_bal'], expectedRows: [['Lina', 1100]], ordered: false,
    success: 'Lina added and AC-106 updated.'
  },
  {
    id: 26, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'DELETE & UPSERT', title: "Remove Reversed Transfers and Rename a Branch",
    prompt: "Clean the transfer log and rename the Central branch.\n\nDelete only reversed rows from transfers. Use INSERT with ON CONFLICT … DO UPDATE to rename BR-1 to Central Hub, in the North region.",
    starterSql: "SELECT tx_id, status FROM transfers;",
    blocks: ['DELETE FROM ... WHERE', 'ON CONFLICT(branch_code) DO UPDATE SET'],
    tables: [transfersTable, branchesTable],
    hints: ["Filter by status when deleting. Settled rows should stay in the table.", "For the branch, use ON CONFLICT(branch_code) DO UPDATE to change the city."],
    mutationChecks: {
      upsert: { sql: "SELECT city FROM branches WHERE branch_code = 'BR-1'", before: [['Central']], after: [['Central Hub']] },
      rows: [
        tableContents(transfersTable, transfersTable.rows.filter(row => row[5] !== 'reversed'), 'Remove the reversed transfer and keep every settled transfer.'),
        tableContents(branchesTable, branchesTable.rows.map(row => row[0] === 'BR-1' ? ['BR-1', 'Central Hub', 'North'] : row),
          'Rename BR-1 to Central Hub and leave the other branch details unchanged.')
      ]
    },
    verifySql: "SELECT (SELECT COUNT(*) FROM transfers) AS tx_left, (SELECT city FROM branches WHERE branch_code = 'BR-1') AS city",
    expectedColumns: ['tx_left', 'city'], expectedRows: [[5, 'Central Hub']], ordered: false,
    success: 'Reversed transfer purged and BR-1 upserted.'
  },
  {
    id: 27, chapter: 7, mode: 'mutation', allowMutation: true, skill: 'Transactions', title: "Commit a Deposit and Undo a Trial",
    prompt: "Commit one deposit, then test a change that will be undone.\n\nBegin a transaction, add 500 to AC-101’s balance, and commit. Begin a second transaction, set AC-102’s balance to 0, and roll it back so it stays at 950.",
    starterSql: "SELECT account_id, balance FROM accounts WHERE account_id IN ('AC-101', 'AC-102');",
    blocks: ['BEGIN;', 'COMMIT;', 'ROLLBACK;'],
    tables: [accountsTable],
    hints: ["Use BEGIN before each update. COMMIT keeps the deposit in this practice database.", "Apply the zero-balance trial in the second transaction, then end that transaction with ROLLBACK."],
    mutationChecks: transactionPractice(accountsTable, 'AC-101', 'AC-102', 4, 4700, 0),
    verifySql: "SELECT account_id, balance FROM accounts WHERE account_id IN ('AC-101', 'AC-102') ORDER BY account_id",
    expectedColumns: ['account_id', 'balance'], expectedRows: [['AC-101', 4700], ['AC-102', 950]], ordered: true,
    success: 'AC-101 committed and AC-102 rolled back.'
  },

  // Chapter 8: Schema Design & Performance (Writable Sandbox)
  {
    id: 28, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'CREATE TABLE & Constraints', title: 'Design Audit Log Table',
    prompt: "Create an audit log that checks each entry before accepting it.\n\nCreate audit_log with log_id as INTEGER PRIMARY KEY, account_id as TEXT NOT NULL, code as unique TEXT, status as TEXT defaulting to open, and amount as a nonnegative INTEGER. Insert log_id 1, account_id AC-101, code A-1, and amount 100. Let the default set the status.",
    starterSql: "CREATE TABLE audit_log (\n  log_id INTEGER PRIMARY KEY\n);",
    blocks: ['PRIMARY KEY', 'NOT NULL', 'UNIQUE', 'DEFAULT', 'CHECK'],
    tables: [],
    hints: ["Add the other four columns and their constraints. Use CHECK to reject negative amounts.", "Leave status out of the INSERT column list so its default is used."],
    mutationChecks: {
      rows: [{
      sql: "SELECT lower(name), upper(type), pk FROM pragma_table_info('audit_log')",
        expected: [['log_id', 'INTEGER', 1], ['account_id', 'TEXT', 0], ['code', 'TEXT', 0], ['status', 'TEXT', 0], ['amount', 'INTEGER', 0]],
        message: 'Create the five requested columns with their given types and make log_id the primary key.'
      }],
      probes: [
        { sql: "INSERT INTO audit_log (log_id, account_id, code, amount) VALUES (2, NULL, 'A-2', 0)", constraint: 'NOT NULL', message: 'Add NOT NULL to account_id.' },
        { sql: "INSERT INTO audit_log (log_id, account_id, code, amount) VALUES (2, 'AC-101', 'A-1', 0)", constraint: 'UNIQUE', message: 'Make code unique.' },
        { sql: "INSERT INTO audit_log (log_id, account_id, code, amount) VALUES (2, 'AC-101', 'A-2', -1)", constraint: 'CHECK', message: 'Add a CHECK constraint that rejects negative amounts.' },
        { sql: "INSERT INTO audit_log (log_id, account_id, code, amount) VALUES (2, 'AC-101', 'A-2', 0)", readSql: 'SELECT status FROM audit_log WHERE log_id = 2',
          rows: [['open']], message: 'Use open as the default status when an insert leaves it out.' }
      ]
    },
    verifySql: "SELECT log_id, account_id, code, status, amount FROM audit_log",
    expectedColumns: ['log_id', 'account_id', 'code', 'status', 'amount'], expectedRows: [[1, 'AC-101', 'A-1', 'open', 100]], ordered: false,
    success: 'audit_log table and constraints created.'
  },
  {
    id: 29, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'ALTER TABLE & CREATE VIEW', title: "Verify Accounts and Build a VIP View",
    prompt: "Mark the existing accounts as verified and make a lookup for high balances.\n\nAdd verified to accounts as INTEGER DEFAULT 1. Create a view named vip_accounts that returns holder and balance for accounts with balances of 7,000 or more.",
    starterSql: "SELECT holder, balance FROM accounts;",
    blocks: ['ALTER TABLE ... ADD COLUMN', 'CREATE VIEW ... AS'],
    tables: [accountsTable],
    hints: ["Use ALTER TABLE to add verified with its default.", "Define vip_accounts with CREATE VIEW and filter by balance."],
    mutationChecks: { rows: [
      { sql: "SELECT upper(type), trim(dflt_value, '() ') FROM pragma_table_info('accounts') WHERE lower(name) = 'verified'",
        expected: [['INTEGER', '1']], message: 'Add verified to accounts as an INTEGER column with a default of 1.' },
      { sql: 'SELECT account_id, holder, branch_code, tier, balance, verified FROM accounts', expected: accountsTable.rows.map(row => [...row, 1]),
        message: 'Keep the original account data and leave verified set to 1 for the existing accounts.' },
      { sql: "SELECT type FROM sqlite_schema WHERE lower(name) = 'vip_accounts'", expected: [['view']], message: 'Create vip_accounts as a view.' }
    ] },
    verifySql: "SELECT holder, balance FROM vip_accounts ORDER BY balance DESC",
    expectedColumns: ['holder', 'balance'], expectedRows: [['Sana', 15400], ['Nadia', 7800]], ordered: true,
    success: 'Column added and vip_accounts view works.'
  },
  {
    id: 30, chapter: 8, mode: 'mutation', allowMutation: true, skill: 'CREATE INDEX & EXPLAIN', title: 'Index Account Lookups',
    prompt: "Speed up transfer lookups by account ID.\n\nCreate idx_transfers_acc on transfers(account_id). Run EXPLAIN QUERY PLAN on the AC-105 lookup and check that SQLite uses the index.",
    starterSql: "EXPLAIN QUERY PLAN SELECT * FROM transfers WHERE account_id = 'AC-105';",
    blocks: ["CREATE INDEX", "idx_transfers_acc", "ON transfers(account_id)", "EXPLAIN QUERY PLAN"],
    tables: [transfersTable],
    hints: ["Run the starter query to see how SQLite finds transfers before the index exists.", "Put CREATE INDEX before EXPLAIN QUERY PLAN and run the two statements together."],
    mutationChecks: { plan: 'idx_transfers_acc' },
    verifySql: "EXPLAIN QUERY PLAN SELECT * FROM transfers WHERE account_id = 'AC-105'",
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    expectedPlanIncludes: 'USING INDEX idx_transfers_acc',
    success: "The AC-105 lookup now uses idx_transfers_acc."
  }
];

export const GAME_PACK = {
  id: 'sql-vault',
  title: 'SQL Vault',
  tagline: 'Audit ledgers, trace wire transfers, and investigate fraud flags.',
  difficulty: 'Beginner to Advanced',
  badge: 'Banking & Audit',
  heroImage: './games/vault-cover.webp?v=3',
  heroAlt: 'A lamp-lit ledger beside a steel bank vault with a brass wheel.',
  theme: { dark: true, sea: '#2c4a6b', ochre: '#e5b869', red: '#ffa0a8', paper: '#141926' },
  topics: ['SELECT & JOIN', 'Window Functions', 'CTEs', 'Transactions', 'Indexes'],
  chapters: CHAPTERS,
  levels: LEVELS
};
