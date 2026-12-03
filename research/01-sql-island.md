# Target 1 Dossier: SQL Island

- **Target URL:** `https://sql-island.informatik.uni-kl.de/`
- **Publisher / Origin:** RPTU Kaiserslautern (Heterogeneous Information Systems group; Johannes Schildgen)
- **Access / Auth Status:** Public guest access; no login, registration, or paywall required
- **SQL Engine:** Server-side **SQLite 3.22.0** behind Apache `2.4.29 (Ubuntu)` + PHP (`query.php`, `save.php`, `cert.php`); zero client-side WASM
- **Evidence Bundle:** `/Users/daniyal/SQL Game/research/evidence/sql-island/evidence_bundle.json` (35,342,378 bytes; 42 retained records, 3 open unknowns)

---

## 1. Target Scope & Evidence Index

### 1.1 Scope & Access
SQL Island (`https://sql-island.informatik.uni-kl.de/`) is a publicly accessible, session-based text-adventure SQL learning game hosted by RPTU Kaiserslautern. No authentication or payment gate blocks gameplay, sandbox mode, save/load, or language switching (`ev_676f6fa350b97a45763b59d4704449d168273479e2017286e815ede33c940678`, `ev_d5ffec46a3525e35616f21970f8a5778ad68b3139430c3f85a92d2294b9a14cf`).

### 1.2 Primary REA Evidence IDs

| Category | Evidence ID | Scope / Key Findings |
|---|---|---|
| Initial Load, DOM & Network | `ev_676f6fa350b97a45763b59d4704449d168273479e2017286e815ede33c940678` (summary `ev_f46ba27dcd66b0fc07a2af6f75649e0edd728145b2f77b31267325d25fdc1296`), `ev_7192d34a498cec6ba125311f6fbb1318fc7333dbfc49a39573b44f8b4d7cec2c`, `ev_f4d52471128b572cae7f125298631ba7b8b6692a2e2f6714e8977b2466b77f83`, `ev_77cbbcd421d8bf6b3b85fd808f48fcc0d6905191aa0df9babc3e41728df2fa67` | Landing HTML, Ace Editor inline init, Foundation Joyride 5-step markup, Reveal modals, `#tablelist`, 3rd-party YouTube/DoubleClick requests |
| Client Script Export & Static/Semantic JS Analysis | `ev_d9ed285a2d0c7dab6762366618a2b7b6c3f434e469b348e1cc174c546fd9f048`, `ev_fdffd1a926d955e1b6b84958f51c3d098c59f68ded301272dfc45b5f319f66df` (summary `ev_d8206dbbd90529ab7c3fe2692edfe7980987420cc2b59a66f5f500b4dd93dec7`), `ev_45cdecde06dd91a03fde7afccc6920ad40e91a9498c46b6dd5dca90b6426e65f`, `ev_1d8d63b53fb99f674ae818835bf9480d0ed72dc2e08d0c0c4ef8172825671f4a` | Exported client scripts; AST/semantic trace confirming all SQL executes via `GET ./query.php?query=...` with zero WASM/local SQL engine |
| Onboarding, Auto-Demo & Verb Allowlist | `ev_40f14c180058b7846b078e37385036894cbd12b2f0f42401af2b5055ebb67a9f` (summary `ev_74d3d2e8fb13046581c40eb861594eba31c6cb962e2f5462e98ea65507f0162c`) | Joyride tour, auto-demo `SELECT * FROM village`, Quest 1 prompt, disallowed verb `SELEC * FROM village` |
| Localization (`de` / `en`), Syntax Error & Column Mismatch | `ev_8d28ace6f766189a6fa6e2493bc672acf192dec7cedfd66cf5076757c4d578c4` (summary `ev_40fe1ece638a7fb4228474d3e3eee46d6f7106f572f492b577fa96e6f42a4b20`), `ev_6ec30b7ac05607f3ee0f92759a977fdfb639ce5eb60e8748d482da10013b4327`, `ev_ea588d56c50656567ed402499ea41538049a29eef239c73435025a68bc206edc` | German UI & localized schema (`DORF`, `BEWOHNER`, `GEGENSTAND`), 6-language modal, switch to `./?lang=en`, syntax error `SELECT * FRM inhabitant`, wrong columns `SELECT * FROM village`, Quest 1 solve & Quest 2 prompt |
| Quests 1–3 & Save Token | `ev_7c1bd518efe16ea85a922bc6c3701762c944ba32cd376f969bea7228ee5a1170` (summary `ev_f9a8464f177a0ddf812ee3537760e4635bca8da03f1f27cc58cdb44c346cebfd`) | Quests 1–3, two-speaker dialogue (`speaker`/`speaker2`/`description2`), `save.php` returning 10-char ID `9P8uQcHzQV` |
| Load Form, Sandbox Engine Introspection & Ace Warning | `ev_1e0c223537f4e0791229cf44577fd37d74e2db9e73cccd0e95a31de241357189` (summary `ev_6c889bc41348c08d880995e5be843ae16ff102249de87395af7d00cc543d7b47`), `ev_e9304d28500025ef4812cb0e5a58725ee11e961e51fe228fb297ad25217d44d2`, `ev_b3da73bb3dddb6b2c677a2d9d8910e23d90c4a3a6247e2e05e7ca1c5a009905b` | `POST .` load form submission, `?mode=sandbox` `SELECT sqlite_version()` (`3.22.0`), `sqlite_master` 4-table DDL, Ace `$blockScrolling` console warning |
| Quests 1–4 & Wrong-Row Diagnostic Hint | `ev_fbc30969618939806a46c71fa4d09a12b149bd4e1a3747f7b7b7f1278b67296c` (summary `ev_85440affba2c549d46123bb00b2ec64981396d949569c2975b4576b670ccd59b`) | Quests 1–4, `SELECT * FROM inhabitant WHERE state = 'evil'` returning result table + case-sensitivity hint |
| Quests 1–7 (`INSERT` Auto-Demo & Projection) | `ev_9d6c9c0b6fafbf716f3736bf6cfc16cd16cc9af87da9c40178cc011d4170a782` (summary `ev_e90de919502aa30c552a6b9f261b1aba953743fbc2a99334a4a7ed74da041596`) | Quest 5 (`LIKE '%smith'`), Demo 6 (`INSERT INTO inhabitant ...`), Quest 7 prompt |
| Quest 7 Solve & Quest 8 Dialogue | `ev_a385ac8968f6ace203ac1a811f20e260c4e5b4b5d847631e886083934b29ae0b` (summary `ev_9089050a8ba3a7ef3e0d4ea5767c63f9689575501418f085a92f111539c06125`) | Quest 7 solved (`SELECT personid FROM inhabitant WHERE name = 'Stranger'` -> `20`), Quest 8 prompt with Ernest (`ernst.png`) |
| Sandbox `item` Query, `UPDATE` DML & `DROP` Rejection | `ev_d5ffec46a3525e35616f21970f8a5778ad68b3139430c3f85a92d2294b9a14cf` (summary `ev_3198434cd584b2e501b24e771cdec868afd85dd98d31a348472eefb7390e9b31`) | `SELECT * FROM item` (`null` rendering), `UPDATE inhabitant SET gold = gold + 100 WHERE personid = 1` (`sandboxOK`), `DROP TABLE item` rejection |

