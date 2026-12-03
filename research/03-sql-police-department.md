# Target 3 Dossier: SQL Police Department (SQLPD)

**Target URL:** `https://sqlpd.com/`  
**Investigation Date:** 2026-12-03  
**Access Scope:** Public unauthenticated guest gameplay, legal pages, Auth0 Universal Login entry, and pre-payment $20 PayPal checkout flow (strictly no login or payment executed).  
**Primary Architecture Finding:** SQL Police Department runs a **100% bespoke pure-JavaScript SQL lexer, parser, and in-memory array executor (`Ra` / `cc` / `lc`) on the main UI thread**—with **zero WebAssembly, zero SQLite/PostgreSQL engine, and zero SQL Web Workers**—paired with a seeded xorshift32 PRNG (`Xi`) that procedurally generates 300-row synthetic tables and case briefs on the client from server-returned `missionAttributes`, plus an Auth0 (`dev-9ax3-qo8.eu.auth0.com`) and $20 PayPal 6-month license paywall.

---

## 1. Target Scope & Evidence Index

### 1.1 Origin, Hosting & Paywall Boundary

- **Primary Origin:** `https://sqlpd.com/` (`ev_db9fae3811f2fc23a5dcb3126541c1c550920708a6ccfbe8b603b57562fc9763`), fronted by Cloudflare (`server: cloudflare`) over DigitalOcean App Platform (`x-do-app-origin: 13584666-bc7b-47e7-a09d-1fc2ac70d3a6`), serving HTML with `cache-control: no-store` and `x-frame-options: SAMEORIGIN` (`ev_5db263e5aff6e744b7abbc6f748d75c3161a66ea24d079a9323715ceb6af3ca8`, `ev_77a3e3133b7939b8f2e4bf2289856156e3934c993685ac6d4e9a5cdba54e0b4b`).
- **Auth0 + $20 PayPal Paywall Boundary:**
  - Auth0 Universal Login at `https://dev-9ax3-qo8.eu.auth0.com/login?...` (`ev_186822b5974291c39236264c0ecd42b0cc87fe82f432b5e2ebcabf195925bc31`) configured via `auth0-spa-js` v1.22.6 (`client_id: "Qg1WDuGuayE16bJIRBDByY3wZh4FODnk"`, `audience: "https://sqlpd.com/api"` in `main-f729e501.js`). The Auth0 modal offers **Log In only** (no free self-registration link; `17-auth0-login.png`).
  - Account provisioning is gated behind a **$20 PayPal 6-month license** (`Buy a license` flow -> `POST /buy` -> PayPal JS SDK / Smart Payment Buttons -> `POST /activate`) (`ev_e365170bf99335a62953ea3efe0f211cb062dbb407cbd3e9cb69c586cc44f3fd`, `ev_81c9745c37b0416f39fdab788db92e889d2ceb3ae7f9d32806c0461822cd33b1`).
  - Legal routes: `https://sqlpd.com/terms` and `https://sqlpd.com/privacy` (`ev_c28eda0511106c37a9baa7b5fb3a1a8ee99ee9c371a710e82601535b82c8adc1`).
  - Analytics: Privacy-preserving Simple Analytics (`https://cdn.simpleanalytics.io/hello.js` -> `202 Accepted` on `https://queue.simpleanalyticscdn.com/simple.gif`; `ev_b202fcd433c7d476d1a22deb16ceddba477aef70b492f6932fd515681194a5fb`, `ev_cb45b6b1b6aaf89714fdb1533933c9df3db3a933f1905f7e7f5dc5b3415d7e70`).

### 1.2 Exported Client Assets & Evidence Bundle

- **REA Evidence Bundle:** `/Users/daniyal/SQL Game/research/evidence/sql-police-department/evidence_bundle.json` (70,021,706 bytes; 101 retained records; 3 open unknowns).
- **Primary Exported Script:** `/Users/daniyal/SQL Game/research/evidence/sql-police-department/scripts_full/files/origins/c186c3b5237a4572e9149575f7ec9a4262ad5975816a9c363e76e6f1a5f54b29/assets/main-f729e501.js` (163,697 B exported / 163,387 B wire; SHA-256 `d836b13de2f796be50965cdaee2ee647bfe284cab185301456f80640465d2644`; `ev_a8c291acd73d43ad341ede5631e7a4bc6086f7445db467017f9aca62f73adbc8`, `ev_c3d44de00b09a32ade4deb18abb5741301121690369c0a2bd57557567fdfd993`).
- **Other Exported / Observed Assets:**
  - `https://sqlpd.com/` (`index.html`, 75,227 B, SHA-256 `008d1c0c56ac97b2b0c7f15382beab994d739a4eafc0caa5ec7114e09dedf0a7`).
  - `https://sqlpd.com/assets/index-1852c81a.css` (observed in `ev_75d77e89efe7a4ce4e662536fda5332fa8306e12763a744ecce665e6c3b63608`, `ev_97ec106a0a1cb89551ff24b4f40e0866c9a26454d901381fe7b87102b831b8ba`, `ev_cb45b6b1b6aaf89714fdb1533933c9df3db3a933f1905f7e7f5dc5b3415d7e70`).
  - `https://cdn.simpleanalytics.io/hello.js` (9,604 B, SHA-256 `01e728ca1587238bbc07fd01f855bcc4e2c0fe84553812ec16f668e1fad98ad1`; exported under `scripts_full/`).
  - Audio assets fetched during case submission: `https://sqlpd.com/sounds/stamp.mp3` (HTTP 206, 10,493 B) and `https://sqlpd.com/sounds/thick_stamp.mp3` (HTTP 206, 3,091 B) (`ev_580a459a248fb3bb3a8bfc7fc6e121d93b8134543a3d06a4c3cac8a54c058177`, `ev_5db263e5aff6e744b7abbc6f748d75c3161a66ea24d079a9323715ceb6af3ca8`); `sounds/clapping.mp3` is additionally referenced in `main-f729e501.js` for rank-test success.
  - PayPal JS SDK: `https://www.paypal.com/sdk/js?client-id=BAA9_XnyphM93_7n76tGBeuoNOwe39JG8avPoV9sEoiMPJYWsKc_rZShtBTtH8VqXIHW9lffe2PC7jMp0s` + `https://www.paypal.com/smart/buttons?...` (`ev_e365170bf99335a62953ea3efe0f211cb062dbb407cbd3e9cb69c586cc44f3fd`, `ev_81c9745c37b0416f39fdab788db92e889d2ceb3ae7f9d32806c0461822cd33b1`).

