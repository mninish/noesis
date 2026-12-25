# Phase 01B completion report: Eclipse 2.0, The Adaptive Scholar

Date: 19 December 2026. Scope: visual refinement and interaction engineering on top of the Phase 01 source. No Phase 02 work was done. Phase 01 is not yet formally accepted; this report does not claim it is.

## 1. Environment and honesty note
Built and verified in Claude's sandbox: Node 22.23.5, npm 10.9.9, headless Chromium 159 (Python Playwright), axe-core 4.14.1. I have no access to your Windows laptop. You reported that Phase 01 installed and launched there; I did not test Phase 01B on your machine.

## 2. What changed
- **Shell:** fixed toolbar (menu, breadcrumbs, density, palette, inspector, focus), collapsible navigation (236 px, or a 56 px icon rail), expandable subject hierarchy (Subject, Units, Topics with studied counts), a single scrolling workspace, one shared inspector. Below 1024 px navigation is a drawer; below 1280 px the inspector is a drawer. Drawers trap focus, close on Escape and return focus.
- **Density:** compact, comfortable, immersive, with per-workspace defaults (Command Center, Curriculum, Academic compact; Practice comfortable; Deep Learning, Recall immersive), manual override, reset, 250 ms transition.
- **State kept while navigating:** explorer search and FCP filters, tab choices, practice hints and answers, academic view/filters/sort, tree expansion, selected task, density overrides, scroll position of each workspace.
- **Shared inspector:** one component, one model builder; content follows the selected topic, item, card, exercise or task.
- **Command Center:** compact greeting; coverage, fact retention, concept understanding, practical proficiency, evidence coverage, remaining effort; academic panel kept apart; FCP distribution; simulated plan; deadlines (relative to a simulated "today"); revision queue; resume action.
- **Curriculum Explorer:** collapsible unit tree, search, FCP filters, per-topic progress, effort breakdown, counts, outcomes, three-layer provenance (official structure / derived items / your records).
- **Deep Learning:** item navigation, resource tabs (reading, slides preview, reference; the last two simulated), notes, linked items, study actions, previous/next (also `[` and `]`), focus mode.
- **Active Recall:** progress bar, due count, reveal and keyboard rating, completion summary, focus integration. Intervals remain simulated.
- **Practice:** exercise navigation, problem, progressive hints, attempt pane (code, numeric, written share one reusable kit), worked example, reflection, self-reported evidence. No code runs.
- **Academic Management:** compact table and board over the same records, category and status filters, deadline sorting, task inspector with separate work and submission statuses, completion summary.
- **Motion:** token set extended; workspace exit takes 120 ms so navigation never waits; sidebar, inspector, focus pill, palette, drawers, flashcard reveal, progress and density all use tokens; reduced motion removes transitions.

## 3. Status matrix
| Area | Implemented | Tested in sandbox | Simulated | Untested or limited |
|---|---|---|---|---|
| Persistent shell, independent scroll | Yes | Chromium: toolbar stays put while workspace scrolls; page itself never scrolls in the app (checked at 4 widths); jsdom landmarks | | Only one scroll region at 1440 px per view (workspace) |
| Collapsible nav, hierarchy | Yes | jsdom tests | | |
| Drawers (360 px) | Yes | jsdom + Chromium: focus returns to trigger, Tab trap holds | | Real touch |
| Density modes | Yes | jsdom (defaults, override, reset, persistence); screenshots | | Density control hidden below 768 px (palette works) |
| Shared inspector | Yes | jsdom: topic and task selection; screenshots | | |
| State preserved on navigation | Yes | jsdom (search, filter, hints); Chromium (scroll restore returns 120 px) | | Session only |
| Command Center | Yes | jsdom (unassessed never zero, recall changes retention, academic unchanged) | Plan, due status, demo date | |
| Curriculum Explorer | Yes | jsdom (collapse, search, empty result) | Fixture data | |
| Deep Learning | Yes | jsdom (prev/next, tabs) | Slides and glossary previews | No rich text |
| Active Recall | Yes | jsdom (full six-card session, summary) | Intervals | No scheduler |
| Practice | Yes | jsdom (hints, numeric check) | | No code execution |
| Academic table/board | Yes | jsdom (same records, filter, independence) | | No drag and drop |
| Independence (academic vs self-study) | Yes | Metric and UI tests both directions | | |
| Focus mode, palette | Yes | jsdom + Chromium | | |
| Reduced motion | OS preference + toggle | Chromium emulation: flag set, transition collapses to ~0 | | Every animation not individually inspected |
| Accessibility | Semantic landmarks, labels, focus ring, skip link, drawer focus management | **axe-core: 31 scans, 0 violations** (wcag2a, wcag2aa, wcag21a, wcag21aa, best-practice) at 360 and 1440 px for every view plus palette, focus mode, drawers, board; keyboard checks in Chromium | | See section 5 |

