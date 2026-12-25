# Visual analytics (Phase 01C prototype specification)

Status: prototype. 21 December 2026.

## 1. Principles
- Charts show data and its limits. **Unassessed is never zero:** a missing proficiency renders as a dashed ring with a dash and the word "Unassessed", and is excluded from averages.
- Assessed and self-reported evidence stay separate (Command Center shows "Self-reported 50% (1 item), not assessed").
- Time is shown as time. No chart converts time into mastery.
- All historical charts carry a "Simulated" label.
- Every chart has: a text summary (screen readers), a "View data as a table" alternative, an empty state, meaningful tooltips and a legend or direct labels. Colour is never the only carrier of meaning.
- Reduced motion: transitions collapse (user toggle or OS preference); Recharts animations are switched off. Chart animation otherwise lasts 500 ms.

## 2. Library choice
Simple visuals are hand-written SVG/CSS (`src/viz/svg.tsx`, about 200 lines). Recharts 3.11.3 (MIT) is used where axes, tooltips and legends matter (`src/viz/charts.tsx`) and is lazy-loaded with the Chronos workspace. Cost: the Chronos chunk is 536.8 kB (146.1 kB gzipped); the main bundle is 445.3 kB (141.7 kB gzipped).

## 3. Catalogue
| Visualization | Component | Where |
|---|---|---|
| Curriculum coverage, fact retention, concept understanding, practical proficiency, evidence coverage, academic completion | Radial ring (SVG) inside Metric | Command Center, Academic |
| FCP distribution by items and by estimated effort | Stacked bar + table (Command Center); two donuts (Chronos Overview) | Command Center, Chronos |
| Subject-wise study time | HBars (SVG) | Command Center, Chronos Overview, History, Rhythm |
| Historical study activity | Area chart (Recharts) | Chronos Overview, History |
| Weekly study investment | Stacked bars (Recharts) | Overview, History |
| Revision activity | Line chart (Recharts) | Overview |
| Study and rest distribution | Donut (SVG and Recharts) | Overview, History |
| Calendar heatmap | Heatmap (SVG/CSS buttons) | Study Rhythm |
| Session timeline | DayTimeline (SVG + text list) | Study Rhythm |
| Compact sparklines | Sparkline (SVG) | Command Center, Chronos Overview |
| Weekly pattern, study and break history | Bar charts (Recharts) | Study Rhythm |
| Estimated vs actual effort | Grouped bars (Recharts) | Overview, History |
| Circular countdown | CountdownRing (SVG) | Timer, Focus, Interlude |

## 4. Heatmap interaction
One tab stop. Arrow Up/Down move one day, Left/Right one week, Home/End the first and last day. Selecting a day updates a live region and shows the day's sessions as a timeline and list. Each cell's accessible name states date, minutes, sessions and whether it is a planned rest day. Planned rest days use a dashed outline in addition to shading.

## 5. Data and derivations (`src/domain/analytics.ts`)
Pure functions: `dailyTotals`, `weeklyTotals`, `sumBy`, `studyVsRest`, `studyVsAcademic`, `estimatedVsActual`, `weekdayPattern`, `heatLevel`, `consistency`, `filterSessions`. Missing days appear as zero minutes of time (a true zero: no session happened). Time is never zero-filled into proficiency. The fixture history (`src/fixtures/chronos.ts`) is generated deterministically (seeded), contains 84 days, leaves Sundays empty (planned rest) and keeps links only to fixture items and topics.

## 6. Colours
Time palette: self-study #c5af89, academic work #e0875f, revision #b9a1d9, rest #8fbaa6. FCP colours are unchanged. The academic work colour differs from the app's amber academic token in charts so it can be told apart from self-study; both are always labelled in text.

## 7. Known weaknesses
- Seventeen automated colour-contrast checks were "needs review" (axe could not resolve backgrounds over chart and ring graphics). Not reviewed by a human.
- Tooltips are mouse and keyboard-focus driven by Recharts; screen reader behaviour of Recharts' accessibility layer was not tested. The data tables are the dependable alternative.
- Charts were checked with fictional data only.
