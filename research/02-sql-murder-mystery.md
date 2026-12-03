# Target 2 Dossier: SQL Murder Mystery

**Target Name:** The SQL Murder Mystery (Northwestern University Knight Lab)  
**Primary URLs:** `https://mystery.knightlab.com/` (main mystery / experienced track) and `https://mystery.knightlab.com/walkthrough.html` (beginner walkthrough)  
**Authentication / Paywall Status:** Fully public; zero authentication, zero session cookies, and zero paywalls (`ev_462cb2aab6b1acc928c6c64b8a6ca4d58d7070f979d7004136ccb435ed3dc541`, `ev_e07b27b3e7bc47485b4fec2bd945cfbd21f16a10f6f12d30b308f9db159602e1`).  
**Evidence Bundle:** `/Users/daniyal/SQL Game/research/evidence/sql-murder-mystery/evidence_bundle.json` (200,813,763 bytes; 63 REA records; 2 recorded unknowns).

---

## 1. Target Scope & Evidence Index

### 1.1 Target Scope & Network Footprint
- **Landing & Experienced Track:** `https://mystery.knightlab.com/` (16,153-byte HTML document served with `content-encoding: zstd`, `ev_462cb2aab6b1acc928c6c64b8a6ca4d58d7070f979d7004136ccb435ed3dc541`, DOM in `ev_2bc24f5294aaaf0a472070950ae4afe68c414a9fbafeffb90a5c81080dc9c516` and `ev_8a36d10775e63fd21cb65760e9ff7db3e9f4c04deb0b4847b877d953a6ad4d25`).
- **Beginner Walkthrough:** `https://mystery.knightlab.com/walkthrough.html` (100,044 chars captured across DOM views `ev_09a27887ab7031f41e93d56ceb81f093688a0f2a7a38127ae87ce70fc457e913`, `ev_8651d2dc849ee2e0d01ec566843785294ab04ac5d47db34e67e6c8b151c3ce2c`, and `ev_47cae1aa68a3f7cb7c588b706ed0b436e2942400c93625d9872481c2bcbd7246`).
- **Initial Load Transactions (`ev_4ac348b6878e9e7818784e0c1326a85ecb7f8aeff186a31b1771eaf5d1d65a68`):** 30 HTTP `2xx` transactions across 9 origins (`mystery.knightlab.com` [12], `cdn.knightlab.com` [10], `fastly-cloud.typenetwork.com` [2], `cdnjs.cloudflare.com` [1], `cloud.typenetwork.com` [1], `static.cloudflareinsights.com` [1], `unpkg.com` [1], `www.google-analytics.com` [1], `www.googletagmanager.com` [1]). Zero backend SQL or gameplay API endpoints exist; subsequent query executions emit zero network requests (`ev_a8dd2904edc271ffa4b8321fb1c2823bd696146f4967fe532b15913c10434f3e`, `ev_73ff28f25f6a8ad38ef51e665767478f72e77474bcc5a6834db287076d3ca4b7`).

