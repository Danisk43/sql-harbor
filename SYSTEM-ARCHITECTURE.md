# Harbor Ledger system architecture

**Design proposal · 3 December 2026 · First release: one playable guest investigation**

A ferry has been taken out of service. The player is the dispatcher who must identify which departures need cover. Harbor Ledger gives them an operating schedule, a SQL editor and a dispatch brief. They finish the mission by attaching the affected sailing records and filing a finding. A player who already knows SQL can open the schedule immediately. A beginner can run a worked example on the same data and follow two hints.

Build the first release as a static website with a SQL database running in a dedicated browser worker. The host serves versioned files. The browser runs queries, grades findings and saves progress on the device. This keeps a guest's first investigation playable without an account or a query service. The main technical decision still to validate is whether a browser PostgreSQL engine fits the startup and memory constraints of the target phones.

## 1. What the seven references contribute

The research covers public gameplay captured on 2–3 December 2026, first-party documentation and retained client artifacts. Each linked dossier identifies the replay, source or documentation behind its claims. The proposed architecture uses original ferry operations data, dialogue and missions.

| Reference and evidence | Finding that matters | Decision and release check |
|---|---|---|
| [SQL Island](research/01-sql-island.md) · [captures](research/evidence/sql-island/README.md) | A demonstrated query leads directly into an independent task. A valid result stays visible beside a wrong-column or wrong-row message. The replay established a save-token response but could not confirm restoration. | Let a guest run or skip the example. Keep the attempted grid when grading fails. Verify restoration by reopening a completed mission. |
| [SQL Murder Mystery](research/02-sql-murder-mystery.md) · [captures](research/evidence/sql-murder-mystery/README.md) | Guided and open paths use the same case. A browser SQLite worker runs queries. An empty graded result exposed a comparison error, and the portrait schema was hard to read. | Share one fixture across entry paths, correlate worker responses, accept empty results as a normal grid state and present keys as readable text on phones. |
| [SQL Police Department](research/03-sql-police-department.md) · [captures](research/evidence/sql-police-department/README.md) | Guest cases used a fragment builder and submitted result tables. Its client also contained tagging controls. Generated rows and the limited custom SQL dialect affected reproducibility and query coverage. | Offer optional field insertion in a freeform editor. Introduce evidence attachment as our own mechanic. Author fixed fixtures first and test seeded variants before offering generated practice. |
| [CodinGame](research/04-codingame.md) · [captures](research/evidence/codingame/README.md) | In the programming puzzle, Run showed the consequence of the program's output. Guest Submit opened signup. Separate validators are documented for ranked contests. | Keep exploration and submission separate. Guest submission must reach a verdict. For general drills, run the same SQL against a second fixture with different values. |
| [Schemaverse](research/05-schemaverse.md) · [captures](research/evidence/schemaverse/README.md) | The guide and source connect SQL actions to changed records and an event log. The public replay covered spectator pages. Authenticated dispatch and tick behavior came from documentation. | A successful pilot finding creates a visible dispatch entry linked to sailing IDs. Introduce actual world mutations in a later, deterministic single-player mission. |
| [DataLemur SQL Squid Game](research/06-datalemur-sql-squid-game.md) · [captures](research/evidence/datalemur-sql-squid-game/README.md) | Nine level pages share a structure. The first pairs an example with a graded cell, restores draft SQL and runs PGlite in the page. Its comparer normalizes types and sorts values within rows. | Prototype PGlite in a worker. Preserve types, column positions and duplicate counts. Save the editable example, independent attempt and completion separately. |
| [SQL Noir](research/07-sql-noir.md) · [captures](research/evidence/sql-noir/README.md) | A guest used the schema and SQL workspace, submitted a finding and closed the case. The portrait layout retained editing and results. Guest progress restoration was outside the replay. | Put brief, schema, results, notes and findings in one workspace. Verify equivalent query paths, keyboard navigation and local recovery on a phone-sized screen. |

The findings support a guest campaign with local grading. They leave open the competitors' private validation rules, account reconciliation and production capacity. Harbor Ledger's own benchmarks and tests govern those decisions. [Research index and scope](research/README.md)

## 2. Runtime and deployment boundaries

