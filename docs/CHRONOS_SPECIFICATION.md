# Chronos: time intelligence (Phase 01C prototype specification)

Status: prototype, in-memory only. Version 0.3.0, 21 December 2026. Not part of the original 19-document kit; added by owner request in Phase 01C.

## 1. Purpose and principles
Chronos is the single entry point for everything time-related: timers, a stopwatch, focus sessions, rest, study rhythm and session history.
1. **Time is a separate dimension.** Study duration, curriculum coverage, academic completion and demonstrated proficiency are independent. No Chronos action may change coverage, evidence, proficiency or academic completion. This is tested (focus sessions, stopwatch, Interlude).
2. **Rest is respected.** Streaks are optional, noncompetitive and rest-friendly. No punitive messages, leaderboards or pressure.
3. **Simulated data is labelled.** Historical records are fictional and marked "SIMULATED HISTORY - FICTIONAL - NOT REAL STUDY EVIDENCE". Records created in the current tab are marked "this tab".

## 2. Clock model (`src/domain/clock.ts`)
A clock holds `status` (idle, running, paused, done), `accumulatedMs`, `startedAt`, `pausedAt`, `pausedMs`, `firstStartedAt`, `endedAt`. Every transition is a pure function of `(clock, now)`.
- Elapsed time = accumulated + (now - startedAt) while running. It is derived from timestamps, never counted by ticks, so a throttled or sleeping tab reads correctly when it wakes.
- Pause freezes elapsed time and starts counting paused time. Resume continues. Paused time is accumulated across several pauses and reported separately.
- A countdown completes when elapsed >= duration. Completion is recorded at exactly the duration even if detected late (`finish(c, now, capMs)`).
- Countdown display rounds up (shows 00:01 until the last moment); stopwatch rounds down.

## 3. State (`src/app/chronosState.ts`)
One slice inside the main store (`state.chronos`). Every view reads this one slice, so there are no duplicate records.
| Part | Contents |
|---|---|
| timers | id, label, category, durationMs, clock, compact flag. Several can run at once. |
| presets | saved labelled durations (4 defaults; add and remove) |
| stopwatch | clock, laps (split + total), label, optional subject and item |
| session | the active focus session: config, phase, cycle, clock, folded active and paused time |
| summary | the last finished session awaiting an optional reflection |
| interlude | open flag, break length, clock, sound placeholder, volume, reflection |
| drinks | Café Noesis journal entries (kind, time, note) |
| sessions | session records: fictional history + records created in this tab |
| plannedRest | planned rest day keys (Sundays by default in the demo) |
| prefs | notify (silent, in-app, browser), chime, floating timer, show streak, quiet mode |

Actions that depend on time carry `now`, so tests control the clock.

## 4. Tick and completion
`src/app/tick.ts` is an external store. Components that show live time subscribe through `useNow()`; the 250 ms interval exists only while something is subscribed. `ChronosRuntime` subscribes only while a clock is running and detects due countdowns (timers, focus blocks, Interlude), dispatches completion once, and announces it.
- **In-app notice** (default): a toast in an `aria-live` region.
- **Chime** (optional): a short tone synthesized with the Web Audio API; no audio file. Subject to browser autoplay rules. Untested with real audio output.
- **Browser notification** (optional): requested on selection; shown only while the page is open. Not guaranteed. Untested in a real browser session.

## 5. Views
| View | Behaviour |
|---|---|
| Overview | Right now (active clock or quick starts), 14-day KPIs with sparklines, daily area, weekly stacked bars, subject time, study vs rest, FCP distribution, revision line, estimated vs actual |
| Timer | Custom hours/minutes/seconds, label, category; presets (add, save, remove); several timer cards; expanded (circular ring) or compact; start, pause, resume, reset, remove; completion state; notification, chime and floating-timer preferences |
| Stopwatch | Large display with tenths; start, pause, resume, lap, reset, end and save; lap table; optional subject, item and label; session summary |
| Focus Sessions | Subject, unit, topic, item, FCP category, activity (self-study, academic work with category, revision), countdown / open-ended / Pomodoro-style (blocks, break), intention; distraction-free focus mode; pause and resume; summary with optional reflection |
| The Interlude | See INTERLUDE_SPECIFICATION.md |
| Study Rhythm | 12-week heatmap, optional consistency count, planned rest days, weekday pattern, study and break history, subject activity |
| Session History | Filters (range, subject, type, activity), visual summaries, sortable list, session inspector |

## 6. Global mini timer
Always in the toolbar. Shows time, label and state of the primary clock: an active focus session first, otherwise the most recently started timer or stopwatch. Expands into a panel with pause/resume, end (or reset), and "Expand in Chronos". When nothing runs it offers quick starts. An optional floating timer appears outside Chronos. Keeps running while navigating (tested in jsdom with fake clocks and in Chromium in real time).

## 7. Focus session flow
Begin -> focus mode on (Esc leaves it; the session continues and stays in the toolbar) -> pause/resume -> block complete. Pomodoro-style: after each block a break is offered (Enter The Interlude or skip). Finish or end early -> record (`completed` or `ended-early`) with active, paused and planned time -> summary.

## 8. Streak (consistency) rule (`consistency()` in analytics)
Walk back from today. A day continues the run if it has at least 10 active minutes of study or is a planned rest day. Today without study never breaks it. Planned rest days bridge but are not counted as study days. It can be hidden with one click; hiding changes nothing else.

## 9. Command palette and shortcuts
`g t` opens Chronos. Palette: Chronos views, start a focus session, add a 25 minute timer, start the stopwatch, pause or resume the active clock, enter The Interlude, quiet mode, show or hide the streak, floating timer. Single-key shortcuts are disabled while The Interlude is open.

## 10. Limitations and deferred (Phase 02 or later)
- Nothing persists. Reloading loses timers, sessions, drinks and preferences. Reliable recovery across reloads needs persistent storage (Phase 02).
- Background delivery is not guaranteed; no service worker, no operating-system notifications.
- No multi-device sync. Session times use the browser's local time zone and local day boundaries.
- Countdown timer cards are not logged as sessions; only focus sessions, stopwatch sessions and breaks are recorded.
- Day boundaries during sleep and daylight-saving changes were not tested.