### 1.2 Primary REA Evidence IDs
| Evidence ID | Operation / Artifact | Scope & Key Findings |
| --- | --- | --- |
| `ev_462cb2aab6b1acc928c6c64b8a6ca4d58d7070f979d7004136ccb435ed3dc541` | `capture_browser_scenario` (`index.html`) | Initial load, 30 HTTP `2xx` requests across 9 origins, 1 Web Worker (`scripts/worker.sql.js`), CSS (`main.css`, `neat.css`), `Content-Length` wire sizes. Summary: `ev_4ac348b6878e9e7818784e0c1326a85ecb7f8aeff186a31b1771eaf5d1d65a68`; transactions: `ev_b41d82c11dc66d393ff63dc7fdaa403d795757fd8019cc245bd320c84e0f1686`; events: `ev_91390f674ccf9719224afe665fe71809c2725685a193045f549594866ae8fd40`, `ev_96bc5c1aa138965253872fb5a3170a2ac9d6b024cccd3530afd36d29527c4270`. |
| `ev_52b9af8b482bf5d85ef3dc295b8e1636d9e5a28c2eee5b0efa36942d9104aa17` | `capture_browser_scenario` (`max_network_body_bytes: 5000000`) | Complete 30/30 response-body capture (`ev_a391eed48da757af5a6f25f8745baa12eb0938f53f739985f1f690c15fefbdbf`), extracting `sql-murder-mystery.db` (3,661,824 B raw) and `worker.sql.js` (2,721,851 B raw). |
| `ev_179ab82f4c93c32e9f399c8544db8ab8bfe05987a94f0d0771081f975b2f872d` | `capture_browser_scenario` | High-budget capture confirming `worker.sql.js` asm.js body (`"use asm"`, CoffeeScript 1.10.0 worker wrapper) and console/worker events (`ev_09c3170efd71195c844f22b40fc70975a567a156453c26232884b9643cac3295`). |
| `ev_e07b27b3e7bc47485b4fec2bd945cfbd21f16a10f6f12d30b308f9db159602e1` | `capture_browser_scenario` (`walkthrough.html`) | Walkthrough page load (`ev_1e7ad011d67792cc1d3db7245be634261488a68315a27bf58307c5cafe4775f0`), DOM across `ev_09a27887...`, `ev_8651d2dc...`, `ev_47cae1aa...`, and screenshot `ev_8bf7f8c8bc983834023d09930c447ebbddc2fc51ab59faa301b5922a3d6b18bd`. |
| `ev_c4d3939ee211c4126f1587b9942b53e4330939d438f1dbcd50ebb364aac8a59c` | `export_web_scripts` | Exported 8 loaded JS files to `research/evidence/sql-murder-mystery/scripts/files/`. |
| `ev_eac9c46780238b2bd3a02987329f569218f433f4980683dded19418eb51e59e3` | `analyze_javascript_application` | AST & semantic analysis of 8 JS files (1,013,721 text bytes, 267,858 AST nodes, 689 findings); summary `ev_5cd94ab50d3c19296b7091e56eebc2eacb580c696ae69f1f370f07d6bc79b265`. |
| `ev_6540b5b74aa5e0e31e07c026216d68ad4cd41fa8762136f75ad17fa6c87f362b` & `ev_49917aaa147a0a62b7769a558d50c41c8c1bb4a5340ff4eb6581288494beef01` | `trace_application_feature` & `trace_web_module_imports` | Confirmed `main.js` uses classic global scripts (`0` ES module imports) and spawns `new Worker("scripts/worker.sql.js")` (`ev_0a4b9b48f3d7095c44fadc2e7e95a11eaa9e754bbb1b102f55cf4d2da556bf1a`). |
| `ev_79b99eedabdefdbbcd5b117bff654b66937f7a6745d76c1a1e0a52589497df70` | `inspect_sqlite_database` (`schema_scope: "database"`) | Full schema of `sql-murder-mystery.db`: 9 tables, 2 autoindexes, 0 views, 1 trigger (`check_solution`). Sample rows in `ev_86aad8d8ce83838c05047a47532b2f3c0a6f475f6b9ca6de3b947fa98c6089de` (`solution`), `ev_e5c0c54bee32a9cdae6c7382cc810c58ae275602b4e31d032a1aac667ba86f74` (`crime_scene_report`), `ev_e09366f15787fac1995d8f0ba8a4bdb4b6d0d32619cdd22791c851783700dcc8` (`interview`), `ev_cc7d815ef9888c20d7778cfb4d5b53e3527ce7856aef3605b9734c7db83c5c80` (`person`). |
| `ev_a8dd2904edc271ffa4b8321fb1c2823bd696146f4967fe532b15913c10434f3e` | `capture_browser_scenario` (Main interactive flow 1) | Summary `ev_2f5d6e348a41862887263b1e7ca3a1a8ccac5aa1516a301e1d1bd62d0a24854c`, events `ev_1637824e5218eae8a16a60e2d41400356e93ddec16116eaa34b01a284f5f97e6`, screenshots `ev_e493c979409ffdc05971643d834a3cd6058142ae44d0f48e35aee0eed0358ec3`: `#show-schema` toggle, `sqlite_master` queries, wrong solution, syntax error `SELEC * FROM person;`. |
| `ev_73ff28f25f6a8ad38ef51e665767478f72e77474bcc5a6834db287076d3ca4b7` | `capture_browser_scenario` (Main interactive flow 2) | Summary `ev_1a6c38a02bacd2cd64926a6337fd35f83408f9eaf0a74a0321647eece1be4b82`, accessibility `ev_02e4cfb3e0cce53b3f0c83240f6928107d5114cb3d4df6a9a7fdfdf08d744c49` & `ev_484851386f3b1d8a44cd8a83c71702d0dae930008dde19c05428c235aa38c373`, screenshots `ev_1efeb0cf74115e159bb7219f24525119bc4071b098d4d42fdbe00660f9a73ebd`: empty result (`"No data returned"`), `Reset`, Act 1 (`Jeremy Bowers`), Act 2 (`Miranda Priestly`). |
| `ev_a96d5cc159d4f14389aaeb7c8c7633b34f5c7e282c531920ade40d5a2d479cbf` | `capture_browser_scenario` (`walkthrough.html` grading) | Summary `ev_d5c3a71b86fe871d9061820a972bf989695dbde2c2a5951fd499e3ae005d4c57`, events `ev_243ec0aedb24838d0c884ab7c5dec714f067d790240daeeab57a892be67bdf84`: `Show Solution`, `"Incorrect"` / `"Correct"`, empty-result `TypeError` crash at `main.js:269:51`. |
| `ev_9a4b146444d1edb43dc2507e0777f65861d39ed8a83d630e0333145aed41044d` | `capture_browser_scenario` (Version probe) | Summary `ev_8c232d6ac269bce9efb823957318399d820cee5a1998c837ba37b32e1354f776`: `SELECT sqlite_version();` -> `3.22.0`. |
| `ev_e74509cb05f3a8d08047a5716e4ed386d684a820cf95f5168a7e56dcceb58191` | `capture_browser_scenario` (Mobile `390x844`) | Summary `ev_21d2952a3d960c71381002fe1ea1ed115bf3d00e53a07970c177fdb9223ae439`: `#show-schema` toggle on `390x844` viewport. |

### 1.3 Recorded Unknown IDs
- `unk_73463007e93c52d47035aa21ce81d2f4629d3bea0694b491f11dda89b36e841c`: Exact upstream Emscripten version, compiler flags, and dataset-generation scripts used to build `scripts/worker.sql.js` and `sql-murder-mystery.db` (absent from shipped minified artifacts).
- `unk_751dffed21d2bad0d59e40e84299630a07407a36d1e2d3ec7d1759a589e566db`: Server-side processing, aggregation, and retention of outbound Google Analytics 4 (`G-8F4WPDMPL5`) and Cloudflare RUM (`/cdn-cgi/rum?`) telemetry beacons.

