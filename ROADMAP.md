# Between the Lines — Product Roadmap

**Last reviewed:** December 25, 2026 (C251 private / C253 public)  
**Public site:** https://btl.masynnay.com  
**Public source:** https://github.com/MasynNay/between-the-lines  
**Private app checkpoint:** C251 adds saved comparisons and revision history for private reader accounts. No public installer, independently reviewed model accuracy or certified live upgrade.

## The two editions

The **public browser demonstration** is a static GitHub Pages site with local-in-browser PDF/TXT import, basic extraction and passage search, ten themes, and sample evidence. It does **not** run Ollama, retain a server library, accept accounts, or connect to Aang or Korra. The full **private local application** supports a persistent library, book and TV research, more advanced import and source evidence, and optional Ollama analysis. Neither edition should promise perfect literary understanding.

## C253 • Clue trail

Follow one exact occurrence across the comparisons that use it. The reading room groups multiple labels at the same position, distinguishes repeated wording elsewhere, and flags partial overlaps on a page. Readers can filter by reuse, overlap or unpaired passages, open an original quote and return, or start a comparison from that clue. The Last Crossing now connects the postcard to a second question when section three opens.

Next, let readers assign witness names to individual statements with separate labels for direct observation and hearsay. A later attribution must stay hidden when a reader rewinds. Another experiment would let readers mark a question unresolved, then surface it only when they add related evidence.

## C252 • What changed as you read?

The public reading room now pairs exact passages, lets readers record and revise an interpretation, and shows earlier and later judgments in Recap. Opening either passage highlights its original position, including repeated wording. The Last Crossing demonstrates the full flow without a file. Rewinding also hides notes written at a later section about earlier passages.

### Next reading room experiments

1. **Follow one clue.** Delivered in C253. Group comparisons by the same original occurrence and step through the appearances in reading order. Mark overlapping passages so that several labels do not count as independent evidence.
2. **Whose account is this?** Give readers optional speaker and witness labels with links back to the line of dialogue. Keep the event, the report and the reader's inference distinct. Test with contradictory testimony and anonymous dialogue.
3. **Book club mode.** Preview questions at a chosen stopping point. Omit excerpts, file names and later revision counts by default. Test the preview for spoilers before offering a deliberate copy action.

## Next milestones (in recommended order)

### P0 — Confirm portfolio quality and reliability

- [ ] Independently review the new dark-first homepage and demo on desktop, phone, keyboard, and screen reader.
- [ ] Confirm Pages custom domain and **Enforce HTTPS**; verify `/` and `/demo/` after cache refresh.
- [ ] Verify a visitor can import a selectable-text PDF entirely on-device, navigate its pages, change reading position, and clear the import without external traffic. **C116 progress:** isolated desktop/mobile browser-TXT checks and exact-page navigation pass; production PDF.js worker still needs independent verification.
- [ ] Test large uploads and corrupted/encrypted/scanned documents. Give clear, helpful limitations instead of silent failures. **C116 progress:** file-size and extracted-text guards, cancellation, and error messages implemented; actual malformed/encrypted PDF parsing still needs an end-to-end browser run.
- [ ] Capture current real local-app screenshots for the portfolio; label historical ones until replaced.

**Done when:** the demo passes end-to-end browser checks and its claims match the visitor's actual experience.

### P1 — Factual story intelligence, not confident guesses

- [ ] Run a reproducible, human-reviewed Ollama benchmark on user-provided, legitimately accessible book chapters and TV episodes.
- [ ] Record separate accuracy measures for characters, identity aliases, actions, relationships, chronology, and citations; report false positives and unanswered questions.
- [ ] Add an evidence requirement and **unknown / uncertain / directly stated / reported** labels to every generated fact.
- [ ] Improve first-person narrator resolution without assuming every 'I' is a named character.
- [ ] Prevent front matter, teaser chapters, appendices, and author material from contaminating the story index.
- [ ] Retain a regression set for false character names such as 'So', 'Probably', and sentence-opening fragments.

**Done when:** independent sample reviews show fewer invented facts, every asserted fact has a verifiable source, and limitations are documented.

### P2 — Make the self-hosted app feel finished

- [ ] Harmonize ten coordinated themes across all dialogs, tabs, buttons, empty states, and mobile views.
- [ ] Make the reading workflow obvious: import → choose stopping point → browse characters/events/relationships → inspect evidence.
- [ ] Improve duplicate identities and aliases with review-before-merge controls and reversible decisions.
- [ ] Make large-library search fast, with chapter-accurate citations, clear loading progress, and cancellable long AI operations.
- [ ] Revisit bookshelf spines, TV display, image quality, typography, and navigational consistency.

**Done when:** a new tester can complete a book-import and source-verification task without coaching, and major controls are keyboard-accessible.

### P3 — Safe, repeatable local installation

- [ ] Keep one Docker Compose project and one clean release package; no numbered trial containers.
- [ ] Add an upgrade path that backs up and preserves books, accounts, preferences, and Ollama model cache unless the user explicitly requests a reset.
- [ ] Document supported operating systems, CPU/RAM needs, first-run model download, backups, restores, and removal.
- [ ] Test account isolation, unsafe file paths, upload limits, rate limiting, CSRF, and prompt-injection resistance.
- [ ] Complete realistic long-session memory, performance, recovery, and timeout tests.

**Done when:** fresh install, upgrade, backup, restore, and uninstall all pass on supported hosts without affecting unrelated Docker services.

### P4 — Responsible public availability