### 1.3 Open Unknown IDs (`record_unknown`)

| Unknown ID | Severity | Status | Question |
|---|---|---|---|
| `unk_872a523a4c53ee58fb95b1e745cd09431304d301cee4d7c51a1facff1325065a` | high | open | Exact server-side PHP/SQLite implementation in `query.php`, `save.php`, and `cert.php` (session DB lifecycle/isolation, exact result comparison/normalization rules, DML state-assertion checks, query sanitization beyond verb allowlisting). |
| `unk_cb2fd561aa9d5cd211beca6d1632959bc290e52c1b1e5d0b7efe48f024307f4a` | medium | open | Remaining quests, SQL concepts (e.g., `UPDATE`, `DELETE`, `JOIN`, `ORDER BY`, `GROUP BY`), grading behaviors, and `cert.php` certificate output after Quest 8. |
| `unk_e8ed646d1463583304f815eb791184cbf0cdca28a3f9514517ddbd328187420c` | medium | open | Server-side query timeout, CPU/row limits, SQLite `PRAGMA`/function restrictions, and session/save-ID retention limits enforced by `query.php`. |

### 1.4 Exported Client Script Artifacts
Manifest: `/Users/daniyal/SQL Game/research/evidence/sql-island/scripts/manifest.json` (`ev_d9ed285a2d0c7dab6762366618a2b7b6c3f434e469b348e1cc174c546fd9f048`). All retained scripts live under `/Users/daniyal/SQL Game/research/evidence/sql-island/scripts/files/`:

- **First-party application scripts** (`origins/f863d940c9f1bc84de5ffa4bbb7430d3c918ba6967f9ff5017505e4b3fec90e0/js/`):
  - `sqlisland.js` — 8,154 bytes, SHA-256 `e31860d14f6b4d0ab0dbdc347fa1fbd0699fc8b4025b060eab8d521829da35c0`
  - `screen-common.js` — 665 bytes, SHA-256 `36c3ca5c13e9f8dd7e54efda22fedd397cb70e5a61cfe74493dee5c07e209761`
- **First-party hosted vendor scripts** (`origins/f863d940c9f1bc84de5ffa4bbb7430d3c918ba6967f9ff5017505e4b3fec90e0/js/`):
  - `ace/mode-sql.js` — 1,806 bytes, SHA-256 `6e5796e3e9b73ccff61a27ea6f34fe84e9d579f490e0203d71d3b12d0f4984de`
  - `ace/theme-eclipse.js` — 2,125 bytes, SHA-256 `fbb76ca993cfe55ae6e7992770c3dc5f8e0e8a00c90e6216ac445d250587b2d8`
  - `highlight.pack.js` — 19,328 bytes, SHA-256 `77ef2aa3be2ce0fea947c0f2ab1de861bce08f3849b815d05723712effe1fa7d`
  - `spin.min.js` — 4,123 bytes, SHA-256 `ca64e3f676b38f06ed0eba111776f2bc8ad352b672c0819ec5b9072c342bd35d`
  - `ladda.min.js` — 3,753 bytes, SHA-256 `1e1966433acbec2aaae984a6a59056ae102397190935f1564a324795898bd279`
  - `modernizr.foundation.js` — 7,231 bytes, SHA-256 `c65b1174e2971c695dc5a292bb002e5470fcd78778aa1200b330a3858b11ae09`
  - *(Above 65,536-byte Playwright body retention cap and marked `unavailable` in `manifest.json`: `jquery-1.11.3.min.js` [95,957 B observed], `ace/ace.js`, `foundation.min.js`.)*
- **Third-party embed scripts** (loaded by the YouTube trailer `<iframe>` inside `#videoModal`):
  - `origins/c35a0efd2be373d6b4b93edb63bbdda870fb1bf1c06734bc82e0f436a752ef1b/instream/ad_status.js` (29 B, `static.doubleclick.net`)
  - `origins/ac6bb669e40e44a8d9f8f0c94dfc63734049dcf6219aac77f02edf94b9162c09/js/th/FvSsJKG3BKzQy_QEWobZYcgAjbWwCn7-0Sznwf_khe4.js` (64,343 B, `www.google.com`)

### 1.5 Captured Screenshots (All 12)
All screenshots reside under `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/`:

1. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/01-landing-joyride-en.png` — English landing state with Foundation Joyride Step 1 ("This is you!") active over `#leftimg` and `#bubble` hidden (`ev_40f14c18...`, step 1).
2. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/02-landing-de.png` — German localization (`?lang=de`) showing translated narrative, `"Ausführen"` button, and localized schema bar `DORF` / `BEWOHNER` / `GEGENSTAND` (`ev_8d28ace6...`, step 7).
3. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/03-language-switcher-modal.png` — Foundation Reveal `#language-modal` displaying all 6 supported languages (`ev_8d28ace6...`, step 11).
4. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/04-demo-village-quest1.png` — Auto-demo `SELECT * FROM village` executed in `#querylog` with green `"Yeah!"` alert, `avatar_lachend.png` sprite, and Quest 1 prompt (`ev_40f14c18...`, step 11).
5. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/05-disallowed-verb-error.png` — Red error alert `"Only SELECT, INSERT, UPDATE and DELETE queries are allowed."` on `SELEC * FROM village` (`ev_40f14c18...`, step 15).
6. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/06-sql-syntax-error.png` — SQLite syntax error passthrough `"Error: near \"FRM\": syntax error"` on `SELECT * FRM inhabitant` (`ev_8d28ace6...`, step 27).
7. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/07-wrong-columns-error.png` — Wrong-column diagnostic (`"The columns are wrong."`) rendered *below* the player's `village` result table (`ev_8d28ace6...`, step 33).
8. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/08-valid-query-inhabitant.png` — Quest 1 solved (`SELECT * FROM inhabitant`), showing green `"Yeah!"`, `#continue_button` active, and `#submit-query-button` disabled (`ev_8d28ace6...`, step 39).
9. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/09-wrong-rows-hint-error.png` — Quest 4 wrong-row response (`SELECT * FROM inhabitant WHERE state = 'evil'`) showing both the player's returned rows and `"The result rows are incorrect. Hint: Values in quotation marks are case-sensitive."`, alongside `#rightimg` butcher sprite (`erich.png`) (`ev_fbc30969...`, step 35).
10. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/10-quest6-insert-quest7.png` — Auto-typed `INSERT INTO inhabitant ...` (Demo 6) with `"Yeah!"`, Mayor Paul (`paul.png`), surprised avatar (`avatar_ueberrascht.png`), and Quest 7 column-projection prompt (`ev_9d6c9c0b...`, step 47).
11. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/11-quest8-progress.png` — Quest 7 solved (`personid = 20`), transitioning to Quest 8 dialogue with weaponsmith Ernest (`ernst.png`) and `#continue_button` (`ev_a385ac89...`, step 55).
12. `/Users/daniyal/SQL Game/research/evidence/sql-island/screenshots/12-sandbox-dml-and-error.png` — Sandbox Mode (`?mode=sandbox`) full-width query log showing `SELECT * FROM item` (literal `"null"` cells), `UPDATE ...` returning green `"OK"`, and `DROP TABLE item` rejected by the verb allowlist (`ev_d5ffec46...`, step 17).

---

## 2. Gameplay Loop, Narrative & Onboarding

### 2.1 Foundation Joyride 5-Step Onboarding Tour
On initial page load, an inline `<script>` (`ev_f4d52471...`) waits 500 ms after `jQuery(document).ready` and starts a 5-step Zurb Foundation Joyride tour (`#joyRideContent`, `abort_on_close: false`):
- `pre_ride_callback` hides `#bubble`, keeping the narrative speech bubble hidden until the user steps through or closes the tour (`post_ride_callback` / `post_step_callback` on the final step reveal `#bubble`) — visible in `01-landing-joyride-en.png`.
- The 5 tour stops target:
  1. `#leftimg` (`"This is you!"` — plane-crash survival premise, `Continue` button, `prev_button: false`).
  2. `#editor` (`"This field is where you write your commands. The complete game will be controlled by means of the database language SQL."`).
  3. `#querylog` (`"You don't know anything about SQL commands yet? No problem. You will find out all about them here!"`).
  4. `#tablelist` (`"Down here you find all tables which you can access: village, inhabitant and item..."`).
  5. `#menu-button` (`"In case you want to restart the game or replay the game instructions, just click on this menu button."`, button `"Let's go!"`).
- Players can replay the tour anytime via `#joyride-button` in the slide-down menu (`sqlisland.js:17-21`, `screen-common.js:1-30`).

### 2.2 Two-Speaker `#bubble` Narrative & Sprite Switching
The left column (`#story`, 4 Foundation columns) presents an illustrated comic-style dialogue panel (`#bubble` above `#leftimg` and `#rightimg`) driven directly by JSON fields returned from `query.php` (`sqlisland.js:23-50, 204-240`):
- **Speaker pointer switching:** `res.speaker` and `res.speaker2` accept `"L"` or `"R"`. Setting `"R"` positions `.text-box-pointer` at `left: 190` (shadow `183`) toward the NPC; `"L"` positions it at `left: 20` (shadow `13`) toward the player avatar (`sqlisland.js:36-44, 204-212`).
- **Dynamic character sprites:** `res.leftimg` and `res.rightimg` swap CSS `background-image` URLs to `./images/wf/<name>.png` (or clear them on `""`) (`sqlisland.js:214-223`). Observed sprites include player expressions (`avatar`, `avatar_lachend`, `avatar_wurst`, `avatar_ueberrascht`, `avatar_freuend`) and NPCs (`erich` for Edward the butcher, `paul` for Mayor Paul, `ernst` for Ernest the weaponsmith).
- **Multi-turn dialogue state (`description2`):** When a server payload includes `res.description2` (`sqlisland.js:234-240`), the client stores `global_res = res`, shows `#continue_button`, disables `#submit-query-button`, and exits `query_callback` early. Clicking `#continue_button` (`sqlisland.js:27-49`) updates `#exercise_text` to `global_res.description2`, shifts the speech pointer to `global_res.speaker2`, triggers any chained `global_res.query` auto-demo, and clears `global_res = null`. Clicking `#continue_button` when `global_res == null` sends `GET ./query.php?query=continue` (`sqlisland.js:25-26`).

### 2.3 Typewriter Auto-Demo (`res.query`)
Teaching beats introduce new SQL syntax without requiring the player to copy-paste from docs. When `query.php` returns `res.query` alongside `res.solved = "solved"` (`sqlisland.js:45-47, 226-246`):
1. `submit_query(res.query, true)` appends an empty `<pre><code class="sql">` element to `#querylog` (`sqlisland.js:107`).
2. `#continue_button` is disabled (`sqlisland.js:113`), and an 80 ms/character recursive `setTimeout` (`sqlisland.js:115-126`) types `res.query` character-by-character while calling `hljs.highlightBlock(elem)` and auto-scrolling `#querylog`.
3. Once `text === query`, it automatically fires `ajaxdata("query.php?query=" + encodeURIComponent(umlaute(query)), ...)` (`sqlisland.js:121-123`).
4. This mechanism was observed verbatim on three beats: Demo 0 (`SELECT * FROM village`), Demo 2 (`SELECT * FROM inhabitant WHERE job = 'butcher'`), and Demo 6 (`INSERT INTO inhabitant (name, villageid, gender, job, gold, state) VALUES ('Stranger', 1, '?', '?', 0, '?')`) (`ev_40f14c18...`, `ev_7c1bd518...`, `ev_9d6c9c0b...`).

