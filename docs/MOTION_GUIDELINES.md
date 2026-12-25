# Interaction and motion

## Timing tokens (proposed)
Press 100 ms; hover 120; dropdown 180; command palette 200; sidebar 250; flashcard 300; panel/focus 350; workspace 350-450; progress 400; chart 600. Default balanced motion; major editorial reveal only where meaningful. Ease-out cubic-bezier(0.22,1,0.36,1) candidate.
## Behavior
Use opacity/transform where possible; animate panel dimensions only when necessary. Preserve focus during navigation. No blocking intro, no forced animation before content, no repeated chart entrance on every state update. Respect prefers-reduced-motion and user setting; remove nonessential motion, retain immediate state feedback.
## Keyboard
Ctrl/Cmd+K command palette, Esc closes active overlay, Space reveals focused flashcard. Proposed Alt+1..6 navigation and Ctrl+Shift+F focus mode subject to browser conflict checks; never hijack typing. Accessible dialog focus trap and return focus.
## Tests
Reduced motion, keyboard-only navigation, rapid route changes, interruption, low-end device performance, no layout shifts from animation. Motion is not proof of production quality until tested.

## Update 18 December 2026 (decision C9)
Phase 01 shortcut set: Ctrl/Cmd+K palette; g then o/c/d/r/p/a for navigation; f focus mode; Esc closes the palette or exits focus mode; in Active Recall, Space reveals and 1 to 4 rate. Alt+digit and Ctrl+Shift+F were not adopted because Alt+digit commonly switches browser tabs on some platforms (not tested here). Single-key shortcuts are ignored while typing in a field. Test in the owner's browsers and adjust.
Reduced motion: the OS preference and an in-app toggle both remove nonessential motion; state feedback stays immediate.

## Phase 01B motion tokens (19 December 2026)
press 100 ms; hover 120 ms; drop 180 ms; palette 200 ms; sidebar 220 ms; inspector 240 ms; density 250 ms; workspace 280 ms; card 300 ms; focus 300 ms; panel 350 ms; progress 400 ms. Easing: cubic-bezier(0.22, 1, 0.36, 1). Workspace exits take 120 ms so navigation never waits. Shortcuts added: i inspector, b navigation, [ and ] previous or next learning item.

## Phase 01C motion (21 December 2026)
Countdown ring: stroke-dashoffset 260 ms linear (smooth ticking), colour 300 ms; session view entrance 300 ms; mini timer panel 180 ms; floating timer 350 ms; Interlude entrance 800 ms with a background colour shift; steam loop 5 s (disabled under reduced motion); charts 500 ms; progress bars 400 ms. Navigation never waits on a transition (workspace exit 120 ms).