- [ ] Decide whether to publish the local source, an installer, or both only after privacy, security, and licensing review.
- [ ] Keep public GitHub Pages demo completely disconnected from private infrastructure.
- [ ] If a model-backed public demo is ever desired, design isolated hosting, usage quotas, cost limits, abuse protections, and a separate privacy policy first.
- [ ] Finish product documentation, accessibility checklist, changelog, screenshots, and a clear feature matrix.

**Done when:** visitors know precisely what is included in each edition, installation is safe to distribute, and there is evidence for the claims on the website.

## Working rules for the next session

1. The live public repository contains **only** the static showcase. Do not push private clean-install ZIPs, Docker data, model files, PDF uploads, credentials, or account state here.
2. Do not start, modify, or expose Aang, Korra, nginx, Home Assistant, or private Ollama as part of public demo updates.
3. Prefer **one complete, replaceable local application package** over C-series trial deployments. Keep release notes and verification results with each private checkpoint.
4. Before calling any upgrade completed, test the exact archive or commit being delivered. Separate unit/integration checks from independent real-model evaluations.
5. Work one priority at a time. Keep this roadmap and the public README accurate as code evolves.

## C116 progress (November 16, 2026)

- [x] Source and test review of the C115 public repository, confirming the homepage, demo, and two-edition boundaries.
- [x] Implement an explicit **Remove book** control and a Reset action that clears imported files from active in-memory state; never persist imported prose.
- [x] Implement **exact PDF page** view and go-to-page controls: source results can now open page N, within the stopping-point boundary, without rendering whole multi-page sections at once.
- [x] Add a cancellable import flow and guard against excessive extracted text, empty files, oversized files, and incorrect formats. Provide actionable error messages for damaged or encrypted files.
- [x] Exercise TXT import, page citations, spoiler gates, removal, themes, and responsive layouts with isolated desktop/mobile Chromium DOM tests (no server navigation).
- [ ] Perform a full hosted-site audit with an actual selectable-text PDF and the production-bundled PDF.js worker, including HTTP traffic inspection. Chromium navigation and local npm package download are blocked in the development environment; do not mark this verified.
- [ ] Verify custom-domain HTTPS enforcement and collect new real private-app screenshots.

## C117 progress (November 16, 2026)

- [x] Use a **real Chromium PDF.js integration test** during each Pages build, with the same pinned parser and web worker shipped to visitors.
- [x] Exercise generated, original two-page PDF input at desktop and mobile widths: verify text extraction, chapter gating, exact-page search citations, removal, image-only PDF rejection, and no outbound/upload requests or persisted book prose.
- [x] GitHub Actions **build and deploy passed** for commit `5ea8008` (C117 initial test gate). The synthetic fixture is generated in memory and is never checked into the public site as a PDF.
- [x] Public HTTPS homepage, demo, PDF.js module, and PDF.js worker all returned successful HTTPS responses from the GitHub Actions runner on November 16, 2026. Recheck after DNS changes; physical-device review is still pending.
- [ ] Run independent assistive-technology checks on actual devices, then progress to the P1 private Ollama factual-accuracy benchmark.

## C118 private development checkpoint (November 16, 2026)

- [x] Preserve separately narrated interactions in source-linked family relationship timelines without promoting those interactions to romantic, familial, or motivational claims.
- [x] Add a deterministic four-chapter original-fiction reference suite for character recognition, unsupported names, relationship contradictions, source citations, and chapter spoilers.
- [x] Add an **offline reviewed-action scoring tool** to flag actor/target reversals and fabricated or premature citations in future local-model evaluations.
- [x] Verify **1,055 passing Node tests across 226 test files**, source integrity, and a fresh-extracted complete private installation archive.
- [ ] Independently review real-book annotations and run the genuine Ollama comprehension benchmark. The synthetic reference scores are **not** evidence of real-model or arbitrary-book accuracy.

**Publication boundary:** C118's full private application source and installer remain outside this GitHub Pages repository. The public demo continues to be browser-only and does not use home computing resources.

## C119 private accuracy-safety checkpoint (November 16, 2026)

- [x] Strengthen the private semantic answer pipeline with source-evidence vetoes for **reversed actors**, explicitly negated or imagined actions, unsupported causal links, and reported events with no confirmation. Such claims now return `not-established` rather than proceeding to second-pass model approval.
- [x] Add a **loopback-only, opt-in Ollama benchmark runner** with offline inspection, bounded local requests, error/timeout handling, source-quote checks, category breakdowns, and separate independent-review eligibility.
- [x] Provide a nine-question original-fiction benchmark example covering actors, narrator ambiguity, rumors, dreams, negation, chronology, and spoiler cutoffs. **Not an independently reviewed real-book benchmark.**
- [x] Verify the complete C119 private installation ZIP after fresh extraction, including 847 protected host source files and Docker-target source checks. No Aang containers or public backend were used.
- [ ] **Full regression pending:** 1,047 of 1,067 offline checks passed; 20 legacy HTML/Wikipedia parsing checks require the real `parse5` dependency, which could not be downloaded in the isolated development environment. These are not marked passed.
- [ ] Run actual local Ollama inference on independently reviewed book chapters and complete the 32-question, two-work human-evaluated accuracy assessment.

**Boundary:** The public GitHub repository remains static GitHub Pages only. No private source, uploaded novel, credentials, Ollama models, or Docker state are published.

## C120 private review-integrity checkpoint (November 16, 2026)