### 1.3 REA Evidence ID Index

| Category | Evidence ID | Scope / Purpose |
|---|---|---|
| **Browser Scenarios** | `ev_db9fae3811f2fc23a5dcb3126541c1c550920708a6ccfbe8b603b57562fc9763` | Landing page initial capture |
| | `ev_594339b12cc66ad3732567637ebbc48975227cde8db94cad63b1d63265b0a370` | Entering guest mode (`Try a few cases`) -> Case 1 |
| | `ev_5c80cbb620af9388427170c99697d2e55f756121c6e785dada7da234a3433ab0` | Case 1 Brief -> SQL Builder (`Table` pane) |
| | `ev_71ccbd52de910467e856d895d2d2fc0f0bd3ff6e2d3fcc0bb304ab3a6463237c` | Mobile portrait SQL Builder (`390x844`) |
| | `ev_72bb2b8b433575df878a281a299fb006d0ec7257d7dc3b42d80686bc1377a402` | Tabs (`Keywords`, `Filters & Values`, `Guide`, `Profile`) & Cases 1–2 |
| | `ev_aa855d3d3e5a3cbb35ae3cad2d19ec187986b87e1c47c887b54cff5062028e60` | Syntax error (`SELECT;`), wrong-column hint, retry stamp, and valid solve |
| | `ev_7ff7c9da2116b29735fa6c45eab49f6de71d37d3b170bef57ee93d2e296f99ca` | Guest progression across Cases 1–2 solved, Case 3 column-projection fail |
| | `ev_ded0061012d4660de736ca3a4d35f3b54d3f3f5e059a707edc9ebdf4018eca5f` | Empty `Results` state (`No query has been run yet`) & reload reset |
| | `ev_61331c52a6a7b6c8c3b719b1f60f597e5ebab1b97be35197e9e3876d46722bd2` | `Buy a license` intro/email, Profile, Copyright & Credits, Auth0 login |
| | `ev_186822b5974291c39236264c0ecd42b0cc87fe82f432b5e2ebcabf195925bc31` | Profile -> Copyright & Credits -> Auth0 Universal Login |
| | `ev_d14a7ee447eae213bc3e8068c666fafb1d50f55d7c5208355bc9946d5c3352ed` | `Buy a license` password validation step |
| | `ev_e365170bf99335a62953ea3efe0f211cb062dbb407cbd3e9cb69c586cc44f3fd` | `Buy a license` PayPal Smart Payment Buttons render |
| | `ev_fa86710605ba83b63d59eacb64657674647fe492218e023cd6be204c34b51c0d` | `Buy a license` -> Auth0 login transition |
| | `ev_c28eda0511106c37a9baa7b5fb3a1a8ee99ee9c371a710e82601535b82c8adc1` | `/terms` and `/privacy` legal pages |
| **Network & DOM Views** | `ev_5db263e5aff6e744b7abbc6f748d75c3161a66ea24d079a9323715ceb6af3ca8` | `POST /user` request/response payloads for Cases 1–2 + audio fetches |
| | `ev_580a459a248fb3bb3a8bfc7fc6e121d93b8134543a3d06a4c3cac8a54c058177` | `POST /user` payload including `E SELECT;` and `Q SELECT ...` `missionLog` |
| | `ev_77a3e3133b7939b8f2e4bf2289856156e3934c993685ac6d4e9a5cdba54e0b4b` | Document & asset response headers (`cloudflare`, `x-do-app-origin`) |
| | `ev_81c9745c37b0416f39fdab788db92e889d2ceb3ae7f9d32806c0461822cd33b1` | PayPal SDK & smart button network transactions |
| | `ev_97ec106a0a1cb89551ff24b4f40e0866c9a26454d901381fe7b87102b831b8ba`, `ev_cb45b6b1b6aaf89714fdb1533933c9df3db3a933f1905f7e7f5dc5b3415d7e70` | CSS (`index-1852c81a.css`) & Simple Analytics (`simple.gif`) transactions |
| | `ev_fabfe9a757bfa68a735d743a8ac693e2450123d801d1918556c6e0171bc5e3ab`, `ev_cdbbecdaeffeb929d8cec37b82788fead556fe198f0cc8484b1f338ccd3aa593` | Accessibility & step inspections of Buy License email flow |
| **Static JS & Feature Traces** | `ev_68353a977eff296a64a2a334012da2f0922463568fd02a3ff8d165458b62c6c5` | `analyze_javascript_application` (2 files, 172,991 B, 50,055 AST nodes, 80 findings, 12,935 semantic unknowns) |
| | `ev_bb7428bed2627f6ec74de53c3faade416a7d558fcc9aa86f33ee833901ce485e`, `ev_49e2abfdcbe69e71ba50f1c6bf71e3bd534d37140c80915ace7475dda83ae288`, `ev_eaf32c716be45e473dd9f81677878a44c8591d7f2324c097939baa571af5fcbe`, `ev_f80121fe0f8b53a3385b0ef85cc14b8d7104408fb93fbb32c6bf24c0880ae5bc` | JS summary, module, routes (0), and semantic-facts views |
| | `ev_08475c81cf604fce0feb344bf6acce7cd56b1609378d74b77ff8ae8022618e27`, `ev_b202fcd433c7d476d1a22deb16ceddba477aef70b492f6932fd515681194a5fb` | Import/module traces for `main-f729e501.js` and `hello.js` |
| | `ev_6fa11340168d2810f1a876b2285cd440a1c3a2d1fc6d32368fecff1e0184c897` | `trace_application_feature("/user")` (11 paths, 72 nodes, 76 edges) |
| | `ev_11abf97fd60d11d77787f740157c12c42b01547d0d835734ca0b7bd3cf11c0d5` | `trace_application_feature("auth0")` (11 paths) |
| | `ev_a77467415d7db379531b40e4cd132e3f67d0ac8fd62daf9628a3f30877e96b69` | `trace_application_feature("execute")` (12 paths) |
| | `ev_13c6749a00b67ad93fb5a10ac669db84f5735eb7bcd5775c9e6084b86b0a246e` | `trace_application_feature("paypal")` (0 static matches; dynamically injected SDK URL) |
| **Open Unknowns** | `unk_d1893efeac244b14c4f20952d3b030808aa63a75c19244870ca04d93f86c122f` (`ev_5e5bc21a40f79ef12564332a4dfbbbcc30300f89b5f42b569d6954b2aed0789c`) | Server-side `/user` rules, trial cap, rank ladder, `solutionCRC` validation, `reachedDevelopmentLimit` |
| | `unk_c04882d1dc6a2c26d870a5246740853454e086d4f97967d6fce28ff4ec6e4312` (`ev_9885f3b4efbbbbb9ed84adb606830e7b335f859a1f7e6a7be7e0adfe3dd402f5`) | Paid Auth0 `rankTest` questions, `{testSolution}` grading, higher-rank `missionAttributes` |
| | `unk_4fdeb1c316024168d78a2219174b9f8241c567fd074aa59e244741bc4cf91125` (`ev_14cadd2d7fb54475350cee67fe2615e10cf35f3050dd9606da9521ccf955dc3e`) | Server-side PayPal capture (`POST /buy`), Auth0 provisioning & 6-month expiry (`POST /activate`) |