### 1.4 Exported Artifacts & Scripts
- **Primary Artifacts (`/Users/daniyal/SQL Game/research/evidence/sql-murder-mystery/artifacts/`):**
  - `worker.sql.js` — `2,721,851` bytes uncompressed (`726,629` bytes gzip on wire), SHA-256 `2a31fdbac468454ac70d676e575982eb72f94536df49d3b3fa51414536156702`.
  - `sql-murder-mystery.db` — `3,661,824` bytes uncompressed (`1,875,419` bytes gzip on wire), SHA-256 `b8a9e0ff65c73fb790544240805309dd938ff2bd6993ec0e671e4a4c228e740b`.
  - `schema.png` — `33,270` bytes uncompressed (PNG IHDR intrinsic `815x399`, no gzip), SHA-256 `5c95c18cf48358bc304a28609a1d37637e7d7c1e696cb99480f3dd43c3a1a930`.
- **Exported Scripts (`/Users/daniyal/SQL Game/research/evidence/sql-murder-mystery/scripts/files/`):**
  - `origins/8b6383ea8ec13ef2ce570eb3b0578f15a2202329ce5892161ad760403c620715/scripts/main.js` — `10,683` bytes (`3,099` B gzip, 368 lines), SHA-256 `05bc05fa9d9ce39733b04f35e40927b9947419ed9898d76e5af1a69df860920c`.
  - `origins/8b6383ea8ec13ef2ce570eb3b0578f15a2202329ce5892161ad760403c620715/scripts/codemirror.js` — `374,262` bytes (`104,810` B gzip).
  - `origins/8b6383ea8ec13ef2ce570eb3b0578f15a2202329ce5892161ad760403c620715/scripts/codemirrorsql.js` — `46,193` bytes (`12,983` B gzip).
  - `origins/8b6383ea8ec13ef2ce570eb3b0578f15a2202329ce5892161ad760403c620715/scripts/autorefresh.js` — `1,543` bytes (`599` B gzip).
  - `origins/40ca84132e15fbce5ac8bc5104847a2cb5ca4d686d65cd29fe3ef4265caa02b2/@webcomponents/custom-elements@1.2.0/custom-elements.min.js` — `15,783` bytes (`gzip`).
  - `origins/d2667cd77cba3182f63c324478dd4aec5bca5cb355ee6708d12d8fa1240ac4c4/libs/orangeline/0.1.1/js/orangeline.js` — `48,764` bytes.
  - `isolated/source-6-30b4d749c88d6ddc8b1b2aa6bec98fb21af2094a6e75dcb5f0df2d46f8acc1e6.js` — `484,640` bytes (`gtag.js?id=G-8F4WPDMPL5`).
  - `isolated/source-8-54c65d8d5a17ab3c2eff8b5ac74b4d2bd504328009cad04c6fb26f99636dda90.js` — `31,853` bytes (Cloudflare `beacon.min.js`).

### 1.5 Captured Screenshots (All 13 Files)
All paths reside under `/Users/daniyal/SQL Game/research/evidence/sql-murder-mystery/screenshots/`:
1. `01-main-landing.png` — Main landing banner and detective evidence-board hero (`1280x720`).
2. `02-walkthrough-top.png` — Walkthrough header and hero (`walkthrough.html`).
3. `03-schema-erd.png` — `#experienced-schema` (`schema.png`) revealed after clicking `#show-schema`.
4. `04-ex1-tables.png` — Exercise 1 (`SELECT name FROM sqlite_master where type = 'table'`) output table.
5. `05-wrong-solution.png` — `#check-solution` returning `"That's not the right person. Try again!"`.
6. `06-syntax-error.png` — Exercise 3 displaying `.returnError` (`Uncaught Error: near "SELEC": syntax error`).
7. `07-empty-result.png` — Exercise 3 displaying `"No data returned"` for `SELECT * FROM person WHERE name = 'Nobody';`.
8. `08-jeremy-bowers.png` — `#check-solution` Act 1 solve (`'Jeremy Bowers'`) revealing Act 2 prompt inside `.datatable`.
9. `09-miranda-priestly.png` — `#check-solution` Act 2 solve (`'Miranda Priestly'`) revealing final victory text.
10. `10-walkthrough-show-solution.png` — Walkthrough Exercise 5 after clicking `Show Solution` (appending `\n/* SELECT ...`) plus prose disclaimer below.
11. `11-walkthrough-incorrect.png` — Walkthrough Exercise 5 rendering `"Incorrect"` above the query results table.
12. `12-walkthrough-correct.png` — Walkthrough Exercise 5 rendering `"Correct"` above the `crime_scene_report` rows.
13. `13-mobile-390x844-schema.png` — Mobile `390x844` layout with `#experienced-schema` toggled open.

---

## 2. Gameplay Loop, Narrative & Onboarding

### 2.1 Dual-Track Onboarding (`index.html` vs. `walkthrough.html`)
SQL Murder Mystery avoids forced tutorials by splitting learners at the top of `https://mystery.knightlab.com/` (`ev_2bc24f52...`) under a **"New to SQL?"** fork:
- **Experienced Track (`#experienced` on `index.html`, `01-main-landing.png`, `03-schema-erd.png`, `04-ex1-tables.png`):** Immediately drops the user into the crime brief—a **murder** on **Jan.15, 2018** in **SQL City** whose crime scene report was lost. It embeds **4 `<sql-exercise>` widgets** (`0` `<sql-quiz>` elements):
  1. Pre-filled `SELECT name FROM sqlite_master where type = 'table'` (schema discovery).
  2. Pre-filled `SELECT sql FROM sqlite_master where name = 'crime_scene_report'` (DDL inspection).
  3. An initially blank multi-line scratchpad (`Use your knowledge of the database schema and SQL commands to find out who committed the murder.`), placed below a hidden-by-default `"click here"` (`#show-schema`) ERD toggle and a fallback link to `walkthrough.html`.
  4. `#check-solution` (`Did you find the killer?`), pre-populated with `INSERT INTO solution VALUES (1, 'Insert the name of the person you found here');\n\nSELECT value FROM solution;`.