- [x] Reject malformed model abstentions that carry asserted answer text, citations, or a missing/nonboolean support flag. Those must never score as correct unknown answers.
- [x] Separate automated exact-quote and keyword matching from human factual adjudication. **No automated result can authorize a public accuracy claim**, even with an editable reviewer signature.
- [x] Add a local-only, **blind review worksheet** bound to exact source and model-response SHA-256 hashes. It hides expected labels and proxy scores, requires explicit verdicts and written reasoning, and invalidates edited source/answer pairs.
- [x] Add a write-once offline review CLI; no user books, reviewer data, or Ollama requests are shared with the public website.
- [x] Verify a complete C120 private installation ZIP from a clean extraction: 854 protected source files, 425 installed Docker-context files, 32 focused tests passing.
- [ ] The offline 228-file regression sweep has **1,052 passing tests and 20 unverified HTML/Wikipedia parsing cases** because the real `parse5` dependency cannot be downloaded here. This is not full-suite certification.
- [ ] Run a real locally hosted Ollama evaluation against two independently annotated books (32+ reviewed questions), including genuine human review and category-by-category errors. No model accuracy claims are justified yet.

**Publication boundary:** The C120 application ZIP remains private. This public repository only records the milestone and continues to serve the static GitHub Pages demo without contacting Aang or Korra.

## C121 private model-output safety checkpoint (November 16, 2026)

- [x] Fix a genuine bug in the private Ollama evaluation runner: nonboolean or missing `supported` fields must **never** be coerced to `false` and credited as correct abstentions.
- [x] Add strict candidate-response validation for exactly typed JSON fields, empty abstentions, bounded answers, source quotes, chapter integers, and oversized outputs; record malformed responses as **invalid**, not unknown.
- [x] Guard the evaluation against silently oversized prompts. Keep failed transport/context requests unscored; allow a bounded evaluation to continue after an invalid model response.
- [x] Strengthen C120 human-review scoring: a missing or malformed response, a citation beyond the reader's stopping point, or a quote absent from the cited source cannot be marked `correct` merely by editing a worksheet.
- [x] Add a mock-only Ollama CLI integration test in a disposable private report folder; no network requests, account data, home servers, or public backend are involved.
- [x] Verify one complete C121 clean-install ZIP from fresh extraction: **861 protected source files, 427 Docker-target files, 38 focused tests passing**.
- [ ] The broader offline regression result is **1,058 passing checks across 229 test files, with 20 HTML/Wikipedia parsing cases blocked** because `npm ci` could not download real `parse5` (`EAI_AGAIN`). The full suite is **not** certified green.
- [ ] Run genuine local Ollama inference on two independently reviewed works, score 32+ source-grounded questions by human reviewers, and validate privacy/security and installation on an actual supported host.

**Publication boundary:** This public repository continues to contain only GitHub Pages site materials and milestone documentation. No private C121 source, private book PDF, model output, credentials or Docker containers have been published.

## C122 public reading room (November 16, 2026)

- [x] Require full-word literal PDF/TXT search matches, ranked by complete and exact-phrase matches before partial matches.
- [x] Show matched-term counts and explicitly label partial passage results; matching text is **not** an AI answer.
- [x] Move keyboard focus to search results and cited PDF pages. The real Chromium + PDF.js desktop/mobile regression and Pages deployment passed.
- [x] Add PR validation checks before merging public demo changes.
- [ ] Human accessibility review using actual mobile devices and assistive technology remains pending.

## C123 private evaluation checkpoint (November 16, 2026)

- [x] Enable an **explicit, local-only** Ollama benchmark to run a prepared 32-question suite across several bounded batches. No model inference was invoked in this development environment.
- [x] Reject overlap, source-hash mismatch, model mismatch, and missing or out-of-batch answers in offline aggregation.
- [x] Prepare individual gold-blinded reviewer packets limited to source sections available at each question's stopping point. These contain private model outputs/source excerpts and are **never** published here.
- [x] Verify a fresh-extracted C123 private source archive: 875 protected files; 38 focused checks passing; 1,066 offline non-parser checks passing.
- [ ] **20 real `parse5` HTML/Wikipedia integration checks still unverified.** The dependency could not be fetched from the isolated environment. Excluded is not equivalent to passing.
- [ ] Independently annotate two legally accessible works and obtain 32+ genuine local Ollama outputs, then blind-score all answers, citations, and unsupported claims by a real reviewer.
- [ ] Confirm a safe data-preserving upgrade, live Docker installation, real-browser accessibility, and security testing on an authorized host. Never run a fresh reset against an existing private library.

**Privacy boundary:** Only this high-level milestone report is public. The private C123 archive, source, model responses, book content, credentials, and local Docker services are not connected to or published through GitHub Pages.

## C124 private data-preserving upgrade preparation (November 16, 2026)

- [x] Provide a separate, **inspection-first** staging tool that copies existing `app/data` and optional `.env` into a **new** complete private-source installation, without changing the existing application or contacting Docker.
- [x] Check staged file bytes, secret permissions and protected source manifest. Reject symlinks, hard-linked data, mounted data, nested destination trees and overwrites; a failed stage is discarded.
- [x] Verify from a fresh-extracted private archive: **882 protected source files**, **305 Docker source imports**, and **46/46 focused tests passed** on synthetic existing-library data.
- [ ] Broad C124 offline regression: attempted, but the test process did not produce an authoritative completed summary; **do not call this full-suite green**.
- [ ] Real `parse5` 7.3.0 is unavailable in this environment. The explicit real-parser preflight reports **unverified**, and the 20 HTML/Wikipedia integration checks remain open.
- [ ] The staged copy is **not** an activated Docker upgrade. A real backed-up host upgrade and post-write rollback must be tested before installation guidance can be called safe for live libraries.
- [ ] Complete a separately annotated 32+ question **real** Ollama evaluation across two works, with independent human source review; synthetic model calls do not establish literary accuracy.

