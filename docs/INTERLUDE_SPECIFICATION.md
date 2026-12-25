# The Interlude and Café Noesis (Phase 01C prototype specification)

Status: prototype, in-memory only. 21 December 2026.

## 1. Intent
A deliberate rest experience between study blocks. The atmosphere moves from the analytical Eclipse workspace to a warmer, espresso-inspired space. Copy: "Between chapters." "Even a curious mind deserves a quiet moment." "Study with intention. Rest without guilt." Rest is never scored, rewarded or compared.

## 2. Behaviour
- **Entry points:** Chronos > The Interlude, the command palette ("Enter The Interlude"), a Pomodoro break prompt, the session summary ("Take a break").
- **Presentation:** a full-screen dialog above the workspace (`role="dialog"`, `aria-modal`). The workspace behind is `inert`. Background fades from the Eclipse canvas (#141310) to espresso (#1b130e) over 0.8 s; text is warm ivory, accent caramel (#d9a66c), serif italic headings. A restrained steam animation on a cup glyph is disabled under reduced motion.
- **Phases:** settle (choose 5, 10, 15 or custom minutes) -> countdown (gentle ring, pause and resume) -> complete ("Welcome back.").
- **Leaving:** "Return to study" or Esc. Focus is trapped inside the dialog and returned afterwards. If the break was started, a rest session record is saved (`completed`, or `ended-early` if left sooner). Leaving without starting saves nothing. After a Pomodoro break, returning starts the next block.
- **Quiet mode:** a toggle that hides academic and proficiency metrics across the app (Command Center, Academic header, inspector meters) until switched off.
- **Rest reflection:** optional text, saved with the rest record.

## 3. Ambient sound
Categories: Silence, Café ambience, Rain, Library, Fireplace, plus a volume control. **These are labelled placeholders. No audio is played and no audio asset is included.** The label says so on screen. Real soundscapes need licensed or original audio and are deferred.

## 4. Café Noesis (optional beverage journal)
A collapsed-by-default section inside The Interlude. Categories: Water, Coffee, Tea, Milk, Other. Optional time (defaults to now) and note. Entries are listed chronologically and can be removed.
Explicitly **not** included: totals, targets, caffeine limits, streaks, rewards, dietary scoring or health advice. A test checks that the journal contains no tallies, scoring or health claims. In-memory only.

## 5. Accessibility notes
Dialog semantics, focus trap and focus return are implemented and checked in Chromium. Colours on espresso were chosen for contrast (#f1e4d2 and #c2ab92 on #1b130e) but are not part of the automated token tests. Axe-core reported no violations on the idle and running states. Not tested with screen readers.

## 6. Deferred
Real ambient audio, persistence of journal and breaks, break suggestions, and any scheduling integration.