## 4. Verification results (sandbox)
- `npm run verify`: typecheck passed; lint 0 problems; 46 of 46 tests passed (27 Phase 01 tests adapted or kept, 19 new); production build passed (JS about 407 kB, about 130 kB gzip).
- Clean extraction of the ZIP, `npm ci` (233 packages), then `npm run verify`: typecheck, lint, 46 tests and build all passed.
- Chromium: no console errors; no horizontal overflow; no page-level scroll in the app shell at 360, 768, 1024, 1440 px (onboarding, a normal page, scrolls at narrow heights by design); first Tab stop is the skip link and it moves focus to the workspace; `g` then `a` navigates; typing `g f i b [ ]` in the notes field is not hijacked; focus outline is solid 2 px.
- axe-core found real issues during the first scan, now fixed: low contrast of navigation shortcut hints, accessible names that omitted visible text, content outside landmarks, missing h1 in Active Recall, a duplicate banner landmark in the drawer, and off-screen text enlarging the page height.
- One axe "needs manual review" item remains (colour contrast, 360 px Command Center): axe could not compute it automatically. Not reviewed by a human.

## 5. What is NOT proven
Automated scans find only a part of accessibility problems. This report does **not** claim WCAG compliance. Not tested: screen readers, high-contrast mode, zoom and text-spacing, Firefox, Safari, Edge, touch devices, your laptop. Shortcut conflicts were checked only for typing in fields, not against browser or extension shortcuts.

## 6. Evidence
- Before: docs/phase-01b-screenshots/before/ (Phase 01 screens at 1440 px and two at 360 px).
- After: docs/phase-01b-screenshots/after/ (all six workspaces, density variants, sidebar collapsed, inspector hidden, board with inspector, palette, focus mode, recall revealed, reduced motion).
- Responsive: docs/phase-01b-screenshots/responsive/ (all screens at 360, 768, 1024, 1440 px; both drawers at 360 px).
- Interaction: docs/phase-01b-screenshots/interaction/key-flows.webm (about 11 s: palette, board, density, Recall, Deep Learning, focus mode).
- Reports: docs/phase-01b-reports/axe-results.json and browser-checks.json.

## 7. Decisions needing your review
See docs/DECISION_LOG.md (B1 to B10) and docs/OPEN_QUESTIONS.md. Notably: density defaults, extra shortcuts, board without drag and drop, axe-core as a dev dependency.

## 8. Run on your laptop (PowerShell)
```powershell
Expand-Archive .\NOESIS-phase-01B.zip -DestinationPath .
cd .\noesis
node -v          # 22.12+ or 20.19+
npm ci
npm run verify   # typecheck, lint, tests, build
npm run dev      # http://localhost:5173
```
Please review on your machine: every workspace at narrow and wide window sizes; keyboard-only use; Ctrl+K, `g` sequences, `i`, `b`, `f`, `[` `]` in your browsers; density per workspace; the inspector on tasks and topics; and a screen reader if you have one.

## 9. Next
Stopped after Phase 01B. I will not start Phase 02 without your approval.