**Privacy boundary:** The C124 private package, settings, model output, and user books remain separate from this public GitHub Pages repository. No home servers or containers were touched.

## C125 private staged-copy verification (November 16, 2026)

- [x] Extend the C124 inspection-only staging flow with a read-only `--verify-staged --confirm-stopped` mode that compares old and staged book/account bytes, directory layout, private settings and source integrity.
- [x] Preserve empty library directories and verify restrictive permissions; use Linux atomic no-replace publication to prevent an empty destination being overwritten during a race.
- [x] Fresh-extract and verify the complete private C125 package: **889 protected source files**, **439 protected Docker-target files**, **305 resolved relative imports**, and **58/58 focused tests passing**.
- [ ] Full C125 offline regression **not certified**: first completed run had 1,071 passes and 2 documentation-version failures; the affected tests were corrected and passed, but the final entire-suite retry stalled without a complete result.
- [ ] **20 genuine `parse5` integration checks are unverified** because the real dependency is absent; offline parser fixtures do not establish live HTML/Wikipedia correctness.
- [ ] Real Ollama answers with 32+ independently human-reviewed questions, actual Docker installation, real-host upgrade, and rollback after new-version writes remain unverified.

**Boundary:** This public repository contains only milestone notes. Neither private C125 source nor any books, accounts, credentials, Docker state or model output have been published. No home server was accessed.

## C126 private offline verification checkpoint (November 16, 2026)

- [x] Replace inconclusive monolithic offline regression reporting with 12 independently timed batches. All **1,077/1,077 executed offline tests passed**, with 0 failures, including a second run from the freshly extracted private C126 archive.
- [x] Reject unsafe staging attestations (malformed JSON, overbroad permissions, oversized payloads), and re-inventory the original private data at the end of read-only staged verification.
- [x] Verify the fresh C126 package: **899 protected source files**, **444 protected Docker-target files**, **8/8 staged-copy tests**, and **10/10 selected source/portfolio/runner tests** passed.
- [ ] The **20 real `parse5@7.3.0` HTML/Wikipedia integration cases remain unverified**: npm access failed in the isolated environment, and the offline fixture is deliberately not treated as a real parser. The full unfiltered suite has **not** passed.
- [ ] Complete independent human review of real local Ollama inference on 32+ questions from two works. Synthetic exercises are **not** accuracy evidence.
- [ ] Verify an actual Docker-host installation, safe migration/rollback after writes, and accessible mobile use before calling any private release production-ready.

**Boundary:** Public GitHub contains only this milestone documentation and the static, client-only browser demo. C126 private source, installation archive, credentials, personal books, and model outputs remain unpublished. No home server was accessed.

## C127 private disposable restore rehearsal (November 16, 2026)

- [x] Add an explicit **disposable restore rehearsal** to the existing inspect-first, stopped-app staging workflow. It first validates the already-prepared stage, copies staged `app/data` and optional `.env` into owner-only temporary storage, simulates changes **only inside scratch space**, restores that scratch copy and verifies bytes, directories, and private permissions.
- [x] Reverify the original and staged installations after the rehearsal, and clean up the disposable backup. Refuse missing stopped-app confirmation, corrupt stages, and datasets above a **128 MiB rehearsal cap**.
- [x] From a freshly extracted C127 private ZIP, verify **910 protected source files**, **450 protected Docker-target source files**, **309 relative Docker imports with none missing**, **15/15 focused tests** and **1,080/1,080 offline regression tests in 12 batches**.
- [ ] **20 genuine `parse5` HTML/Wikipedia integration checks remain unverified.** npm registry DNS was unavailable; the offline parser fixture is not a substitute for real dependency integration.
- [ ] **Real Ollama comprehension evaluation** on 32+ independently reviewed questions, plus a real Docker-host cutover and post-write rollback, remain unverified. A scratch recovery rehearsal is not proof of a live-volume or database migration.

**Publication boundary:** C127's private source and installation ZIP, personal books, account data, model outputs and credentials remain outside this public GitHub repository. Only these public-safe milestone notes are published, and no home server was touched.

## C128 private source-drift and staging integrity (November 16, 2026)

- [x] Rehash original private data and optional `.env` at the **start and end** of stopped-app staging and read-only validation, preventing identical-size, restored-timestamp writes from passing metadata-only checks.
- [x] Use no-follow, single-link file checksum reads that check the opened regular-file identity and reject switched inodes or unsafe links.
- [x] Preserve C127's independently verified staged copy, owner-only disposable recovery rehearsal, and Linux atomic no-overwrite publication.
- [x] Verify a freshly extracted private C128 complete-source ZIP: **922 protected source files**, **457 Docker-target source files**, **311 resolved relative imports**, and **1,084 offline regression checks passed across 12 bounded batches**.
- [ ] **20 genuine `parse5@7.3.0` HTML/Wikipedia integrations remain unverified.** Registry DNS failed in the isolated development environment; an inert offline parser fixture cannot certify real parsing.
- [ ] **Actual local Ollama inference** on 32+ human-reviewed questions across two works, live Docker build/install, and post-write host/volume rollback remain unverified.

**Boundary:** These are public-safe engineering milestone notes only. No C128 private application source, complete installer, user books, account records, settings, model output, or Docker state is published on GitHub Pages. No home host was accessed.

## C129 private staging and recovery disk-space preflight (November 16, 2026)