- **Beginner Walkthrough (`walkthrough.html`, `02-walkthrough-top.png`, `10-walkthrough-show-solution.png`–`12-walkthrough-correct.png`):** A long-form single-page tutorial explaining definitions (*What is SQL?*, *Wait, what is a relational database?*, *What is an ERD?* with `schema.png` visible inline), followed by **17 `<sql-exercise>` widgets** (`0` `<sql-quiz>` elements, `ev_09a27887...`, `ev_8651d2dc...`, `ev_47cae1aa...`). Of those 17 widgets:
  - Exercises 1–4, 6–10, 13–14 are ungraded exploratory sandboxes covering `COUNT(*)`, `LIMIT`, `DISTINCT`, string literals with `WHERE`, `LIKE` wildcards (`%` and `_`), `BETWEEN`, `UPPER()`/`LOWER()`, aggregates (`max(age)`), `ORDER BY ... ASC/DESC`, and multi-table `JOIN`s with table aliases (`i`, `p`, `dl`).
  - Exercises 5, 11, 12, and 15 include `data-solution` attributes and a `Show Solution` button to guide the player step-by-step to the crime scene report (`WHERE type = 'murder' AND city = 'SQL City'`), witness 1 (`Northwestern Dr`, highest `address_number`), witness 2 (`%Annabel%` on `Franklin Ave`), and the two witness `interview` transcripts (`person.id = 14887 OR person.id = 16371`).
  - Exercise 16 is an open scratchpad (`Find the murderer!`), and Exercise 17 mirrors `#check-solution` (`INSERT INTO solution VALUES (1, ...); SELECT value FROM solution;`).

### 2.2 Two-Act Narrative Reveal & Honor-System Constraint
Solving Act 1 does not end the game (`ev_79b99eed...`, `ev_48485138...`, `08-jeremy-bowers.png`). Inserting `'Jeremy Bowers'` into `solution` triggers an unexpected Act 2 plot twist **rendered inside the SQL output table itself**:
> *"Congrats, you found the murderer! But wait, there's more... If you think you're up for a challenge, try querying the interview transcript of the murderer to find the real villain behind this crime. If you feel especially confident in your SQL skills, try to complete this final step with no more than 2 queries. Use this same INSERT statement with your new suspect to check your answer."*

Submitting `'Miranda Priestly'` triggers the final victory message (`09-miranda-priestly.png`):
> *"Congrats, you found the brains behind the murder! Everyone in SQL City hails you as the greatest SQL detective of all time. Time to break out the champagne!"*

The `"no more than 2 queries"` challenge in Act 2 is purely honor-system narrative framing—`main.js` maintains no query counter (`ev_c4d3939e...`).

### 2.3 Custom Web Components (`<sql-exercise>` and Unused `<sql-quiz>`)
`main.js` defines three custom HTML elements using the `@webcomponents/custom-elements@1.2.0` polyfill (`custom-elements.min.js`):
- `<sql-exercise>` (`main.js:204-340`): Reads `data-question`, `data-comment`, `data-default-text`, `data-solution`, and `data-orderSensitive` attributes, mounts a CodeMirror 5 editor inside a `<form>`, and renders `Run ⇩`, optional `Show Solution`, `Reset`, and an `<output>` region.
- `<sql-quiz>` and `<sql-quiz-option>` (`main.js:92-198`): Implements multi-select checkbox quizzes with `Check Answers` (`setdiff` mistake counting) and `Show Explanations` (revealing `.hintSpan` elements). **Neither `<sql-quiz>` nor `<sql-quiz-option>` is instantiated anywhere on `index.html` or `walkthrough.html`** (`ev_2bc24f52...`, `ev_09a27887...`).

---

## 3. SQL Engine & Execution Lifecycle

### 3.1 Engine Identity: `sql.js` asm.js (SQLite 3.22.0), Not WebAssembly
Contrary to assumptions that modern `sql.js` deployments use WebAssembly, network captures (`ev_462cb2aa...`, `ev_179ab82f...`) show zero `.wasm` requests. Instead:
- **`scripts/worker.sql.js`** (`2,721,851` bytes raw; `726,629` bytes gzip on wire) begins with `var SQL = (function () { ...`, contains `"use asm"`, has zero occurrences of `WebAssembly`, and emits the legacy Emscripten deprecation warning `"writeStringToMemory is deprecated and should not be called! Use stringToUTF8() instead!"` on worker boot (`ev_1637824e...`).
- Executing `SELECT sqlite_version();` live in `ev_9a4b146444d1edb43dc2507e0777f65861d39ed8a83d630e0333145aed41044d` (`ev_8c232d6a...`) returns **`3.22.0`** (SQLite 3.22.0).
- The tail of `worker.sql.js` (`ev_179ab82f...`) contains a worker message router (`// Generated by CoffeeScript 1.10.0`) supporting actions `'open'`, `'exec'`, `'each'`, `'export'`, and `'close'`.