### 2.4 Observed Campaign Arc (Quests 1–8) & Certificate Gate
Across `ev_40f14c18...`, `ev_8d28ace6...`, `ev_7c1bd518...`, `ev_fbc30969...`, `ev_9d6c9c0b...`, and `ev_a385ac89...`, the opening arc progresses step-by-step from `SELECT *` to `INSERT` and column projection:

| Step | Mode / Beat | Prompt / Narrative Summary | Query Executed | Concept |
|---|---|---|---|---|
| **0** | Auto-Demo (`res.query`) | *"Oh dear, what happened? It seems that I am the only survivor of the air crash. Wow, there are some villages on this island."* | `SELECT * FROM village` | Table discovery (`SELECT *`) |
| **1** | Player Quest | *"It seems there are a few people living in these villages. How can I see a list of all inhabitants?"* | `SELECT * FROM inhabitant` | Basic `SELECT * FROM` |
| **2** | Auto-Demo (`res.query`) | *"Man! I'm hungry. I will go and find a butcher to ask for some free sausages."* | `SELECT * FROM inhabitant WHERE job = 'butcher'` | `WHERE` string equality |
| **3** | Dialogue + Player Quest | Butcher Edward (`erich.png`) warns the player: *"As long as you are unarmed, stay away from villains."* -> *"Okay, let's see who is friendly on this island..."* | `SELECT * FROM inhabitant WHERE state = 'friendly'` | Filtering on `state` |
| **4** | Player Quest | *"I will now try to find a friendly weaponsmith to forge me one. (Hint: You can combine predicates in the WHERE clause with AND)"* | `SELECT * FROM inhabitant WHERE state = 'friendly' AND job = 'weaponsmith'` | Compound `AND` predicate |
| **5** | Player Quest | *"Maybe other friendly smiths can help you out, e.g. a blacksmith. Try out: job LIKE '%smith'..."* | `SELECT * FROM inhabitant WHERE state = 'friendly' AND job LIKE '%smith'` | Wildcard `LIKE '%smith'` |
| **6** | Auto-Demo (`res.query`, DML) | Mayor Paul (`paul.png`): *"I'm Paul, I'm the major of Monkeycity. I will go ahead and register you as a citizen."* | `INSERT INTO inhabitant (name, villageid, gender, job, gold, state) VALUES ('Stranger', 1, '?', '?', 0, '?')` | `INSERT INTO ... VALUES` |
| **7** | Player Quest | *"No need to call me stranger! What's my personid? (Hint: Use a SELECT query without an asterisk...)"* | `SELECT personid FROM inhabitant WHERE name = 'Stranger'` (returns `20`) | Column projection |
| **8** | Dialogue (observed entry) | Player: *"Hi Ernest! How much is a sword?"* -> Ernest (`ernst.png`): *"I can offer to make you a sword for 150 gold... How much gold do you have?"* | *(Not yet submitted — end of captured arc)* | — |

- **Quest 9+ & Completion Certificate (`cert.php`):** DOM inspection (`ev_f4d52471...`) and `sqlisland.js:200-202` show `#certificate_button` (`<a id="certificate_button" ... style="display:none" href="cert.php" target="_blank&quot;">Certificate</a>`) stays hidden until a server payload returns `res.certificate != undefined`. All campaign quests after Quest 8 and the output of `cert.php` remain open unknowns (`unk_cb2fd561aa9d5cd211beca6d1632959bc290e52c1b1e5d0b7efe48f024307f4a`).

### 2.5 Secondary Modes, Save/Load & Localization
- **Menu (`#menu-button`):** Opens `.menu-content` (`screen-common.js`) with 7 actions (`ev_f4d52471...`): Game Instructions (`#joyride-button`), Restart Game (`#restart-modal`), Save / Load Game (`#save-load-modal`), Change Language (`#language-modal`), Sandbox Mode (`#sandbox-modal`), Watch Game-Trailer Video (`#videoModal`, YouTube `https://www.youtube.com/embed/aMmHYE2N5MM`), and Info (`#info-modal`).
- **Sandbox Mode (`./?mode=sandbox`):** Confirmed via `#really-sandbox-button` (`sqlisland.js:62-64`) and `ev_1e0c2235...` / `ev_d5ffec46...`. Visiting `./?mode=sandbox` returns HTTP `302` (`Location: .`), hides `#story`, widens `#query_section` to 12 columns, and allows unrestricted `SELECT`, `INSERT`, `UPDATE`, `DELETE` exploration against the session database (`12-sandbox-dml-and-error.png`).
- **Save / Load (`save.php` & `POST .`):** Clicking `#save-button` requests `GET ./save.php`, which returned plain-text 10-character token `9P8uQcHzQV` (`ev_7c1bd518...`). Loading submits `<form method="POST" action=".">` with `name="load_game_id"` (`ev_1e0c2235...`, `ev_f4d52471...`).
- **Localization (`./?lang=de|en|es|pt|fr|hu`):** `#language-modal` offers 6 languages (`Deutsch`, `English`, `Español`, `Português`, `Français`, `Magyar / Hungarian`). Selecting a language triggers a `302` redirect to `.` and restarts the game in that language (`ev_8d28ace6...`, `02-landing-de.png`, `03-language-switcher-modal.png`).

---

## 3. SQL Engine & Execution Lifecycle

### 3.1 Server-Side Execution & Zero Client WASM
Static and semantic analysis (`ev_fdffd1a9...`, `ev_45cdecde...`, `ev_1d8d63b5...`) plus runtime network inspection (`ev_40f14c18...`, `ev_1e0c2235...`) confirm **zero client-side WASM or browser SQL engine**:
- **Transport:** `submit_query()` invokes `ajaxdata("query.php?query=" + encodeURIComponent(umlaute(query)), query_callback, ...)` via `XMLHttpRequest` `GET` (`sqlisland.js:122, 128, 265-281`).
- **Server Stack & Headers:** Responses come from `Server: Apache/2.4.29 (Ubuntu)` with `Content-Type: text/json; charset=utf-8` (for `query.php`) or `text/plain; charset=utf-8` (for `save.php`), and `Cache-Control: no-store, no-cache, must-revalidate` (`ev_40f14c18...`, `ev_7c1bd518...`, `ev_1e0c2235...`).
- **Engine & Dialect:** Running `SELECT sqlite_version()` in Sandbox Mode returned **`3.22.0`** (`ev_1e0c2235...`, `ev_6c889bc4...`). Syntax errors match SQLite's exact message format (`Error: near "FRM": syntax error`).