- [x] Estimate disk-space requirements before preparing a separate staged installation, including package source, stopped-app library data, optional private settings, and a reserve.
- [x] Require additional free space of the greater of **64 MiB or 10% of estimated copy bytes**. This is an estimate, **not a space reservation** or guarantee against other disk writers.
- [x] Preflight temporary restore-rehearsal storage, accounting for both backup and mutation workspace before copying data. Fail closed if space is insufficient.
- [x] Reject unsafe symlinked, hard-linked or mounted package files encountered during estimation and preserve earlier source-byte drift and staged-copy integrity protections.
- [x] The private C129 source passed **1,088/1,088 offline fixture tests in 12 bounded batches** after correcting an older roadmap assertion; focused storage, staging and source checks also passed.
- [ ] **20 real `parse5` HTML/Wikipedia integration cases remain unverified** because the dependency was unavailable here. The offline fixture is not real parser certification.
- [ ] Run genuine Ollama literary comprehension with independently reviewed 32+ answers and test live Docker-host cutover/rollback using disposable persistent volumes before a production upgrade.

**Privacy boundary:** Only the public-safe milestone notes are published here. Private C129 source, installer ZIP, user books, accounts, settings, model output and Docker state remain separate. No home host has been touched.

## C130 private real-parser integration gate (November 17, 2026)

- [x] Add a **fail-closed, private-source integration runner** that selects all **20 known HTML/Wikipedia `parse5` cases** from six test files. It validates the pinned `parse5@7.3.0` lock, refuses injected test-only fixture loaders and version mismatches, sanity-checks DOM parsing, then requires 20 genuine selected tests to pass before reporting success.
- [x] Provide a read-only `--plan` mode for inspecting exact case names and their owning files without installing dependencies, using Docker, or reading an existing personal library.
- [x] Verify the fresh-extracted private C130 archive: **940 protected source files**, **466 Docker-target source files**, **315 resolved imports**, **11 focused tests passing**, and **1,092 offline fixture tests passing across 12 bounded batches**.
- [ ] **The 20 real `parse5` tests have NOT passed or even run with the genuine package.** Locked dependency installation remains blocked by unavailable npm registry access here. The gate correctly returns a nonzero `REAL_PARSE5_NOT_VERIFIED` result. Offline fixtures do not establish genuine parsing correctness.
- [ ] Run 32+ actual local Ollama comprehension answers across two independently annotated works with blind human grading; verify real Docker image build, secure host installation, persistent-volume upgrades and recovery on an authorized disposable host.

**Privacy boundary:** The public repository receives only these notes. C130 private app code, installation ZIP, imported books, accounts, credentials, model outputs and home-host data are not published or accessed.

## C131 private disposable Docker recovery rehearsal (November 17, 2026)

- [x] Add an **opt-in, isolated Docker-volume rehearsal** for a new app image and newly created synthetic volumes. Its `--plan` mode performs no Docker calls and `--run --confirm-disposable` requires explicit consent and a working local daemon.
- [x] Include a synthetic-only recovery fixture with byte/permission/ownership inventory, no-follow regular-file checks, 128 MiB limit, tampered-backup refusal, empty-directory preservation and restoration verification. No host bind mounts, published ports, existing containers or existing volume names are used by the intended workflow.
- [x] Verify a fresh-extracted C131 private source ZIP: **1,100/1,100 offline fixture tests across 12/12 batches**, **24/24 focused tests**, **947 protected host source files**, **469 protected Docker-target files**, **315 resolved relative imports**, and zero missing imports.
- [ ] **The C131 Docker rehearsal itself is NOT verified.** This development environment lacks Docker. The unit tests only use disposable local directories and mocked daemon failure. A same-image synthetic restore, when eventually run, will not prove old-to-new database migrations or post-write host rollback.
- [ ] **20 genuine `parse5@7.3.0` HTML/Wikipedia integration tests remain unverified** because the dependency cannot be fetched here. C130's strict real-parser gate remains part of the private application.
- [ ] Run 32+ real local Ollama source-grounded questions across two independently reviewed works, then test a genuine version-to-version Docker upgrade, data-preserving cutover and rollback on an authorized disposable host.

**Privacy boundary:** Only these public-safe milestone notes appear in this public repository. The private C131 source, ZIP, books, accounts, credentials, Docker state, and model output remain separate. No home server or live library was accessed.

## C132 private two-work comprehension evaluation kit (November 17, 2026)

- [x] Add two **original short synthetic works** with four source sections each and **32 distinct stopping-point-scoped questions** (18 assistant-labeled supported, 14 assistant-labeled unknown). They exercise actors, objects, chronology, uncertainty, narrator identity, negation, rumors, dreams and information withheld until later chapters.
- [x] Add a dependency-free inspection command and four opt-in, bounded local Ollama batch instructions, using the existing loopback-only runner. No source book files, user data, or model answers are uploaded to the public demo.
- [x] Add a private, offline two-work report combiner rejecting swapped fixture hashes, duplicate or out-of-scope IDs, missing responses, report errors, and mixed model names. Owner-only, non-overwritable summaries exclude raw model answers and always mark human review and release approval **false**.
- [x] Verify a fresh-extracted C132 private ZIP: **956 source file hashes**, **474 protected Docker-target files**, **318 relative imports**, and **1,108/1,108 offline fixture tests across 12/12 batches**, plus **15 focused tests**, with zero failures.
- [ ] **This is not genuine AI-accuracy evidence.** No Ollama inference was performed, no independent human verified the gold labels or graded model answers, and short synthetic stories are not full-length works. Run the tests on an authorized local model, independently review every answer, then extend the benchmark to longer legally usable texts.
- [ ] The **20 genuine `parse5@7.3.0` HTML/Wikipedia integration tests remain unverified** (npm registry unavailable here), as does real Docker volume recovery and an actual version-to-version data-preserving upgrade.

**Privacy boundary:** This public repository records only milestone notes. The C132 private source ZIP, original benchmark source passages, model reports, account information, user books, credentials and Docker state remain outside GitHub Pages. No home server was accessed.