~~~mermaid
flowchart LR
  Author[Mission author] --> CI[Content checks and site build]
  CI --> Host[Static origin and CDN]
  Host -->|HTML and versioned assets| UI
  Host -->|Worker, engine and mission pack| W
  subgraph Browser[Guest browser]
    UI[Mission workspace] --> C[Session controller]
    C <-->|Typed requests and responses| W[SQL worker and grader]
    W <--> DB[(Disposable mission database)]
    C <--> Save[(IndexedDB saves)]
  end
~~~

| Component | Owns | Boundary |
|---|---|---|
| Site shell and workspace | Direct mission URL, loading status, responsive panels, keyboard controls, results and selection | Renders typed values as text. Keeps the editor usable while the worker is busy. |
| Session controller | Active mission version, editor revisions, worker lifecycle, current request and save state | Sole coordinator for Run, Submit, Cancel and Reset. Accepts a response only for the active mission, request and worker generation. |
| SQL worker | Engine initialization, trusted fixture load, execution, result encoding and grading | One active operation at a time. Rebuilds from the immutable pack after cancellation or failure. |
| Mission pack | Brief, objectives, schema, seed rows, examples, hints, result or evidence contract and debrief | Versioned content consumed by the UI and worker. Each objective declares its grading mode. |
| Save repository | Drafts, notes, pinned records, hint depth, completion receipt and dispatch entry | IndexedDB transactions on the player's device. Working SQL data can be reconstructed from a pack. |
| Build and static host | Content validation, asset digests, compatible engine and pack releases, cache headers and rollback | Deploy an explicit allowlist of generated site assets. Keep research captures and third-party code in the research workspace. |

A TypeScript frontend, a dedicated Web Worker and an in-memory PGlite instance are the proposed starting stack. The worker interface below isolates the engine choice. If the mobile prototype misses the agreed budgets, evaluate worker-based SQLite on the same fixture and document any SQL dialect changes before authoring more missions. The pilot's operating cost comes mainly from static asset delivery, especially the first engine download. A new guest adds browser compute and local storage on their own device.

## 3. One mission from brief to dispatch

**Mission H01 — Cover the morning sailings.** At North Quay, ferry H-17 is unavailable on 12 May 2031 from 08:00 inclusive until 10:00 exclusive, harbor local time. File every *scheduled* departure assigned to H-17 in that interval. A departure exactly at 10:00 can use H-17 again. All data and identifiers below are proposed synthetic fixtures.

| Table | Key and relationships | Fields used in play |
|---|---|---|
| vessels | vessel_id primary key | display_name |
| sailings | sailing_id primary key, vessel_id references vessels | departure_local, origin, status |
| outages | outage_id primary key, vessel_id references vessels | starts_local, ends_local, reason |

Use timestamp values in one declared harbor-local timetable throughout this fixture. A future multi-port time-zone mission would require an explicit zone model. The schema panel shows types, primary keys and joins generated from the same schema used for execution.

| Sailing | Vessel | Departure on 12 May | Origin | Status | Expected finding |
|---|---|---|---|---|---|
| S101 | H-17 | 08:00 | North Quay | scheduled | Attach |
| S102 | H-17 | 09:40 | North Quay | scheduled | Attach |
| S103 | H-17 | 10:00 | North Quay | scheduled | Outside interval |
| S104 | H-22 | 08:30 | North Quay | scheduled | Other vessel |
| S105 | H-17 | 09:10 | North Quay | cancelled | Already cancelled |
| S106 | H-17 | 08:50 | South Quay | scheduled | Other origin |

1. **Open.** The direct URL loads the brief and any saved work. In parallel the worker loads the pinned pack, initializes the database and runs a readiness query. The brief and schema remain readable during startup.
2. **Explore.** An optional example, `SELECT vessel_id, display_name FROM vessels`, introduces the grid. Table and field buttons insert text at the cursor. Running the example leaves the attempt and findings intact.
3. **Investigate.** The guest can filter the timetable directly or join outages to sailings. Hint one points to the vessel assignment and status. Hint two explains the inclusive start and exclusive end. The brief, current SQL and results survive tab changes.
4. **Attach.** The mission declares an attachable column, `sailing_id`, and its source entity. When the result includes that named field and its value resolves to a fixture record, offer “Attach sailing”. Show the canonical record in the findings tray. A result lacking the field remains useful and the UI explains how to include the ID. Pins accumulate across runs.
5. **Submit.** The guest selects “Cover required” as the conclusion and submits the pins. The grader compares the conclusion code and exact set of mission-scoped sailing IDs. A free-text dispatch note is optional. Attaching S103 gives a retry with the working rows and pins preserved. Attaching precisely S101 and S102 passes.
6. **Resume.** A single local transaction records completion and its dispatch entry, “Cover requested for S101 and S102.” Reopening the mission restores both. Filing twice produces one entry. The player can still explore the original timetable after solving.