### 3.2 Database Schema & Asset Footprint
`sql-murder-mystery.db` (`3,661,824` bytes raw; `1,875,419` bytes gzip on wire) is inspected completely in `ev_79b99eed...`:
- **9 Tables:** `crime_scene_report` (4 cols), `drivers_license` (9 cols), `facebook_event_checkin` (4 cols, FK `person_id -> person(id)`), `interview` (2 cols, FK `person_id -> person(id)`), `get_fit_now_member` (5 cols, TEXT PK `id`, FK `person_id -> person(id)`), `get_fit_now_check_in` (4 cols, FK `membership_id -> get_fit_now_member(id)`), `solution` (2 cols: `user integer, value text`, starts with `0` rows per `ev_86aad8d8...`), `income` (2 cols, `ssn CHAR PRIMARY KEY`), and `person` (6 cols, FK `ssn -> income(ssn)`, FK `license_id -> drivers_license(id)`).
- **2 Autoindexes:** `sqlite_autoindex_get_fit_now_member_1`, `sqlite_autoindex_income_1`.
- **0 Views, 1 Trigger:** `check_solution` on `solution`.
- **Combined Initial Engine + Data Payload:** `6,383,675` bytes (`~6.09 MiB` / `6.38 MB`) uncompressed, or `2,602,048` bytes (`~2.48 MiB` / `2.60 MB`) gzipped over the wire before counting CodeMirror/Orangeline/analytics assets.

### 3.3 Startup Warmup & Execution Lifecycle
1. **Disabled-Until-Ready Guard (`main.js:254`):** All `<sql-exercise>` widgets render `<input class="sql-exercise-submit" type="submit" value="Run ⇩" disabled>`.
2. **Async Load & Open (`main.js:2-29`):** Both `index.html` (`ev_8a36d107...`) and `walkthrough.html` (`ev_09a27887...`) invoke `window.onload = () => loadData('sql-murder-mystery.db');`. `loadData` creates `window.worker = new Worker("scripts/worker.sql.js")`, XHR-fetches the `.db` as `arraybuffer`, wraps it in `new Uint8Array(xhr.response)`, and posts `{id: 1, action: 'open', buffer: uInt8Array}`.
3. **Warmup Probe (`main.js:10-16`):** When the worker posts `{id: 1, ready: true}`, `main.js` executes `query('SELECT 1', ...)`, logs `'DB initialization successful'`, and enables every `input.sql-exercise-submit` button. Across 4 independent Playwright runs (`ev_2f5d6e34...`, `ev_1a6c38a0...`, `ev_d5c3a71b...`, `ev_8c232d6a...`), the DB-ready wait took **`789 ms`–`840 ms`** after initial navigation.
4. **Single Global Worker & Callback Overwrite (`main.js:31-46`):** Every `query(sql, cb, err_cb)` call overwrites the single global `window.worker.onerror` and `window.worker.onmessage` handlers and posts `{id: 2, action: 'exec', sql}`. There is **no request ID correlation**, **no query queue**, and **no timeout watchdog**—an unindexed Cartesian join or recursive CTE blocks the worker thread indefinitely until tab reload.
5. **Non-Resetting `Reset` Button (`main.js:316-323`):** Clicking `Reset` executes only `editor.setValue(defaultText); outputBox.textContent = '';`. It never re-opens `sql-murder-mystery.db` or rolls back DML/DDL mutations (`DROP TABLE`, `DELETE`, `INSERT`). All `<sql-exercise>` editors on a page share the same mutable in-memory SQLite instance until full page reload.

---

## 4. Grading, Error Handling & Hints

### 4.1 Dual Grading Architecture
SQL Murder Mystery uses two completely different grading mechanisms across its two contexts:

1. **SQLite Trigger Grading (`#check-solution`, `ev_79b99eed...`):**
   On `index.html` and `walkthrough.html` Exercise 17, `<sql-exercise>` omits `data-solution`, so `main.js:264` skips JS result diffing. Instead, the player executes `INSERT INTO solution VALUES (1, '<suspect>'); SELECT value FROM solution;` directly against SQLite, firing the `check_solution` trigger:
   ```sql
   CREATE TRIGGER check_solution AFTER INSERT ON solution
       WHEN new.user==1
       BEGIN
           DELETE FROM solution;
           INSERT INTO solution VALUES (0,
           CASE WHEN hex(new.value)=='4A6572656D7920426F77657273' THEN "Congrats, you found the murderer! But wait, there's more... If you think you're up for a challenge, try querying the interview transcript of the murderer to find the real villain behind this crime. If you feel especially confident in your SQL skills, try to complete this final step with no more than 2 queries. Use this same INSERT statement with your new suspect to check your answer."
                WHEN hex(new.value)=='4D6972616E6461205072696573746C79' THEN "Congrats, you found the brains behind the murder! Everyone in SQL City hails you as the greatest SQL detective of all time. Time to break out the champagne!"
                ELSE "That's not the right person. Try again!"
           END
           );
       END
   ```
   - `4A6572656D7920426F77657273` decodes to `Jeremy Bowers`; `4D6972616E6461205072696573746C79` decodes to `Miranda Priestly`.
   - `DELETE FROM solution;` keeps `solution` clean across attempts, and hex comparison deters casual plaintext inspection of the binary `.db` file—yet `SELECT sql FROM sqlite_master WHERE type = 'trigger';` immediately reveals the trigger DDL and hex strings inside the same database.

