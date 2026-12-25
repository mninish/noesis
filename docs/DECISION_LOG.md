# Decision register

## Approved direction
Product purpose: subject analysis and learning intelligence. MSBTE K-Scheme predefined curriculum; Semester 6 Computer Engineering; two electives only. FCP hybrid classification and hybrid content ownership. Hybrid command center; intelligent resource library with advanced workspace later. Separate academic and self-study tracking; evidence-based progress; optional readiness. Notion/Raycast interaction, Eclipse luxury editorial, adaptive dynamic workspace and information density, refined motion. Adaptive effort, collaborative planner, hybrid academic templates. Browser-first zero-cost target, structured local DB, provider-independent AI, desktop-first PWA, modular monolith and typed events, privacy-first account-free onboarding, vertical-slice pilot. Product name NOESIS. Documentation-first Claude workflow.
## Proposed rather than approved in detail
Decision 15 hybrid domain-driven module boundaries recommended, not separately confirmed. Exact algorithms, rubrics, schema fields, dependencies, typography, shortcuts, motion timings, tagline, logo and release estimates are implementation proposals. Confirm in relevant phase; do not silently promote to verified facts.
## Change control
Record date, decision, rationale, alternatives, affected requirements, owner approval and superseded decision. Latest approved decision wins; contradictions go to OPEN_QUESTIONS.

## Approval record: Phase 00 decisions (owner approval, 18 December 2026)
| ID | Decision | Status | Effect |
|---|---|---|---|
| C1 | Programme-subject relationships are many-to-many (link table). | Approved | Subject keyed by code + scheme version; see DATABASE_SCHEMA. |
| C2 | Semester offerings are independent of subjects (a subject may be offered in more than one semester). | Approved | New offering link; see DATABASE_SCHEMA. |
| C3 | Canonical curriculum version is not chosen until the official PDFs are collected. | Deferred | Source manifest + diff of dated versions is a Phase 03 task. |
| C4 | Decision 15, hybrid domain-driven module architecture. | Approved | Promoted from proposal to approved. |
| C5 | MVP works without live AI: curated flashcards, manual creation, local template-based suggestions. Future AI interfaces retained. | Approved | R02/R05 wording amended; see REQUIREMENTS, AI_INTEGRATION. |
| C6 | Two selected electives retained; unverified enrollment rules are not hardcoded. | Approved | Elective candidates stay labelled unverified. |
| C7 | Capstone applicability stays provisional. | Approved | Capstone fixture marked provisional. |
| C8 | Assessment model supports theory, practical and mixed assessments. | Approved | See CURRICULUM_SPEC. |
| C9 | Keyboard shortcuts are tested and adjusted. | Approved | Phase 01 replaced Alt+digit with g-then-letter; see MOTION_GUIDELINES. Real-browser conflict testing remains owner-side. |
| C10 | NOESIS name and Eclipse design system retained; brand clearance pending. | Approved | No public launch before clearance. |
| C11 | Curriculum documents are not publicly redistributed until permission is established. | Approved | data/sources/ is git-ignored; only labelled fixtures ship. |