The dispatch entry records what the player reported. The fixture timetable stays reproducible for replay. Later dispatch missions can teach modifications to the timetable itself.

## 4. SQL execution protocol and feedback

| Request | Worker behavior | Controller behavior |
|---|---|---|
| Init(pack version, generation) | Verify compatibility, seed database, open restricted learner session, run readiness query | Display loading, ready or retry status |
| Run(request ID, revision, SQL) | Execute one permitted read-only statement on the visible fixture | Show a capped preview, column metadata and truncation status. Associate the result with the submitted revision |
| SubmitEvidence(request ID, objective, pins, conclusion) | Resolve canonical records against the pinned pack and evaluate the evidence contract | Show missing or extra evidence guidance or commit the completion receipt |
| SubmitDrill(request ID, revision, SQL) | Execute the captured SQL on each declared fixture and compare against the reference output for each | Keep visible-fixture output and name the failed dimension or fixture characteristic |
| Cancel or timeout | Controller terminates the worker, invalidates its generation and starts a clean instance | Preserve the draft and pins, explain the interruption and allow a retry |

Use read-only database transactions and a least-privileged learner role with access to the mission relations. Trusted initialization uses a separate setup path. Restrict the pilot to one read query, including read-only CTEs, with engine-aware statement handling. Apply bounded execution, result size and row limits in the worker and a wall-clock watchdog in the controller. A worker keeps the UI responsive but still shares device memory. Verify resource limits on real devices before release. Display a previous successful grid as previous output when a new execution fails. Invalidate pending drill verdicts when the submitted draft changes.

**Result contract for drills.** A contract declares ordered column positions, accepted labels or aliases, SQL types, nullability and whether row order matters. Use typed cells with an explicit null tag and lossless integer/decimal representation. Compare unordered rows as a multiset, counting duplicates. For ordered tasks, compare sequences and specify tie-breaking in the prompt. A zero-row result carries its column metadata. A capped preview can still display, but an execution that exceeds the full grading budget returns a size diagnostic. Never grade a truncated prefix. Run reference SQL against every fixture during authoring. Design at least one variant where a visible-fixture constant gives the wrong answer.

**Feedback order.** Report engine or policy failures first, then incompatible columns, missing or extra rows, and finally ordering when the row contents match. Hint text belongs to the objective. Syntax feedback belongs to execution. For investigations, pins and the conclusion determine the grade, so an exploratory query can select extra columns, use a different join, or span several runs.

## 5. Saves, trust and failure recovery

| State | Identity and lifetime | Recovery |
|---|---|---|
| Mission content | Immutable mission ID and pack version, with a fixture digest and engine compatibility version | Load all assets from a compatible release. On a failed download, show Retry and retain saved work. |
| Working session | Local guest, mission, pack version and editor cell. Track draft revision, notes, pins and hint depth. | Save edits after a short debounce and flush on panel change or page hide where available. Show saving, saved or session-only status. |
| Completion | Unique key per guest, mission, objective and contract version, plus accepted evidence and conclusion | Atomically write the receipt and a dispatch entry with the same stable event ID. Duplicate delivery returns the existing receipt. |
| Runtime database and results | One worker generation in memory | Reload rebuilds from seed. Restore drafts and canonical pins, then let the player rerun SQL to regenerate a grid. |
| Changed content | Pack and save format have independent versions | Migrate compatible saves transactionally. On incompatible fixtures preserve old drafts and prior receipts tagged with their version, clear invalid pins in the new attempt and explain why. |

If storage is full or unavailable, keep the current session playable and show “Progress saved for this session only.” Persist a successful submission before displaying a durable saved indicator. For two tabs, use a revision check inside the save transaction. On conflict preserve both draft texts for selection and merge completion by its unique key. Reset editor restores a cell's starter text. Restart mission explicitly confirms which local notes, pins and completion will be cleared, then recreates the fixture for that mission.