### 3.2 Observed Database Schema DDL (`sqlite_master`)
Running `SELECT name, sql FROM sqlite_master WHERE type='table'` in Sandbox Mode (`ev_1e0c2235...`, `ev_6c889bc4...`) returned four tables verbatim:

```sql
CREATE TABLE village (villageid INT PRIMARY KEY, name VARCHAR(31),chief INT)

CREATE TABLE inhabitant (personid INTEGER PRIMARY KEY AUTOINCREMENT, name VARCHAR(50),villageid INT,gender CHAR(1),job VARCHAR(31),gold INT,state VARCHAR(31))

CREATE TABLE sqlite_sequence(name,seq)

CREATE TABLE item (item VARCHAR(31) PRIMARY KEY, owner INT)
```

Notice that no `FOREIGN KEY` constraints are declared in the DDL (`village.chief`, `inhabitant.villageid`, and `item.owner` are plain `INT` columns).

### 3.3 Client `umlaute()` Preprocessing
Before URL-encoding, `sqlisland.js:283-290` runs `umlaute(text)`:
- Searches case-insensitively for the **first** occurrence of `'WHERE'` (`text.toUpperCase().indexOf('WHERE')`).
- If absent, returns `text` unchanged.
- If present, splits at `WHERE` and replaces German umlauts/eszett (`ä→ae`, `ö→oe`, `ü→ue`, `Ä→Ae`, `Ö→Oe`, `Ü→Ue`, `ß→ss`) **only** in the substring from `WHERE` onward.
- Consequently, umlauts inside `INSERT`/`UPDATE ... SET` before `WHERE` are not normalized, and any table/column/string literal containing `where` in an earlier clause could trigger an early split.

### 3.4 Restart, Sandbox Reset & Session Lifecycle
- **Restart:** Clicking `#really-restart-button` (`sqlisland.js:52-60`) clears `#querylog`, closes `#restart-modal`, shows `#story`, restores `.eight` on `#query_section`, and calls `GET ./query.php?query=restart`.
- **Sandbox Execution (`?mode=sandbox`):** `SELECT` queries return `{"code":-1,"msg":"sandbox","result":[[headers],[rows...]]}`, which renders only the HTML table (`sqlisland.js:165-168`). DML queries (`UPDATE inhabitant SET gold = gold + 100 WHERE personid = 1`) return `{"code":1,"msg":"sandboxOK","exercise":"","speaker":"L"}`, which appends a green `OK` alert box (`sqlisland.js:169-173`, `ev_d5ffec46...`). Non-DML/non-SELECT (`DROP TABLE item`) is blocked by the verb allowlist (`ev_d5ffec46...`).

### 3.5 Client Payload Footprint & Third-Party Requests
- **Custom Application JS:** ~8.8 KB uncompressed (`sqlisland.js` 8,154 B + `screen-common.js` 665 B) (`ev_d9ed285a...`).
- **Vendor Assets:** jQuery 1.11.3 (95,957 B), Ace (`ace.js` >65 KB + `theme-eclipse.js` 2,125 B + `mode-sql.js` 1,806 B), Foundation 5 (`foundation.min.js` >65 KB + `modernizr.foundation.js` 7,231 B), Highlight.js (`highlight.pack.js` 19,328 B), Spin.js (`4,123 B`), Ladda (`3,753 B`), plus CSS (`foundation.min.css`, `app.min.css`, `animation.min.css`, `agate.css`, `ladda.min.css`) (`ev_d9ed285a...`, `ev_676f6fa3...`).
- **Third-Party Leak via `#videoModal`:** Because `<iframe src="https://www.youtube.com/embed/aMmHYE2N5MM">` is mounted statically in the initial DOM (`ev_f4d52471...`), every page load immediately fires third-party requests to `www.youtube.com`, `i.ytimg.com`, `jnn-pa.googleapis.com`, `www.google.com`, `static.doubleclick.net`, `googleads.g.doubleclick.net`, and `fonts.gstatic.com` (`ev_676f6fa3...`, `ev_d9ed285a...`).

### 3.6 Known Client Defect (`#load_game_id` Selector Mismatch)
In `sqlisland.js:88-95`:
```javascript
$('#load-button').click(function(e){
  var game_id = $('#load_game_id')[0].value.trim();
  if(game_id.length != 10) { ... return false; }
  return true;
});
```
However, the DOM form in `#save-load-modal` (`ev_f4d52471...`) declares `<input size="10" name="load_game_id" style="">` **without** `id="load_game_id"`. Because `$('#load_game_id')` matches zero elements, `$('#load_game_id')[0]` is `undefined`, throwing a `TypeError` on `.value` before the length check can run (and allowing the native `<form method="POST" action=".">` to submit anyway, as observed in `ev_1e0c2235...`). Minor DOM quirks also include duplicate `id="restart-button"` on `#language-modal` and `#info-modal` triggers and `target="_blank&quot;"` on `#certificate_button` (`ev_f4d52471...`).

---

## 4. Grading, Error Handling & Hints

### 4.1 Server-Side Verb Allowlist & Error Categories
Every query response observed from `query.php` falls into four distinct diagnostic tiers (`ev_40f14c18...`, `ev_8d28ace6...`, `ev_fbc30969...`, `ev_d5ffec46...`, `sqlisland.js:135-195`):

