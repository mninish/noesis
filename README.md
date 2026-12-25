# NOESIS development kit

NOESIS | The Art of Understanding (proposed tagline)
Version 1.0 planning baseline | 17 December 2026
## Start here
Extract this kit into a new or existing NOESIS workspace after checking for filename conflicts. Root CLAUDE.md contains operating rules. Read docs/PROJECT_CONTEXT.md, docs/REQUIREMENTS.md, docs/DECISION_LOG.md and docs/OPEN_QUESTIONS.md first. Use the separate Phase 00 prompt to begin.
## Status
Phase 00 approved. **Phase 01C (Chronos, visual analytics, The Interlude) delivered for review.** The app uses fictional sample data only: no verified curriculum, no backend, no persistence, no live AI. See PHASE_01C_COMPLETION_REPORT.md (and the 01B and 01 reports for earlier phases).
## Documentation index
- docs/PROJECT_CONTEXT.md — Product vision
- docs/REQUIREMENTS.md — Requirements and acceptance criteria
- docs/CURRICULUM_SPEC.md — Curriculum data specification
- docs/FCP_METHODOLOGY.md — Facts, concepts and practice
- docs/FUNCTIONAL_MODULES.md — Functional module architecture
- docs/LEARNING_ANALYTICS.md — Learning analytics and evidence
- docs/EFFORT_ESTIMATION.md — Adaptive study effort engine
- docs/PLANNING_ENGINE.md — Collaborative adaptive planner
- docs/DATABASE_SCHEMA.md — Local database and logical entities
- docs/SYSTEM_ARCHITECTURE.md — System architecture and technology stack
- docs/AI_INTEGRATION.md — Provider-independent intelligence
- docs/DESIGN_SYSTEM.md — Eclipse Luxury Editorial design
- docs/MOTION_GUIDELINES.md — Interaction and motion
- docs/INFORMATION_ARCHITECTURE.md — Navigation and adaptive workspaces
- docs/SECURITY_PRIVACY.md — Security, privacy and reliability
- docs/DEVELOPMENT_ROADMAP.md — Phased vertical-slice roadmap
- docs/QUALITY_CHECKLIST.md — Quality gates and test strategy
- docs/DECISION_LOG.md — Decision register
- docs/OPEN_QUESTIONS.md — Open research and implementation questions
- CLAUDE.md — mandatory workflow and guardrails.

## Run the Phase 01 prototype (Windows PowerShell)
Requires Node.js 22 LTS (or 20.19+). Check with `node -v`; install from https://nodejs.org if needed.
```powershell
Expand-Archive .\NOESIS-phase-01C.zip -DestinationPath .
cd .\noesis
node -v
npm ci
npm run dev        # opens http://localhost:5173
```
Verify everything in one go (typecheck, lint, tests, production build):
```powershell
npm run verify
npm run preview    # serves the production build at http://localhost:4173
```
If PowerShell says running scripts is disabled, run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then reopen the terminal.

## Using the prototype
- **Command palette:** Ctrl+K (Cmd+K on Mac). Search commands and learning items, change density, collapse panels, preview loading, empty, error and offline states, toggle reduced motion.
- **Navigation:** `g` then `o`, `c`, `d`, `r`, `p` or `a`. `b` collapses navigation, `i` toggles the inspector, `f` toggles focus mode, Esc leaves focus mode or closes overlays.
- **Deep Learning:** `[` and `]` move to the previous or next item. **Active Recall:** Space reveals, 1 to 4 rate.
- **Density:** Compact, Comfortable or Immersive in the toolbar (hidden below 768 px; use the palette). Each workspace has its own default, and "Default" resets it.
- Nothing is saved; a reload starts again. Workspace state is kept while you move between workspaces.

## Chronos (time intelligence)
- `g t` opens Chronos: Overview, Timer, Stopwatch, Focus Sessions, The Interlude, Study Rhythm, Session History.
- The toolbar timer stays visible on every workspace and keeps counting while you navigate. Click it to pause, resume, end or expand.
- Palette commands: start a focus session, add a 25 minute timer, start the stopwatch, enter The Interlude, quiet mode, show or hide the streak, floating timer.
- Everything is in memory: reloading clears timers, sessions and journal entries. Historical charts use clearly labelled fictional records.
- Chime and browser notifications are optional and work only while the page is open.

## Optional: browser and accessibility checks (not needed to run the app)
`scripts/verify-browser.py` (Python Playwright + axe-core) was used in the sandbox. To repeat it on Windows you need Python and `pip install playwright` then `python -m playwright install chromium`; run `npm run build`, serve `dist` (for example `npx vite preview`) and run `python scripts/verify-browser.py`.

## Further files
PHASE_01B_COMPLETION_REPORT.md, PHASE_01_COMPLETION_REPORT.md, CHANGELOG.md, FILE_MANIFEST.md, KNOWN_ISSUES.md, docs/phase-01b-screenshots/ (before, after, responsive, interaction), docs/phase-01b-reports/.