## C133 private gold-blind independent-review preparation (November 17, 2026)

- [x] Add an **offline gold-label review workflow** for the previous C132 two-work, 32-question comprehension fixture: create 32 separate source-only packets scoped to each question's completed chapters, plus independent blank reviewer worksheets. The packets expose neither the assistant-authored gold labels nor model answers or later chapters.
- [x] Validate two completed, **self-attested** reader sheets for all 32 bound question IDs, matching fixture hashes, stopping points, explanatory notes and verbatim quotations for supported claims. Flag mismatches between reviewers and provisional gold labels for real adjudication; unknown/unclear answers cannot silently acquire source citations.
- [x] Refuse overwritten or linked review inputs; write new private output with owner-only permissions and require review artifacts to live outside the private application source tree.
- [x] Fresh-extracted private C133 ZIP passed **1,116/1,116 offline fixture tests across 12 bounded batches**, plus **23 focused tests**, and verified **963 protected source files**, **477 Docker-target source files**, and the **197-import server runtime closure**.
- [ ] **No actual independent human review has happened.** Self-reported reviewer aliases and two matching worksheets cannot authenticate reviewers or establish independent verification. This tool always returns `releaseGate:false` and `certifiedGoldAccuracy:null`.
- [ ] **No genuine Ollama inference**, 20-case real `parse5` HTML/Wikipedia integration, or actual Docker-host recovery/upgrade test has been performed. All remain release blockers.

**Publication boundary:** The private C133 source, model reports, original story passages, review packets, books, accounts, credentials, and containers are not part of this public repository. Only public-safe roadmap notes are published.

## C134 private model-response review and source-citation vetoes (November 17, 2026)

- [x] Add a separate, offline **32-question, two-reader MODEL-response review** complementing C133's blinded gold-reference-label review. It accepts complete self-supplied C132 batch reports and refuses missing, failed, repeated, mixed-model, out-of-scope, or substituted-source answers.
- [x] Generate per-question packets containing the candidate model answer plus only the story chapters available at that stopping point. Withhold assistant-authored gold labels, expected answer terms, proxy scores, and later chapters. Blank reader worksheets are bound to each model packet hash.
- [x] Verify claimed citations against their original text/chapter and apply narrow deterministic contradiction vetoes. An answer marked accurate must have separately selected verbatim reviewer evidence if the candidate asserts a supported claim. Exact quote matching alone **never proves** narrative truth.
- [x] Reconcile two self-attested reviewer worksheets, detecting disagreements, unreviewed/uncertain outcomes, invalid references, and altered packets. Private summaries omit story text and model answer bodies, and always set `certifiedModelAccuracy:null` and `releaseGate:false`.
- [x] Verify a fresh-extracted private C134 ZIP: **970 source hashes** including **480 protected Docker-target files**, **327 static Docker relative imports resolved with zero missing**, **27 focused tests**, and **1,126/1,126 offline fixture regression tests in 12/12 batches**, with no failures.
- [ ] **Real inference and independent human review have NOT occurred.** A caller-provided model JSON report and two reviewer aliases cannot prove that Ollama ran or that humans were independent. The short original test stories also do not establish full-book comprehension.
- [ ] **20 genuine `parse5@7.3.0` HTML/Wikipedia cases remain unverified** (dependency absent here); actual Docker-volume rehearsal, version-to-version migration and post-write rollback also remain unverified.

**Privacy boundary:** Public GitHub contains only milestone notes and the separate static browser demo. No private source, C134 archive, original benchmark passages, personal books, accounts, credentials, model reports or reviewer packets are published. No home server was accessed.

## C135 private-book cross-passage evidence screening (November 17, 2026)

- [x] Change the **actual private `/api/private-book/ask` question pipeline**: the second local-model review receives the entire bounded set of retrieved original passages available through the reader's selected chapter/page, rather than only the candidate's own quote. Later chapters are never supplied.
- [x] Add a narrow, deterministic **same-actor, same-action, same-object and compatible-time negative-witness veto**. Even a model's positive review cannot promote a disputed draft to a verified answer. A different actor, object, time or overlapping retrieval window is not automatically treated as a contradictory account.
- [x] Preserve directly retrieved original citations in the user response, including a conflicting source that ranked below the default preview. State that a dispute was found without declaring which source account is true; source-match and model-approval heuristics **do not prove narrative entailment**.
- [x] Verify the private C135 source from a fresh ZIP: **977 source hashes**, **482 protected Docker-target files**, **330 Docker relative imports with zero missing**, **26 focused checks**, and **1,134/1,134 offline fixture tests across 13/13 batches**, including a real local HTTP route test with a **mocked** Ollama server. The bounded offline suite passed both before and after final extraction.
- [ ] **Actual comprehension remains unverified**: no genuine Ollama inference, independent human grading of model answers, or full-length-book semantic evaluation occurred.
- [ ] **20 genuine `parse5@7.3.0` integration checks remain unverified** because the dependency is unavailable here. Real Docker build/recovery, live migration, post-write rollback, and accessibility testing also remain open.

**Privacy boundary:** Only this high-level milestone summary is in the public repository. C135 private application code, installer ZIP, imported books, account data, benchmark passages, model results, credentials, and home-host services are not published or accessed.

## C136 private source-statement counteraccount audit (November 17, 2026)