2. **Client-Side Result-Set Diffing (`data-solution`, `main.js:264-279`):**
   For the 4 graded walkthrough exercises (`[5]`, `[11]`, `[12]`, `[15]` in `walkthrough.html`), `main.js` runs `query(solution, (solution_data) => ...)` against the **same global worker** immediately after the player's query returns, and compares `submission_data[0].values` vs. `solution_data[0].values`:
   - **Empty-Result Runtime Crash (`main.js:269:51`, `ev_243ec0ae...`):** `main.js:269` unconditionally reads `submission_data[0].values` before checking `submission_data.length > 0` (`main.js:280`). When a player runs a valid query returning 0 rows on any `data-solution` exercise, `submission_data` is `[]`, throwing an uncaught `TypeError: Cannot read properties of undefined (reading 'values') at main.js:269:51` (`ev_a96d5cc1...`) while still rendering `"No data returned"` in the DOM.
   - **False-Negative Rigid Matching (`11-walkthrough-incorrect.png`, `12-walkthrough-correct.png`):** Because `arraysEqual` (`main.js:347-368`) requires identical row counts, identical column counts, and loose `==` element equality after JS `.sort()`, valid narrower or cleaner detective queries (e.g., adding `AND date = 20180115` to Exercise 5 or projecting `name` instead of `SELECT *`) are graded `"Incorrect"`. The authors themselves acknowledge this flaw in prose beneath Exercise 5 (`"disregard the word 'incorrect'"`, `10-walkthrough-show-solution.png`) and in `data-comment` on Exercises 11, 12, and 15 (`"There's more than one way to do it, so you may learn the answer even if the results say 'Incorrect'"`).
   - **`data-orderSensitive="false"` Truthiness Bug (`main.js:214`):** `var orderSensitive = this.getAttribute('data-orderSensitive') || false;` stores the raw DOM attribute string. In JavaScript, setting `data-orderSensitive="false"` yields the non-empty string `"false"`, which is **truthy** (`!orderSensitive === false`), silently disabling `.sort()`! Currently, neither `index.html` nor `walkthrough.html` sets `data-orderSensitive` (so both default to `false`), meaning `.sort()` always runs—using default lexicographic `Array.prototype.toString()` sorting, which can mis-order multi-column values containing commas or numbers.
   - **Race-Prone Double `query()` Invocation (`main.js:268, 292`):** Because `query()` overwrites `window.worker.onmessage`, firing `query(solution, ...)` inside `handleSubmit` relies on sequential completion rather than message IDs.

### 4.2 Error Handling & Hints
- **Error Handling (`main.js:32-36, 287-290`):** When SQLite throws inside the worker (e.g., `SELEC * FROM person;` in `ev_a8dd2904...`, `06-syntax-error.png`), `worker.onerror` fires `handleError(e)`, populating `<div class="returnError">` with red text (`Uncaught Error: near "SELEC": syntax error`) while also surfacing an uncaught browser `page-error` from `worker.sql.js:20:16580` (`ev_1637824e...`). If `submission_data.length === 0` without `data-solution`, `main.js:283` inserts `"No data returned"` (`07-empty-result.png`).
- **Destructive `Show Solution` UX (`main.js:304-314`, `10-walkthrough-show-solution.png`):** On the 4 `data-solution` walkthrough exercises, clicking `Show Solution` executes `editor.setValue(existingCode + "\n/* " + solution);`—appending an **unclosed C-style block comment** directly into the user's editor buffer! Executing the query fails or ignores the solution until the user manually deletes `/* ` (and prose below Exercise 5 explicitly warns: *"(Leave out the initial `/*`)"*). There are no progressive hints, schema nudges, or Socratic error explanations.

---

## 5. Schema / ERD & Editor UX

### 5.1 Schema / ERD Presentation & Introspection
- **Static Raster ERD (`schema.png`):** Both pages embed `schema.png` (`33,270` bytes, generated with yFiles, intrinsic PNG resolution `815x399`, stretched via HTML attributes `width="1002" height="491"`).
  - On `index.html`, `#experienced-schema` is hidden via CSS (`display: none;`, `main.css:113`) until the player clicks `#show-schema`, which adds class `.show` (`ev_8a36d107...`, `03-schema-erd.png`).
  - On `walkthrough.html`, `schema.png` is rendered inline in the *What is an ERD?* section (`ev_09a27887...`).
  - On a `390x844` mobile viewport (`13-mobile-390x844-schema.png`, `ev_e74509cb...`), the static PNG shrinks to fit viewport width, rendering table column names and data types nearly illegible without pinch-zooming. There is no click-to-inspect, search, or column auto-insertion.
- **`sqlite_master` Introspection Teaching:** On `index.html`, Exercises 1 and 2 explicitly teach experienced users to query `sqlite_master` (`type = 'table'` and `name = 'crime_scene_report'`)—making catalog introspection part of the core onboarding loop (`04-ex1-tables.png`).

### 5.2 CodeMirror Editor, Result Table & Persistence
- **Editor Configuration (`main.js:240-252`):** Uses **CodeMirror 5.52.2** (`mode: 'text/x-sql'`, `theme: 'neat'`, `lineNumbers: true`, `indentWithTabs: true`, `smartIndent: true`, `textWrapping: false`, `autoRefresh: true`, `viewportMargin: Infinity`, `editor.setSize('100%', 'auto')`).
- **Keyboard Shortcut (`main.js:297-302`):** `Shift+Enter` intercepts `keydown` (`e.keyCode == 13 && e.shiftKey`) to submit the form.
- **No Autocomplete:** `codemirrorsql.js` provides SQL syntax highlighting only; `show-hint` / schema-aware table-and-column autocomplete is absent.
- **Unpaginated Result Table & XSS Asymmetric Rendering (`main.js:48-78`, `main.css:1-18, 92-104`):** `datatable()` builds a raw DOM `<table>` wrapped in `.sqlExOutputArea { max-width: 52rem; overflow: auto; }`. There is **no pagination, virtualization, or row limit**—an unbounded `SELECT * FROM drivers_license;` or `person` renders all rows into the DOM. Cell values safely use `document.createTextNode(...)` (`main.js:73`), whereas column headers use `cell.innerHTML = header_labels[idx]` (`main.js:64`), creating an XSS vector if a player aliases a column with HTML (`SELECT 1 AS "<img src=x onerror=...>"`), though confined client-side.
- **Zero Persistence:** Neither `localStorage` nor `IndexedDB` is used; refreshing the browser discards all queries, notes, and in-memory database state.