### 1.4 Screenshots Inventory (All 20 PNGs)

All 20 screenshots under `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/`:
1. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/01-landing.png` — Landing screen (`Try a few cases`, `Buy a license or Login`)
2. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/02-case1-brief.png` — Case 1 confidential Mission Brief (`members` leak)
3. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/03-case1-sql-builder.png` — SQL Builder workspace (`Table` pane with `mailing_list`)
4. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/04-syntax-error.png` — Inline `SQL Error` modal (`SELECT;` missing fields/`*`)
5. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/05-wrong-results.png` — Results table from partial projection (`SELECT Username FROM subscribers;`)
6. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/06-retry-stamp.png` — Red `Try again` stamp + pluralized column hint (`Addresses should be submitted as well.`)
7. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/07-valid-results.png` — Valid full-table query output (`6` columns, `Submit results` CTA)
8. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/08-solved-stamp.png` — Green `SOLVED` stamp + praise (`Amazing!`) + `Advance to next case`
9. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/09-keywords-tab.png` — `Keywords` virtual-keyboard pane (`DISTINCT`, `LIMIT`, `ASC`, `DESC`)
10. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/10-filters-tab.png` — `Filters & Values` pane (`<`, `>`, `=`, `!=`, `NOT`, `IN`, `BETWEEN`, `AND`, `OR`, `(`, `)`)
11. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/11-guide-tab.png` — `Guide` tab native `<details>` accordion reference
12. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/12-profile-tab.png` — `Profile` tab (`Unregistered Personnel`, `SQL Intern`, `11 more cases to next rank`)
13. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/13-mobile-sql-builder.png` — Mobile portrait layout (`390x844`)
14. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/14-buy-license-intro.png` — `$20` 6-month license intro overlay
15. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/15-buy-license-email.png` — Buy License email + Terms/Privacy consent form
16. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/16-copyright-credits.png` — Copyright & Credits overlay (`Doron Linder` / `Wrapped Castle Limited - 2020`)
17. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/17-auth0-login.png` — Auth0 Universal Login (`Log In` only, no signup tab)
18. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/18-buy-license-password.png` — Buy License password creation step
19. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/19-buy-license-paypal.png` — Buy License PayPal Smart Payment Buttons
20. `/Users/daniyal/SQL Game/research/evidence/sql-police-department/screenshots/20-results-no-query.png` — Empty `Results` tab (`No query has been run yet, no results to show.`)

---

## 2. Gameplay Loop, Narrative & Onboarding

### 2.1 Zero-Friction Guest Entry & SPA Navigation

- **Landing Screen (`01-landing.png`, `ev_db9fae38...`):** Presents *"SQL Police Department — Where no case goes un-queried"* with a prominent `Try a few cases` button (`label.try-a-few-cases` bound to `#show-workspace-section`) and secondary `Buy a license or Login` links (`© Wrapped Castle Limited - 2020`). Clicking `Try a few cases` drops the user directly into Case 1 with zero registration, email, or cookie banner.
- **Pure CSS Radio/Checkbox SPA State Machine (`index.html`, `ev_5c80cbb6...`):** Instead of a JS router (`ev_eaf32c71...` reports `0` JS routes), all top-level views, workspace tabs, modals, and multi-step purchase screens are toggled by hidden `<input type="radio">` and `<input type="checkbox">` elements paired with CSS sibling (`~`) rules:
  - Top-level sections (`name="workspace-ranktest-and-login"`): `#show-login-section` (checked initially), `#show-workspace-section`, `#show-rank-test-section`.
  - Workspace tabs (`name="workspace-tab"`): `#show-mission-tab` (**Brief**), `#show-builder-tab` (**SQL**), `#show-results-tab` (**Results**), `#show-reference-tab` (**Guide**), `#show-profile-tab` (**Profile**).
  - Submission/overlay controls: `#show-no-sending-modal`, `#show-sending-modal`, `#show-solved-stamp`, `#show-retry-stamp`, `#show-sql-error-message`, `#show-no-results-yet-message`, `#show-empty-result-message`, `#show-buy-a-license`, `#show-copyright-credits`, `#show-still-in-development`.

### 2.2 Core Case Loop, 4-Second Stamp Pacing & Audio

1. **Brief (`02-case1-brief.png`):** Displays a confidential police-themed incident brief synthesized from the table template (e.g., *"A hacked site members' details have surfaced on a darknet forum. Please submit all members' details."* or *"A mailing list of an illegal online service was sent to the SQLPD hot-line. Please submit all entries' details."*) plus mission instructions (`Use SQL to retrieve the data and submit the resulting table.`, hidden after the first `dn = 2` cases).
2. **SQL (`03-case1-sql-builder.png`):** The player builds a `SELECT` query using the lower virtual keyboard while viewing a compact `Brief` box alongside `Table` / `Keywords` / `Filters & Values`. Clicking `Execute` runs `lc(ln, o)` synchronously and automatically switches to `Results` (`If.checked = !0`).
3. **Results & 4-Second Stamp (`06-retry-stamp.png`, `07-valid-results.png`, `08-solved-stamp.png`):** Clicking `Submit results` (`table-submit`) activates the sending modal (`jf.checked = !0`), evaluates `la(o)` synchronously, and awaits `Promise.all([Ri(4), s ? Ef(...) : Promise.resolve()])`—an **intentional 4,000 ms (`Ri(4)`) progress delay** on every solve or failure retry (`main-f729e501.js` line 74). Once resolved, the client plays `sounds/stamp.mp3` (solve) or `sounds/thick_stamp.mp3` (retry), stamps green `SOLVED` + random praise (`ns()`, e.g., `"Amazing!"`) or red `Try again` + pedagogical hint, and exposes `Advance to next case` or `Return to case`.

