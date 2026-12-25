# Changelog

## 0.3.0 - Phase 01C Time Intelligence, Visual Analytics and Study Experience (21 December 2026)
### Added
- Chronos workspace (`g t`) with seven views; timestamp-based timers, stopwatch with laps, focus sessions (countdown, open-ended, Pomodoro-style), session summaries and reflections.
- Global mini timer in the toolbar and an optional floating timer; completion detection with in-app notice, optional chime and optional browser notification.
- The Interlude (immersive espresso-toned rest space, placeholder sound controls, optional reflection, Café Noesis journal, quiet mode).
- Study Rhythm (calendar heatmap, optional rest-friendly consistency count, planned rest days) and Session History (filters, summaries, inspector).
- Visual analytics: 13 reusable visualizations (SVG/CSS plus Recharts), each with text alternative, data table, empty state and Simulated label. Radial rings replace bars on Command Center metrics; new "Time invested" panel.
- Fictional deterministic 12-week session history; analytics functions; clock and state modules.
- 72 new tests (118 total): clock accuracy, reducer flows, analytics edge cases, visualization components, UI interactions with fake clocks.
- Specifications: CHRONOS_SPECIFICATION.md, INTERLUDE_SPECIFICATION.md, VISUAL_ANALYTICS_SPECIFICATION.md.
### Fixed during the phase
- Ending a focus session crashed (exiting view rendered without a session). Radial text alternative now clamps. Mini timer accessible name includes its visible time. Several axe findings (name mismatches, an invalid aria-controls reference).
### Dependencies
- Added recharts 3.11.3 and react-is 19.3.1 (exact). Version 0.3.0.

## 0.2.0 - Phase 01B Eclipse 2.0: The Adaptive Scholar (19 December 2026)
### Added
- Persistent shell: toolbar, breadcrumbs, collapsible navigation with expandable subject hierarchy, independently scrolling workspace, shared contextual inspector, navigation and inspector drawers on narrow screens (focus trap, Escape, focus return).
- Three density modes with per-workspace defaults, manual override, reset and animated transition.
- Workspace state kept during navigation (filters, tabs, hints, view mode, tree expansion, scroll position).
- Command Center: compact greeting, six self-study metrics, academic panel, FCP distribution, simulated plan, deadlines, revision queue.
- Curriculum Explorer: collapsible tree, topic search, FCP filters, topic progress, effort breakdown, outcomes, three-layer provenance.
- Deep Learning: resource tabs, notes, linked items, previous/next, study actions. Active Recall: session progress and completion summary. Practice: exercise kit (code, numeric, written) with progressive hints.
- Academic Management: filterable, sortable table and a board over the same records; task inspector.
- Tests: 46 (was 27). Browser verification and axe-core scan scripts. Before/after and responsive screenshots, short interaction video.
### Changed
- Keyboard: added i, b, [ and ]. Page scrolling replaced by a single workspace scroll region. Fixed contrast of shortcut hints, accessible names, landmarks, a missing h1 and a duplicate banner found by axe-core.
### Dependencies
- Added axe-core 4.14.1 (dev only). Version 0.2.0.

## 0.1.0 - Phase 01 interactive visual prototype (18 December 2026)
### Added
- Vite 8 + React 19 + TypeScript 6 + Tailwind 4 + Motion 15 project with lockfile.
- Eclipse tokens, self-hosted fonts and design-system primitives (Button, Kbd, TypeTag, Tag, Meter, Heading, StateBox).
- Account-free onboarding; Command Center; Curriculum Explorer; Deep Learning; Active Recall; Practice; Academic Management.
- Command palette (Ctrl/Cmd+K), g-then-letter navigation, focus mode, reduced-motion toggle, state previews (loading, empty, error, offline).
- Fictional fixtures labelled SAMPLE; metrics that keep self-study and academic progress separate.
- 27 automated tests (metrics, fixtures, token contrast, app interactions).
- Screenshot and overflow verification script (sandbox helper).
### Changed (docs)
- Decision register, open questions, database schema, curriculum spec, AI integration, requirements, motion guidelines, security, roadmap, README and CLAUDE.md updated for decisions C1 to C11.