| Tier | Trigger Example | Observed `query.php` JSON Payload | Client UI Behavior (`sqlisland.js`) |
|---|---|---|---|
| **1. Verb Allowlist Violation** | `SELEC * FROM village` (Quest 1) or `DROP TABLE item` (Sandbox) | `{"code":-1,"msg":"Only SELECT, INSERT, UPDATE and DELETE queries are allowed."}` | Red Foundation `.alert-box.error` appended to `#querylog`; no table rendered. |
| **2. SQLite Syntax / Execution Error** | `SELECT * FRM inhabitant` | `{"code":-1,"msg":"Error: near \"FRM\": syntax error"}` | Raw SQLite error string rendered in red `.alert-box.error`. |
| **3. Column Structure Mismatch** | `SELECT * FROM village` (when Quest 1 expects `inhabitant`) | `{"code":-1,"msg":"The columns are wrong.","result":[["villageid","name","chief"],["1","Monkeycity","1"],...]}` | **Renders player's `res.result` HTML `<table>` above the red error alert**, enabling visual self-diagnosis (`07-wrong-columns-error.png`). |
| **4. Row / Value Mismatch** | `SELECT * FROM inhabitant WHERE state = 'evil'` (Quest 4) | `{"code":-1,"msg":"The result rows are incorrect. Hint: Values in quotation marks are case-sensitive.","result":[...]}` | **Renders player's `res.result` HTML `<table>` above the red error alert** with case-sensitivity hint (`09-wrong-rows-hint-error.png`). |
| **5. Success (`code > 0`)** | `SELECT * FROM inhabitant` (Quest 1) | `{"code":1,"msg":"Yeah!","result":[...],"solved":"solved"}` (or with `answer`/`exercise` fields) | Renders `res.result` table, appends green `.alert-box.success` (`"Yeah!"`), updates `#exercise_text` if `res.answer` present, reveals `#continue_button`, disables `#submit-query-button`, and returns early (`sqlisland.js:177-195`). |

*(Note: `sqlisland.js:187` also includes an `else { alertType = 'warning'; }` branch for `res.code == 0`, though no `code: 0` response occurred in Quests 1–8.)*

### 4.2 Rendering Player Output Alongside Failure Alerts
A standout UX behavior in `sqlisland.js:140-189` is execution ordering: `query_callback` checks `if (res.result != undefined)` and builds/appends the HTML `<table>` **before** checking `res.code < 0` to append the `.alert-box.error`. When a learner selects the wrong table (`07-wrong-columns-error.png`) or filters with the wrong predicate (`09-wrong-rows-hint-error.png`), seeing their actual output rows directly above `"The columns are wrong."` or `"The result rows are incorrect..."` immediately clarifies *why* the query failed without forcing them to run a separate debugging query.

### 4.3 Hint UX (Inline Prompt Hints & Error Hints Only)
SQL Island has **no dedicated Hint button, progressive hint drawer, hint counter, or AI coach** (`ev_f4d52471...`, `sqlisland.js`). Hints are delivered strictly inline in two ways:
1. **Inline prompt hints inside `#exercise_text`:** Embedded directly as parentheticals or guided syntax inside the story text (e.g., Quest 4: `"(Hint: You can combine predicates in the WHERE clause with AND)"`; Quest 5: `"Try out: job LIKE '%smith'..."`; Quest 7: `"(Hint: Use a SELECT query without an asterisk...)"`) (`ev_85440aff...`, `ev_e90de919...`).
2. **Contextual error hints in `res.msg`:** On wrong-row failures, the backend appends a static reminder: `"Hint: Values in quotation marks are case-sensitive."` (`ev_fbc30969...`).

---

## 5. Schema / ERD & Editor UX

### 5.1 Ace Editor Configuration
An inline `<script>` configures Ace Editor (`#editor`, `70px` height, `15pt` font in `app.min.css`) (`ev_f4d52471...`, `ev_676f6fa3...`):
- **Theme & Mode:** `ace/theme/eclipse` (`theme-eclipse.js`) and `ace/mode/sql` (`mode-sql.js`, basic SQL keyword/string/comment highlighting; **no** schema-aware table/column autocomplete).
- **Minimalist Chrome:** `editor.renderer.setShowGutter(false)` (no line numbers), `setUseWrapMode(true)`, `setHighlightActiveLine(false)`, `setShowPrintMargin(false)`.
- **Custom Placeholder:** Implemented manually via `editor.renderer.emptyMessageNode` (`"SELECT ... <--- Write your SQL query here"` in English; `"SELECT ... <--- Schreibe deine SQL-Anfrage hier hinein"` in German) toggled on `input` (`ev_f4d52471...`, `ev_6ec30b7a...`).
- **Keyboard Shortcut:** Custom Ace command `submit` bound to `Ctrl-Return` (Windows/Linux) and `Command-Return` (macOS) triggers `$('#submit-query-button').click()`.
- **Console Warning:** Ace emits `Automatically scrolling cursor into view after selection change... set editor.$blockScrolling = Infinity` (`ev_b3da73bb...`).

### 5.2 Append-Only `#querylog` & Highlight.js
The `#querylog` panel (`overflow-y: scroll`) serves as an immutable session transcript (`sqlisland.js:107-189, 250-262`):
- Automatically resizes to `document.documentElement.clientHeight - 400` on load, window resize, and every query, and scrolls to `scrollHeight`.
- Each submitted query appends `<pre><code class="sql">...</code></pre>` styled by **Highlight.js** (`agate.css`), followed by an `<table border="1">` of results and a Foundation `.alert-box` (`success` / `error`).
- `#submit-query-button` uses **Ladda** (`data-style="expand-right"`) + **Spin.js** to show an inline spinner while `query.php` is in flight (`sqlisland.js:104, 136`).

### 5.3 Flat `#tablelist` Schema Bar & 6-Language Identifier Localization
- **No Types, PK/FK, or ERD:** `#tablelist` renders a single dark footer strip listing flat text signatures without column types, primary/foreign key markers, or any ER diagram (`ev_f4d52471...`, `01-landing-joyride-en.png`):
  - English (`?lang=en`): `VILLAGE (villageid, name, chief)` | `INHABITANT (personid, name, villageid, gender, job, gold, state)` | `ITEM (item, owner)`
  - German (`?lang=de`, `ev_6ec30b7a...`, `02-landing-de.png`): `DORF (dorfnr, name, haeuptling)` | `BEWOHNER (bewohnernr, name, dorfnr, geschlecht, beruf, gold, status)` | `GEGENSTAND (gegenstand, besitzer)`
- SQL table and column identifiers themselves are localized per language—meaning queries written in German (`SELECT * FROM DORF`) are incompatible with English (`SELECT * FROM VILLAGE`).

### 5.4 Literal `"null"` Rendering
In `SELECT * FROM item` (`ev_d5ffec46...`, `12-sandbox-dml-and-error.png`), `query.php` returns JSON `null` values (e.g., `["teapot", null]`). Because `sqlisland.js:156` builds table cells with `'<td>' + res.result[k][i] + '</td>'`, JavaScript coerces `null` to the plain text string `"null"`, making SQL `NULL` visually indistinguishable from the literal string `'null'`.

