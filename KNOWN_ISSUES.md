# Known issues and limitations (Phase 01C)

## By design for this phase
- **No persistence.** Reloading loses timers, sessions, drinks, presets, preferences and all in-tab state. No backend, database, authentication, service worker, live AI, deployment or PWA persistence.
- **Timers work only while the page is open.** They use timestamps, so a throttled or sleeping tab shows correct time on return, but completion is detected only when the page runs. Background notifications are not guaranteed and are not implemented.
- All historical records are fictional and generated (SIMULATED HISTORY). Today's plan, "due" status of flashcards, review intervals and the demo date (19 Dec 2026) are simulated.
- Ambient sound controls are placeholders: no audio is played and no audio asset exists.
- Practice never executes code. The board in Academic Management has no drag and drop.
- Countdown timer cards are not logged as sessions. Only focus sessions, stopwatch sessions and breaks are recorded.

## Untested or only partly tested
- Real audio output of the optional chime, and real browser notifications (permission flow). Implemented but never exercised with sound or a notification shown.
- Firefox, Safari, Edge, real mobile devices and touch, the owner's Windows laptop and Node version.
- Screen readers (NVDA, JAWS, VoiceOver), Windows high-contrast mode, browser zoom above 100%, text spacing overrides, print.
- Daylight-saving changes and sessions that cross midnight. Day boundaries use the browser's local time zone.
- Long-running timers (hours), many simultaneous timers, and very large session histories (the fixture has 171 records).
- Recharts' own keyboard and screen-reader behaviour. The data-table alternatives are the dependable route.
- A human review of 17 automated colour-contrast "needs review" items (axe could not compute backgrounds over rings and charts).

## Accessibility status (not a compliance claim)
axe-core 4.14.1 reported 0 violations across 38 scans (360 and 1440 px, all workspaces and Chronos views, plus palette, mini timer panel, drawers, focus session, The Interlude, quiet mode, heatmap and history states). This is an automated check only and covers a fraction of accessibility requirements.

## Performance
- Chronos loads as a separate lazy chunk: 536.8 kB (146.1 kB gzipped), mostly Recharts. The build prints a chunk size warning for it. The main bundle is 445.3 kB (141.7 kB gzipped). No runtime performance measurements were made.
- While a clock runs, components that show time re-render four times per second.

## Deviations from the documented stack
- No React Router, Radix, cmdk, lucide-react, Zustand, Dexie or Zod. A small hash router, in-house components and a reducer are used. Revisit in Phase 02.
- TypeScript is pinned to 6.0.3 (typescript-eslint 8.76.0 requires below 6.1).

## Observations
- The test suite compiles the lazy Chronos chunk on first use. On a busy machine that once exceeded a default wait and failed one test; async timeouts were raised (8 s, test timeout 20 s). If a Chronos test fails once and passes on rerun, this is the likely cause.
- If a hash change arrives while the palette, a drawer or The Interlude is open (for example browser Back), the overlay may close.
- The sample banner appears on every screen on purpose.
- Keys `[` and `]` may need Alt or AltGr on some keyboard layouts.