---

## 6. Observed vs. Inferred vs. Unknowns

### 6.1 Observed Facts (Verified by Primary Artifacts & REA Evidence IDs)
1. **Zero Backend Gameplay / SQL Execution:** Initial load of `https://mystery.knightlab.com/` issues 30 HTTP `2xx` requests across 9 origins (`ev_462cb2aa...`, `ev_4ac348b6...`); executing queries emits zero network traffic (`ev_a8dd2904...`, `ev_73ff28f2...`, `ev_a96d5cc1...`).
2. **Engine & Asset Sizes:** `scripts/worker.sql.js` is `2,721,851` bytes raw (`726,629` B gzip, SHA-256 `2a31fdbac468454ac70d676e575982eb72f94536df49d3b3fa51414536156702`), contains `"use asm"` and CoffeeScript 1.10.0 worker handlers, has no `WebAssembly` (`ev_179ab82f...`), and executes SQLite `3.22.0` (`ev_9a4b1464...`, `ev_8c232d6a...`). `sql-murder-mystery.db` is `3,661,824` bytes raw (`1,875,419` B gzip, SHA-256 `b8a9e0ff65c73fb790544240805309dd938ff2bd6993ec0e671e4a4c228e740b`), containing 9 tables, 2 autoindexes, 0 views, and 1 trigger `check_solution` (`ev_79b99eed...`).
3. **Initialization & Execution Lifecycle:** `main.js:2-46` creates one global `window.worker`, runs `SELECT 1` warmup before enabling `input.sql-exercise-submit` (~`789`–`840 ms` ready latency in `ev_2f5d6e34...`, `ev_1a6c38a0...`, `ev_d5c3a71b...`, `ev_8c232d6a...`), overwrites global `worker.onmessage` / `worker.onerror` per `query()`, has no timeout watchdog, and `Reset` (`main.js:316-323`) only resets editor text and output DOM.
4. **Dual-Track Content & Two-Act Trigger:** `index.html` renders 4 `<sql-exercise>` widgets (`ev_2bc24f52...`); `walkthrough.html` renders 17 `<sql-exercise>` widgets, 4 with `data-solution` (`ev_09a27887...`, `ev_8651d2dc...`, `ev_47cae1aa...`). Both pages have 0 `<sql-quiz>` elements despite `<sql-quiz>`/`<sql-quiz-option>` existing at `main.js:92-198`. Trigger `check_solution` (`ev_79b99eed...`) verifies `hex(new.value)` against `'Jeremy Bowers'` (unlocking Act 2 `"no more than 2 queries"` prompt) and `'Miranda Priestly'`, verified live in `ev_73ff28f2...` (`08-jeremy-bowers.png`, `09-miranda-priestly.png`).
5. **Confirmed Bugs & UX Defects:**
   - Empty result on `data-solution` exercise crashes at `main.js:269:51` with `TypeError: Cannot read properties of undefined (reading 'values')` (`ev_a96d5cc1...`, `ev_243ec0ae...`).
   - `data-orderSensitive` (`main.js:214`) evaluates string `"false"` as truthy.
   - `Show Solution` (`main.js:311`) appends `"\n/* " + solution` (`10-walkthrough-show-solution.png`).
   - `datatable()` (`main.js:64`) assigns `cell.innerHTML` for column headers while `body_cell` uses `createTextNode` (`main.js:73`).
   - `schema.png` (`815x399` intrinsic PNG scaled to `1002x491` HTML dimensions, `33,270` B) is illegible on `390x844` mobile (`13-mobile-390x844-schema.png`, `ev_e74509cb...`).

### 6.2 Inferences
1. **Why asm.js Was Retained:** The 2019 Knight Lab release (`Copyright 2019 Northwestern University`) bundled an older Emscripten asm.js build of `sql.js` (SQLite 3.22.0) and was never migrated to `sql-wasm.wasm`, explaining both the `2.72 MB` JS payload and the `writeStringToMemory` deprecation warning.
2. **Portability Motivation for `check_solution` Trigger:** Encoding Act 1/2 verification inside a SQLite `AFTER INSERT` trigger makes `sql-murder-mystery.db` self-grading in any desktop SQLite client (`sqlite3`, DB Browser for SQLite) without requiring JavaScript grading logic, while hex-encoding deters casual plaintext string searches inside the binary `.db`.
3. **Lexicographic Sort Hazard:** `main.js:272-273` calls `Array.prototype.sort()` without a comparator on 2D row arrays, coercing each row array to a comma-joined string; this can mis-sort rows containing embedded commas or differing numeric magnitudes if compared against an alternative formatting.

### 6.3 Unknowns
- `unk_73463007e93c52d47035aa21ce81d2f4629d3bea0694b491f11dda89b36e841c`: Exact upstream Emscripten version, compiler flags, and database-generation scripts that produced `scripts/worker.sql.js` and `sql-murder-mystery.db`.
- `unk_751dffed21d2bad0d59e40e84299630a07407a36d1e2d3ec7d1759a589e566db`: Server-side processing, aggregation, and retention policies for GA4 (`G-8F4WPDMPL5`) and Cloudflare RUM (`/cdn-cgi/rum?`) analytics beacons.