### 5.5 Responsive Layout & Session Persistence
- **Foundation 5 Grid:** Desktop renders `.ribbon.hide-on-phones` header + 4-column `#story` / 8-column `#query_section` split; mobile renders `.row.show-on-phones` compact header and hides `#rightimg` via `.hide-on-phones` (`ev_f4d52471...`).
- **Persistence:** Zero `localStorage` or `IndexedDB` usage is present in `sqlisland.js` or `screen-common.js`. State persists exclusively via server-side PHP session cookies and optional 10-character Save IDs (`save.php`).

---

## 6. Observed vs. Inferred vs. Unknowns

### 6.1 Observed Facts
1. **Stack & Engine:** SQL Island runs on `Apache/2.4.29 (Ubuntu)` with PHP endpoints (`query.php`, `save.php`, `cert.php`) and **SQLite `3.22.0`** (`ev_1e0c2235...`, `ev_6c889bc4...`, `ev_40f14c18...`). There is no client-side WASM or SQL library (`ev_d9ed285a...`, `ev_fdffd1a9...`, `ev_45cdecde...`).
2. **Database DDL:** `sqlite_master` contains `village`, `inhabitant`, `sqlite_sequence`, and `item` with no declared foreign keys (`ev_1e0c2235...`, `ev_6c889bc4...`).
3. **Frontend Architecture:** `sqlisland.js` (290 lines, 8,154 B) and `screen-common.js` (32 lines, 665 B) wire Ace Editor (`ace/mode/sql`, `ace/theme/eclipse`), Foundation 5 (Joyride 5-step tour + Reveal modals), Highlight.js, and Ladda/Spin (`ev_f4d52471...`, `ev_d9ed285a...`).
4. **Query & Grading Responses:** `GET ./query.php?query=...` returns `text/json` payloads distinguishing: (a) disallowed verbs (`"Only SELECT, INSERT, UPDATE and DELETE queries are allowed."`, `ev_40f14c18...`, `ev_d5ffec46...`), (b) SQLite syntax errors (`"Error: near \"FRM\": syntax error"`, `ev_8d28ace6...`), (c) column mismatches (`"The columns are wrong."` + `result`, `ev_8d28ace6...`), (d) row mismatches (`"The result rows are incorrect. Hint: Values in quotation marks are case-sensitive."` + `result`, `ev_fbc30969...`), (e) quest passes (`code: 1`, `"Yeah!"`, `ev_7c1bd518...`), and (f) sandbox responses (`"sandbox"`, `"sandboxOK"`, `ev_d5ffec46...`).
5. **Narrative & Auto-Demo Loop:** `#bubble` supports `speaker`/`speaker2` (`L`/`R`), `leftimg`/`rightimg` sprite swaps, `description2` pause, and 80 ms/char `res.query` auto-typing (`sqlisland.js:23-50, 101-247`; verified across Quests 1–8 in `ev_7c1bd518...`, `ev_fbc30969...`, `ev_9d6c9c0b...`, `ev_a385ac89...`).
6. **Localization, `umlaute()`, Save/Load & Defects:** 6 languages exist in `#language-modal` (`ev_ea588d56...`); `?lang=de` translates table/column identifiers (`DORF`, `BEWOHNER`, `GEGENSTAND`) (`ev_6ec30b7a...`); `umlaute()` rewrites `ä/ö/ü/ß` only after `WHERE` (`sqlisland.js:283-290`); `save.php` returns 10-char ID `9P8uQcHzQV` (`ev_7c1bd518...`); `sqlisland.js:89` selects `#load_game_id` despite the DOM `<input>` having only `name="load_game_id"` (`ev_f4d52471...`); `SELECT * FROM item` renders JSON `null` as plain text `"null"` (`ev_d5ffec46...`); `#videoModal` YouTube iframe triggers 3rd-party requests on initial load (`ev_676f6fa3...`).

### 6.2 Inferences
1. **Server-Side Validation Pipeline Order:** Because `SELEC` and `DROP TABLE` are rejected without SQLite execution, `SELECT * FRM` returns SQLite's parser error, `SELECT * FROM village` (on Quest 1) returns `result` + `"The columns are wrong."`, and `SELECT * FROM inhabitant WHERE state = 'evil'` (on Quest 4) returns `result` + `"The result rows are incorrect..."`, `query.php` likely executes a sequential server pipeline: (1) verb allowlist -> (2) SQLite execution -> (3) column structure check -> (4) row content check.
2. **Per-Session SQLite State Isolation:** Because `INSERT` in Demo 6 (`ev_9d6c9c0b...`) and `UPDATE` in Sandbox Mode (`ev_d5ffec46...`) mutate subsequent query results within the session, while `?lang=...` or `restart` resets progress and `save.php` yields a 10-character recovery token, the PHP backend likely provisions/clones an isolated SQLite database per PHP session and snapshots/restores it via `save.php` / `POST .`.

### 6.3 Unknowns
- **`unk_872a523a4c53ee58fb95b1e745cd09431304d301cee4d7c51a1facff1325065a` (high):** Exact server-side PHP implementation of `query.php`, `save.php`, and `cert.php` (session SQLite storage mechanism, exact result-set normalization/order-sensitivity rules, DML state-assertion checks, and query sanitization beyond verb allowlisting).
- **`unk_cb2fd561aa9d5cd211beca6d1632959bc290e52c1b1e5d0b7efe48f024307f4a` (medium):** Campaign quests after Quest 8 (including player-written `UPDATE`, `DELETE`, `JOIN`, `ORDER BY`, `GROUP BY` quests, grading behaviors, and `cert.php` certificate output).
- **`unk_e8ed646d1463583304f815eb791184cbf0cdca28a3f9514517ddbd328187420c` (medium):** Server-side execution timeout, CPU/row caps, SQLite `PRAGMA`/function restrictions (note `sqlite_version()` and `sqlite_master` were permitted in Sandbox Mode), and save-ID/session retention TTL.

---

## 7. Mapping to Our Draft v1.0 Architecture