- [x] Improve the **actual imported-book Q&A endpoint** by scanning individual statements inside the retrieved, reader-completed source passages for same-actor/action/object counteraccounts. In C135, an unrelated first action in a passage could mask a relevant denial in a later sentence.
- [x] Isolate time references to the counterstatement being checked. An unrelated earlier sentence's time or a distinctly earlier/later event cannot silently establish that two descriptions refer to the same deed.
- [x] Internally distinguish an attributed report (e.g., “According to Tomas…”) from a direct contrary statement. Both can trigger withholding of the uncertain automated interpretation, but **neither is automatically established as objective truth**.
- [x] Keep directly retrieved original passages visible, including contrary accounts below the usual preview; never fetch future unread chapters or another user's documents.
- [x] Fresh-extracted C136 private ZIP: **984 integrity-checked source files** including **484 protected Docker-target files**; **332 resolved static imports**, no missing imports; **23 focused tests**, and **1,142/1,142 offline fixture tests in 13/13 bounded batches**. The actual HTTP route was tested with a **mocked** local Ollama server, not genuine inference.
- [ ] **20 genuine `parse5@7.3.0` HTML/Wikipedia cases remain unverified.** The real locked dependency is absent from this development environment and the offline fixture does not count as integration certification.
- [ ] Run genuine Ollama inference and independent human assessment across real source passages, actual disposable Docker-host recovery, version-to-version data-preserving upgrade and post-write rollback, and real-device accessibility tests before claiming production readiness.

**Privacy boundary:** This public repository contains only milestone notes and a separate static browser demo. The C136 private application, ZIP, original review passages, imported books, accounts, credentials, model output and live Docker state are not published or accessed.

## C137 private contrast-clause and speaker attribution safeguards (November 18, 2026)

- [x] Improve **actual imported-book private Q&A**, not only benchmark scripts: split bounded retrieved sentences at explicit contrasts (*but*, *yet*, *however*, *nevertheless*) to catch a relevant denial after a different earlier action in the same sentence.
- [x] Retain an **explicitly named reporter** from patterns such as “According to Tomas,” “Tomas said,” and trailing “said Tomas” as metadata on an *attributed counteraccount*. Anonymous “someone” reports have no invented identity. This is source attribution, not confirmation that the speaker is reliable.
- [x] Handle *before*, *after*, *until*, *since*, and *by the time* conservatively, avoiding false certainty that two descriptions refer to the same occurrence; explicitly different dawn/dusk references do not constitute the same event.
- [x] Withhold a disputed local-model interpretation while preserving the original reader-completed source passages, including opposing excerpts below the usual preview. The mocked private-book HTTP test confirms unread chapters never enter its prompts.
- [x] Verify the private C137 ZIP **from a fresh extraction**: **1,151/1,151 offline fixture tests across 25/25 bounded batches**, **32/32 focused tests**, **991 protected host source files**, **486 protected Docker-target files**, and **334 resolved static imports with none missing**.
- [ ] **20 real `parse5@7.3.0` HTML/Wikipedia integration checks remain unverified** because the real locked package is not available in the development environment. Offline fixtures are not genuine parser certification.
- [ ] **Actual local Ollama inference and independently scored comprehension remain unverified**. The private HTTP tests use an explicitly mocked model; lexical contradiction screening does not establish literary truth.
- [ ] **Actual Docker image, disposable restore, version-to-version migration and post-write rollback remain unverified**. Existing user accounts, books and home-host resources have not been accessed.

**Public/private boundary:** These are public-safe checkpoint notes only. The private C137 source and ZIP, original test stories, model/reviewer materials, books, accounts, credentials, and host data are **not** published on GitHub Pages.

## C138 private single-speaker first-person dialogue evidence (November 18, 2026)

- [x] Improve the **actual private imported-book question-answering engine**: a single *directly quoted* first-person denial can be compared against a conflicting named-actor draft when the adjacent speech tag explicitly identifies the quotation's speaker. The check does not infer whether either account is true; it withholds the disputed AI finding and retains both original passages for the reader.
- [x] Fail conservatively for anonymous or pronoun-only speakers, another named speaker, direct affirmations, and passages with multiple quoted utterances. Do **not** guess "he/she/they", relations, identities or narrative intent. Treat named testimony as a different account rather than verified narration.
- [x] Respect source-section headings and trailing unquoted narration in private imports. Mocked local-Ollama HTTP tests verify both passages are disclosed, the disputed automated answer is withheld and unread chapters never enter the model prompt.
- [x] Verify the full C138 private archive **from fresh extraction**: **1,159/1,159 offline fixture tests across 42/42 bounded batches**, **40/40 focused tests**, **999 protected source files** including **489 Docker-target files**, and **336 static Docker imports** with zero missing. Working-source and clean-extraction regression both passed.
- [ ] The **20 genuine `parse5@7.3.0` HTML/Wikipedia integration tests remain unverified**, absent the real locked parser here; an offline fixture cannot certify parsing.
- [ ] **Genuine local Ollama inference, independent human comprehension review, real Docker-volume rehearsal, version-to-version live migration and post-write rollback remain unverified**. Mocked HTTP and lexical negative evidence screening are not proof of full literary understanding.

**Privacy boundary:** Public GitHub receives only this milestone summary and the existing static demonstration. Private source, complete C138 ZIP, benchmark passages, personal books, accounts, credentials, review data and home-host services are **not published or accessed**.

## C139 private explicitly named multi-speaker dialogue (November 18, 2026)