### 2.3 Observed `SQL Intern` Progression, Rank Tests & Practice Mode

Live guest progression captured in `ev_7ff7c9da...` (`ev_5db263e5...`) and `ev_580a459a...`:
- **Initial Guest State (`main-f729e501.js` line 63):** `rank: "SQL Intern"`, `qualifiedRank: "SQL Intern"`, `solved: 0`, `casesLeftToNextRank: 11`, `missionAttributes: ["table", "whole"]`.
- **Case 1 Solve (`SELECT * FROM mailing_list;`):** `POST /user` returns `{"rank":"SQL Intern","solved":1,"qualifiedRank":"SQL Intern","missionAttributes":["table","whole"],"casesLeftToNextRank":10}`.
- **Case 2 Solve (`SELECT * FROM members;`):** `POST /user` returns `{"rank":"SQL Intern","solved":2,"qualifiedRank":"SQL Intern","missionAttributes":["columns","whole"],"casesLeftToNextRank":9}`.
- **Case 3 Prompt (`c3_adv`):** Shifts from whole-table retrieval to column projection (`["columns", "whole"]`): *"White hat hacker has sent SQLPD exposed members' details of a shady site connected to various persons of interest. Please submit all members member since dates, mailing addresses and hashed passwords' details."* Submitting `SELECT * FROM members;` fails grading (`c3_wait`).

Client code in `main-f729e501.js` (lines 69–79) and `index.html` also reveals three post-Intern progression states:
- **Rank Test (`#show-rank-test-section`):** Triggered when `POST /user` returns `X.rank !== X.qualifiedRank`. Instead of `Advance to next case`, the solved dialog enables `#show-take-rank-test` (`You qualify for the rank of <qualifiedRank>!`). Clicking `Take rank test` calls `uh()`, rendering `X.rankTest[0]` (question + multiple-choice `.rank-test-option` list). Selecting an option awaits `Promise.all([Ri(4), _f(X.accessToken, option)])` (`POST /user` `{testSolution}`), playing `sounds/clapping.mp3` on promotion (`s.rank === s.qualifiedRank`) or `sounds/thick_stamp.mp3` on failure.
- **Free Trial Cap (`#show-end-of-free-trial`):** If `POST /user` rejects with `"End of free trial"`, the solved overlay stops advancement and renders `"- End of free trial - Buy a license to take the rank test and advance to the next level."`
- **Development Limit / Practice Mode (`#show-still-in-development`):** If `/user` returns `reachedDevelopmentLimit`, `#show-still-in-development` displays *"You have reached the last level released so far! ... More levels are in the works, covering aggregate functions, grouping, joining multiple tables and more. ... For the rest of this session, cases will be randomly selected from levels you've already done"*, and the Profile counter switches to `-- PRACTICE MODE --`.

### 2.4 Auth0 & $20 PayPal Monetization Coupling

- **Auth0 Login-Only Gate (`17-auth0-login.png`, `ev_186822b5...`):** Clicking `Login` calls `Xe.loginWithRedirect`, redirecting to `https://dev-9ax3-qo8.eu.auth0.com/login?...` with no signup option.
- **4-Step Purchase Funnel (`14`–`15`, `18`–`19`, `main-f729e501.js` lines 79–80):**
  1. **Intro (`14-buy-license-intro.png`):** *"Buy now and enjoy longer access — Licenses usually last 6 months but if you join today, the 6 months countdown will start only when game development ends! Now for only $20"*. Clicking `I want it` lazily injects the PayPal JS SDK (`Nr()`).
  2. **Email & Consent (`15-buy-license-email.png`):** Validates non-empty email containing `@` and `.` after `@`, plus `#accept-terms` checkbox.
  3. **Password (`18-buy-license-password.png`):** Enforces client-side password rules (`>= 8` chars, at least one lowercase `a-z`, one uppercase `A-Z`, and one digit `0-9`).
  4. **PayPal Smart Buttons (`19-buy-license-paypal.png`):** `createOrder` posts `{email, solved}` (`#buy-solved-cases`) to `POST /buy`; `onApprove` posts `{orderId, email, password}` to `POST /activate`, updates in-memory credentials via `ro(email, access_token)`, and displays `order_id`, `capture_id`, and `expiration`.

---

## 3. SQL Engine & Execution Lifecycle

### 3.1 Pure-JS Main-Thread Engine (Zero WASM / SQLite / SQL Worker)

Direct inspection of `main-f729e501.js` (lines 1–30) and `trace_application_feature("execute")` (`ev_a7746741...`) confirms there is **no `.wasm` binary, no `sql.js`/`sqlite-wasm`/`PGlite`, and no SQL Web Worker**. The only `Worker` instantiation in the entire bundle (`hf` at line 61) belongs to `auth0-spa-js` v1.22.6 for isolating refresh-token `fetch` calls. All SQL lexing, parsing, and execution run synchronously on the main browser thread over plain JS objects `{name, headers, data}`.

### 3.2 Lexer (`Ra`), Parser (`cc`), Executor (`lc`) & Supported SQL Subset

