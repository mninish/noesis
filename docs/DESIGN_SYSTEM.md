# Eclipse Luxury Editorial design

## Identity
NOESIS product; Eclipse design system. Luxury editorial visual identity with Notion knowledge organization and Raycast keyboard-first interaction. Proposed tagline The Art of Understanding; preliminary logo only. No copying proprietary layouts.
## Tokens
Canvas #141310; surface #201E1A; border #39352E; accent #C5AF89; text #F0EBE2; muted #A9A093. Facts #8CB5DC; concepts #B9A1D9; practice #8FBAA6; academic #D6A66D. Semantic colors always paired with text/icon. Verify contrast for all states.
## Typography and spacing
Cormorant Garamond candidate for editorial display; Geist Sans for controls/body; Geist Mono for codes and technical labels. Self-host licensed fonts if feasible. Proposed spacing scale 4/8/12/16/24/32/48/64 px. Thin separators, restrained radius 4-8 px, asymmetric editorial composition, ample negative space. Dense analytics, spacious learning.
## Components
App shell, sidebar, breadcrumbs, command palette, subject row, learning item, progress indicator, flashcard, evidence rubric, resource row, task status, planner session, chart, dialog, toast, empty/error/loading/offline states. Use accessible primitives and visible focus. Avoid repetitive cards, excessive glass, neon gradients, ornamental animation.
## Responsive behavior
Desktop multi-panel; tablet collapsible context; mobile stacked views and accessible navigation. Preserve drafts and meaningful scroll position. Test at 360, 768, 1024 and 1440 px as proposed checkpoints. No horizontal overflow except intentional data/code scroll.

## Eclipse 2.0: Editorial Intelligence (Phase 01B update, 19 December 2026)
- **Character:** a premium desktop productivity application, not an editorial website. Hairline rules, tables and dense rows in analytical views; generous serif type only where reading or focus is the point.
- **Type roles:** Cormorant Garamond for page titles, reading text and flashcards; Geist for controls, navigation, tables; Geist Mono for numbers and shortcuts.
- **Colour:** unchanged tokens. Control edges use `--color-edge` (3:1 or better); `--color-line` is decorative only. Category colours always travel with a glyph and a text label.
- **Density tokens:** `[data-density]` sets `--pad`, `--gap`, `--row`, `--fs`. Compact 13 px base, comfortable 15 px, immersive 17 px. Padding and font size transition over 250 ms; reduced motion removes the transition.
- **Shell:** toolbar (menu, breadcrumb, density, palette, inspector, focus), collapsible navigation (236 px / 56 px rail), workspace (the only scrolling region), inspector (320 px).
- **Avoid:** oversized headings in analytical views, repeated rounded cards, gradients, glassmorphism.

## Phase 01C additions (21 December 2026)
Chart palette (always paired with text labels): self-study #c5af89, academic work #e0875f, revision #b9a1d9, rest #8fbaa6. The Interlude variant: background #1b130e, ivory #f1e4d2, muted #c2ab92, caramel accent #d9a66c, edge #8c7459. Timer ring: 6 px stroke, champagne when running, muted when paused, sage when complete. Heatmap: five shades of champagne plus a dashed outline for planned rest days.