## Phase 01 implementation decisions (made during build; owner may veto)
- TypeScript pinned to 6.0.3 because typescript-eslint 8.76.0 supports TypeScript below 6.1. TypeScript 7.x is not used.
- Phase 01 uses a tiny hash router and in-file components instead of React Router, Radix, cmdk, lucide, Zustand or Dexie (not needed for a no-persistence prototype). Revisit in Phase 02.
- Fonts are self-hosted through @fontsource packages (Cormorant Garamond 500, Geist Variable, Geist Mono Variable). The Next.js-oriented geist package is not used.
- Control borders use a lighter token (#8a8274) than the decorative hairline (#39352e), because the hairline fails the 3:1 non-text contrast guideline.

## Phase 01B decisions (Eclipse 2.0, Option C: The Adaptive Scholar; owner-selected 19 December 2026)
| ID | Decision | Status |
|---|---|---|
| B1 | Evolve Eclipse into Eclipse 2.0 (Editorial Intelligence): same warm dark palette, champagne accent, ivory text and FCP colours. Serif only for editorial headings, reading text and focused learning; compact sans for controls, navigation, tables and analytics. | Approved by owner (direction), implemented in prototype |
| B2 | Application shell: fixed toolbar, collapsible navigation, one independently scrolling workspace, one shared inspector, expandable subject hierarchy, breadcrumbs, palette, focus mode. Navigation and inspector become drawers below 1024 px and 1280 px. | Implemented, owner review pending |
| B3 | Three density modes (compact, comfortable, immersive) with a per-workspace default and manual override. Defaults: Command Center, Curriculum, Academic compact; Practice comfortable; Deep Learning and Active Recall immersive. | Implemented, owner review pending |
| B4 | One shared Inspector component fed by one model builder; workspaces only choose what is selected. | Implemented |
| B5 | Workspace state (filters, search, hints, tab, view mode, scroll position, density overrides, tree expansion) is kept in memory while navigating. Nothing is persisted. | Implemented |
| B6 | Proficiency shows assessed and self-reported evidence separately. Missing evidence is "Unassessed", never zero. | Implemented and tested |
| B7 | Academic table and board are two views over the same in-memory task records; status changes happen in the inspector. | Implemented and tested |
| B8 | Extra keys: i (inspector), b (navigation), [ and ] (previous/next learning item). Single keys are ignored while typing in fields. | Proposed; test in your own browsers |
| B9 | axe-core 4.14.1 (MPL-2.0) added as a dev dependency for automated scans run from the sandbox script. It ships nowhere in the app bundle. | Proposed |
| B10 | Reusable exercise kit (kind: code, numeric, written). No code execution. | Implemented |

## Phase 01C decisions (Time Intelligence, Visual Analytics and Study Experience; 21 December 2026)
| ID | Decision | Status |
|---|---|---|
| T1 | Add Chronos as a primary workspace (`g t`) with seven internal views. One state slice feeds all views; no duplicate records. | Implemented, owner review pending |
| T2 | Timers are timestamp-based pure functions of `(clock, now)`. Display ticks only drive re-rendering. | Implemented and tested |
| T3 | Study time is independent of coverage, evidence, proficiency and academic completion. No time-based mastery. | Implemented and tested (focus, stopwatch, Interlude) |
| T4 | Timers and sessions live in memory only. Persistence and reload recovery are deferred to Phase 02. | Deferred |
| T5 | Global mini timer in the toolbar, optional floating timer, primary clock = active focus session, else the latest started timer or stopwatch. | Implemented |
| T6 | The Interlude: immersive espresso-toned dialog over an inert workspace; sound controls are labelled placeholders; no audio assets. | Implemented |
| T7 | Café Noesis journal: optional, collapsed by default, no totals, targets, streaks, rewards or health claims. | Implemented and tested |
| T8 | Optional, rest-friendly consistency count: planned rest days bridge the run; hideable; no punitive or comparative messaging. | Implemented and tested |
| T9 | Quiet mode hides academic and proficiency metrics across the app. | Implemented and tested |
| T10 | Recharts 3.11.3 (MIT) + react-is 19.3.1 added, lazy-loaded with Chronos. Simple visuals are plain SVG/CSS. | Proposed; owner to confirm the dependency |
| T11 | Every chart has a text summary, a data-table alternative, an empty state and a Simulated label. | Implemented |
| T12 | Chart palette adds #e0875f for academic work (distinct from champagne self-study). The Interlude uses an espresso palette (#1b130e, #f1e4d2, #c2ab92, #d9a66c) outside the Eclipse tokens. | Proposed |
| T13 | Optional browser notification and generated-tone chime. Both only while the page is open; not guaranteed. | Implemented; untested with real audio and notifications |
| T14 | Chart animation lasts 500 ms (Recharts default is 1500 ms); disabled under reduced motion. | Implemented |

### Conflicts between documentation and implementation (recorded 21 December 2026)
1. The 19 original specifications contain no time-tracking, Chronos, Interlude, beverage journal or streak requirement. They are additions at the owner's request and need requirement IDs (proposed R11 Time and focus, R12 Rest). Status: open.
2. DATABASE_SCHEMA has no session, timer preset, break or journal entity. Phase 02 must add them (see the Phase 02 recommendations in PHASE_01C_COMPLETION_REPORT.md). Status: open.
3. PLANNING_ENGINE and EFFORT_ESTIMATION mention breaks and prior effort. Chronos durations may later inform effort estimates, but must never feed mastery. Rule recorded here. Status: open.
4. SYSTEM_ARCHITECTURE and DEVELOPMENT_ROADMAP still list React Router, Zustand and Dexie, which the prototype does not use (existing deviation from Phase 01). Status: open for Phase 02.
5. DESIGN_SYSTEM defines a single academic amber; charts add a second warm hue and The Interlude adds a warm variant. Status: proposed (T12).
6. SECURITY_PRIVACY did not anticipate browser permission prompts (Notification API) or audio. Status: noted; the notification request only happens when the owner selects Browser notifications.