1. **Lexer `Ra(e)` (line 29):**
   - Character-by-character scanner handling `'` and `"` string literals with backslash (`\`) escapes (throws `"Untermintated string"`), numeric literals, single-char tokens (`<`, `>`, `=`, `(`, `)`, `,`, `*`, `;`), two-char operators (`<=`, `>=`, `<>`, `!=`), and multi-word keyword coalescing (`xa`: `order by`, `group by`, `is null`, `is not null`, `not in`, `inner join`, `not between`). Tracks parenthesis balance (`"Closing bracket without an opening match"` / `"Unclosed open bracket"`).
2. **Parser `cc(e)` (lines 29–30):**
   - `ac(e)` rejects multiple statements (`"Multiple statements are not supported."`).
   - `za(e)` slices tokens into fixed clauses by first occurrence: `select -> from -> where -> groupBy -> having -> orderBy -> limit`.
   - **Supported syntax:** `SELECT [DISTINCT]`, `*`, column references (optional `table.col`), `AS` aliases, string/number literals in `SELECT`, aggregates `MIN(col)`, `MAX(col)`, `SUM(col)`, `AVG(col)`, `COUNT(*)` (`COUNT(col)` throws `"Only * is supported as an argument for count"`), `FROM table [INNER JOIN table2 ON cond]` (other joins throw `"Currently only inner join is supported"`), `WHERE` / `HAVING` boolean expressions using precedence climbing (`or: 10`, `and: 20`, parentheses, `=`, `!=`, `<>`, `<`, `>`, `<=`, `>=`, `IS NULL`, `IS NOT NULL`, `IN (...)`, `NOT IN (...)`, `BETWEEN x AND y`, `NOT BETWEEN x AND y`), `GROUP BY cols`, `ORDER BY col|pos [ASC|DESC]`, `LIMIT n`.
   - **Unsupported SQL features:** Non-`SELECT` statements (`INSERT`, `UPDATE`, `DELETE`, `CREATE`, `DROP`, `PRAGMA`), `LEFT`/`RIGHT`/`FULL`/`CROSS` joins, multi-table comma joins, `LIKE`/`ILIKE`/`REGEXP`, `COUNT(col)` / `COUNT(DISTINCT col)`, subqueries, CTEs (`WITH`), window functions (`OVER`), `UNION`/`INTERSECT`/`EXCEPT`, `CASE WHEN`, arithmetic/string expressions (`a + b`, `||`), and comments (`--` / `/* */`).
3. **Executor `lc(e, t)` (line 30):**
   - Runs stages sequentially: `cr` (`FROM` / nested-loop `ga` `INNER JOIN`) -> `Wi` (`WHERE`) -> `ba` (`GROUP BY` via sort-grouping) -> `wa` (`HAVING`) -> `Tn` (projection & aggregation) -> `Mr` (`DISTINCT` using `|`-delimited row keys + `Array.prototype.stableSort` polyfill) -> `Pr` (`ORDER BY` via `stableSort`) -> `Di` (`LIMIT`).
   - Throws runtime errors if `DISTINCT` encounters a cell containing `"|"` (`Can not run distinct, row contains a |`) or if a queried table/column does not exist (`Table "<name>" does not exist...`).

### 3.3 Procedural Data & Mission Generation (`Xi`, `Wn.people`, `Yc`)

- **Deterministic Seeded PRNG `Xi` (line 30):** 32-bit xorshift (`t ^= t << 13; t ^= t >> 17; t ^= t << 5`) with string `hashCode`. Note that `Wn.people` and `Yc` use the **global mutable `Qi = new Xi()`** instantiated at module load (without re-seeding `Qi` from `missionSeed` during `Yc`!), while `Cc` creates `new Xi(missionSeed)` solely for the completion checksum.
- **3 × 300-Row Synthetic Tables (`Wn.people`, `jn = 300`, line 30):** Every case picks one of three generator factories in `Wn.people`:
  1. `users`: `FirstName`/`GivenName`, `LastName`/`FamilyName`/`Surname`, `Email`/`EmailAddress`, `LastAccess`/`AccessTime` (timestamp within 60 days), plus `Posts`/`NumberOfPosts` or `Downloads`/`NumberOfDownloads`.
  2. `subscribers` (randomly named `subscribers` or `members`): `Username` (unique, moved to index `0`), `Name`/`FullName`, `PasswordHash`/`HashedPassword` (20-char hex), `SubscribedSince`/`SubscriptionDate` or `MemberSince`/`JoinedOn` (date within 2 years), `Address`/`MailingAddress` (1–99 + surname/animal + 14 UK street types), plus `Purchases`/`NumberOfPurchases` or `Comments`/`NumberOfComments`.
  3. `mailing_list`: `FirstName`/`GivenName`, `LastName`/`FamilyName`/`Surname`, `Email`/`EmailAddress`, `Joined`/`JoinDate` (date within 3 years), plus `Promotions`/`PromotionsSent`, `PasswordChanges`/`PassChangeCount`, or `NumberOfKids`/`Children`.
  - Generator dictionaries also include `vc` (124 car makes), `Wc` (UK car plates), `Dc` (car colors), and `time` column handlers in `Pn`, though `Wn.people` is the only active table family in `Wn`.
- **Attribute-Driven Mission Synthesizer `Yc(missionAttributes)` (lines 30, 58–59):**
  - Reads server-supplied `missionAttributes` (e.g., `["table", "whole"]`, `["columns", "whole"]`, or filter/sort/limit tokens `Vc = ["number","date","timestamp","string"]`, `qc = ["=","><","><=","!=","in","not in","between","not between"]`, `zc = ["and","or"]`, `"one-column"`, `"no-dups"`, `"sort-one"`, `"sort-one-desc"`, `"sorted"`, `"limit"`).
  - Builds the `WHERE` AST (`yo`), selects target columns (`Nt`), computes the ground-truth `resultTable` directly via `Wi` / `Tn` / `Mr` / `Pr` / `Di` (injecting 1–3 duplicate rows when `"no-dups"` is present), and synthesizes the English brief via `Xc` + `Jc`.
  - Note: `"fill-in"` mode is referenced in `Wn.people` (`"whole-table"` vs `"fill-in"`) and click handlers (`da === "fill-in"`), but `$c.checkAnswer` throws `new Error("unimplemented attribute checkAnswer")` whenever `"table"`, `"columns"`, and `"one-column"` are absent.

### 3.4 `solutionCRC` Checksum (`Cc`), `POST /user` Sync & Bundle Footprint

- **Checksum (`Cc`, line 30):**
  ```js
  const Cc = ({missionSeed: e, solved: t}) => {
    const n = new Xi(e);
    return n.skip(t + 7), yc(n.next());
  };
  ```
  where `yc` is MD5 (`Vi`). Crucially, **`Cc` depends solely on `missionSeed` and `solved`—it never hashes the player's SQL query or output rows.** Moreover, for unauthenticated guests, `X.missionSeed` is `undefined`, so `new Xi(undefined)` seeds with `Math.random()` (`e.MIN + Math.floor((e.MAX - e.MIN) * Math.random())`).
- **Live `POST /user` Payloads Observed (`ev_5db263e5...`, `ev_580a459a...`):**
  - Guest Case 1 solve (`ev_5db263e5...`): request `{"rank":"SQL Intern","solved":0,"solutionCRC":"bdd3a85f124089181a7526136f6eb244","missionLog":["Q SELECT * FROM mailing_list;"]}` -> HTTP 200 `{"rank":"SQL Intern","solved":1,"qualifiedRank":"SQL Intern","missionAttributes":["table","whole"],"casesLeftToNextRank":10}`.
  - Guest Case 1 retry-then-solve (`ev_580a459a...`): request `{"rank":"SQL Intern","solved":0,"solutionCRC":"d6ec561e34833318721b0194901f2948","missionLog":["E SELECT;","Q SELECT Username FROM subscribers;","Q SELECT * FROM subscribers;"]}` -> HTTP 200 `{... "solved": 1, "casesLeftToNextRank": 10}`.
  - Guest Case 2 solve (`ev_5db263e5...`): request `{"rank":"SQL Intern","solved":1,"solutionCRC":"e389386299b162ae9c279cefd588bf38","missionLog":["Q SELECT * FROM members;"]}` -> HTTP 200 `{"rank":"SQL Intern","solved":2,"qualifiedRank":"SQL Intern","missionAttributes":["columns","whole"],"casesLeftToNextRank":9}`.
- **Client Bundle Size:** `index.html` (75,227 B) + `main-f729e501.js` (163,387 B wire / 163,697 B exported, containing Core-JS polyfills + `auth0-spa-js` v1.22.6 + SQLPD engine) + `hello.js` (9,604 B) = ~248 KB uncompressed JS/HTML without any WASM download.

---

## 4. Grading, Error Handling & Hints

### 4.1 Click-Handler Pre-Checks & Syntax Error Modal (`04-syntax-error.png`)

Before invoking `lc(ln, o)`, the `execute` click handler (`main-f729e501.js` lines 73–74) normalizes whitespace (`sh` regex replacing `\s`, `\r`, `\n`, and `↵`) and enforces three syntactic pre-checks:
1. **Case-Sensitive `SELECT` Prefix:** `if (!o.startsWith("SELECT"))` throws `"For now, start with SELECT. Need help? Check the Guide tab!"`. (Lowercase `select` is rejected here even though `Ra`/`cc` parse case-insensitively.)
2. **Mandatory Trailing Semicolon:** `if (!o.endsWith(";"))` throws `"SQL statements must end with a ; (semicolon)."`.
3. **Single Semicolon Guard:** `if (o.indexOf(";") !== o.lastIndexOf(";"))` throws `"Executing multiple statements is not supported..."`.

Any pre-check, lexer, parser, or runtime error sets `an.checked = !0` (`#show-sql-error-message`), displays the `SQL Error` modal (`04-syntax-error.png`), and prepends `"E "` to the query in `missionLog`.

### 4.2 Structural Result Diffing (`Ta`) & Clause-Specific Pedagogical Hints

When the player clicks `Submit results` (`07-valid-results.png`), `$c.checkAnswer` invokes `Ta(playerResult, expectedResult)` (line 28) to perform strict structural comparison:
- **Schema & Type Checks:** Verifies every column header `name` (case-sensitive `===`), `type`, and `content` tag matches between player output and `resultTable`. Missing or extra columns immediately return `{result: false, reason: "Missing column <name>" | "Unexpected column <name>"}`.
- **Row Content, Duplicates & Ordering:** Maps player columns by name to expected positions, checks exact cell equality (`===`), detects duplicate matches (`containsDuplicates`), detects missing/extra rows (`"Unexpected rows"` / `"Missing rows"`), and records `sameOrder`.
- **Pedagogical Hint Mapping (`main-f729e501.js` line 59):** Rather than emitting a generic "Wrong answer", `$c.checkAnswer` converts `Ta` failure modes into clause-specific coaching messages:
  - **Duplicate rows (`no-dups`):** `"Results contain duplicate entries. Did you use DISTINCT?"` (or `"Some <plural> appear more than once. Did you use DISTINCT?"` for single-column cases).
  - **Row count mismatch (`limit`):** `"Expected to get only the top <N> rows. Did you use LIMIT?"`
  - **Filter mismatch (`o.where && reason === "Unexpected rows"`):** `"Result does not match the request. Did you use the right conditions in the WHERE clause?"`
  - **Ordering mismatch (`sort-one` / `sort-one-desc` / `sorted` with `a.result && !a.sameOrder`):** `"Content seems ok, but the ordering is off. Did you sort the resulting table?"`
  - **Column projection mismatch (`06-retry-stamp.png`, `ev_7ff7c9da...`):** Resolves the column's human-readable plural label via `Ae()` and prompts `"<Plural> should be submitted as well."` (observed live: `"Addresses should be submitted as well."`) or `"<Plural> should not be submitted."`.

### 4.3 Empty States (`20-results-no-query.png`)

- **No Query Run Yet (`#show-no-results-yet-message`, `20-results-no-query.png`, `ev_ded00610...`):** Opening `Results` prior to executing a query displays *"No query has been run yet, no results to show."* with an `Enter a query` label returning to the `SQL` tab.
- **Zero-Row Result Set (`#show-empty-result-message`):** If `Nn(st)` (`st.data.length === 0`), headers/rows are cleared and `sa.checked = !0` displays an empty-result message.

---

## 5. Schema / ERD & Editor UX

### 5.1 Touch-First Token-Slot Virtual Keyboard (No Freeform Typing)

- **Click-Only Query Canvas (`index.html`, `main-f729e501.js` lines 69–74):** The `.query` container (`<div class="query"><span class="cursor"></span><span class="placeholder">...</span></div>`) has **zero `contenteditable` attributes**, zero `<textarea>` elements, and no `keydown`/`input` text-entry listener (`document`'s sole `keydown` listener only cancels Backspace `keyCode === 8` outside `<input>` tags to prevent browser Back navigation). Players construct queries strictly by tapping/clicking tokens from the virtual keyboard, clicking existing `.query-part` spans to reposition the insertion `.cursor`, or tapping the trash (`.clear-all`) and backspace (`.backspace`) icons.
- **Token Formatter (`Qc()`, line 60):** Automatically inserts punctuation and spacing between adjacent `.query-part` spans (`. ` after `table` before `field`/`*`; `, ` between consecutive `field`/`value`/`sort-order`/`*` tokens; `(` and `)` around `IN (...)` value lists; ` AND` after `BETWEEN`; collapsing `<`+`=` into `<=`, `>`+`=` into `>=`, `<`+`>` into `<>`).
- **Three Virtual Keyboard Panes (`03-case1-sql-builder.png`, `09-keywords-tab.png`, `10-filters-tab.png`):**
  1. **Table (`#show-keyboard-erd`):** Left column lists 6 clause starters (`SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`). Right panel (`Sa`, line 2) renders the active table card (`*` selector, table name, single-letter alias badge like `M`/`S`/`U`, and clickable column rows; CSS supports `.primary-key` / `.foreign-key` classes though `Wn.people` sets neither).
  2. **Keywords (`#show-keyboard-keywords`, `09-keywords-tab.png`):** Active buttons: `DISTINCT`, `LIMIT`, `ASC`, `DESC`.
  3. **Filters & Values (`#show-keyboard-conds`, `10-filters-tab.png`):** Active buttons: `<`, `>`, `=`, `!=`, `NOT`, `IN`, `BETWEEN`, `AND`, `OR`, `(`, `)`, plus dynamically populated `.brief-value` literal chips (`.keyboard-brief`) for case filter/limit values.

### 5.2 Commented-Out SQL UI Fragments in `index.html`

Direct DOM inspection (`ev_594339b1...`, `index.html`) confirms several unshipped UI controls remain commented out inside `index.html`:
- Under `.keyboard-keywords`: `JOIN`, `ON`, `INNER`, `OUTER`, `LEFT`, `AS`.
- Under `.keyboard-conds`: `"`, `%`, `LIKE`, `IS NULL`, `IS NOT NULL`.
- Under editor utility buttons: `<div class="special-key history">`, `<div class="special-key sql-reference">`.

### 5.3 Guide, Profile, Mobile Portrait Guard & Local Persistence

- **Guide Tab (`11-guide-tab.png`):** Uses 15 native HTML `<details><summary>` accordion sections (`What is SQL?`, `Structure of an SQL statement`, `SELECT all data in a table`, `SELECT specific columns`, `SELECT without duplicate rows`, `Sort rows`, `LIMIT the number of rows`, `Filter rows`, `Conditions: numeric comparison`, `string comparison`, `list possible values`, `inclusive ranges`, `combining with AND`, `combining with OR`, `mixing AND and OR`).
- **Profile Tab (`12-profile-tab.png`):** Displays `Unregistered Personnel` (or user email when logged in), current rank (`SQL Intern`), cases remaining (`11 more cases to next rank`), `Buy a license or Login` / `Logout`, and footer links (`Copyright & Credits` -> `16-copyright-credits.png`, `Terms and Conditions`, `Privacy Policy`, YouTube, Facebook).
- **Mobile Portrait Layout & Landscape Blocker (`13-mobile-sql-builder.png`, `index-1852c81a.css`):** Mobile portrait (`390x844`) stacks the editor above the 3-tab virtual keyboard (hiding the side-by-side Brief box). However, `index-1852c81a.css` enforces `@media (orientation: landscape) and (max-height: 499px)`:
  ```css
  #show-buy-a-license:not(:checked)~section, #show-buy-a-license:not(:checked)~div { display:none!important }
  #show-buy-a-license:not(:checked)~.landscape-orientation { display:flex!important }
  ```
  blocking all gameplay on landscape mobile/short viewports with `"Please use device vertically"`.
- **Local Persistence:** **None for game state.** Game progress (`X`), `missionLog` (`fe`), and generated tables (`ln`) live solely in volatile JS variables; reloading resets guest progress to Case 1 (`ev_ded00610...`). `localStorage`/`sessionStorage`/cookies are used exclusively by `auth0-spa-js` (which configures `cacheLocation: "memory"`, `auth0.<client_id>.is.authenticated` cookie, and `sessionStorage` PKCE transactions).

---

## 6. Observed vs. Inferred vs. Unknowns

### 6.1 Observed Facts (Directly Verified in Primary Artifacts)

- Pure-JS main-thread SQL lexer (`Ra`), parser (`cc`), array executor (`lc`), `stableSort` polyfill, 300-row `Wn.people` table generators, xorshift32 PRNG (`Xi`), MD5 (`Vi`/`yc`) `solutionCRC` (`Cc`), and structural diffing/hinting (`Ta`, `$c.checkAnswer`) reside in `main-f729e501.js` (`ev_68353a97...`, `ev_a7746741...`, `ev_08475c81...`).
- Zero `.wasm` requests, zero SQL `Worker` threads, and zero `contenteditable`/`<textarea>` SQL inputs exist (`main-f729e501.js`, `index.html`, `ev_5db263e5...`).
- Unauthenticated guest progression (`solved: 0 -> 1 -> 2`, `rank: "SQL Intern"`, `casesLeftToNextRank: 11 -> 10 -> 9`, `missionAttributes: ["table","whole"]` -> `["columns","whole"]`), `POST /user` payloads/responses, `"Addresses should be submitted as well."` hint, 4-second `Ri(4)` delay, and `stamp.mp3`/`thick_stamp.mp3` fetches (`ev_7ff7c9da...`, `ev_aa855d3d...`, `ev_5db263e5...`, `ev_580a459a...`).
- Commented-out HTML tokens (`JOIN`, `ON`, `INNER`, `OUTER`, `LEFT`, `AS`, `"`, `%`, `LIKE`, `IS NULL`, `IS NOT NULL`, `history`, `sql-reference`), 15 `<details>` Guide topics, and `@media (orientation: landscape) and (max-height: 499px)` portrait lock (`index.html`, `ev_97ec106a...`, `ev_cb45b6b1...`).
- Auth0 login-only Universal Login (`dev-9ax3-qo8.eu.auth0.com`, `17-auth0-login.png`, `ev_186822b5...`), 4-step $20 PayPal purchase flow (`14`, `15`, `18`, `19`, `ev_e365170b...`, `ev_81c9745c...`), `/terms` & `/privacy` (`ev_c28eda05...`), and Simple Analytics `simple.gif` (`ev_b202fcd4...`, `ev_cb45b6b1...`).

### 6.2 Inferences (Bounded by Direct Evidence)

- **Client-Trusted Solve Checksum Model:** Because `Cc({missionSeed, solved})` hashes only `Xi(missionSeed).skip(solved + 7).next()` without inspecting SQL or results, and `POST /user` transmits `missionLog` alongside `solutionCRC`, the server appears to verify progression tokens (`solutionCRC` against `missionSeed`) and store telemetry (`missionLog`) without running a server-side SQL engine. Note also that guest `POST /user` responses omitted `missionSeed`, leaving `X.missionSeed === undefined` (`Xi` seeded via `Math.random()`), whereas `lh` (`GET /user`) explicitly reads `missionSeed` for authenticated users.
- **Unfinished Roadmap Footprint:** The commented-out HTML buttons (`JOIN`, `LIKE`, `IS NULL`, `history`), `#show-still-in-development` copy (*"More levels are in the works, covering aggregate functions, grouping, joining multiple tables and more"*), and `"unimplemented attribute checkAnswer"` on `"fill-in"` indicate that SQLPD shipped parser support for `GROUP BY`/`HAVING`/`INNER JOIN`/`IS NULL` ahead of releasing the corresponding UI buttons and levels.

### 6.3 Open Unknowns (Registered in `evidence_bundle.json`)

1. **`unk_d1893efeac244b14c4f20952d3b030808aa63a75c19244870ca04d93f86c122f`** (`ev_5e5bc21a...`, domain `server-api`, severity `medium`): Exact server-side rules for `GET /user` and `POST /user`, including the exact solved-case cap for `"End of free trial"`, full rank ladder and `casesLeftToNextRank` schedule, `solutionCRC` validation against `missionSeed`, `missionLog` processing, and `reachedDevelopmentLimit` threshold.
2. **`unk_c04882d1dc6a2c26d870a5246740853454e086d4f97967d6fce28ff4ec6e4312`** (`ev_9885f3b4...`, domain `auth-paywall`, severity `medium`): Live `rankTest` multiple-choice questions, `POST /user {testSolution}` grading responses, and higher-rank `missionAttributes` (beyond `SQL Intern`) served to authenticated $20-licensed users via Auth0.
3. **`unk_4fdeb1c316024168d78a2219174b9f8241c567fd074aa59e244741bc4cf91125`** (`ev_14cadd2d...`, domain `payment-provisioning`, severity `low`): Server-side PayPal order creation/capture (`POST /buy`), Auth0 account provisioning, and 6-month license expiration tracking (`POST /activate`).

---

## 7. Mapping to Draft v1.0 Architecture

| Draft v1.0 Component | SQLPD Observed Design | Architectural Assessment (Adopt / Adapt / Avoid) |
|---|---|---|
| **Two-Plane Architecture & PGlite Web Worker** | 100% pure-JS main-thread lexer/parser/array engine (`Ra`/`cc`/`lc`, ~248 KB JS/HTML, zero WASM, zero Worker). Lacks CTEs, window functions, `LEFT`/`OUTER` joins, `COUNT(col)`, `LIKE` in UI, subqueries, DML, and query timeout isolation. | **Keep Draft v1.0 (`PGlite` PostgreSQL 16 WASM in dedicated Web Worker).** SQLPD proves a custom JS parser introduces severe dialect drift and main-thread freeze risk on large joins (`ga` is $O(N \times M)$ nested loops!). Draft v1.0's PGlite (~3.3 MB gzip, 200–400 ms cold / 80 ms cached) + 2,000 ms watchdog terminate/respawn gives full PostgreSQL 16 fidelity and safe isolation. |
| **Universal Task Spec (`schema_version: "1.0"`) & Task Studio** | Server returns `missionSeed` + `missionAttributes`; client procedurally builds 3×300-row tables (`Wn.people`), briefs (`Xc`), and expected `resultTable` (`Yc`). No user authoring or shareable specs. | **Keep declarative `Universal Task Spec` + Task Studio (Quick Query & Custom World modes) + 5-Step Publish Gate.** **Adapt** SQLPD's seeded PRNG (`Xi`) only as an optional Task Studio seed-data helper (e.g., generating realistic 300-row `seed_sql` under the 500 KB cap) while keeping `schema_sql`, `seed_sql`, `reference_solution_sql`, and determinism checks explicit across two isolated PGlite sandboxes. |
| **Deterministic Grading Engine & 3-Tier Hints** | Strict header/type/cell diff (`Ta`) + `$c.checkAnswer` mapping structural failures to clause-specific nudges (`DISTINCT`, `LIMIT`, `WHERE`, `ORDER BY`, missing/extra columns). No `state_assertion` (DML) or `EXPLAIN` profiling. | **Adopt clause-specific structural diagnostics** inside Draft v1.0's `result_set` grader! Before escalating to Tier 1 (`Schema Nudge`), Tier 2 (`Structural Skeleton`), or paid Tier 3 (`Socratic LLM Coach`), deterministic diffing can cheaply detect extra/missing columns, duplicate rows (`DISTINCT`), wrong row limit (`LIMIT`), unsorted output (`ORDER BY`), and case-insensitive/null/float mismatches (fixing SQLPD's overly rigid case-sensitive `SELECT` pre-check). Retain `state_assertion` and `EXPLAIN (FORMAT JSON)` medals. |
| **Editor, Schema/ERD & Responsive UX (CodeMirror 6 + ER Diagram)** | Click-only token-slot builder (`contenteditable: 0`, no freeform typing), `Table` column pills (`Sa`), 15-topic `<details>` Guide, and a mobile landscape blocker (`max-height: 499px`). | **Adapt into a Hybrid UX; Avoid typing/landscape lockouts.** Keep CodeMirror 6 (with SQL autocomplete) + React Flow / Mermaid.js ER diagram as primary desktop/tablet surfaces, and **adopt** SQLPD's clickable table/column/keyword insertion pills as an optional mobile/beginner helper drawer. **Avoid** disabling keyboard typing or blocking landscape mobile viewports. |
| **Guest Act 1 & Monetization (Pre-Dev Checklist #3 & #4)** | Zero-signup `Try a few cases` guest entry, but **zero local persistence** (reload loses progress) and **hard $20 PayPal + Auth0 paywall** blocking signup, trial completion, and Rank Tests. Forced 4-second `Ri(4)` wait on every submission. | **Adopt zero-friction guest start; Enforce Pre-Dev #3 & #4.** Validate Pre-Dev #3 by persisting anonymous Act 1 progress in **IndexedDB** (fixing SQLPD's reload amnesia). Reject SQLPD's paywalled Auth0 registration in favor of Pre-Dev #4 (100% free core solving/Task Studio, optional monetization only for Tier 3 AI hints / enterprise workspaces). **Adapt** SQLPD's stamp/audio polish (`stamp.mp3`) with a snappy `< 800 ms` animation rather than a 4s `Ri(4)` stall on retries. |
| **Security, Anti-Gaming & Quality Score ($Q_{\text{task}}$)** | Client computes `solutionCRC = md5(Xi(missionSeed).skip(solved+7).next())` independent of SQL output (`Cc`), and guest `POST /user` lacks `missionSeed`. No community tasks, votes, or flags. | **Avoid client-predictable PRNG solve tokens.** SQLPD's `solutionCRC` can be forged trivially from `missionSeed` + `solved` in browser memory without running valid SQL. Draft v1.0's `task_solves` solve proofs should cryptographically attest to the executed query/normalized result hash, backed by solver-gated voting (`task_votes` RLS/RPC), 1 solve/vote per user, 5 tasks/24h rate limits, $Q_{\text{task}}$ ranking, `(flag_count/solve_count) > 0.15 AND total_flags >= 3` auto-moderation, `DOMPurify` + `remark-rehype` sanitization, and 1,000-row virtualized result caps. |
