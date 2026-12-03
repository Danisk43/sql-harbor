# Harbor Ledger — unified system architecture

**Design for implementation · 3 December 2026 · Markdown baseline 1.5 · extends Word baseline 1.3**

A guest solves a five-minute ferry puzzle by assembling real SQL. The same city supports an evening of illustrated investigation. Players can later publish their own puzzles, branching missions and mini-worlds, upvote each other’s creations and enter independently scored competitions.

## Contents

1. [Product and release scope](#product-and-release-scope)
2. [City, curriculum and first session](#city-curriculum-and-first-session)
3. [Deployment and trust boundaries](#deployment-and-trust-boundaries)
4. [Engineering modules and technology stack](#engineering-modules-and-technology-stack)
5. [Mission packs and world contracts](#mission-packs-and-world-contracts)
6. [Execution, grading and recovery](#execution-grading-and-recovery)
7. [Saves, accounts and privacy](#saves-accounts-and-privacy)
8. [Task Studio, discovery and moderation](#task-studio-discovery-and-moderation)
9. [Competitive play](#competitive-play)
10. [Platform data model and APIs](#platform-data-model-and-apis)
11. [Publishing, retries and compatibility](#publishing-retries-and-compatibility)
12. [Release engineering and operations](#release-engineering-and-operations)
13. [Delivery gates and change policy](#delivery-gates-and-change-policy)
14. [Technical lessons from seven games](#technical-lessons-from-seven-games)

## Product and release scope

Build an English-language browser game where players use real SQL to investigate a harbor city, solve short puzzles, and publish original missions or puzzles for other players to play and rank. The same mission runtime serves official and community content. A guest can finish the opening case without an account.

### Three releases, one product

| Milestone | Exit condition |
| --- | --- |
| Playable pilot | A guest identifies the arriving ferry’s berth on desktop or phone, files the finding, closes the tab and reopens the saved case. |
| Campaign beta | Players choose leads across the city, complete a daily puzzle, and see decisions reflected in later scenes. Authors ship new cases through a validated pack format. |
| Community launch | A player creates and publishes a mission or puzzle. A different player finds it, plays it, upvotes it and sees the vote counted in discovery. Moderators can withdraw and restore a revision. |

### Decisions carried forward

Use a static TypeScript client, a disposable SQL worker and local saves for play. Add a managed account and publishing service for shared content and ratings. Content rankings are a core product requirement. Player competition is required and uses independently verified results.

Launch in one illustrated harbor city. A ferry arrives from an island the timetable cannot identify. The 18-level, three-act campaign is an expansion target. Device budgets, staffing, operating costs and release dates require prototype measurements.

## City, curriculum and first session

The Ferry to Nowhere opens as a ferry arrives from an island missing from the timetable. A passenger hands the player a ticket from Bell Island. The five-minute arrival puzzle opens the ticket office and newspaper archive. Those leads unlock the shipyard and council records respectively. Each place exposes authored clues in a shared data world.

| Experience | Player action and observable outcome |
| --- | --- |
| Opening arrival | Assemble a query from clickable SQL pieces, inspect matching arrival records, pin evidence and file a finding. Experienced players can type SQL directly. A wrong finding keeps the grid and pins available. |
| Open investigation | Ticket patterns or archive captions can independently identify an old berth. Joining berth history to the current stop list reveals the missing island. Either valid route advances the story. |
| Station puzzle | Lost Property gives five objects and six claimants. Link trips, descriptions and repair records. The answer can leave a claim unresolved when the evidence permits several owners. |
| Branching finale | Restore the old stop or propose a request-stop route. Validate coverage and timetable constraints, store the chosen decision and show its effect in the next dispatch. |
| Community board | Browse by genre, skill, difficulty and rating. Open an immutable revision, play as a guest, then sign in to publish or upvote. Credit the author on the brief and debrief. |

### Progression model

Act I introduces filtering, sorting, date boundaries and evidence. Act II introduces joins, grouping, missing matches and branching leads. Act III adds competing explanations, window functions and an optional state-changing dispatch. Each objective declares prerequisites and emitted story flags. The map derives unlocked locations from accepted events. CI checks that endings remain reachable and that optional leads stay optional.

Use a single-player, turn-based world. The clock advances on explicit story actions. Preserve a checkpoint for replay. A daily puzzle uses a published UTC date and revision so everyone opening it that day receives the same case.

### Campaign releases and saved runs

Build an immutable campaign manifest for each release. Its identity is the digest of its canonical contents. The manifest indexes the scene graph, objective-to-mission revisions, dataset digests, illustration and dialogue bundles, event vocabulary, ending rules and required runtime versions. Check every reference and play both routes in CI before promoting the manifest. A short-lived channel pointer selects the manifest for **new** runs.

At run creation, persist the manifest digest with the run UUID. Every location change, save import, checkpoint replay and ending evaluation loads through that digest. A browser update can read an older supported release. Retain its manifest and transitive assets for the published save-support window. For retirement, ship a tested mapping of old scene/line IDs, events, pins and ending choices to the new release. Migrate a copy transactionally, retain the original and offer restart if no valid mapping exists. If a needed artifact is temporarily unavailable, preserve the run and offer retry. Record the support window and migration coverage before shipping the first breaking release.

### Workspace and accessibility

Keep the brief, editor, example, schema, result grid, hints and findings within one mission URL. On narrow screens use labeled tabs with persistent drafts. Provide keyboard actions, text descriptions of keys and joins, announced results, visible focus, reduced motion and transcripts for audio clues. Move between illustrated locations through English dialogue choices. Offer keyboard-operable SQL pieces with a freeform editor and equivalent grading.

### A ferry arrives from Bell Island

Illustrate a ferry at the quay and a passenger holding a ticket stamped Bell Island. The clerk asks which berth received the island boat. The arrivals table contains vessel, arrival time, berth and ticket batch. The ticket shows batch B17. Exactly one arrival carries B17. Pin that record and name its berth to finish. A wrong berth leaves the evidence visible. Completion opens the ticket office and an archive lead.

A beginner clicks SELECT, a column or *, FROM, arrivals and an optional filter. Each action updates readable SQL. Run returns the real result grid. SELECT * followed by a correct manual identification earns full investigation credit. A separate drill tests a reusable filter across changing ticket batches. Keep the freeform draft intact if it exceeds the builder’s supported syntax.

### Illustrated scene contract and resume point

The scene references the B17 mission pack below. Art belongs to the campaign bundle so Studio can preview the SQL objective independently. Example author-source scene:

```json
{
  "sceneId": "north-quay-arrival",
  "entry": "ticket",
  "backdrops": {
    "quay": {"asset": "quay-morning", "alt": "A ferry is tied beside the quay office."},
    "counter": {"asset": "clerk-counter", "alt": "The clerk unfolds the harbor timetable."}
  },
  "nodes": [
    {"id": "ticket", "kind": "line", "speaker": "Passenger", "art": "quay", "text": "I came from Bell Island. Here's my ticket. Batch B17.", "next": "question"},
    {"id": "question", "kind": "choice", "speaker": "Clerk", "art": "counter", "text": "Which berth received her ferry?", "choices": [{"label": "Read the ticket again", "to": "ticket"}, {"label": "Check the arrivals", "to": "investigate"}]},
    {"id": "investigate", "kind": "objective", "missionId": "bell-island-arrival", "objectiveId": "identify-berth", "onCloseUnsolved": "question", "onEvent": {"bell-island-arrival-identified": "thanks"}},
    {"id": "thanks", "kind": "line", "speaker": "Clerk", "art": "counter", "text": "Berth three. Then she really did come in.", "next": "map"},
    {"id": "map", "kind": "line", "speaker": "Clerk", "art": "counter", "text": "The ticket office keeps the fares. The archivist keeps the old names.", "next": "leads"},
    {"id": "leads", "kind": "choice", "requires": ["bell-island-arrival-identified"], "choices": [{"label": "Follow the fares", "scene": "ticket-office"}, {"label": "Look up the old name", "scene": "newspaper-archive"}]}
  ]
}
```

Persist the current node ID and scene ID with the campaign run. Advancing a line or choosing a destination commits the new cursor before showing the next node. The objective receipt, event and first reaction cursor are one transaction. Reopening a partially read line displays the whole current line and its illustration. Reading the ticket twice costs no points. Keyboard and screen-reader users receive the same clue through the line text. Validate node targets, scene targets, backdrop keys and event names against the pinned manifest.

### Session design and world consequences

Lead with a five-minute puzzle, then offer a roughly twenty-minute case or a return to the illustrated city. Dialogue choices move the player between locations. For public launch, provide a proposed 60–90 minute route with two independent leads, an optional station puzzle and a finale. Save between scenes. Playtest whether newcomers voluntarily follow a second lead and finish an evening route across one or several sittings.

Give decisions local, persistent consequences within a campaign run. Show changed rows, an illustrated before-and-after scene and a short character reaction. A later conversation recalls the decision. Keep alternative endings replayable from a checkpoint.

### First-evening route and consequences

Opening the map reveals place names and marks the two currently available leads. Dialogue gives the player a question to pursue at either location. Times are playtest estimates including reading, experimentation and travel.

| Scene | Entry and question | Player action and persistent consequence |
| --- | --- | --- |
| Quay · 5 min | New run. Where did the island boat dock? | Match ticket batch B17 to berth 3. Save the finding. Open the ticket office and archive in either order. |
| Ticket office · 10–15 min | Arrival identified. Who still uses this route? | Compare weekday sales with school-day dates. Pin the recurring fare and its vessel assignment. The clerk introduces the shipwright. |
| Shipyard · 10–15 min | Clerk introduction. Where did that vessel stop? | Join dated log entries to berth history. An extra stop matches the old School Steps berth. Earn the route evidence needed to open the hearing. |
| Newspaper archive · 10–15 min | Arrival identified. What did residents call the island stop? | Find a caption naming School Steps and a dated map showing its old stop code. The archivist points to the council migration ledger. |
| Council records · 10–15 min | Archive lead. Why was the stop omitted? | Compare old and current stop lists. Identify the missing School Steps record and its blank address. Earn documentary evidence sufficient for the hearing. |
| Station side case · 5–10 min | Any time after B17. Which property can be returned? | Match only defensible claims and save the stationmaster’s reply. Returning to the main case restores the last question and pins. |
| Hearing and return trip · 15–20 min | Either evidence route complete. Which service should run tomorrow? | Restore the historic stop or propose a request stop within the stated timetable limits. Show a timetable diff, a resident’s response and a later dialogue callback. |
    
Completing both routes before filing unlocks an optional comparison of other addressless stops. It reveals a second affected community and an additional service proposal. The two original endings remain available with either route. A quick investigator can finish early; exploring both routes and the station supports the 60–90 minute session. Persist visited scenes, lead flags and the selected proposal per run. CI must traverse each route alone, both lead orders and a reload immediately before the final choice.

### Difficulty and score

Serve beginners, puzzle fans, students, job seekers and analysts on one increasing difficulty ladder. Progress from selection and filters to joins, aggregation, subqueries, CTEs, windows, DML, transactions, schema design, indexes and query planning. Advanced learners can open harder practice directly. Use disposable schema-design labs with catalog assertions for keys, constraints and indexes.

Adjustable scoring default: a solved objective starts at 100 points. Optional hint one costs 10 and clue two costs 20 additional points. Display each cost before reveal, charge once per tier per attempt, and record the charge across reloads. Story dialogue, accessibility support and syntax diagnostics are free. A hinted solve unlocks the same story path.

### Learning evidence and transition to typing

Record **case solved** for the story verdict, **skill demonstrated** for a declared transfer drill passed on changed data, and **score** for the attempt after charged hints. Tag demonstrations with skill, rubric version, scaffolding used and hint depth. Use “independent” only for a qualifying unassisted attempt. Deduplicate achievements across runs and retain their underlying attempts. A manually found B17 row earns full story credit.

| Skill | Likely mistake | Transfer check |
| --- | --- | --- |
| Equality filters | Pick the first visually similar ticket batch | Two missions after B17, type a filter for a different batch without pieces. Change row order and include B170 alongside B17. |
| Joins and missing matches | Drop the records with missing partners | Find absent stops in a different district, including one without a current code. |
| Aggregation | Count sales rows when asked for distinct passengers | Introduce repeat sales to one passenger and verify the requested count on a second fixture. |

Use one text buffer and undo history for pieces and typing. Pieces insert dialect-aware tokens at the selection; encode an apostrophe in a text literal correctly. Removing a clause edits the same buffer and may leave an incomplete draft. Run then gives ordinary syntax feedback. Switching modes never executes, rewrites or discards text. Where a typed join exceeds the builder’s supported grammar, preserve the text and keep freeform editing available. Make example copying an explicit undoable action. Offer full pieces in B17, optional field suggestions on the next filter, then a blank transfer cell with help available. Test keyboard-only insertion, deletion, undo across modes, quoted values, reload and unsupported joins.

## Deployment and trust boundaries

```mermaid
flowchart LR
    CDN["Static origin and CDN"] --> UI
    subgraph Guest["Player browser"]
        UI["City, editor and Studio"] --> SC["Session controller"]
        SC <--> W["SQL worker and grader"]
        W <--> DB["Disposable PGlite database"]
        SC <--> IDB["IndexedDB saves"]
    end
    UI --> API["Authenticated platform API"]
    API --> PG["Platform PostgreSQL"]
    API --> OBJ["Revision and asset storage"]
    PG --> D["Trusted job dispatcher"]
    D --> V["Publish validator"]
    D --> C["Competition verifier"]
    V --> H["Trusted completion handler"]
    C --> H
    H --> PG
    H --> OBJ
```

| Component | Responsibility and trust boundary |
| --- | --- |
| Static origin / CDN | Serve HTML, hashed client assets, worker, pinned engine and approved public packs. A short-lived manifest points to compatible revisions. A public pack is inspectable by any player. |
| Browser shell | TypeScript with a static React build and CodeMirror SQL editor. Render the map and workspace. A session controller owns requests, worker generation, editor revision, pins and save status. |
| Dedicated worker | Initialize in-memory PGlite from a pinned pack. Separate trusted setup, restricted learner execution and grading. Keep credentials, account tokens and private platform data out of the worker. |
| Local repository | IndexedDB holds drafts, receipts and campaign events. Reconstruct the disposable SQL database from the pack and checkpoint. A query result can be regenerated. |
| Platform service | Managed PostgreSQL and authentication, with server-side API/RPC handlers. Own published versions, access policies, moderation and votes. Use object storage for immutable packs and optional media. |
| Validation worker | A queued service validates submitted content in a disposable, resource-limited environment. Only approved outputs enter public storage. A separate verifier confirms competitive submissions before standings update. |

### Request lifecycle

Open loads the brief and saved draft while the worker initializes. Each request includes mission revision, worker generation and request ID. Run also captures the editor revision. The controller accepts only matching replies. Label older grids by revision. Submit captures pins or SQL in an immutable attempt and ignores a stale grading response after an edit.

Cancel or watchdog expiry terminates the worker. The controller increments its generation and rebuilds from the same pack. The learner keeps their draft and pins. Classify failures as download, initialization, policy, syntax, resource, grading or save errors. Offer a retry appropriate to that stage.

### Engine decision

Measure the pinned PGlite build with the real editor and mission on a representative phone. Record transferred bytes, cold and warm readiness, first query, peak memory where measurable and cancel-to-ready time. If budgets fail, trial worker-based SQLite on the same fixtures and document dialect differences before expanding the curriculum.

## Engineering modules and technology stack

Use one TypeScript workspace and a modular monolith for the community API. Deploy the static client independently. Run untrusted SQL in disposable execution environments. A single maintainer can change a mission, grader and UI in one reviewed change while deploying the affected components independently.

| Module | Owns and exposes |
| --- | --- |
| contracts | Versioned JSON Schemas for mission packs, worker messages, verdicts and receipts. Generate TypeScript types from these schemas. Validate incoming JSON at runtime. Include old-format examples in the compatibility suite. |
| game and grading | Pure functions evaluate typed rows, evidence, hints and world transitions. Pass the pinned contract, fixture identity and prior state explicitly. Keep rendering, clocks, storage and cloud calls in adapters. |
| session and web | The session controller coordinates Run, Attach, Submit and Cancel through an engine port and a save repository. React components render state and dispatch actions. The builder and editor share draft ownership. |
| runtime adapters | The browser worker implements the engine port. IndexedDB implements local saves. A server-side engine adapter uses the same fixtures and grader. Bind concrete adapters at application startup. |
| platform | Organize API code into identity, authoring, catalog, feedback, voting and contests. Each module owns its writes. Discovery reads projections. Use database constraints for ownership-scoped uniqueness and transactions for multi-record effects. |
| jobs and content | Trusted job coordination owns leases and receipts. Disposable runners execute bounded work. Official packs, examples, illustrations and fixtures live in content/official; creator content enters through Studio validation. |

### Dependency rule

Web and Studio call session use cases. Session and adapters depend on contracts and domain rules. Domain packages import neither UI nor provider SDKs. Enforce package exports and restricted imports in CI. Keep private contest fixtures outside every browser dependency graph and public release manifest.

| Stage / layer | Recommended implementation and reason |
| --- | --- |
| Pilot • web | React, strict TypeScript, Vite and CSS Modules. Use semantic HTML for dialogue, evidence and the map’s location list. Load illustrated scenes as responsive WebP assets. A static build suits versioned, browser-executed missions. |
| Pilot • SQL | CodeMirror 6 with SQL support, clickable React controls, a dedicated Web Worker and in-memory PGlite. Use a distinct module worker entry point. Load WASM and engine assets from the release origin. Pin the same PGlite version across practice and validation. |
| Pilot • saves | IndexedDB through the idb library. A single read-write transaction covers a completion and its world event. JSON Schema and Ajv validate packs and wire messages. A service worker becomes relevant if cold offline launch enters scope. |
| Pilot • delivery | pnpm workspaces, pinned Node.js LTS and a committed lockfile. GitHub Actions builds the static bundle and Cloudflare Workers Static Assets serves it. Configure direct mission URLs, immutable asset caching and same-origin worker/WASM delivery. |
| Community • API | Supabase Auth, PostgreSQL, Storage and TypeScript Edge Functions. Keep use cases in provider-independent modules. SQL migrations define constraints, row-level security and ranking views. Store pack bodies in object storage and publication pointers in PostgreSQL. |
| Community • runners | Google Cloud Run Jobs with pinned Node.js OCI images for publish validation and competitive verification. A trusted dispatcher claims durable PostgreSQL jobs. Scale execution concurrency against measured cost, queue delay and job limits. |
| Quality | Vitest for domain and contract tests, Playwright for browser flows, axe-core for automated accessibility checks, and real-device keyboard, screen-reader and memory checks before release. |

Record exact package and engine versions when scaffolding. Test the worker build, content security policy and engine startup on a physical target phone before committing to the dialect. The pilot needs only static hosting. Activate platform and runner accounts when building community features.

[Vite guide](https://vite.dev/guide/) · [PGlite runtime](https://pglite.dev/docs/about) · [Cloudflare hosting guidance](https://developers.cloudflare.com/pages/framework-guides/)

### Suggested dependency layout

```text
apps/web             City, SQL workspace and Studio routes
packages/contracts   Pack schemas, messages and version compatibility
packages/game        Story progression, scoring rules and state transitions
packages/grading     Typed result, evidence and state comparators
packages/runtime     PGlite adapter and dedicated worker entry
services/platform    Identity, publishing, feedback, voting and contest handlers
services/validator   Job coordination and publish-validation entry point
services/verifier    Competitive execution entry point and receipt contract
content/official     Mission sources, synthetic fixtures and author tests
infra                Schema migrations, release manifests and deployment config
```

## Mission packs and world contracts

Represent a mission as a versioned manifest plus immutable assets. The authoring schema accepts a short single-objective puzzle and a mission with several objectives. Both use the same loader, grader and publishing path.

| Manifest group | Required behavior |
| --- | --- |
| Identity | Stable task ID and slug, immutable revision ID, schema version, engine compatibility, author, source, title, summary, category, skill tags, difficulty, language and attribution. |
| Data and assets | Pin dataset and fixture revisions, schema, seed, asset digests and resource limits. Derive the player-visible schema from the executable schema. Attach text alternatives and transcripts to media. |
| Objective | Stable objective ID, prompt, learning goal, grading mode, contract version, optional example, progressive hints and debrief. Describe columns, evidence entities or state invariants according to mode. |
| World and progression | Location ID, prerequisite flags, next objectives, story choices, accepted events and ending conditions. Scope community flags to the author’s mission. Official campaign progression uses official namespaces. |
| Author package | Reference SQL or expected evidence, positive paths, deliberate near misses and variant fixtures. Emit only assets required by the selected play mode. Store genuinely private verifier fixtures separately. |

### Worked contract • H01, Cover the morning sailings • follow-up dispatch

From North Quay on 12 May 2031, find scheduled departures assigned to H-17 from 08:00 inclusive to 10:00 exclusive, harbor local time. Tables are vessels, outages and sailings. Each sailing has a stable ID, vessel, departure time, origin and status. The optional example lists vessel IDs and names.

The evidence contract accepts conclusion COVER_REQUIRED and exactly S101 at 08:00 and S102 at 09:40. S103 at 10:00, S104 on H-22, cancelled S105 and South Quay S106 each test a distinct mistake. A submission containing S103 gets boundary feedback. A successful receipt emits one dispatch event referencing S101 and S102.

Correctness review compares the player-facing prompt, reference solution and seed rows. For the midnight-smuggler example from the platform draft, add a clue identifying the vessel and aggregate all its logs. Under the supplied rows V-404 totals 21,400.75 kg. Filtering its logs to South Dock before summing would reward the wrong answer.

### Two complete author-source reference packs

Each JSON object below contains the prompt, schema, fixtures, grading rule, worked example, hints, debrief and test cases for one objective. The compiler binds the named engine profile to the release lockfile, computes content digests, namespaces community events and separates author tests from runtime assets. These examples need no external media. The limits are proposed fixture settings for prototyping.

#### Official mission • The ticket from Bell Island

```json
{
  "schemaVersion": 1,
  "missionId": "bell-island-arrival",
  "slug": "bell-island-arrival",
  "revision": 1,
  "source": "official",
  "author": "harbor-team",
  "title": "The ticket from Bell Island",
  "summary": "Your ticket reads B17. Attach its arrival and name the berth.",
  "kind": "mission",
  "category": "investigation",
  "difficulty": "beginner",
  "language": "en",
  "tags": ["select", "where"],
  "attribution": "Original synthetic training data and text; example author attribution retained on remix.",
  "engineProfile": "harbor-postgres-1",
  "location": "quay",
  "requires": [],
  "media": [],
  "limits": {"maxSqlBytes": 8192, "maxRows": 100, "maxResultBytes": 32768, "maxQueryMs": 2000},
  "dataset": {"id": "bell-island-arrival-data", "revision": 1, "schemaSql": "CREATE TABLE arrivals (arrival_id TEXT PRIMARY KEY, vessel TEXT NOT NULL, arrived_at TEXT NOT NULL, berth TEXT NOT NULL, ticket_batch TEXT NOT NULL);", "fixtureSql": {"visible": "INSERT INTO arrivals VALUES ('A015','Heron','08:30','BERTH_3','B16'),('A016','Swift','08:36','BERTH_1','B170'),('A017','Lark','08:40','BERTH_3','B17');"}},
  "objective": {"id": "identify-berth", "contractVersion": 1, "mode": "evidence", "goal": "Identify a record from an exact ticket batch.", "prompt": "Your ticket reads B17. Attach its arrival and name the berth.", "exampleSql": "SELECT vessel, berth FROM arrivals", "hints": [{"cost": 10, "text": "Compare the entire ticket batch."}, {"cost": 20, "text": "Include arrival_id so you can attach the matching row."}], "contract": {"entity": "arrivals", "primaryKey": "arrival_id", "expectedIds": ["A017"], "conclusion": "BERTH_3", "choices": ["BERTH_1", "BERTH_3"]}, "debrief": "The Lark docked at berth 3. The clerk and archivist each recognize something on your ticket.", "eventOnPass": "bell-island-arrival-identified"},
  "authorTests": {"referenceSql": "SELECT arrival_id, berth FROM arrivals WHERE ticket_batch = 'B17'", "alternativeSql": "SELECT * FROM arrivals", "nearMiss": {"pins": ["A015"], "conclusion": "BERTH_3", "why": "Correct berth, wrong ticket batch."}}
}
```

For the alternative solution, run the full-table query and manually pin A017. The evidence and conclusion decide the verdict. Accept A017 plus BERTH_3, reject A015 plus BERTH_3 and reject A017 plus BERTH_1.

#### Community puzzle • The station shelf

```json
{
  "schemaVersion": 1,
  "missionId": "station-unclaimed",
  "slug": "station-unclaimed",
  "revision": 1,
  "source": "community",
  "author": "example-creator",
  "title": "The station shelf",
  "summary": "Return only item_id for each unclaimed item on the blue shelf. claimed is 0 for unclaimed and 1 for claimed. Any row order is fine.",
  "kind": "puzzle",
  "category": "station",
  "difficulty": "beginner",
  "language": "en",
  "tags": ["select", "where"],
  "attribution": "Original synthetic training data and text; example author attribution retained on remix.",
  "engineProfile": "harbor-postgres-1",
  "location": "station",
  "requires": [],
  "media": [],
  "limits": {"maxSqlBytes": 8192, "maxRows": 100, "maxResultBytes": 32768, "maxQueryMs": 2000},
  "dataset": {"id": "station-unclaimed-data", "revision": 1, "schemaSql": "CREATE TABLE items (item_id TEXT PRIMARY KEY, shelf TEXT NOT NULL, claimed INTEGER NOT NULL CHECK (claimed IN (0,1)));", "fixtureSql": {"visible": "INSERT INTO items VALUES ('I1','blue',0),('I2','blue',1),('I3','red',0);", "variant": "INSERT INTO items VALUES ('I4','blue',0),('I5','blue',0),('I6','green',0),('I7','blue',1);"}},
  "objective": {"id": "find-available", "contractVersion": 1, "mode": "result_set", "goal": "Combine two predicates and return the requested column.", "prompt": "Return only item_id for each unclaimed item on the blue shelf. claimed is 0 for unclaimed and 1 for claimed. Any row order is fine.", "exampleSql": "SELECT shelf, claimed FROM items", "hints": [{"cost": 10, "text": "Check shelf and claimed together."}, {"cost": 20, "text": "Use AND to require both conditions."}], "contract": {"columns": [{"name": "item_id", "type": "text", "nullable": false}], "ordered": false, "expectedRows": {"visible": [["I1"]], "variant": [["I4"], ["I5"]]}}, "debrief": "Only unclaimed blue-shelf items go onto the collection list.", "eventOnPass": "station-items-found"},
  "authorTests": {"referenceSql": "SELECT item_id FROM items WHERE shelf = 'blue' AND claimed = 0", "alternativeSql": "SELECT item_id FROM items WHERE claimed IN (0) AND shelf IN ('blue')", "nearMiss": {"sql": "SELECT item_id FROM items WHERE shelf = 'blue'", "why": "Includes an item already claimed on each fixture."}}
}
```

In Studio, import the station data as an approved starter dataset for Quick Query. Preview the visible fixture, submit the reference and alternate query on both fixtures, and verify that the near miss fails. Auto-publish revision 1. A second account plays and upvotes it. Fix a spelling error in the debrief as revision 2 and retain its rating edition. A player remixes revision 2, changes the requested shelf and supplies new expected rows. Validate it as a new mission with its own edition, zero initial votes and a credit to the source revision.

## Execution, grading and recovery

| Mode | How to decide an outcome |
| --- | --- |
| Evidence | Resolve pins against canonical records in the active revision. Compare the exact ID set and conclusion, or one of the explicitly accepted alternatives. Allow pins from several queries and retain them on retry. |
| Result set | Run captured SQL against every declared fixture. Compare ordered column positions, allowed aliases, type and nullability. Preserve exact integers and decimals. Compare unordered rows as multisets and ordered rows as sequences with a stated tie-break. |
| State assertion | From a clean checkpoint, preview an allowed change in a disposable copy. On Submit replay the change, check intended records, unaffected records and constraints, then append an accepted action. Rebuild by replay after reload. |
| Optimization | First establish result correctness. Optional medals use a pinned engine, dataset, statistics and plan rubric. Explain estimates and acceptable alternative plans. Keep device timing out of public scoring. |

### Result nullability and equivalent projections

In a result-set drill, `nullable: false` rejects an actual SQL NULL in that output column. Use field metadata to check position, type and accepted label. Missing driver metadata about whether an expression *could* produce NULL has no bearing on the verdict. For zero rows, check the field contract and expected cardinality. Schema-design labs that ask for a declared NOT NULL constraint instead inspect the database catalog.

**Pinned-PGlite acceptance test.** On the station fixture, run the same qualifying filter with each of these projections. Direct `item_id` and `item_id || '' AS item_id` must both pass. Replacing the projection with `NULL::text AS item_id` must fail for a returned row. On a fixture with no qualifying items, the empty result from the expression must pass with one text field named item_id. An empty result with the wrong field name or type must fail. Exercise the actual driver decoding path in the browser and server adapters.

### Worker protocol

| Operation | Input | Success or recovery |
| --- | --- | --- |
| `Init` | Release ID, mission revision, worker generation | Verify pack and engine compatibility, seed, run a readiness query, then emit Ready. |
| `Run` | Request ID, cell and draft revision, one SQL statement | Return typed fields, preview rows and truncation flag. Keep mission progress unchanged. |
| `SubmitEvidence` | Objective, conclusion code and mission-scoped IDs | Resolve canonical rows, compare the declared set, return a diagnostic or event payload. |
| `SubmitDrill` | Captured SQL, contract version and request ID | Evaluate each fixture within the full grading budget. Return the failed dimension or accepted result. |
| `Cancel` | Active worker generation | Controller terminates the worker, retains draft and pins, increments generation and reseeds. |

### Runtime enforcement

Use a learner role and read-only transaction for investigation and drill queries. Validate a single statement using dialect-aware parsing, including CTEs, and restrict accessible relations and functions. Authorize writes only to named tables and operations for mutation objectives. Disable extension loading and external access for learner and community content.

Cap input bytes, execution time, produced rows, encoded result bytes and preview size independently. Terminate and recover on budget exhaustion. The grader must see a complete bounded result. When results exceed the grading budget, return an actionable size diagnostic. Empty results retain column metadata and can pass.

### Feedback and content tests

Report execution errors first, column mismatch next, then missing or extra rows and finally row order. Apply numeric tolerance only when an objective explicitly requests approximate numbers. Keep text whitespace, NULL and duplicates meaningful. Where a player can choose among several valid outcomes, validate the declared constraints.

Every published drill needs a visible fixture and a variant that changes values or cardinality. Run reference SQL, two valid approaches where available and authored near misses. Include duplicate rows, NULL, empty outputs, swapped columns, precision and boundary times. A second local fixture tests generalization. Competitive verification requires private fixtures and independent execution.

This integration trace connects the seven design decisions to the first guest session. Use the same messages for the Studio preview and the published game so an author can reproduce a player’s verdict.

| Boundary | Message, ownership and result |
| --- | --- |
| Pack → session | Open resolves a compatible release, pack revision and fixture digest. Load dialogue, the arrivals schema, the B17 objective and any local draft. Present the illustrated quay while the worker initializes. |
| Editor → worker | Run carries the request ID, worker generation, cell ID, draft revision and SQL text. The controller keeps the editable copy. The worker executes one allowed query and returns typed fields, positional rows and truncation status. |
| Grid → findings | Attach carries the revision, entity kind and row identifier. Resolve the canonical arrival against the pinned fixture. Save it independently of the grid so players can combine evidence from several queries. |
| Findings → grader | SubmitEvidence captures the objective, evidence IDs and selected berth. The worker evaluates the contract and returns a verdict with a diagnostic code or accepted event payload. Wrong answers leave the draft, pins and notes available. |
| Receipt → city | For a pass, one IndexedDB transaction persists the receipt and an arrival-identified event keyed to the campaign run. The city reads the event to unlock the archive and ticket office. A failed write shows session-only progress. |
| Practice → platform | A signed-in query attempt or a guest play explicitly claimed after sign-in can register a played revision for an upvote. Send the play metadata required for eligibility. Public competitive scores use a separate authenticated submission and verified receipt. |

### End-to-end release exercise

Open a fresh browser, find B17 with the builder, pin the arrival, and cancel a second query. Recover the worker, submit a wrong berth, then the correct one twice. Reload and follow the archive lead. Assert one saved pin, one completion, one world event, unchanged competitive standings and an accessible verdict at each submission.

Repeat the case from a creator draft and its auto-published revision. Compare the fixture digest and grading contract. The same input must reach the same verdict. A credited remix receives its own identity, saves and votes.

## Saves, accounts and privacy

| Record | Identity, recovery and conflict rule |
| --- | --- |
| Working session | Key by guest, campaign run, mission revision, objective and editor cell. Store SQL, notes, hints, pins and revision. Debounce edits and attempt a flush on panel change. Display saved status only after a successful write. |
| Completion | Use the same receipt identity locally and in the cloud: owner, campaign run, mission revision, objective and contract version. Insert the receipt and event in one transaction. A duplicate retrieves that run’s receipt. A new run can unlock the archive again. Keep a separate learning achievement keyed by player, skill and rubric version. |
| Checkpoint | Store accepted actions in deterministic order plus the base pack digest. Rebuild on load. Restart creates a new run after confirmation. A separate editor reset restores only starter SQL. |
| Upgrade | Migrate compatible saves transactionally. Retain old drafts and receipts on incompatible changes. Re-resolve pins, explain invalid ones and allow the learner to reopen a retained revision when available. |
| Account linking | Generate a local guest ID. On explicit import after login, preserve the guest run UUID and bind it to the account. Merge receipts by the shared run-scoped key, preserve conflicting drafts as copies and ask which conflicting story branch to continue. Label imported completions as local reports. |

### Failure and offline behavior

Concurrent tabs compare revisions inside the write transaction. Keep both draft texts on conflict. If storage is full or blocked, continue in memory with a visible session-only indicator. A loaded mission can run without a connection. Cold offline launch requires an independently tested service-worker cache of the shell, engine and complete pack.

### Privacy by feature

In guest play, drafts, query results and notes stay on the device. Signing in can sync chosen progress. Public solutions require explicit sharing and link to the solved revision. Account deletion removes private saves and identity links according to a published retention policy. Apply the source and asset lifecycle below to public creations.

Collect aggregate readiness, error class, save failures, pack revision and completion checkpoints. Exclude raw SQL, result cells and notes from default telemetry. An optional AI hint sends only the fields disclosed at the point of use, under rate and spend limits. Authored hints support the full campaign independently.

## Task Studio, discovery and moderation

Player contribution and player ranking are required for the community launch. A creator selects Mission or Puzzle, chooses a starter dataset, writes objectives, adds hints and expected outcomes, then plays the draft in a fresh sandbox. Multi-step missions use the same editor with additional objectives and prerequisite links.

### Publishing workflow

Quick Query uses approved datasets. Custom World later accepts bounded schema definitions and synthetic CSV or seed data. Validate content type, size, relationships, rights declarations, markdown and media. Keep raw uploads private. Limit author-supplied SQL and media processing to isolated jobs with time, memory and output limits.

Submit creates an immutable pending revision and queues validation. Recheck the schema and seeds, run the reference and counterexamples, compare repeated runs under the ordering policy, verify accessibility metadata and reject unreachable objectives. Once every automated gate passes, immediately publish, including first-time submissions. Publication atomically switches the public pointer to the approved revision. Failed jobs return specific author feedback and can retry safely.

### Publishing from forms without writing SQL

| Input | Writer’s Studio control | Artifact and validation |
| --- | --- | --- |
| Evidence and conclusion | Pick an approved dataset, browse example records, pin the correct records and choose or write a conclusion label. | Studio records stable entity keys and a conclusion code in a positive test. The writer supplies the prompt, hint text and debrief. |
| Plausible mistake | Play the preview, deliberately pick the wrong record or conclusion, then explain the mistake in one sentence. | Studio saves a negative test and checks that the grader rejects it. Preview also checks the positive submission after reopening from a fresh seed. |
| Result-set drill | Choose a supported drill template, select fields, conditions and ordering, then confirm expected rows on each fixture. | The template emits the reference and alternate SQL and their test fixtures. The writer independently confirms outcomes and records a failing example. |
| Custom SQL drill | Owner enters reference and alternate SQL or incorporates a technical contributor’s suggestion from the mailbox. | Use the same automated gate. Show the owner which fixture failed, with expected and actual results. Only the owner can change the draft. |

For evidence missions, the gate accepts recorded positive and negative actions directly. Studio can generate an exploratory preview query from the selected dataset. Require the SQL pair only for result-set drills. In the creator acceptance test, ask a first-time writer to build and auto-publish a station evidence puzzle entirely through forms, then have another account solve and upvote it.

### Fairness checks and disputed verdicts

Require an independently stated expected outcome and an author explanation of one plausible wrong answer. For drills the automated gate compares the reference and alternate SQL against those outcomes, and confirms the near miss fails at least one fixture. For investigations evaluate positive and negative pin/conclusion pairs. Expose a player-readable “Why this answer?” after solve. These checks run automatically with every new revision.

Feedback goes to the owner’s mailbox; a player can also report a grader dispute without solving. Show “Under review” when a moderator opens a dispute, link the affected revision and retain its evidence. Quarantine a demonstrably broken revision from new starts. The owner publishes the fix through the same gate. Preserve legacy completion receipts and identify their version. Carry forward credit only after an explicit compatibility decision; otherwise offer a fresh attempt while keeping the original history visible. For a withdrawn task, show status and any replacement in the player’s library.

### How players rank missions and puzzles

Eligibility default — an authenticated player can give one upvote after a recorded play with a query attempt. After guest Run, save a random play ID and revision locally. Offer “Claim this play and upvote” after sign-in. POST /plays/claim binds that ID to one account idempotently; a second tab gets the same eligibility. Store only the revision, attempt indicator and claim metadata. This self-reported record qualifies for a vote and never for competition. Authors cannot rate their own work. The server enforces eligibility, uniqueness and rate limits. An upvote can be withdrawn. A completion in this model is player-reported; show that distinction in product language.

Show three shelves: Most Upvoted, Trending This Week and Newly Published. Count active unique upvotes; ties use publication time then stable ID. Trending counts active upvotes first granted in the last seven days. Retain the original grant time on withdrawal and reinstatement to prevent refreshes. Separate mission and puzzle filters and surface difficulty and skill tags.

Attribute upvotes to a rating edition. The owner classifies an edit at submission. Cosmetic edits to presentation or debrief spelling may retain the edition. Prompt, clue, fixture, correctness or scoring changes default to a fresh edition; changing “before” to “at or before” changes meaning even if SQL stays identical. Offer a moderator-reviewed edition correction after publication. Preserve votes as originally cast and audit any reassignment or rank rebuild. Creator pages show published works and distinct players reached across them. Keep creator ranking secondary to content discovery. Defer composite quality weights until actual voting behavior can be measured.

### Moderation

Players may flag a broken prompt, unsafe upload, attribution problem or misleading solution even if they cannot finish. Deduplicate reports per player and revision. A moderator may quarantine, withdraw, restore or request changes. Record every decision. Quarantine removes the revision from feeds and serving eligibility, including direct links; already downloaded assets may persist locally.

### Visibility states and publication races

Use one revision lifecycle and separate moderation holds scoped to revision, mission or asset. Compute effective access on every catalog, content, remix and vote request. An active hold takes precedence over owner visibility and publication state. A hold on an asset applies to revisions whose dependency graphs include it.

| Effective state | Discovery | Direct link and existing save | Remix | Upvote |
| --- | --- | --- | --- | --- |
| Draft / validating / failed | Hidden | Owner preview and job diagnostics | Owner can duplicate draft | Closed |
| Published | Listed | Play or resume pinned revision | Open with credits | Open to eligible players |
| Under review, still playable | Listed with review label | Play or resume with status | Open with review label | Open |
| Owner-unlisted | Hidden | Known link and saves still work | Open under grant | Closed to new upvotes; allow withdrawal |
| Quarantined | Hidden | Status page; preserve local work, deny fresh delivery | Closed | Closed to new upvotes; allow withdrawal |
| Withdrawn | Hidden | Status and replacement link; retain historical receipt | Closed to new forks | Closed to new upvotes; allow withdrawal |

Moderators open or clear reviews and holds. The owner can unlist or withdraw. Restoring from quarantine re-evaluates all remaining holds and the underlying lifecycle. Private draft access still requires ownership. Already downloaded copies follow the offline limitations described below.

At publish commit, serialize on the mission and relevant moderation/dependency versions, recheck the lease, candidate digest and all applicable holds, then advance the pointer. A mission-wide hold or shared-asset hold blocks a passing revision 4; a hold confined to revision 3 permits a clean revision 4 to publish. If the hold commits just after publication, it immediately overrides serving eligibility, including cached feeds. Retain validation results and recheck them for freshness on release of a hold. Test both commit orders at all three scopes plus owner-unlisting during validation; a late job must never silently relist an unlisted mission.

### Creation and attribution

Launch the Community Board at the harbor station. Start with single puzzles and branching missions using approved datasets. Provide form-based dialogue, clue and outcome editors for writers plus SQL authoring for technical creators. Add synthetic CSV tables and licensed illustrations after validation support ships. Later add audio with transcripts and creator mini-worlds with namespaced locations, objectives and extension points.

Only the owner edits a puzzle. Collaborators send suggested changes through a private, revision-linked creator mailbox. The owner decides what to apply. An authenticated player can fork a published revision into a separately owned remix. Preserve source revision, parent world and immutable attribution through every generation; show the original creator and contributors on play and sharing pages. Require the platform remix grant at publication and validate eligibility of imported assets.

Add remix_parent_revision, rating_edition_id and attribution records. POST /revisions/{id}/remix creates an owned draft. POST /revisions/{id}/feedback delivers to the owner; only sender and owner can view the exchange. Rate-limit, block and report abusive messages. Moderator quarantine remains a distinct operation from editing someone else’s work.

### Source withdrawal and asset dependencies

Record the immutable source revision, credit display preference, licensed asset digest and dependency edges on publication. Disclose the reuse grant to the author before first publish. Proposed product default: on account deletion, remove private contact data, use the agreed public credit or “Former creator,” and retain a minimal source tombstone for credited remixes. A voluntary unlisting removes the source from discovery; existing remixes may remain available under the applicable grant. If rights are disputed or an asset is withdrawn for cause, quarantine the affected asset and dependent public revisions, notify current owners and accept replacements through automatic validation. Restore only the revisions whose dependency checks pass. Confirm the actual grant and retention terms before accepting public uploads.

## Competitive play

Start with one asynchronous weekly SQL challenge, separate from community upvotes. Publish rules, UTC deadline, allowed hints and scoring version. A signed-in entrant starts a server-issued attempt. Reveal charged hints through the service and persist them before returning the clue. Send final SQL to an isolated verifier with private fixtures, pinned engine and bounded resources. Disclose this transfer before entry.

Keep challenge, entrant, attempt, hint ledger and verifier receipt records. Start, reveal and submit are authenticated, idempotent actions. Score the earliest submitted passing entry per entrant under the published hint policy. Allocate a strictly increasing sequence within the entrant and challenge at server acceptance. Serialize hint reveals with acceptance, snapshot charged hints per submission and reuse the same sequence on an idempotent retry. Award equal rank for equal points. Practice replays remain available. Test duplicate submissions, timeouts, late entries, ties, hint persistence and leaderboard rebuild from receipts.

Use server receipt time to determine whether a submission arrived before the deadline. Allow an eligible queued submission to finish after the deadline. Each submission keeps its immutable hint snapshot. Later hints affect later submissions. Persist one logical submission across network retries. A verifier infrastructure error can retry without consuming a new player attempt. Show standings as provisional until all on-time submissions have a terminal result.

If entry 2 passes before entry 1 finishes, hold the result provisional. If entry 1 later passes, use its score; if it fails grading, use entry 2. An infrastructure error stays retryable and cannot be treated as a wrong answer. After retries are exhausted, hold the affected standings for operator resolution or a documented competition-wide ruling. Rebuild from server sequence, snapshots and receipts; processing order must produce identical standings.

### Submission intake during a spending pause

Separate durable intake from paid execution. Before the published UTC cutoff, authenticate the entrant and enforce per-entrant and total intake quotas. In one database transaction, store the submitted SQL under private access, the server receipt timestamp, sequence, policy version, hint snapshot and idempotency key. Acknowledge only after commit. A retry of an already accepted request returns its original receipt even after the deadline. Reserve runner budget later when dispatching; while spending is paused, display “Received — awaiting verification.” On-time receipts remain eligible and standings stay provisional.

Set and publish intake quotas and the interruption rule before opening each challenge. An individual exceeding their quota receives a clear rejection. If the platform must close intake globally, announce the start of the outage and return an unavailable response without issuing receipts. Proposed default: reopen for the lost entry time, publish one revised UTC deadline for everyone, and retain all previously accepted entries. If the event cannot reopen or verification cannot finish within its advertised resolution window, cancel competitive scoring for the whole event and preserve practice access. Exercise intake during a zero-runner-budget interval, an idempotent retry after cutoff and a global closure. No paid execution may start without the configured ceiling and an available reservation.

## Platform data model and APIs

Use managed PostgreSQL with authenticated identities and row-level policies. The API derives author and voter IDs from the session. Public reads include only published, eligible revisions. Worker and moderator credentials are server-only. Bind queries through parameterized calls.

| Entity / key | Minimum fields or invariant |
| --- | --- |
| profiles, datasets | Profile ID, public handle, role. Dataset revision, owner, schema digest, approved public artifact and attribution. |
| tasks, revisions | Stable task ID, owner, kind, slug, current revision. Revision ID, parent, task ID, lifecycle state, immutable spec digest, dataset reference and timestamps. |
| jobs, reports, audit | Validation job unique per revision and validator version. Reports key on reporter and revision. Moderation actions record actor, reason, old state and new state. |
| plays, completions | Authenticated play ID and revision. Completion unique by player, campaign run, revision, objective and contract. Store each run event once and upsert separate cross-run achievements by player, skill and rubric version. Record trust level and server timestamp. Competitive verification references a separate verifier receipt. |
| votes, ranks | Upvote key on player and rating edition, with played revision, active flag, first-grant time and update time. Aggregate by edition and window. Distinct creator reach counts unique players across eligible tasks. |
| saves, solutions | Private, versioned account saves with optimistic concurrency. Public solution text has explicit visibility, author and revision. Default visibility is private. |

### API contracts

GET /tasks accepts kind, tags, difficulty, sort and cursor. GET /tasks/{slug} returns the current published revision. GET /revisions/{id} supplies a manifest and asset digests after checking visibility. GET /rankings returns a cursor and calculation timestamp.

POST /drafts creates a task. PATCH /drafts/{id} requires an expected revision. POST /drafts/{id}/publish returns 202 and a validation job ID. GET /jobs/{id} returns validation findings to the owner. POST /plays and POST /completions record revision-scoped play. PUT or DELETE /revisions/{id}/vote sets or withdraws the caller’s upvote. POST /reports opens a report. Moderator decisions use a role-restricted endpoint.

Use idempotency keys for publishing and completion, transactions for public pointers and vote updates, and cursor pagination with stable tie-breaks. Return 409 for stale writes, 422 for content diagnostics and 429 with retry guidance for quotas. Refresh discovery aggregates after committed changes. Filter withdrawn content at read time even when aggregates lag.

### Core relational model

```mermaid
erDiagram
    PLAYER ||--o{ MISSION : owns
    MISSION ||--o{ REVISION : contains
    REVISION ||--o{ VALIDATION_JOB : requires
    MISSION ||--o{ RATING_EDITION : has
    RATING_EDITION ||--o{ REVISION : groups
    RATING_EDITION ||--o{ UPVOTE : receives
    PLAYER ||--o{ UPVOTE : casts
    REVISION ||--o{ FEEDBACK : concerns
    PLAYER ||--o{ FEEDBACK : sends
    CHALLENGE ||--o{ ATTEMPT : admits
    PLAYER ||--o{ ATTEMPT : enters
    ATTEMPT ||--o{ SUBMISSION : includes
    SUBMISSION ||--o| VERIFIED_RECEIPT : earns
```

A mission can have zero published revisions while still in draft. Store its current public revision as a nullable pointer constrained to that mission. An upvote includes the played revision and its rating edition. The platform enforces their relationship before updating the vote. A credited remix starts a new mission and references the source revision, preserving lineage across later edits.

## Publishing, retries and compatibility

```mermaid
sequenceDiagram
    participant A as Author
    participant P as Platform
    participant Q as Database and job queue
    participant R as Isolated runner
    A->>P: Publish owned draft at revision N
    P->>Q: Freeze revision and enqueue once in a transaction
    P-->>A: Job ID
    Q-->>R: Dispatcher issues leased validation work
    R-->>P: Validation outcome and revision digest
    alt Pass and revision still eligible
        P->>P: Stage approved artifact
        P->>Q: Atomically publish revision and complete job
    else Content check fails
        P->>Q: Record author diagnostics
    else Newer revision or expired lease
        P->>Q: Discard stale result
    end
    A->>P: Read publication status
```

### A creator presses Publish

The authoring API authenticates the caller, verifies draft ownership and checks the submitted draft revision. One PostgreSQL transaction freezes the revision and inserts its validation job. The unique key includes revision digest and validator version. Return the existing job for a retried request. The client polls job status and can close Studio safely.

The dispatcher claims a queued job under a lease and issues a narrowly scoped input reference. Run the validator in a fresh instance with bounded CPU, memory, time and output. Give the runner access only to the assigned input and result channel. Keep platform secrets out of the SQL process. Use separate identities and artifact paths for publication and competitive verification.

The completion handler checks the lease, revision digest and validation result. Upload the approved pack first. Then atomically advance the public revision pointer and record job success if the draft is still eligible. An older job finishing late cannot supersede a newer revision. Expiry permits retry; orphaned artifacts are collected after a retention window.

### Ownership and operational controls

Apply authorization in handlers and enforce it with database policies. A mailbox entry is visible to its participants. A remix has a new owner and a link to its source revision. Upvotes are unique by voter and rating edition. Only the trusted verifier completion handler may write a competitive receipt. Treat browser and runner payloads as inputs that require schema validation.

Attach request ID, release ID, digest and job ID to structured logs. Alert on repeated initialization failures, oldest queued job age, verifier timeouts and failed pointer updates. Keep raw SQL and private notes out of diagnostics. Test resource and network restrictions in the deployed runner before opening custom uploads or ranked entries.

### Dispatcher ownership and bounded spending

A scheduled authenticated invocation wakes the trusted dispatcher to drain eligible jobs; a best-effort wake on enqueue can reduce publishing delay. The scheduler identity may invoke the dispatcher only. The dispatcher identity may lease jobs and launch approved runner images. Each runner receives expiring references scoped to its leased input and result destination. The completion handler alone advances publication or writes a verified score. Reclaim expired leases with generation checks and idempotent receipts.

**Owner decision:** select the monthly ceiling for paid runners after the free pilot. No paid public jobs are enabled until that ceiling is recorded. During the pilot, exercise the queue locally with synthetic publish bursts and contest submissions. Proposed starting values for that test are two concurrent jobs, a 60-second wall-clock limit per publish validator, 30 seconds per verifier, and at most two retries for infrastructure failures with backoff. Reject deterministic content errors immediately. Reserve separate queue capacity or fair scheduling so contest bursts cannot starve publishing.

Measure queue wait, cold startup, runtime, peak memory, retries, throughput and estimated billed cost for each class. Before activation, record measured production limits, per-account submission quotas, monthly allowance and owner. Admission control atomically reserves a conservative worst-case cost per job, including billing minimums and retries. Pause new paid job dispatches before the remaining allowance is exhausted. Reconcile reservations with actual usage, monitor ancillary charges separately, show “validation paused” with draft preserved, and resume only once budget is available. Provider budget alerts supplement admission control. Test a burst, an expired lease and an exhausted allowance.

### Compatibility at each boundary

Version the pack schema, worker protocol, grading rules and score policy independently. Declare supported ranges in the release manifest. Reject incompatible requests with a recovery action. Preserve the original draft and last readable pack. Roll out an additive reader before a writer that emits a new field; retire the old format after the supported restore window.

[Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Cloud Run container contract](https://docs.cloud.google.com/run/docs/container-contract)

For quarantine, remove serving eligibility at the API and asset gateway and invalidate public caches. Use controlled delivery for revocable community packs. Reserve immutable public CDN URLs for assets that can remain publicly retrievable. Withdrawn content can still exist in a player’s previously downloaded copy.

## Release engineering and operations

### Suggested repository layout

apps/web owns the map, editor and Studio. packages/contracts defines versioned manifests, typed worker messages and grade reports. packages/runtime owns engine adapters, permissions and cancellation. packages/grading contains pure comparison rules. content/official holds authored packs and tests. services/platform and services/validator own authenticated writes and validation jobs. infra holds migrations, deployment configuration and recovery scripts.

### Environments and build pipeline

Use local fixtures and a development database, isolated preview data per release candidate, and production credentials only at deployment. CI validates schema and migrations, seeds a clean engine, grades solutions and near misses, checks story reachability, and builds an allowlisted static bundle. Exclude research captures, private references and secrets. Record engine, grader, fixture and release digests.

Publish immutable assets first, then switch the manifest. Keep the preceding compatible assets for open sessions. Apply additive database migrations before deploying new readers and writers. Delay destructive migration cleanup until rollback compatibility expires. Keep a periodic backup and rehearse restoration to a separate database.

### Production signals and recovery

| Signal | Response |
| --- | --- |
| Readiness or timeout regression | Break down by release, device class, engine init and seed time. Roll the manifest back and run a guest journey on the affected device. |
| Broken task or bad grader | Quarantine the revision, preserve player drafts and prior receipts, publish a corrected revision and document the carry-forward decision. |
| Publish backlog | Track queue age, execution duration and failure class. Retry transient jobs with backoff, cap attempts and send permanent failures to review. |
| Voting anomaly | Track rate-limit events, unusual vote concentration and aggregation lag. Review suspect votes with an audit trail and rebuild ranks from retained vote records. |
| Cloud outage | Keep downloaded guest missions playable. Show community actions as pending or unavailable. Retry idempotent requests after recovery. |

Budget for CDN transfer, managed database and auth, storage, validation compute, moderation and optional AI usage. Estimate monthly engine downloads × transferred bytes and submitted revisions × validation time. Set quota and spend alerts before inviting public authors. Browser execution reduces recurring query compute while the community service still incurs operating costs.

| Change | Checks required before promotion |
| --- | --- |
| Domain or grading | Run deterministic fixtures through both engine adapters. Include NULL, exact decimals, empty results, duplicates, multiple correct investigation paths, charged hints and replay. A grader change must name affected contract versions. |
| Storage or API | Apply migrations to a clean database and an older seeded snapshot. Exercise owner, guest, second creator and moderator policies. Replay duplicate requests and concurrent upvotes. Check that save upgrades preserve old receipts and conflicting drafts. |
| Browser or content | Run the Bell Island guest journey in Chromium, Firefox and WebKit. Verify accessible names, keyboard travel, SQL pieces, panel switching and reload. Validate schema and assets for every changed pack. Inspect key scenes on a physical phone. |
| Runner or ranking | Exercise job retry after lease expiry, stale revision completion, deadline enforcement, a failed validation and a successful republish. Rebuild ranks from eligible upvotes and competitive scores from receipts. Compare both with stored projections. |
| Release | Deploy a preview from a clean locked install. Run smoke tests against deployed URLs and assets. Promote that same artifact digest. Rehearse switching the release manifest back and confirm an existing player can reopen their save. |

### Local development and delivery order

Start with a pnpm workspace, the B17 pack and one Playwright guest flow. Build the mission vertically through React, worker, grader, save and reload. Add local Supabase via its CLI for the first authoring flow. Run the same validator container locally against synthetic fixtures. Keep developer, preview and production credentials separate.

Give each change one reproducible acceptance example. A new mission usually changes a pack and fixtures. A new grading mode requires a schema revision, a pure evaluator, author validation, an editor affordance and old-pack compatibility tests. Record consequential changes in a short architecture decision with its trigger, evidence and rollback.

Set latency and operating budgets from a measured pilot. Publish cold and warm readiness, time to first result, publish-to-visible delay, queue backlog and per-job cost by build. Split the modular API into independently deployed services only when measured scaling or ownership needs justify it.

[Playwright browser coverage](https://playwright.dev/docs/browsers)

### Service budget and activation

| Trigger | Services to enable | Budget assumption |
| --- | --- | --- |
| Guest pilot | Static assets on Cloudflare and CI on GitHub | Hosting can start at USD 0 within the selected configuration and CI allowance. A branded domain is optional. |
| Community accounts and publishing | Supabase Auth, PostgreSQL, Storage and API | Begin on Free for testing. The December 2026 planning baseline for Pro is USD 25/month for one default project within included usage, before tax. Additional environments and overages increase cost. |
| Automatic validation and verified competition | Cloud Run Jobs, image registry and trusted dispatcher | Usage-based. Count validations, submissions and retries. A job instance has a one-minute billing minimum; registry storage and data transfer can also incur charges. |
| Email-based accounts | Transactional SMTP provider | Configure before public signup or recovery emails. In-game feedback uses the database. |

Check provider terms at deployment. [Cloudflare static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [Supabase billing](https://supabase.com/docs/guides/platform/billing-faq) · [Cloud Run pricing](https://cloud.google.com/run/pricing) · [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

## Delivery gates and change policy

| Delivery gate | Evidence required to pass |
| --- | --- |
| 1 • Device spike | Baseline a named phone and desktop on cold and warm loads. Set measurable budgets for readiness, response, recovery and peak result size. Re-run the deployed build against them. |
| 2 • Guest pilot | Solve the arrival puzzle with clickable pieces and freeform SQL. Solve H01 by two routes. Reject wrong origin, boundary time and conclusion. Repeat Submit, interrupt a query, force a save failure and reload after success. Confirm one dispatch. Complete by keyboard and at 390 × 844. |
| 3 • Campaign beta | Ship a join investigation, an aggregation drill on two fixtures and a daily puzzle. Verify both clue routes, valid alternative endings, broken-save migration, offline-after-load and rollback. |
| 4 • Community launch | Two independent accounts publish and play a puzzle and a multi-step mission. Auto-publish, upvote, send mailbox feedback, revise and withdraw each. Run a verified weekly challenge. Verify ownership, self-vote rejection, concurrent vote changes, direct-link withdrawal and rank rebuild. |
| 5 • Expansion | Expand with mutation replay, custom datasets and extensible creator worlds. Require deterministic replay, isolation, moderation capacity or independent verification as applicable. |

### Cross-release pilot rehearsal

1. Start run A on campaign release 1. Read the passenger’s ticket, solve B17 and advance to the clerk’s second reaction line (`map`). Close the browser halfway through reading it.
2. Publish release 2 with revised dialogue IDs and a different hearing prerequisite. Reopen run A. Assert release 1, node `map`, the counter illustration, the B17 pin, one completion and one arrival event. The player can reread the line, choose either lead and reach the hearing under release 1.
3. Start run B. Assert release 2 and its own prerequisites. Repeat with release 1 temporarily unavailable and confirm that retry preserves run A. Treat this rehearsal, the result-projection tests and the nontechnical author test as acceptance gates for their respective releases.

### Playtest gate for an evening in the city

Recruit at least one SQL beginner and one experienced player for the formative gate. Observe the first session without directing their route. Record time to the B17 finding, first voluntary next lead, detours, aid used, stop reason, a discovery explained in the player’s own words and recognition of a consequence after the hearing. Ask what they would investigate next. Include a resumed session and the independent filter drill. Use consented observation or an optional exit prompt for reasons; a long idle tab supplies no evidence of engagement.

Pass this qualitative gate when both profiles independently find a next lead and explain a discovery and its later consequence. Observe at least one voluntary return to another lead or optional case. If either player stalls, identify the scene or control, revise it and repeat with fresh players. Treat this small gate as a usability check; estimate retention only after a larger pilot. Also rehearse duplicate Submit, a second B17 run, the same qualifying skill drill in both runs, repeated guest import and two-tab vote claiming together. Expect two run events across two runs, one event per run, one cross-run achievement for the same demonstrated skill, and one vote per account and edition.

### Decisions to revisit

Record each material change in an architecture decision record with date, context, alternatives, decision, migration impact and rollback. Version the content schema independently from the engine and grading contract. Keep a small historical pack suite in CI. Change ranking formulas against a replay of vote history and publish the effective date.

Prioritize learning outcomes and access in pilot observation. Can a new player explain the excluded 10:00 sailing? Can they find another case without guidance? For community beta, measure publish-to-first-play time, valid submissions rejected by the gate, reports per published revision and the share of new tasks receiving ratings.

### Operating assumptions and player invitation

Plan for a solo maintainer initially, managed infrastructure, static illustrated scenes and asynchronous moderation. Cap queue concurrency and set monthly spend alerts before public authoring. Revisit these defaults after the first evening-length playtests. Suggested share message: “A ferry just arrived from an island that isn’t on the map. I found its ticket records. Come help me figure out where it’s been.”

## Technical lessons from seven games

Research from December 2026 covered public play, shipped client artifacts and publisher documentation. Each entry below connects an observation to an implementation decision and acceptance test.

### SQL Island [01] • teaching and error feedback

Its worked example leads into an independent task, and a valid result remains visible beside feedback about incorrect columns or rows. Give the session controller separate example and attempt cells. Run either through the same executor. Have the grader return a diagnostic category alongside the attempted grid so the player can inspect the mistake.

Acceptance: run the example, switch to a drill, submit the wrong projection and correct it. The draft and attempted rows survive the first verdict. A syntax error identifies the previous grid as earlier output.

### SQL Murder Mystery [02] • one case, two entry paths

Guided and experienced players investigate the same case. The captured SQLite worker demonstrates local execution; an empty-result comparison failed in the walkthrough. Bind both Harbor entry paths to one immutable fixture digest and one evidence contract. The worker returns field metadata even when its row array is empty.

Acceptance: solve Bell Island through clickable pieces and through freeform SQL. Both routes accept the same canonical arrival ID. A query returning zero rows displays a usable empty grid.

### SQL Police Department [03] • fragments and evidence

Guest replays showed fragment-based query entry and table submission. The client also contained tagging controls. Harbor’s builder edits a shared SQL draft and passes it to the PostgreSQL worker. The findings tray resolves a selected identifier against the pack before displaying the canonical record.

Acceptance: a learner uses SELECT * and pins the correct row. Another query omits the ID and still renders, with guidance for attaching evidence. Switching editors preserves the SQL text.

### SQL Noir [07] • a continuous case workspace

Its guest case kept schema, notes and a conclusion within reach, including in portrait. Give these views one mission session keyed by revision. Persist a note or pin independently of an active result grid. At phone width, switch panels, file an incorrect conclusion, reopen the case and verify that the player can continue from the saved evidence.

### DataLemur SQL Squid Game [06] • PostgreSQL drills

Delivered browser modules show PGlite initialization and result comparison. The recorded level separated an editable sample from a graded query and restored a draft. Its comparator sorted values within rows. Harbor retains the sample-and-attempt workflow and uses positional, typed cells so exchanging two columns can change a verdict.

At the worker boundary encode each field’s label, position and SQL type. Compare complete results under the objective’s ordering policy. A fixture with duplicate rows, NULL, exact decimals and two same-typed columns catches accidental coercion or column swapping. Cancel a long run, edit the draft, then verify that a late reply cannot overwrite it.

### CodinGame [04] • exploration and ranked submission

The captured guest programming puzzle exposed a visible Run result and a separate Submit action. Its contest documentation describes separate validators. Harbor routes practice Run to the local worker. A drill submission evaluates captured SQL against each declared fixture. A competitive submission goes to a queued, isolated verifier with private fixtures and the competition’s pinned scoring policy.

Only a verifier receipt can update competitive standings. The platform records ordinary played revisions separately for upvote eligibility. Acceptance: a hardcoded answer can pass the visible example and fail an alternate fixture. Retrying the same competitive submission creates one receipt and one standings entry.

### Schemaverse [05] • SQL changes the world

Its upstream guide and source connect PostgreSQL commands with world state and events. The public replay covered spectator pages. Harbor uses a deterministic single-player checkpoint. A mutation preview produces a row diff. Submit replays the permitted action, evaluates intended and untouched records, and atomically records the accepted action and event.

The scene renderer derives dialogue and map changes from that event. Acceptance: reassign one sailing, inspect the changed berth, reload and reproduce the scene from the event log. A duplicate submission makes one change; an update touching a second sailing fails the untouched-record check.

### Design sources

The pilot’s research-to-design matrix is preserved in [the original Harbor Ledger proposal](SYSTEM-ARCHITECTURE.md). The [unified Word baseline](Harbor%20Ledger%20-%20Unified%20System%20Architecture.docx) incorporates the Universal SQL Learning Game proposal and the subsequent product decisions. The adaptations above describe design intent. Mobile budgets, production costs and learning outcomes require measurements on the deployed game.