### 7.1 Two-Plane Architecture & PGlite Web Worker
- **Direct Validation of Client-Side Execution:** SQL Island's server-side PHP + SQLite `3.22.0` architecture forces a crude keyword allowlist (`SELECT/INSERT/UPDATE/DELETE` only) that blocks `EXPLAIN`, `PRAGMA`, and DDL, couples every query submission to server round-trips (`GET ./query.php?query=...`), and exposes backend availability/DoS surface to arbitrary user SQL. Draft v1.0's **Two-Plane Architecture**—running **PostgreSQL 16 (PGlite WASM)** inside a dedicated **Web Worker** with a **2,000 ms watchdog**, **<50 ms in-memory snapshot resets**, and zero arbitrary SQL sent to the backend—eliminates every one of those server constraints while unlocking `EXPLAIN (FORMAT JSON)` and full PostgreSQL features (`CTEs`, window functions, `JSONB`).
- **Watchdog & Sandbox Isolation Improvement:** In SQL Island, `query.php` carries opaque server-side timeout/resource risk (`unk_e8ed646d...`) and requires an explicit `"restart"` request to reset mutated session state. Draft v1.0's worker terminate-and-respawn contract makes resets instantaneous and isolates runaway Cartesian joins strictly to the player's browser tab.

### 7.2 Universal Task Specification (`schema_version: "1.0"`)
- **Multi-Step Narrative & State Carryover:** SQL Island's Quests 1–8 demonstrate a **continuous stateful campaign** where Demo 6 (`INSERT INTO inhabitant ...`) mutates the world for Quest 7 (`SELECT personid ... WHERE name = 'Stranger'`). Draft v1.0's `Universal Task Spec` currently models standalone tasks (`schema_sql`, `seed_sql`, single `reference_solution_sql`). To support SQL Island–style multi-act campaigns cleanly without losing deterministic resets, Draft v1.0 should add optional `campaign_id`, `act`, `step_order`, and `carryover_mutations` / `prerequisite_seed_sql` metadata (or compiled cumulative `seed_sql` per level) so each level remains independently verifiable in a clean PGlite worker while preserving narrative continuity.
- **Auto-Demo Teaching Beats (`type: "demo"` or `intro_query`):** SQL Island's `res.query` auto-typed demonstrations seamlessly introduce `SELECT *`, `WHERE`, and `INSERT` inside the story before asking the user to write SQL. Adding an optional `intro_demo_sql` field to `TaskSpec` lets Act 1 starter levels model guided examples declaratively.
- **Localization Pitfall — Keep SQL Identifiers Canonical:** SQL Island localizes SQL table and column identifiers (`VILLAGE` vs `DORF`, `personid` vs `bewohnernr`), which fractures query portability and forces fragile client hacks like `umlaute()`. Draft v1.0 should **never localize SQL schema identifiers** (`schema_sql`, `seed_sql`, `reference_solution_sql`); localize only UI chrome, `prompt_md`, and `hints` (keeping `schema_version: "1.0"` UTF-8 PostgreSQL-native so community puzzles work globally without identifier translation or `WHERE`-only regex hacks).

### 7.3 Deterministic Grading Engine & Progressive Hint System
- **Adopt Tiered Failure Diagnostics (`Syntax` -> `Columns` -> `Rows/Values`):** SQL Island separates `"Error: near ..."` (syntax), `"The columns are wrong."` (schema/projection mismatch), and `"The result rows are incorrect. Hint: Values in quotation marks are case-sensitive."` (row/value mismatch). Draft v1.0's `result_set` grading pipeline currently outputs a binary Pass/Fail after normalization; upgrading it to emit **structured failure categories** (`syntax_error`, `column_mismatch`, `row_count_mismatch`, `value_mismatch`, `order_mismatch`, plus PostgreSQL-specific case-sensitivity / type-cast nudges) directly replicates SQL Island's clearest pedagogical strength.
- **Always Render Player Output on Failure:** SQL Island displays the player's actual `res.result` table *above* `"The columns are wrong."` or `"The result rows are incorrect..."`. Draft v1.0's Result UI must always render the player's returned rows (up to the 1,000-row virtualized cap) alongside grading diff diagnostics rather than hiding output on failure.
- **Distinct `NULL` Token Rendering:** SQL Island renders JSON `null` via string concatenation (`"null"`), making SQL `NULL` indistinguishable from `'null'`. Draft v1.0's Result UI should render canonical `NULL` values with a distinct muted italic/pill badge (`NULL`) so learners never confuse missing values with strings.
- **Non-Blocking Onboarding & 3-Tier Hints:** SQL Island's Foundation Joyride modal hides `#bubble` until all 5 steps are dismissed, and offers no on-demand hint escalation. Draft v1.0's **Tier 1 (`Schema Nudge`) -> Tier 2 (`Structural Skeleton`) -> Tier 3 (`Socratic LLM Coach`)** should pair non-blocking contextual hints with an optional dismissible inline walkthrough, while preserving SQL Island's **append-only query transcript** option (collapsible/scrollback history) so beginners can reference earlier outputs during multi-step detective or survival quests.

### 7.4 Task Studio, Leaderboards / Quality Score & Security / Persistence
- **ER Diagram & Schema Autocomplete Validation:** SQL Island's `#tablelist` (`VILLAGE (villageid, name, chief)`) omits column types, PK/FK constraints, and visual relationships, and Ace `mode-sql` has zero table/column autocomplete. This strongly validates Draft v1.0's **CodeMirror 6 schema-aware autocomplete** and **React Flow / Mermaid.js interactive ER diagram** (especially in Task Studio's Custom World Mode).
- **Security & XSS Hygiene:** `sqlisland.js:147-189` builds `<table>`, `<pre><code>`, and `.alert-box` HTML via raw string concatenation of `query`, `res.result`, and `res.msg`, and embeds an eager YouTube `<iframe>` that leaks third-party ad/analytics calls (`doubleclick.net`, `google.com`) on page load. Draft v1.0's `DOMPurify` + `remark-rehype` sanitization, React JSX cell rendering (no raw HTML concatenation), and lazy-loaded/privacy-enhanced media embeds cleanly prevent both XSS and unsolicited third-party tracking.
- **Persistence & Auth Robustness:** SQL Island relies on ephemeral server-side PHP sessions and a 10-character Save ID whose client validation is broken (`$('#load_game_id')` missing DOM `id`, `sqlisland.js:89`). Draft v1.0's **IndexedDB guest persistence** (zero-login Act 1 play) backed by **Supabase Auth + `task_solves` proof records** provides durable local progress and cross-device community sync without fragile session tokens.
