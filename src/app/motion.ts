// Timing tokens (seconds). Proposed values from docs/MOTION_GUIDELINES.md, extended in Phase 01B. Tested visually only.
export const EASE = [0.22, 1, 0.36, 1] as const
export const D = {
  press: 0.1, hover: 0.12, drop: 0.18, palette: 0.2, sidebar: 0.22, inspector: 0.24, density: 0.25,
  card: 0.3, focus: 0.3, panel: 0.35, workspace: 0.28, progress: 0.4,
}