**Trust model.** Local grading is appropriate for personal learning. A player controls the browser, including its fixtures and completion receipts. Use same-origin engine and mission assets, render cell values as text, and keep credentials and production records outside the query runtime. Operate the guest pilot with static hosting metrics and local diagnostics. Raw SQL, result rows and private notes stay on the device. If verified rankings become a requirement, add a separate server-authoritative submission service with isolated runners, private fixtures and request quotas. A local completion receipt alone cannot certify a competitive score.

## 6. Authoring, release and operation

A mission author supplies a stable ID, pack version, objective text, learning goal, mode, schema, synthetic fixtures, example, two hints, grading contract and completion text. For investigations the pack includes canonical evidence references and an accepted conclusion code. For drills it includes reference SQL, an ordering policy and at least two datasets. Keep author-only explanations and tests outside the emitted site. Treat every shipped asset as visible to players.

1. **Validate content in CI.** Check pack schema and referential integrity. Seed a clean instance using the proposed runtime. Execute the example, two valid solution paths and deliberate near misses. Fail the build for orphan evidence IDs, ambiguous objectives, nondeterministic ordered results or a wrong query that passes every fixture.
2. **Build a release.** Pin the engine, emit content-addressed engine and pack files and produce a release manifest mapping each mission to compatible assets. Publish immutable files before switching the short-cache entry page. Keep the previous release's assets available for open tabs and rollback.
3. **Smoke-test the deployed preview.** Open a clean browser profile, load the direct mission URL, run a query, get a wrong verdict, solve, reload and resume. Repeat a cold load on a physical target phone. Confirm worker and WebAssembly files are served with the intended content types and cache behavior.
4. **Observe.** Check static-host request errors and asset sizes. A synthetic guest journey measures readiness, first result and save/restore in the published build. Distinguish an engine download failure from initialization, query timeout and storage failures. Keep release ID and fixture digest in diagnostics so a report identifies the exact build.
5. **Recover.** For a broken release, point the entry page back to the last compatible manifest and rerun the guest smoke test. Older clients encountering an unfamiliar save format must preserve that data and offer session-only play. For a bad mission contract, publish a corrected pack version and explicitly decide whether prior completions carry forward.

Once the tab has loaded the complete mission and runtime, ordinary Run and Submit need no network round trip. A cold offline launch would need a tested asset-cache strategy. Treat that as a separate product decision.

## 7. Verification and delivery sequence

| Build step | Demonstration required before proceeding |
|---|---|
| 1. Engine and device prototype | On a named desktop and a representative phone, record browser/device, cold and warm time to ready, transferred bytes, first query latency and timeout-to-ready recovery. Exercise a large result and verify that the editor stays responsive. Set release budgets from these measurements and retest them in CI or on the named devices. |
| 2. Vertical slice of H01 | Ship the six-row fixture in preview. Demonstrate guided and open entry, schema navigation, example reuse, two distinct valid query paths, a wrong conclusion, a boundary-time near miss and an accepted finding. Guest completion never asks for signup. |
| 3. Persistence and accessibility | Reload after editing, after attaching a row, and after solving. Force a failed save, concurrent edit and interrupted run. At 390 × 844 and desktop widths, complete the mission by keyboard, read column keys as text, hear result status announced and reach all controls without a pointer. |
| 4. Release rehearsal | Simulate a missing pack, stale worker response, duplicate Submit and an incompatible content update. Roll back the preview and reopen an existing save. Verify that only the intended assets are publicly shipped. |
| 5. Authored campaign expansion | Add one join investigation and one aggregation drill. Exercise nulls, duplicate rows, swapped columns, numeric versus text values, exact decimals, both empty-result outcomes, ordered ties and differing fixture sizes. Ship new packs through the same pipeline. |
| 6. State-changing dispatch prototype | Start from a fixed checkpoint. Preview an allowed update on a disposable copy. On Submit, replay from the checkpoint, verify intended and untouched records, and commit an action receipt. Rebuild the same final state from accepted actions after reload. Compare a named sailing's before/after values and its event entry. |

Rankings, cross-device sync and a persistent shared simulation each introduce a different source of truth. Add them only when their player experience is selected. Cross-device saves need identity and explicit guest-to-account merging. A shared world needs a server-owned database, an authoritative event order and per-player permissions. Neither is a dependency of the first guest mission.

**Pilot exit criterion.** A new guest on desktop or phone can identify the two affected sailings, understand why the 10:00 departure is excluded, file the finding, close the tab and return to the saved dispatch entry. The build, deployment smoke test and rollback rehearsal must all reproduce that outcome.