- [x] Extend the **actual imported-book question endpoint** from C138's single direct quote to **2–8 distinct quoted turns**, allowing a first-person denied action to be associated with the correct explicitly named adjacent speaker, rather than ignoring every multi-quotation passage.
- [x] **Fail closed on ambiguous scenes:** Every turn must have exactly one adjacent, explicitly named speech tag. Any anonymous or pronoun-only speaker, missing/competing tag, unmatched quotation mark or excessive number of turns invalidates the **entire multi-turn scene** for this heuristic. It does not invent relationships or resolve third-person pronouns.
- [x] Withhold disputed model interpretations when narrow actor/action/object screening finds contrary **testimony**, without adjudicating which source account is correct. Keep reader-scoped original passages visible, including a contradictory excerpt ranked below the usual preview. The live HTTP route was checked against a **mocked Ollama service**, with unread chapter data excluded from its prompts.
- [x] Verify the exact privately packaged C139 ZIP **from a fresh extraction**: **1,169/1,169 offline fixture tests, zero failures, 42/42 batches**, **47/47 focused tests**, **1,007 protected source hashes**, **492 protected Docker-target files**, and **338 resolved Docker imports with no missing targets**.
- [ ] **20 genuine `parse5@7.3.0` HTML/Wikipedia integration tests remain unverified.** The locked parser is not installed here, and the genuine-parser gate correctly refuses to certify it.
- [ ] **Genuine local Ollama comprehension, independent human answer review, a real Docker volume recovery, version-to-version cutover and post-write rollback remain unverified.** The initial working-tree full run was interrupted; the authoritative final ZIP clean-extraction full run passed all 42 batches.

**Publication boundary:** This GitHub repository receives only public-safe milestone documentation and the distinct static browser demo. The private C139 source, installation ZIP, personal books, accounts, credentials, test stories, model output and review materials are not published. No home host was accessed.

## Current stopping point

- The public portfolio site and browser demo are deployed using GitHub Pages and the custom domain.
- The homepage has a **dark-first theme** and a story-evidence illustration in its opening, instead of a large rectangular product screenshot; genuine private-app screenshots remain in the feature tour.
- The local application is **not publicly deployed or connected** to this website. Deep Ollama accuracy is still unverified independently.
- Suggested next task: **P0 — finish real-device/accessibility checks**, then complete **P1 — a genuine 32+ question human-reviewed local Ollama benchmark** and verify the missing real-parser integration. The public demo remains a browser-based preview, not the complete local application.

## C140 public browser Story Atlas — implementation and release validation (December 7, 2026)

This milestone targets the **public static reading room** only, since the private Node/Docker/Ollama application source is intentionally not in this repository.

- [x] Let readers capture a 12–420-character exact quotation from an **already unlocked** PDF/TXT source page and tag it as Event, Place, Object or Relationship. Reject invented quotes, invalid source pages, excess length, duplicate category+page+quote and unsupported categories.
- [x] Display reader annotations in their respective tabs, with their original page, user-supplied label, quote, and a citation that navigates back to the text. Keep these notes clearly distinct from verified narrative facts and authored sample observations.
- [x] Rewind a reading point without exposing later-page notes; reveal them again if the reader unlocks that section. Removing an annotation, importing/removing a document, or resetting a demo does not write private content to localStorage or any network endpoint.
- [x] Add standalone synthetic regression tests for quote provenance, spoiler boundaries, deletion, HTML injection, source navigation, and tab-only privacy; register in existing PR and Pages validation workflows.
- [ ] Require successful GitHub Actions CI, genuine PDF.js Chromium smoke, manual keyboard/mobile/assistive-tech audit, and production-site confirmation before claiming C140 broadly released.
- [ ] This public UI milestone **does not complete** private source-entity extraction, Ollama comprehension, true character relationships or a private installer.

### Forward roadmap — differentiated features, prioritized by value and evidence quality

1. **P0 — Prove the private build.** Install the real locked `parse5` version and execute all 20 withheld integration cases; run the 32+ question evaluation with local Ollama and *independent* blind reviewers; verify actual Docker-volume restore and a stopped, reversible version-to-version upgrade. No general accuracy percentage or production-ready claim before external validation.
2. **P1 — Evidence-backed Story Atlas for the private app.** Connect events, places, objects, and characters into one inspectable chronological view where each assertion carries source offsets, chapter/page, and a status of direct narration, attributed testimony, disputed, or not established. Clicking always opens the source, and unlocked progress is an enforceable boundary on retrieval and rendering.
3. **P1 — Reader corrections and disagreement review.** Add a claim ledger showing what the model suggested, the supporting original passage, the reader's correction, and unresolved conflicting accounts. Never allow a reader annotation to silently rewrite provenance or count as an independently verified truth.
4. **P2 — Version-safe personal annotations.** Offer local persistence and encrypted backup *only in the private full application*; handle duplicate books, re-imported editions, changed pagination, and quote re-anchoring via exact provenance checks. Withhold a misplaced citation instead of silently attaching it to another scene.
5. **P2 — Adaptation crosswalk.** For books and TV adaptations, allow opt-in linking of chapter/episode events where source material actually supports the mapping, with separate spoiler boundaries for each medium and clear labels for speculation versus demonstrated correspondence.
6. **P3 — Reader orientation and exploration.** Add a non-spoilery “Since your last visit” panel, source-aware relationship timelines, searchable locations/objects, and accessible timeline/graph alternatives that remain usable without a GPU or cloud service.
7. **P3 — Trust and performance dashboard.** On-device reproducible import/search timings, accessibility audit results, unanswerable-question refusal rates, citation-verification failures, and independent benchmark disagreement; opt-in diagnostics with no user-book uploads.

**Acceptance rules for every future milestone:** Preserve the existing full-app visual identity, no copyrighted private books or credentials in this public repository, no invented biographical facts or ungrounded character links, no spoiler regressions, no remote inference dependency, and no unsafe data overwrite. A passing synthetic test is evidence of a bounded behavior, **not** of full-book comprehension.