---

## 7. Mapping to Our Draft v1.0 Architecture

| Architecture Area | Validation from SQL Murder Mystery | Gaps / Edge Cases Revealed & Concrete Draft v1.1 Recommendations |
| --- | --- | --- |
| **Two-Plane & PGlite Web Worker** | Confirms 100% client-side SQL execution inside a Web Worker works with zero backend compute. Its `2.60 MB` gzipped engine + DB (`6.38 MB` raw) and ~`800 ms` warmup show that Draft v1.0's `~3.3 MB` gzipped PGlite + `<= 500 KB` seed (`200–400 ms` cold / `80 ms` cached) is competitive while unlocking full PostgreSQL 16 semantics (CTEs, window functions, JSONB). | **1. Enforce Worker Timeout & Isolation:** SQL Murder Mystery's lack of a watchdog allows runaway joins to freeze the worker forever, and its single global `window.worker` + `onmessage` overwrite leaks DDL/DML mutations across boxes and races concurrent `query()` calls. Keep Draft v1.0's **2,000 ms watchdog (terminate + respawn)**, correlate worker messages with unique `request_id`s, and run `< 50 ms` snapshot resets on `Reset` (never UI-only resets).<br>**2. Multi-MB Dataset Support:** `sql-murder-mystery.db` is `1.88 MB` gzip (`3.66 MB` raw)—exceeding Draft v1.0's `500 KB` `seed_sql` cap. While `500 KB` remains right for community Task Studio uploads, allow larger `official` / curated `starter_datasets` (via compressed binary/Parquet/CSV seed blobs) for detective worlds. |
| **`Universal Task Specification`** | **1. Dual Entry ("Play" vs. "Learn"):** Separating `#experienced` from `walkthrough.html` lets veterans skip basics while giving novices a gentle ramp.<br>**2. Two-Act Twist on One Schema:** `Jeremy Bowers` -> `Miranda Priestly` proves a single `dataset_ref` can power multi-stage detective arcs without duplicating schemas. | **1. Multi-Stage / Sequential Narrative Support:** Draft v1.0's `Universal Task Spec` models single-prompt tasks. Add optional `stages` (or campaign-linked `unlock_next_task_id` / `stage_reveal_md`) plus optional `max_queries_par` (replacing SQL Murder Mystery's honor-system `"no more than 2 queries"` challenge with a tracked efficiency/par badge).<br>**2. `starter_datasets` Reuse:** Modeling SQL City as a shared `starter_datasets` entry (`dataset_ref`) enables both official acts and community mystery remixes in Quick Query Mode. |
| **Deterministic Grading Engine** | Confirms client-side result-set comparison is viable for guided SQL exercises and highlights why `order_matters` and canonical normalization are necessary. | **1. Guard Against 0-Row Crashes:** `main.js:269` crashes (`TypeError`) on 0-row outputs. Explicitly check `rows.length === 0` (and multi-statement / empty-result cases) before accessing `rows[0]` in both player and reference pipelines.<br>**2. Typed Boolean `order_matters`:** Never infer boolean flags from truthy HTML strings (`data-orderSensitive="false"` bug at `main.js:214`); validate `order_matters: boolean` strictly in JSON schema.<br>**3. Solve Open-Ended Detective False Negatives:** Exact-table `result_set` equality (`arraysEqual`) marks *better* detective queries `"Incorrect"` (e.g., extra `date` filter or fewer projected columns). Support a `subset` / `key_columns` (or final-answer submission / `state_assertion`) grading mode for exploratory detective steps so alternative valid SQL isn't penalized.<br>**4. Keep Grading Out of Queryable DB Catalogs:** `check_solution` inside SQLite is trivially dumped via `sqlite_master` (`pg_trigger` in Postgres). Keep `reference_solution_sql` and `assertions_sql` in the JS/Worker Grader outside the player-queryable schema, and require signed solve proofs on the Cloud Control Plane. |
| **Progressive Hint System** | Shows the failure mode of ad-hoc inline hints (`Show Solution` appending unclosed `/* ` comments that break execution until manually edited). | **Non-Destructive Hint Drawer:** Validates Draft v1.0's dedicated 3-tier Hint Panel (`Schema Nudge` -> `Structural Skeleton` -> `Socratic LLM Coach`) rendered outside the editor buffer—never mutating CodeMirror text with unclosed comment syntax. Also avoid dead components like unused `<sql-quiz>`. |
| **UI, ERD & Security** | Validates `Shift+Enter` keyboard execution and client-side `sqlite_master` / `information_schema` exploration as authentic learning tools. | **1. Interactive ERD Over Static PNG:** Static `815x399` `schema.png` fails on `390x844` mobile. Draft v1.0's **React Flow / Mermaid.js** interactive ERD (with pan/zoom, FK highlighting, and mobile drawer/accordion fallback) plus **CodeMirror 6 schema-aware autocomplete** directly resolves this.<br>**2. Virtualized 1,000-Row Table & XSS Hygiene:** Replace unbounded DOM `<table>` rendering with Draft v1.0's **1,000-row virtualized grid**, and render **both** headers and cells as safe text nodes/React children (eliminating `main.js:64`'s `cell.innerHTML` header injection vector).<br>**3. Persistence:** Persist editor drafts and solved stages in **IndexedDB** (Draft v1.0 Phase 2) so accidental refreshes do not wipe an investigation. |
